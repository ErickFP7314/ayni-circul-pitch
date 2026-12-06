import React, { useEffect, useRef, useState } from 'react';
import { FluidSim, GLProgram, hexToRgb, RGB } from '../fluid/FluidSim';
import { BACKGROUND_DISPLAY } from '../fluid/shaders';
import { RECIPES } from '../fluid/recipes';
import type { Emission } from '../fluid/recipes';
import { AmbientWaveCanvas } from './AmbientWaveCanvas';
import { fluidBus } from '../fluid/bus';

/* ============================================================================
 * FluidBackground — living marbled backdrop behind every slide.
 *  · Dark slides: luminous night pigments · Light slides: ink on cream paper
 *  · Ambient drops on a 2-beat grid, pointer trails, and an echo of the
 *    slide's transition gesture right after each slide change.
 *
 * Performance budget (it must coexist with the Docker stack + live demo):
 *  · internal resolution 50 % (soft paint, upscaled by the browser)
 *  · light sim (96 cells, 448 dye, 8 pressure iterations)
 *  · throttled to 30 fps, adaptive down to 20 → 12 fps when the machine is
 *    busy, and back up when it recovers
 *  · frozen (zero GPU work) while the transition paint covers it, while the
 *    overview / moodboard are open, in lite mode, or when the tab is hidden
 * Falls back to the original 2D PsychedelicWaveCanvas without WebGL2.
 * ============================================================================ */

interface FluidBackgroundProps {
  slideIndex: number;
  totalSlides: number;
  isLight: boolean;
  /** Freeze the simulation (the last frame stays on screen). */
  paused: boolean;
}

const BEAT_S = 0.625;
const FPS_LEVELS = [30, 20, 12];
const GL_CACHE = new WeakMap<HTMLCanvasElement, { sim: FluidSim; program: GLProgram }>();

function mixRgb(a: RGB, b: RGB, k: number): RGB {
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}

export const FluidBackground: React.FC<FluidBackgroundProps> = ({ slideIndex, totalSlides, isLight, paused }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [failed, setFailed] = useState(false);
  const isLightRef = useRef(isLight);
  isLightRef.current = isLight;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const slideRef = useRef(slideIndex);
  const echoRef = useRef<{ list: Emission[]; idx: number; clock: number }>({ list: [], idx: 0, clock: 0 });
  const colorsRef = useRef<{ a: RGB; b: RGB; glow: RGB; palette: RGB[] }>({
    a: [0, 0, 0],
    b: [0, 0, 0],
    glow: [0, 0, 0],
    palette: [[1, 1, 1]],
  });
  const targetRef = useRef(colorsRef.current);

  // Palette + echo of the transition gesture whenever the slide changes
  useEffect(() => {
    slideRef.current = slideIndex;
    const recipe = RECIPES[slideIndex % RECIPES.length];
    targetRef.current = {
      a: hexToRgb(recipe.bg.a),
      b: hexToRgb(recipe.bg.b),
      glow: hexToRgb(recipe.bg.glow),
      palette: recipe.palette.map(hexToRgb),
    };
    const entry = canvasRef.current ? GL_CACHE.get(canvasRef.current) : undefined;
    if (entry) {
      entry.sim.fade(0.35, 0.5);
      // Lighter echo: only the first part of the gesture, every other splat.
      echoRef.current = {
        list: recipe
          .build(entry.sim.aspect)
          .filter((e, i) => e.at < 0.6 && i % 2 === 0)
          .map((e) => ({ ...e, dx: e.dx * 0.4, dy: e.dy * 0.4, a: e.a * (recipe.paper ? 0.3 : 0.14) })),
        idx: 0,
        clock: 0,
      };
    }
  }, [slideIndex]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    let entry = GL_CACHE.get(canvas);
    if (!entry) {
      const sim = FluidSim.create(
        canvas,
        {
          simResolution: 96,
          dyeResolution: 448,
          densityDissipation: 0.5,
          velocityDissipation: 0.32,
          pressure: 0.8,
          pressureIterations: 8,
          curl: 22,
          dprCap: 1,
          renderScale: 0.5,
        },
        false,
      );
      if (!sim) {
        setFailed(true);
        return undefined;
      }
      try {
        entry = { sim, program: sim.createDisplayProgram(BACKGROUND_DISPLAY) };
      } catch (error) {
        console.warn('[FluidBackground] display shader failed', error);
        setFailed(true);
        return undefined;
      }
      GL_CACHE.set(canvas, entry);
    }
    const { sim, program } = entry;
    colorsRef.current = { ...targetRef.current };

    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let time = 0;
    let ambientClock = 0;
    let ambientCount = 0;
    let drawnOnce = false;
    // Adaptive throttle driven by the page's real frame interval.
    let level = 0;
    let avgFrame = 1 / 60;
    let judgeClock = 0;
    const pointer = { x: 0.5, y: 0.5, dx: 0, dy: 0, moved: false, hue: 0 };

    const onPointerMove = (event: PointerEvent) => {
      const x = event.clientX / Math.max(1, window.innerWidth);
      const y = 1 - event.clientY / Math.max(1, window.innerHeight);
      pointer.dx += x - pointer.x;
      pointer.dy += y - pointer.y;
      pointer.x = x;
      pointer.y = y;
      pointer.moved = true;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const update = (dt: number) => {
      time += dt;
      if (sim.resizeCanvas()) sim.initFramebuffers();

      // Ease the palette toward the current slide
      const cur = colorsRef.current;
      const tgt = targetRef.current;
      const k = 1 - Math.exp(-dt * 5);
      colorsRef.current = {
        a: mixRgb(cur.a, tgt.a, k),
        b: mixRgb(cur.b, tgt.b, k),
        glow: mixRgb(cur.glow, tgt.glow, k),
        palette: tgt.palette,
      };
      const pal = tgt.palette;

      const echo = echoRef.current;
      echo.clock += dt;
      while (echo.idx < echo.list.length && echo.list[echo.idx].at <= echo.clock) {
        const e = echo.list[echo.idx++];
        sim.splat(e.x, e.y, e.dx, e.dy, pal[e.c % pal.length], e.r * 0.6, e.a);
      }

      // Ambient drops on the beat grid, biased toward the frame edges
      ambientClock += dt;
      if (ambientClock >= BEAT_S * 2) {
        ambientClock = 0;
        ambientCount++;
        const seed = (slideRef.current + 1) * 7919 + ambientCount * 104729;
        const r1 = ((seed * 9301 + 49297) % 233280) / 233280;
        const r2 = ((seed * 4271 + 7121) % 199933) / 199933;
        const th = r1 * Math.PI * 2;
        const rad = 0.32 + r2 * 0.16;
        const x = 0.5 + (Math.cos(th) * rad) / Math.max(1, sim.aspect * 0.6);
        const y = 0.5 + Math.sin(th) * rad;
        const swirl = 380 + r2 * 260;
        sim.splat(x, y, -Math.sin(th) * swirl, Math.cos(th) * swirl, pal[ambientCount % pal.length], 0.005, 0.2);
      }

      // Pointer paints thin trails
      if (pointer.moved) {
        pointer.moved = false;
        const c = pal[Math.floor(pointer.hue) % pal.length];
        pointer.hue += 0.08;
        const amt = isLightRef.current ? 0.05 : 0.07;
        sim.splat(pointer.x, pointer.y, pointer.dx * 4200, pointer.dy * 4200, c, 0.0022, amt);
        pointer.dx = 0;
        pointer.dy = 0;
      }

      sim.step(Math.min(dt, 1 / 20));

      const gl = sim.gl;
      program.bind();
      gl.uniform1i(program.uniforms.uDye, sim.bindDye(0));
      const [tx, ty] = sim.dyeTexelSize;
      gl.uniform2f(program.uniforms.uDyeTexel, tx, ty);
      gl.uniform2f(program.uniforms.uRes, sim.canvas.width, sim.canvas.height);
      gl.uniform1f(program.uniforms.uTime, time);
      const col = colorsRef.current;
      gl.uniform3f(program.uniforms.uBaseA, col.a[0], col.a[1], col.a[2]);
      gl.uniform3f(program.uniforms.uBaseB, col.b[0], col.b[1], col.b[2]);
      gl.uniform3f(program.uniforms.uGlow, col.glow[0], col.glow[1], col.glow[2]);
      const recipe = RECIPES[slideRef.current % RECIPES.length];
      gl.uniform1f(program.uniforms.uPaper, recipe.paper ? 1 : 0);
      gl.uniform1f(program.uniforms.uStrength, recipe.bg.strength);
      gl.uniform1f(program.uniforms.uBands, recipe.bands);
      sim.blit(null);
      drawnOnce = true;
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const real = Math.min(0.25, Math.max(0, (now - last) / 1000));
      last = now;

      // Frozen states cost no GPU work: the last drawn frame stays on screen.
      const covered = fluidBus.phase === 'cover' || fluidBus.phase === 'hold';
      if (drawnOnce && (pausedRef.current || covered || document.hidden)) {
        acc = 0;
        return;
      }

      // Adaptive quality: page below ~40 fps → step down; above ~55 → step up.
      avgFrame = avgFrame * 0.92 + real * 0.08;
      judgeClock += real;
      if (judgeClock > 2) {
        judgeClock = 0;
        if (avgFrame > 1 / 40 && level < FPS_LEVELS.length - 1) level++;
        else if (avgFrame < 1 / 55 && level > 0) level--;
      }

      acc += real;
      if (acc + 0.004 < 1 / FPS_LEVELS[level]) return;
      const dt = Math.min(acc, 0.1);
      acc = 0;
      update(dt);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  if (failed) {
    return <AmbientWaveCanvas slideIndex={slideIndex} totalSlides={totalSlides} isLight={isLight} />;
  }

  return <canvas ref={canvasRef} aria-hidden="true" className="fluid-background-canvas" />;
};

export default FluidBackground;
