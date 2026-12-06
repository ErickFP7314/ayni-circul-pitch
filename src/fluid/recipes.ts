/* ============================================================================
 * AYNI CIRCUL FLUID RECIPES — Navier–Stokes vortex choreography per slide.
 * Palette anchored in Midnight Obsidian (#090E1B), Emerald Glow (#10B981 / #29D89B),
 * Electric Lilac (#8B5CF6 / #9B7CFF), and Solar Amber (#F59E0B) for impact accents.
 * Deterministic timed splats: zero Math.random(), repeatable on every rehearsal.
 * ============================================================================ */

export interface Emission {
  at: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  c: number;
  r: number;
  a: number;
}

export interface FluidRecipe {
  id: string;
  name: string;
  gesture: string;
  palette: string[];
  ink: string;
  rim: string;
  paper: boolean;
  bands: number;
  curl: number;
  bg: { a: string; b: string; glow: string; strength: number };
  build: (aspect: number) => Emission[];
}

const TAU = Math.PI * 2;

class Choreo {
  readonly out: Emission[] = [];
  constructor(readonly A: number) {}

  dot(at: number, x: number, y: number, dx: number, dy: number, c: number, r = 0.01, a = 1): this {
    this.out.push({ at, x, y, dx, dy, c, r, a });
    return this;
  }

  ring(opts: {
    cx?: number;
    cy?: number;
    rad: number;
    n: number;
    t0: number;
    t1: number;
    tangential?: number;
    radial?: number;
    c: number[];
    r?: number;
    a?: number;
    phase?: number;
  }): this {
    const cx = opts.cx ?? 0.5;
    const cy = opts.cy ?? 0.5;
    const tang = opts.tangential ?? 900;
    const radv = opts.radial ?? 260;
    const phase = opts.phase ?? 0;
    for (let i = 0; i < opts.n; i++) {
      const k = opts.n > 1 ? i / (opts.n - 1) : 0;
      const th = phase + k * TAU;
      const x = cx + (Math.cos(th) * opts.rad) / Math.max(1, this.A * 0.65);
      const y = cy + Math.sin(th) * opts.rad;
      const dx = -Math.sin(th) * tang + Math.cos(th) * radv;
      const dy = Math.cos(th) * tang + Math.sin(th) * radv;
      const at = opts.t0 + k * (opts.t1 - opts.t0);
      this.dot(at, x, y, dx, dy, opts.c[i % opts.c.length], opts.r ?? 0.011, opts.a ?? 1);
    }
    return this;
  }

  stream(opts: {
    from: [number, number];
    to: [number, number];
    t0: number;
    t1: number;
    n: number;
    speed: number;
    c: number[];
    r?: number;
    a?: number;
  }): this {
    const [x0, y0] = opts.from;
    const [x1, y1] = opts.to;
    const vx = x1 - x0;
    const vy = y1 - y0;
    const len = Math.hypot(vx, vy) || 1;
    const ux = vx / len;
    const uy = vy / len;
    for (let i = 0; i < opts.n; i++) {
      const k = opts.n > 1 ? i / (opts.n - 1) : 0;
      const x = x0 + vx * k;
      const y = y0 + vy * k;
      const at = opts.t0 + k * (opts.t1 - opts.t0);
      this.dot(at, x, y, ux * opts.speed, uy * opts.speed, opts.c[i % opts.c.length], opts.r ?? 0.012, opts.a ?? 1);
    }
    return this;
  }
}

export const RECIPES: FluidRecipe[] = [
  {
    id: 'vortice-opening',
    name: 'Vórtice Ayni',
    gesture: 'Tres brazos de reciprocidad girando hacia el centro esmeralda.',
    palette: ['#29D89B', '#9B7CFF', '#10B981', '#5E6AD2', '#7AFAD0'],
    ink: '#070B16',
    rim: '#29D89B',
    paper: false,
    bands: 0.72,
    curl: 34,
    bg: { a: '#060A14', b: '#111830', glow: '#10B981', strength: 0.24 },
    build: (A) =>
      new Choreo(A)
        .ring({ rad: 0.28, n: 18, t0: 0, t1: 0.55, tangential: 1150, radial: -240, c: [0, 1, 2, 3, 4], r: 0.012 })
        .ring({ rad: 0.14, n: 12, t0: 0.2, t1: 0.7, tangential: -950, radial: 320, c: [4, 0, 1], r: 0.01 })
        .out,
  },
  {
    id: 'crisis-pulse',
    name: 'Fractura Urbana',
    gesture: 'Corrientes ámbar y violeta cruzando el mapa de los botaderos.',
    palette: ['#F59E0B', '#FF716C', '#8B5CF6', '#10B981', '#C4B5FD'],
    ink: '#090C18',
    rim: '#F59E0B',
    paper: false,
    bands: 0.85,
    curl: 28,
    bg: { a: '#090B16', b: '#1A1328', glow: '#F59E0B', strength: 0.2 },
    build: (A) =>
      new Choreo(A)
        .stream({ from: [0.08, 0.82], to: [0.92, 0.22], t0: 0, t1: 0.5, n: 14, speed: 1200, c: [0, 1, 2], r: 0.013 })
        .stream({ from: [0.92, 0.78], to: [0.12, 0.26], t0: 0.18, t1: 0.65, n: 12, speed: 1100, c: [2, 3, 4], r: 0.011 })
        .out,
  },
  {
    id: 'decision-clarity',
    name: 'Pulso de Decisión',
    gesture: 'Convergencia hacia un foco limpio esmeralda.',
    palette: ['#00E29D', '#29D89B', '#9B7CFF', '#AEFFD5', '#5E6AD2'],
    ink: '#070C18',
    rim: '#00E29D',
    paper: false,
    bands: 0.7,
    curl: 26,
    bg: { a: '#070C17', b: '#0E1C2A', glow: '#00E29D', strength: 0.22 },
    build: (A) =>
      new Choreo(A)
        .stream({ from: [0.1, 0.5], to: [0.88, 0.5], t0: 0, t1: 0.45, n: 14, speed: 1300, c: [0, 1, 2], r: 0.012 })
        .ring({ rad: 0.2, n: 14, t0: 0.25, t1: 0.7, tangential: 880, radial: 300, c: [3, 0, 4], r: 0.01 })
        .out,
  },
  {
    id: 'two-sided-cycle',
    name: 'Ciclo de Reciprocidad',
    gesture: 'Dos arcos complementarios: hogar y comprador cerrando el círculo.',
    palette: ['#10B981', '#8B5CF6', '#29D89B', '#C4B5FD', '#00FEB2'],
    ink: '#080D1B',
    rim: '#8B5CF6',
    paper: false,
    bands: 0.78,
    curl: 32,
    bg: { a: '#080D1B', b: '#131832', glow: '#8B5CF6', strength: 0.24 },
    build: (A) =>
      new Choreo(A)
        .ring({ cx: 0.34, cy: 0.5, rad: 0.22, n: 12, t0: 0, t1: 0.55, tangential: 980, radial: 160, c: [0, 2, 4], r: 0.011 })
        .ring({ cx: 0.66, cy: 0.5, rad: 0.22, n: 12, t0: 0.1, t1: 0.65, tangential: -980, radial: 160, c: [1, 3, 2], r: 0.011 })
        .out,
  },
  {
    id: 'hybrid-rag-flow',
    name: 'Pipeline Determinista',
    gesture: 'Dos flujos paralelos (BM25 + Vectores) fusionados en RRF.',
    palette: ['#9B7CFF', '#29D89B', '#5E6AD2', '#7AFAD0', '#D2C6FF'],
    ink: '#070B16',
    rim: '#9B7CFF',
    paper: false,
    bands: 0.82,
    curl: 24,
    bg: { a: '#070B17', b: '#121530', glow: '#9B7CFF', strength: 0.22 },
    build: (A) =>
      new Choreo(A)
        .stream({ from: [0.06, 0.72], to: [0.55, 0.52], t0: 0, t1: 0.4, n: 10, speed: 1250, c: [0, 2, 4], r: 0.011 })
        .stream({ from: [0.06, 0.28], to: [0.55, 0.48], t0: 0, t1: 0.4, n: 10, speed: 1250, c: [1, 3, 1], r: 0.011 })
        .stream({ from: [0.54, 0.5], to: [0.94, 0.5], t0: 0.35, t1: 0.7, n: 10, speed: 1450, c: [1, 0, 3], r: 0.013 })
        .out,
  },
  {
    id: 'evidence-surge',
    name: 'Salto de Precisión',
    gesture: 'Impulso ascendente celebrando el 100% de exactitud en R2.',
    palette: ['#00FEB2', '#10B981', '#8B5CF6', '#7AFAD0', '#C4B5FD'],
    ink: '#060C16',
    rim: '#00FEB2',
    paper: false,
    bands: 0.75,
    curl: 30,
    bg: { a: '#060C16', b: '#0E2028', glow: '#10B981', strength: 0.25 },
    build: (A) =>
      new Choreo(A)
        .stream({ from: [0.22, 0.14], to: [0.28, 0.88], t0: 0, t1: 0.45, n: 10, speed: 1350, c: [2, 4], r: 0.011 })
        .stream({ from: [0.5, 0.12], to: [0.52, 0.9], t0: 0.1, t1: 0.55, n: 12, speed: 1450, c: [0, 1, 3], r: 0.013 })
        .stream({ from: [0.78, 0.14], to: [0.74, 0.88], t0: 0.2, t1: 0.65, n: 10, speed: 1350, c: [0, 3, 2], r: 0.012 })
        .out,
  },
  {
    id: 'ethics-shield',
    name: 'Escudo Ético',
    gesture: 'Anillo protector concéntrico: privacidad y trazabilidad.',
    palette: ['#29D89B', '#8B5CF6', '#F59E0B', '#7AFAD0', '#9B7CFF'],
    ink: '#090E1B',
    rim: '#29D89B',
    paper: false,
    bands: 0.7,
    curl: 25,
    bg: { a: '#090E1B', b: '#131D2D', glow: '#29D89B', strength: 0.2 },
    build: (A) =>
      new Choreo(A)
        .ring({ rad: 0.3, n: 18, t0: 0, t1: 0.6, tangential: 760, radial: 120, c: [0, 1, 3, 4], r: 0.011 })
        .out,
  },
  {
    id: 'sustainable-scale',
    name: 'Escala Sostenible',
    gesture: 'Expansión diagonal de 2–3 acopiadoras al ecosistema entero.',
    palette: ['#10B981', '#9B7CFF', '#00E29D', '#D2C6FF', '#F59E0B'],
    ink: '#080C18',
    rim: '#9B7CFF',
    paper: false,
    bands: 0.76,
    curl: 28,
    bg: { a: '#080C18', b: '#161731', glow: '#8B5CF6', strength: 0.22 },
    build: (A) =>
      new Choreo(A)
        .stream({ from: [0.1, 0.18], to: [0.9, 0.84], t0: 0, t1: 0.6, n: 16, speed: 1350, c: [0, 1, 2, 3], r: 0.012 })
        .out,
  },
  {
    id: 'live-demo-portal',
    name: 'Portal en Vivo',
    gesture: 'Doble vórtice de lanzamiento hacia la demostración real.',
    palette: ['#00FEB2', '#29D89B', '#9B7CFF', '#8B5CF6', '#7AFAD0'],
    ink: '#060A14',
    rim: '#00FEB2',
    paper: false,
    bands: 0.7,
    curl: 38,
    bg: { a: '#050A14', b: '#101F2E', glow: '#00FEB2', strength: 0.28 },
    build: (A) =>
      new Choreo(A)
        .ring({ rad: 0.34, n: 20, t0: 0, t1: 0.55, tangential: 1250, radial: -280, c: [0, 2, 1, 3, 4], r: 0.013 })
        .ring({ rad: 0.16, n: 12, t0: 0.2, t1: 0.7, tangential: -1050, radial: 380, c: [4, 0, 2], r: 0.011 })
        .out,
  },
];
