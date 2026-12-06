import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Droplets,
  Grid2X2,
  Maximize2,
  Minimize2,
  NotebookPen,
  Palette,
  Pause,
  Play,
  RotateCcw,
  X,
} from 'lucide-react';
import { DECK_STYLES, SLIDES_META } from './data/slidesMeta';
import { FluidBackground } from './components/FluidBackground';
import { FluidTransition } from './components/FluidTransition';
import type { FluidTransitionHandle } from './components/FluidTransition';
import { RECIPES } from './fluid/recipes';
import type { DeckStyleId } from './types/slide';
import { Slide01Opening, Slide02Problem, Slide03Decision } from './slides/SlidesAct1';
import { Slide04BusinessLogic, Slide05Architecture, Slide06Evidence } from './slides/SlidesAct2';
import { Slide07EthicsImpact, Slide08BusinessModel, Slide09LiveDemo } from './slides/SlidesAct3';

const SLIDE_COMPONENTS: React.FC[] = [
  Slide01Opening,
  Slide02Problem,
  Slide03Decision,
  Slide04BusinessLogic,
  Slide05Architecture,
  Slide06Evidence,
  Slide07EthicsImpact,
  Slide08BusinessModel,
  Slide09LiveDemo,
];

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

function getInitialSlide(): number {
  const hash = window.location.hash.replace('#', '');
  const parsed = Number.parseInt(hash, 10);
  if (Number.isFinite(parsed) && parsed >= 1 && parsed <= SLIDES_META.length) {
    return parsed - 1;
  }
  return 0;
}

function formatTime(totalSeconds: number): string {
  const neg = totalSeconds < 0;
  const abs = Math.abs(totalSeconds);
  const m = Math.floor(abs / 60);
  const s = abs % 60;
  return `${neg ? '-' : ''}${m}:${String(s).padStart(2, '0')}`;
}

export const App: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState<number>(getInitialSlide);
  const [direction, setDirection] = useState<number>(1);
  const [styleId, setStyleId] = useState<DeckStyleId>('ayni-noir');
  const [showNotes, setShowNotes] = useState<boolean>(false);
  const [showOverview, setShowOverview] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [fxEnabled, setFxEnabled] = useState<boolean>(() => !prefersReducedMotion());

  // Built-in 3:00 Pitch / 1:00 Demo countdown timer
  const [timerMode, setTimerMode] = useState<'pitch' | 'demo'>('pitch');
  const [secondsLeft, setSecondsLeft] = useState<number>(180);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  const transitionRef = useRef<FluidTransitionHandle | null>(null);
  const pendingRef = useRef<number | null>(null);
  const currentRef = useRef<number>(currentIndex);
  currentRef.current = currentIndex;

  const total = SLIDES_META.length;
  const meta = SLIDES_META[currentIndex];
  const ActiveSlide = SLIDE_COMPONENTS[currentIndex];
  const stylePreset = DECK_STYLES.find((s) => s.id === styleId) ?? DECK_STYLES[0];

  const commitSlide = useCallback((index: number) => {
    setDirection(index > currentRef.current ? 1 : -1);
    setCurrentIndex(index);
    window.history.replaceState(null, '', `#${String(index + 1).padStart(2, '0')}`);
  }, []);

  const goToSlide = useCallback(
    (nextIndex: number, instant = false) => {
      const clamped = Math.max(0, Math.min(total - 1, nextIndex));
      const base = pendingRef.current ?? currentRef.current;
      if (clamped === base) return;
      const fx = transitionRef.current;
      if (!fxEnabled || stylePreset.isLight || instant || !fx || !fx.isReady()) {
        pendingRef.current = null;
        commitSlide(clamped);
        return;
      }
      pendingRef.current = clamped;
      fx.play(RECIPES[clamped % RECIPES.length], () => {
        const target = pendingRef.current ?? clamped;
        pendingRef.current = null;
        commitSlide(target);
      });
    },
    [commitSlide, fxEnabled, stylePreset.isLight, total],
  );

  const cycleStyle = useCallback(() => {
    setStyleId((prev) => {
      const idx = DECK_STYLES.findIndex((s) => s.id === prev);
      return DECK_STYLES[(idx + 1) % DECK_STYLES.length].id;
    });
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  const switchTimerPreset = useCallback(() => {
    const next = timerMode === 'pitch' ? 'demo' : 'pitch';
    setTimerMode(next);
    setSecondsLeft(next === 'pitch' ? 180 : 60);
    setTimerRunning(false);
  }, [timerMode]);

  useEffect(() => {
    if (!timerRunning) return undefined;
    const id = window.setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        goToSlide(currentRef.current + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        goToSlide(currentRef.current - 1);
      } else if (e.key === 'n' || e.key === 'N') {
        setShowNotes((v) => !v);
      } else if (e.key === 'o' || e.key === 'O') {
        setShowOverview((v) => !v);
      } else if (e.key === 'f' || e.key === 'F') {
        toggleFullscreen();
      } else if (e.key === 's' || e.key === 'S') {
        cycleStyle();
      } else if (e.key === 'w' || e.key === 'W') {
        setFxEnabled((v) => !v);
      } else if (e.key === 't' || e.key === 'T') {
        setTimerRunning((v) => !v);
      } else if (e.key === 'Escape') {
        setShowOverview(false);
        setShowNotes(false);
      } else if (e.key >= '1' && e.key <= '9') {
        const idx = Number(e.key) - 1;
        if (idx < total) goToSlide(idx);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cycleStyle, goToSlide, toggleFullscreen, total]);

  const timerClass = secondsLeft <= 0 ? 'over' : secondsLeft <= 30 ? 'warn' : '';

  return (
    <div className={`deck-root style-${styleId}`}>
      {fxEnabled && (
        <FluidBackground
          slideIndex={currentIndex}
          totalSlides={total}
          isLight={stylePreset.isLight}
          paused={showOverview}
        />
      )}
      <div className="deck-backdrop-overlay" aria-hidden="true" />
      <FluidTransition ref={transitionRef} />

      {/* Topbar with circle-only Vórtice de Valor emblem */}
      <header className="deck-topbar">
        <div className="topbar-brand">
          <img
            src={`${import.meta.env.BASE_URL}brand/ayni-circul-mark.svg`}
            alt="Ayni Circul"
            width={30}
            height={30}
            style={{ display: 'block', flexShrink: 0 }}
          />
          <span className="topbar-brand-title">AYNI CIRCUL</span>
          <span className="topbar-divider" />
          <span className="topbar-section">
            {meta.number} / 0{total} · {meta.section}
          </span>
        </div>

        <div className="topbar-controls">
          <button
            type="button"
            className={`timer-pill ${timerClass}`}
            onClick={() => setTimerRunning((v) => !v)}
            title="Iniciar / Pausar cronómetro (T)"
          >
            <Clock size={13} />
            <span>{timerMode === 'pitch' ? 'PITCH' : 'DEMO'}</span>
            <strong>{formatTime(secondsLeft)}</strong>
            {timerRunning ? <Pause size={12} /> : <Play size={12} />}
          </button>

          <button
            type="button"
            className="ctrl-btn"
            onClick={switchTimerPreset}
            title="Cambiar entre 3:00 Pitch y 1:00 Demo"
          >
            <RotateCcw size={13} />
            <span>{timerMode === 'pitch' ? '1:00' : '3:00'}</span>
          </button>

          <button
            type="button"
            className="ctrl-btn"
            onClick={cycleStyle}
            title="Cambiar estilo visual (S)"
          >
            <Palette size={13} />
            <span>{stylePreset.name}</span>
          </button>

          <button
            type="button"
            className={`ctrl-btn ${fxEnabled ? 'active' : ''}`}
            onClick={() => setFxEnabled((v) => !v)}
            title="Fluido WebGL (W)"
          >
            <Droplets size={13} />
            <span>FX</span>
          </button>

          <button
            type="button"
            className={`ctrl-btn ${showNotes ? 'active' : ''}`}
            onClick={() => setShowNotes((v) => !v)}
            title="Guion y ritmo del presentador (N)"
          >
            <NotebookPen size={13} />
            <span>Guion</span>
          </button>

          <button
            type="button"
            className={`ctrl-btn ${showOverview ? 'active' : ''}`}
            onClick={() => setShowOverview((v) => !v)}
            title="Vista general (O)"
          >
            <Grid2X2 size={13} />
          </button>

          <button
            type="button"
            className="ctrl-btn"
            onClick={toggleFullscreen}
            title="Pantalla completa (F)"
          >
            {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
          </button>
        </div>
      </header>

      {/* Main Stage */}
      <main className="deck-stage">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={meta.id}
            initial={{ opacity: 0, x: direction * 26 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -26 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            style={{ width: '100%' }}
          >
            <ActiveSlide />
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="deck-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="mono-badge emerald">{meta.badge}</span>
          <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            → avanzar · N guion · S estilo · T timer · O vista · F fullscreen
          </span>
        </div>

        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${((currentIndex + 1) / total) * 100}%` }} />
        </div>

        <div className="nav-controls">
          <button
            type="button"
            className="ctrl-btn"
            onClick={() => goToSlide(currentIndex - 1)}
            disabled={currentIndex === 0}
          >
            <ChevronLeft size={15} />
          </button>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', minWidth: 46, textAlign: 'center' }}>
            {currentIndex + 1} / {total}
          </span>
          <button
            type="button"
            className="ctrl-btn"
            onClick={() => goToSlide(currentIndex + 1)}
            disabled={currentIndex === total - 1}
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </footer>

      {/* Speaker Notes & Rhetorical Cues Drawer */}
      <AnimatePresence>
        {showNotes && (
          <motion.aside
            className="notes-drawer"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.24 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="mono-badge emerald">
                GUION · {meta.speakerCue.timeRange} ({meta.durationHint})
              </span>
              <button type="button" className="ctrl-btn" onClick={() => setShowNotes(false)}>
                <X size={14} />
              </button>
            </div>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {meta.speakerCue.devices.map((d) => (
                <span key={d} className="mono-badge lilac">
                  {d}
                </span>
              ))}
            </div>

            <div className="card" style={{ padding: '10px 12px', gap: 4 }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--accent-emerald)' }}>
                RITMO: {meta.speakerCue.pace}
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                <strong>Tono:</strong> {meta.speakerCue.tone}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {meta.speakerCue.talkingPoints.map((pt, i) => (
                <p key={i} style={{ margin: 0, fontSize: '0.92rem', lineHeight: 1.55 }}>
                  {pt}
                </p>
              ))}
            </div>

            <div className="card card-amber" style={{ padding: '10px 12px', fontSize: '0.82rem' }}>
              <strong>Dirección escénica:</strong> {meta.speakerCue.deliveryNote}
            </div>

            <div style={{ fontSize: '0.82rem', color: 'var(--accent-emerald)', fontStyle: 'italic' }}>
              <strong>Transición →</strong> {meta.speakerCue.transition}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Overview Modal */}
      <AnimatePresence>
        {showOverview && (
          <motion.div
            className="overview-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ margin: 0, fontFamily: 'var(--font-headline)', fontSize: '1.6rem', color: '#EEF1FC' }}>
                  AYNI CIRCUL — Mapa de Pitch (3 min + 1 min Demo)
                </h3>
                <p style={{ margin: '4px 0 0', color: '#A6AEC7', fontSize: '0.88rem' }}>
                  Haz clic en cualquier diapositiva para saltar directo.
                </p>
              </div>
              <button type="button" className="ctrl-btn" onClick={() => setShowOverview(false)}>
                <X size={15} /> Cerrar
              </button>
            </div>
            <div className="overview-grid">
              {SLIDES_META.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  className={`overview-card ${idx === currentIndex ? 'current' : ''}`}
                  onClick={() => {
                    setShowOverview(false);
                    goToSlide(idx, true);
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="mono-badge emerald">{s.number} · {s.durationHint}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: '#9B7CFF' }}>
                      {s.speakerCue.timeRange}
                    </span>
                  </div>
                  <strong style={{ fontSize: '1rem', marginTop: 4 }}>{s.title}</strong>
                  <span style={{ fontSize: '0.8rem', color: '#A6AEC7', lineHeight: 1.4 }}>
                    {s.section}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
