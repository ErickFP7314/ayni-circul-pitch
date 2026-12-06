/* ============================================================================
 * FluidSim — compact WebGL2 Navier–Stokes ("stable fluids") engine.
 * Velocity, pressure and dye live in half-float render targets. Each step:
 *   curl → vorticity confinement → divergence → Jacobi pressure solve →
 *   gradient subtraction (incompressibility) → advect velocity → advect dye.
 * ============================================================================ */
import {
  ADVECTION_SHADER,
  BASE_VERTEX,
  CLEAR_SHADER,
  CURL_SHADER,
  DIVERGENCE_SHADER,
  GRADIENT_SUBTRACT_SHADER,
  PRESSURE_SHADER,
  SPLAT_SHADER,
  VORTICITY_SHADER,
} from './shaders';

export interface FluidConfig {
  simResolution: number;
  dyeResolution: number;
  densityDissipation: number;
  velocityDissipation: number;
  pressure: number;
  pressureIterations: number;
  curl: number;
  dprCap: number;
  /** Internal resolution of the drawing buffer vs. CSS pixels (the browser
   *  upscales it). Soft paint survives 0.5–0.7 with no visible loss. */
  renderScale: number;
}

export type RGB = [number, number, number];

interface Fbo {
  texture: WebGLTexture;
  fbo: WebGLFramebuffer;
  width: number;
  height: number;
  texelSizeX: number;
  texelSizeY: number;
  attach: (id: number) => number;
}

interface DoubleFbo {
  width: number;
  height: number;
  texelSizeX: number;
  texelSizeY: number;
  read: Fbo;
  write: Fbo;
  swap: () => void;
}

interface Format {
  internalFormat: number;
  format: number;
}

export class GLProgram {
  readonly program: WebGLProgram;
  readonly uniforms: Record<string, WebGLUniformLocation> = {};
  private readonly gl: WebGL2RenderingContext;

  constructor(gl: WebGL2RenderingContext, vertexSrc: string, fragmentSrc: string) {
    this.gl = gl;
    const vs = compile(gl, gl.VERTEX_SHADER, vertexSrc);
    const fs = compile(gl, gl.FRAGMENT_SHADER, fragmentSrc);
    const program = gl.createProgram();
    if (!program) throw new Error('Cannot create WebGL program');
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.bindAttribLocation(program, 0, 'aPosition');
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) ?? 'Program link failed');
    }
    this.program = program;
    const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
    for (let i = 0; i < count; i++) {
      const info = gl.getActiveUniform(program, i);
      if (!info) continue;
      const loc = gl.getUniformLocation(program, info.name);
      if (loc) this.uniforms[info.name] = loc;
    }
  }

  bind(): void {
    this.gl.useProgram(this.program);
  }
}

function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Cannot create shader');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader) ?? 'Shader compile failed');
  }
  return shader;
}

export function hexToRgb(hex: string): RGB {
  const h = hex.replace('#', '');
  const n = Number.parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export class FluidSim {
  readonly gl: WebGL2RenderingContext;
  readonly canvas: HTMLCanvasElement;
  config: FluidConfig;

  private formatRGBA: Format;
  private formatRG: Format;
  private formatR: Format;
  private dye!: DoubleFbo;
  private velocity!: DoubleFbo;
  private divergence!: Fbo;
  private curlFbo!: Fbo;
  private pressureFbo!: DoubleFbo;
  /** Every GPU texture/framebuffer we own, so re-inits never leak memory. */
  private owned: { texture: WebGLTexture; fbo: WebGLFramebuffer }[] = [];

  private clearProgram: GLProgram;
  private splatProgram: GLProgram;
  private advectionProgram: GLProgram;
  private divergenceProgram: GLProgram;
  private curlProgram: GLProgram;
  private vorticityProgram: GLProgram;
  private pressureProgram: GLProgram;
  private gradientProgram: GLProgram;

  private constructor(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext, config: FluidConfig, formats: Format[]) {
    this.canvas = canvas;
    this.gl = gl;
    this.config = config;
    [this.formatRGBA, this.formatRG, this.formatR] = formats;

    this.clearProgram = new GLProgram(gl, BASE_VERTEX, CLEAR_SHADER);
    this.splatProgram = new GLProgram(gl, BASE_VERTEX, SPLAT_SHADER);
    this.advectionProgram = new GLProgram(gl, BASE_VERTEX, ADVECTION_SHADER);
    this.divergenceProgram = new GLProgram(gl, BASE_VERTEX, DIVERGENCE_SHADER);
    this.curlProgram = new GLProgram(gl, BASE_VERTEX, CURL_SHADER);
    this.vorticityProgram = new GLProgram(gl, BASE_VERTEX, VORTICITY_SHADER);
    this.pressureProgram = new GLProgram(gl, BASE_VERTEX, PRESSURE_SHADER);
    this.gradientProgram = new GLProgram(gl, BASE_VERTEX, GRADIENT_SUBTRACT_SHADER);

    // Full-screen quad (attribute location 0)
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
    const ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(0);

    this.resizeCanvas();
    this.initFramebuffers();
  }

  /** Returns null when WebGL2 + half-float render targets are unavailable. */
  static create(canvas: HTMLCanvasElement, config: FluidConfig, alpha: boolean): FluidSim | null {
    try {
      const gl = canvas.getContext('webgl2', {
        alpha,
        premultipliedAlpha: true,
        depth: false,
        stencil: false,
        antialias: false,
        preserveDrawingBuffer: false,
        powerPreference: 'high-performance',
      });
      if (!gl) return null;
      gl.getExtension('EXT_color_buffer_float');
      gl.getExtension('EXT_color_buffer_half_float');
      gl.clearColor(0, 0, 0, alpha ? 0 : 1);
      const rgba = supportedFormat(gl, gl.RGBA16F, gl.RGBA);
      const rg = supportedFormat(gl, gl.RG16F, gl.RG);
      const r = supportedFormat(gl, gl.R16F, gl.RED);
      if (!rgba || !rg || !r) return null;
      return new FluidSim(canvas, gl, config, [rgba, rg, r]);
    } catch (error) {
      console.warn('[FluidSim] WebGL2 fluid unavailable, using fallback.', error);
      return null;
    }
  }

  get aspect(): number {
    return this.canvas.width / Math.max(1, this.canvas.height);
  }

  get dyeTexelSize(): [number, number] {
    return [this.dye.texelSizeX, this.dye.texelSizeY];
  }

  /** Resizes the drawing buffer; rebuilds dye targets when the shape changes. */
  resizeCanvas(): boolean {
    const scale = Math.min(window.devicePixelRatio || 1, this.config.dprCap) * this.config.renderScale;
    const w = Math.max(2, Math.floor(this.canvas.clientWidth * scale));
    const h = Math.max(2, Math.floor(this.canvas.clientHeight * scale));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
      return true;
    }
    return false;
  }

  initFramebuffers(): void {
    const gl = this.gl;
    for (const r of this.owned) {
      gl.deleteFramebuffer(r.fbo);
      gl.deleteTexture(r.texture);
    }
    this.owned = [];
    const sim = this.resolution(this.config.simResolution);
    const dye = this.resolution(this.config.dyeResolution);
    const type = gl.HALF_FLOAT;
    this.dye = this.createDoubleFbo(dye.width, dye.height, this.formatRGBA, type, gl.LINEAR);
    this.velocity = this.createDoubleFbo(sim.width, sim.height, this.formatRG, type, gl.LINEAR);
    this.divergence = this.createFbo(sim.width, sim.height, this.formatR, type, gl.NEAREST);
    this.curlFbo = this.createFbo(sim.width, sim.height, this.formatR, type, gl.NEAREST);
    this.pressureFbo = this.createDoubleFbo(sim.width, sim.height, this.formatR, type, gl.NEAREST);
  }

  private resolution(res: number): { width: number; height: number } {
    let aspect = this.gl.drawingBufferWidth / Math.max(1, this.gl.drawingBufferHeight);
    if (aspect < 1) aspect = 1 / aspect;
    const min = Math.round(res);
    const max = Math.round(res * aspect);
    return this.gl.drawingBufferWidth > this.gl.drawingBufferHeight
      ? { width: max, height: min }
      : { width: min, height: max };
  }

  private createFbo(w: number, h: number, fmt: Format, type: number, filter: number): Fbo {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0);
    const texture = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, fmt.internalFormat, w, h, 0, fmt.format, type, null);
    const fbo = gl.createFramebuffer()!;
    this.owned.push({ texture, fbo });
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return {
      texture,
      fbo,
      width: w,
      height: h,
      texelSizeX: 1 / w,
      texelSizeY: 1 / h,
      attach: (id: number) => {
        gl.activeTexture(gl.TEXTURE0 + id);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        return id;
      },
    };
  }

  private createDoubleFbo(w: number, h: number, fmt: Format, type: number, filter: number): DoubleFbo {
    let a = this.createFbo(w, h, fmt, type, filter);
    let b = this.createFbo(w, h, fmt, type, filter);
    return {
      width: w,
      height: h,
      texelSizeX: a.texelSizeX,
      texelSizeY: a.texelSizeY,
      get read() {
        return a;
      },
      set read(v: Fbo) {
        a = v;
      },
      get write() {
        return b;
      },
      set write(v: Fbo) {
        b = v;
      },
      swap() {
        const t = a;
        a = b;
        b = t;
      },
    };
  }

  blit(target: Fbo | null): void {
    const gl = this.gl;
    if (target === null) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    } else {
      gl.viewport(0, 0, target.width, target.height);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
    }
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
  }

  /** Adds a gaussian impulse of velocity (dx, dy in sim texels/s) and paint:
   *  pigment `color` × `amount`, stored premultiplied with alpha = amount. */
  splat(x: number, y: number, dx: number, dy: number, color: RGB, radius: number, amount = 1): void {
    const gl = this.gl;
    const p = this.splatProgram;
    const aspect = this.aspect;
    const r = aspect > 1 ? radius * aspect : radius;
    // exp(-d²/r) < 0.002 beyond d = sqrt(6.2 r) (d measured in height units)
    const ey = Math.sqrt(6.2 * r);
    const ex = ey / aspect;
    p.bind();
    gl.uniform1f(p.uniforms.aspectRatio, aspect);
    gl.uniform2f(p.uniforms.point, x, y);
    gl.uniform1f(p.uniforms.radius, r);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.enable(gl.SCISSOR_TEST);

    gl.uniform4f(p.uniforms.color, dx, dy, 0, 0);
    this.scissorTo(this.velocity.read, x, y, ex, ey);
    this.blit(this.velocity.read);

    gl.uniform4f(p.uniforms.color, color[0] * amount, color[1] * amount, color[2] * amount, amount);
    this.scissorTo(this.dye.read, x, y, ex, ey);
    this.blit(this.dye.read);

    gl.disable(gl.SCISSOR_TEST);
    gl.disable(gl.BLEND);
  }

  private scissorTo(target: Fbo, x: number, y: number, ex: number, ey: number): void {
    const x0 = Math.max(0, Math.floor((x - ex) * target.width));
    const y0 = Math.max(0, Math.floor((y - ey) * target.height));
    const x1 = Math.min(target.width, Math.ceil((x + ex) * target.width));
    const y1 = Math.min(target.height, Math.ceil((y + ey) * target.height));
    this.gl.scissor(x0, y0, Math.max(0, x1 - x0), Math.max(0, y1 - y0));
  }

  /** Multiplies velocity / dye / pressure fields (0 clears them). */
  fade(dyeFactor: number, velocityFactor = dyeFactor): void {
    const gl = this.gl;
    const p = this.clearProgram;
    p.bind();
    gl.uniform1i(p.uniforms.uTexture, this.dye.read.attach(0));
    gl.uniform1f(p.uniforms.value, dyeFactor);
    this.blit(this.dye.write);
    this.dye.swap();
    gl.uniform1i(p.uniforms.uTexture, this.velocity.read.attach(0));
    gl.uniform1f(p.uniforms.value, velocityFactor);
    this.blit(this.velocity.write);
    this.velocity.swap();
    gl.uniform1i(p.uniforms.uTexture, this.pressureFbo.read.attach(0));
    gl.uniform1f(p.uniforms.value, velocityFactor);
    this.blit(this.pressureFbo.write);
    this.pressureFbo.swap();
  }

  step(dt: number): void {
    const gl = this.gl;
    const cfg = this.config;
    const vel = this.velocity;
    gl.disable(gl.BLEND);

    this.curlProgram.bind();
    gl.uniform2f(this.curlProgram.uniforms.texelSize, vel.texelSizeX, vel.texelSizeY);
    gl.uniform1i(this.curlProgram.uniforms.uVelocity, vel.read.attach(0));
    this.blit(this.curlFbo);

    const vp = this.vorticityProgram;
    vp.bind();
    gl.uniform2f(vp.uniforms.texelSize, vel.texelSizeX, vel.texelSizeY);
    gl.uniform1i(vp.uniforms.uVelocity, vel.read.attach(0));
    gl.uniform1i(vp.uniforms.uCurl, this.curlFbo.attach(1));
    gl.uniform1f(vp.uniforms.curl, cfg.curl);
    gl.uniform1f(vp.uniforms.dt, dt);
    this.blit(vel.write);
    vel.swap();

    const dp = this.divergenceProgram;
    dp.bind();
    gl.uniform2f(dp.uniforms.texelSize, vel.texelSizeX, vel.texelSizeY);
    gl.uniform1i(dp.uniforms.uVelocity, vel.read.attach(0));
    this.blit(this.divergence);

    const cp = this.clearProgram;
    cp.bind();
    gl.uniform1i(cp.uniforms.uTexture, this.pressureFbo.read.attach(0));
    gl.uniform1f(cp.uniforms.value, cfg.pressure);
    this.blit(this.pressureFbo.write);
    this.pressureFbo.swap();

    const pp = this.pressureProgram;
    pp.bind();
    gl.uniform2f(pp.uniforms.texelSize, vel.texelSizeX, vel.texelSizeY);
    gl.uniform1i(pp.uniforms.uDivergence, this.divergence.attach(0));
    for (let i = 0; i < cfg.pressureIterations; i++) {
      gl.uniform1i(pp.uniforms.uPressure, this.pressureFbo.read.attach(1));
      this.blit(this.pressureFbo.write);
      this.pressureFbo.swap();
    }

    const gp = this.gradientProgram;
    gp.bind();
    gl.uniform2f(gp.uniforms.texelSize, vel.texelSizeX, vel.texelSizeY);
    gl.uniform1i(gp.uniforms.uPressure, this.pressureFbo.read.attach(0));
    gl.uniform1i(gp.uniforms.uVelocity, vel.read.attach(1));
    this.blit(vel.write);
    vel.swap();

    const ap = this.advectionProgram;
    ap.bind();
    gl.uniform2f(ap.uniforms.texelSize, vel.texelSizeX, vel.texelSizeY);
    const velId = vel.read.attach(0);
    gl.uniform1i(ap.uniforms.uVelocity, velId);
    gl.uniform1i(ap.uniforms.uSource, velId);
    gl.uniform1f(ap.uniforms.dt, dt);
    gl.uniform1f(ap.uniforms.dissipation, cfg.velocityDissipation);
    this.blit(vel.write);
    vel.swap();

    gl.uniform1i(ap.uniforms.uVelocity, vel.read.attach(0));
    gl.uniform1i(ap.uniforms.uSource, this.dye.read.attach(1));
    gl.uniform1f(ap.uniforms.dissipation, cfg.densityDissipation);
    this.blit(this.dye.write);
    this.dye.swap();
  }

  /** Binds the current dye texture to `unit` (for display programs). */
  bindDye(unit: number): number {
    return this.dye.read.attach(unit);
  }

  createDisplayProgram(fragmentSrc: string): GLProgram {
    return new GLProgram(this.gl, BASE_VERTEX, fragmentSrc);
  }

  dispose(): void {
    const ext = this.gl.getExtension('WEBGL_lose_context');
    ext?.loseContext();
  }
}

function supportedFormat(gl: WebGL2RenderingContext, internalFormat: number, format: number): Format | null {
  if (!supportsRenderTarget(gl, internalFormat, format)) {
    if (internalFormat === gl.R16F) return supportedFormat(gl, gl.RG16F, gl.RG);
    if (internalFormat === gl.RG16F) return supportedFormat(gl, gl.RGBA16F, gl.RGBA);
    return null;
  }
  return { internalFormat, format };
}

function supportsRenderTarget(gl: WebGL2RenderingContext, internalFormat: number, format: number): boolean {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, 4, 4, 0, format, gl.HALF_FLOAT, null);
  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.deleteFramebuffer(fbo);
  gl.deleteTexture(texture);
  return ok;
}
