import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { FluidSim, GLProgram, hexToRgb, RGB } from '../fluid/FluidSim';
import { TRANSITION_DISPLAY } from '../fluid/shaders';
import type { Emission, FluidRecipe } from '../fluid/recipes';
import { fluidBus } from '../fluid/bus';

/* ============================================================================
 * FluidTransition — full-screen paint overlay between slides.
 *   cover  : the recipe pours dye; coverage follows the paint density field
 *   hold   : the slide is swapped underneath the paint (onCovered)
 *   reveal : the paint keeps swirling while it dissolves into marbled holes
 * The WebGL loop only runs while a transition is active.
 * ============================================================================ */

export interface FluidTransitionHandle {
  /** Pours paint, calls onCovered at full coverage, then dissolves. */
  play: (recipe: FluidRecipe, onCovered: () => void) => void;
  /** Opening pour: starts fully covered and dissolves into the slide. */
  intro: (recipe: FluidRecipe) => void;
  isReady: () => boolean;
}

type Phase = 'idle' | 'cover' | 'hold' | 'reveal';

const COVER_S = 0.8;
/** Global trims applied to every recipe (keeps paint streaky, not saturated). */
const DYE_GAIN = 0.5;
const RADIUS_GAIN = 0.42;
const SPEED_GAIN = 0.62;
const CURL_GAIN = 0.7;
const HOLD_S = 0.12;
const REVEAL_S = 1.35;

const GL_CACHE = new WeakMap<HTMLCanvasElement, { sim: FluidSim; program: GLProgram }>();

const easeInOutCubic =(k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const easeInOutSine = (k: number) => -(Math.cos(Math.PI * k) - 1) / 2;

interface RunState {
  phase: Phase;
  t: number;
  cover: number;
  coverFrom: number;
  locked: boolean;
  recipe: FluidRecipe | null;
  colors: RGB[];
  ink: RGB;
  rim: RGB;
  emissions: Emission[];
  emitIdx: number;
  clock: number;
  onCovered: (() => void) | null;
  raf: number;
  last: number;
  time: number;
}

export const FluidTransition = forwardRef<FluidTransitionHandle>(function FluidTransition(_props, ref) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const simRef = useRef<FluidSim | null>(null);
  const programRef = useRef<GLProgram | null>(null);
  const run = useRef<RunState>({
    phase: 'idle',
    t: 0,
    cover: 0,
    coverFrom: 0,
    locked: false,
    recipe: null,
    colors: [],
    ink: [0, 0, 0],
    rim: [1, 1, 1],
    emissions: [],
    emitIdx: 0,
    clock: 0,
    onCovered: null,
    raf: 0,
    last: 0,
    time: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    // A canvas owns exactly one WebGL context: reuse it across StrictMode remounts.
    let entry = GL_CACHE.get(canvas);
    if (!entry) {
      const sim = FluidSim.create(
        canvas,
        {
          simResolution: 112,
          dyeResolution: 576,
          densityDissipation: 0.12,
          velocityDissipation: 0.18,
          pressure: 0.8,
          pressureIterations: 10,
          curl: 30,
          dprCap: 1,
          renderScale: 0.7,
        },
        true,
      );
      if (!sim) return undefined;
      try {
        entry = { sim, program: sim.createDisplayProgram(TRANSITION_DISPLAY) };
      } catch (error) {
        console.warn('[FluidTransition] display shader failed', error);
        return undefined;
      }
      GL_CACHE.set(canvas, entry);
    }
    simRef.current = entry.sim;
    programRef.current = entry.program;
    const st = run.current;
    return () => {
      cancelAnimationFrame(st.raf);
      st.raf = 0;
      st.phase = 'idle';
      fluidBus.phase = 'idle';
      fluidBus.cover = 0;
      canvas.style.visibility = 'hidden';
    };
  }, []);

  const render = () => {
    const sim = simRef.current;
    const p = programRef.current;
    const st = run.current;
    if (!sim || !p) return;
    const gl = sim.gl;
    p.bind();
    gl.uniform1i(p.uniforms.uDye, sim.bindDye(0));
    const [tx, ty] = sim.dyeTexelSize;
    gl.uniform2f(p.uniforms.uDyeTexel, tx, ty);
    gl.uniform2f(p.uniforms.uRes, sim.canvas.width, sim.canvas.height);
    gl.uniform1f(p.uniforms.uTime, st.time);
    gl.uniform1f(p.uniforms.uCover, st.cover);
    gl.uniform3f(p.uniforms.uInk, st.ink[0], st.ink[1], st.ink[2]);
    gl.uniform3f(p.uniforms.uRim, st.rim[0], st.rim[1], st.rim[2]);
    gl.uniform1f(p.uniforms.uBands, st.recipe?.bands ?? 0.8);
    gl.uniform1f(p.uniforms.uPaper, st.recipe?.paper ? 1 : 0);
    sim.blit(null);
  };

  const finish = () => {
    const sim = simRef.current;
    const st = run.current;
    st.phase = 'idle';
    st.cover = 0;
    fluidBus.cover = 0;
    fluidBus.phase = 'idle';
    cancelAnimationFrame(st.raf);
    st.raf = 0;
    if (sim) {
      sim.gl.bindFramebuffer(sim.gl.FRAMEBUFFER, null);
      sim.gl.clear(sim.gl.COLOR_BUFFER_BIT);
    }
    if (canvasRef.current) canvasRef.current.style.visibility = 'hidden';
  };

  const tick = (now: number) => {
    const sim = simRef.current;
    const st = run.current;
    if (!sim || st.phase === 'idle') return;
    // Choreography runs on wall-clock time (a slow GPU never stretches the
    // transition); the physics step is clamped for stability.
    const wall = Math.min(0.1, Math.max(1 / 240, (now - st.last) / 1000 || 1 / 60));
    const dt = Math.min(1 / 30, wall);
    st.last = now;
    st.time += wall;
    st.clock += wall;
    st.t += wall;

    if (sim.resizeCanvas()) sim.initFramebuffers();

    while (st.emitIdx < st.emissions.length && st.emissions[st.emitIdx].at <= st.clock) {
      const e = st.emissions[st.emitIdx++];
      const col = st.colors[e.c % st.colors.length];
      sim.splat(e.x, e.y, e.dx * SPEED_GAIN, e.dy * SPEED_GAIN, col, e.r * RADIUS_GAIN, e.a * DYE_GAIN);
    }

    if (st.phase === 'cover') {
      const span = Math.max(0.25, COVER_S * (1 - st.coverFrom * 0.6));
      const k = Math.min(1, st.t / span);
      st.cover = st.locked ? 1 : st.coverFrom + (1 - st.coverFrom) * easeInOutCubic(k);
      if (k >= 1) {
        st.phase = 'hold';
        st.t = 0;
        st.cover = 1;
        const cb = st.onCovered;
        st.onCovered = null;
        cb?.();
      }
    } else if (st.phase === 'hold') {
      st.cover = 1;
      if (st.t >= HOLD_S) {
        st.phase = 'reveal';
        st.t = 0;
        st.locked = false;
        sim.config.densityDissipation = 0.55;
      }
    } else if (st.phase === 'reveal') {
      const k = Math.min(1, st.t / REVEAL_S);
      st.cover = 1 - easeInOutSine(k);
      if (k >= 1) {
        finish();
        return;
      }
    }

    fluidBus.cover = st.cover;
    fluidBus.phase = st.phase;
    sim.step(dt);
    render();
    st.raf = requestAnimationFrame(tick);
  };

  const start = (recipe: FluidRecipe, onCovered: (() => void) | null, locked: boolean) => {
    const sim = simRef.current;
    const st = run.current;
    if (!sim) {
      onCovered?.();
      return;
    }
    if (st.phase === 'cover') {
      // Already pouring: retarget the swap to the latest request.
      st.onCovered = onCovered;
      return;
    }
    if (st.phase === 'hold') {
      onCovered?.();
      st.t = 0;
      return;
    }
    const wasIdle = st.phase === 'idle';
    // Reuse the GPU targets: only rebuild them when the window size changed.
    if (sim.resizeCanvas()) sim.initFramebuffers();
    else if (wasIdle) sim.fade(0);
    else sim.fade(0.45, 0.6);
    st.recipe = recipe;
    st.colors = recipe.palette.map(hexToRgb);
    st.ink = hexToRgb(recipe.ink);
    st.rim = hexToRgb(recipe.rim);
    st.emissions = recipe.build(sim.aspect);
    st.emitIdx = 0;
    st.clock = 0;
    st.coverFrom = locked ? 1 : st.cover;
    st.locked = locked;
    st.cover = st.coverFrom;
    st.phase = 'cover';
    fluidBus.phase = 'cover';
    st.t = 0;
    st.onCovered = onCovered;
    sim.config.densityDissipation = 0.12;
    sim.config.curl = recipe.curl * CURL_GAIN;
    if (canvasRef.current) canvasRef.current.style.visibility = 'visible';
    if (wasIdle) {
      st.last = performance.now();
      st.raf = requestAnimationFrame(tick);
    }
  };

  useImperativeHandle(ref, () => ({
    play: (recipe, onCovered) => start(recipe, onCovered, false),
    intro: (recipe) => start(recipe, null, true),
    isReady: () => simRef.current !== null,
  }));

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fluid-transition-canvas"
      style={{ visibility: 'hidden' }}
    />
  );
});

export default FluidTransition;
