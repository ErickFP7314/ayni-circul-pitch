import React, { useEffect, useRef } from 'react';

interface AmbientWaveCanvasProps {
  slideIndex: number;
  totalSlides: number;
  isLight: boolean;
}

/** Lightweight 2D fallback canvas when WebGL2 is unavailable or FX is off. */
export const AmbientWaveCanvas: React.FC<AmbientWaveCanvasProps> = ({ slideIndex, isLight }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let t = slideIndex * 1.1;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      t += 0.008;
      const { width: w, height: h } = canvas;
      ctx.clearRect(0, 0, w, h);

      const g = ctx.createLinearGradient(0, 0, w, h);
      if (isLight) {
        g.addColorStop(0, '#F5F7FB');
        g.addColorStop(1, '#E7EDF6');
      } else {
        g.addColorStop(0, '#070B16');
        g.addColorStop(1, '#10182E');
      }
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      const waves = isLight
        ? ['rgba(16,185,129,0.11)', 'rgba(139,92,246,0.09)']
        : ['rgba(41,216,155,0.14)', 'rgba(155,124,255,0.12)'];

      waves.forEach((color, idx) => {
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 24) {
          const y = h * (0.62 + idx * 0.12) + Math.sin(x * 0.004 + t + idx * 2) * 38;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
      });

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [slideIndex, isLight]);

  return <canvas ref={canvasRef} aria-hidden="true" className="fluid-background-canvas" />;
};
