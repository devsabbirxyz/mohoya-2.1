import React, { useCallback, useEffect, useRef } from 'react';
import { contentConfig } from '../content.config';
import { SafeImage } from './SafeImage';

interface TrailDot {
  x: number;
  y: number;
  createdAt: number;
  radius: number;
}

const TRAIL_HOLD_MS = 350;
const TRAIL_FADE_MS = 1650;
const TRAIL_TOTAL_MS = TRAIL_HOLD_MS + TRAIL_FADE_MS;

export const BrushRevealSection: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const offscreenRef = useRef<HTMLCanvasElement | null>(null);
  const trailRef = useRef<TrailDot[]>([]);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const rafRef = useRef<number | null>(null);
  const sizeRef = useRef<{ w: number; h: number; dpr: number }>({ w: 0, h: 0, dpr: 1 });

  const renderBuffer = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.floor(rect.width * dpr);
    const ph = Math.floor(rect.height * dpr);

    canvas.width = pw;
    canvas.height = ph;
    sizeRef.current = { w: rect.width, h: rect.height, dpr };

    const off = document.createElement('canvas');
    off.width = pw;
    off.height = ph;
    const octx = off.getContext('2d');
    if (!octx) return;

    octx.setTransform(dpr, 0, 0, dpr, 0, 0);
    octx.fillStyle = '#F6F2E9';
    octx.fillRect(0, 0, rect.width, rect.height);

    // Subtle 4% linen grid
    octx.strokeStyle = 'rgba(59, 43, 32, 0.04)';
    octx.lineWidth = 1;
    for (let x = 0; x < rect.width; x += 7) {
      octx.beginPath();
      octx.moveTo(x + 0.5, 0);
      octx.lineTo(x + 0.5, rect.height);
      octx.stroke();
    }
    for (let y = 0; y < rect.height; y += 7) {
      octx.beginPath();
      octx.moveTo(0, y + 0.5);
      octx.lineTo(rect.width, y + 0.5);
      octx.stroke();
    }

    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const isSmall = rect.width < 640;

    octx.textAlign = 'center';
    octx.textBaseline = 'middle';

    octx.fillStyle = '#7A7267';
    octx.font = `italic ${isSmall ? 20 : 26}px "Newsreader", Georgia, serif`;
    octx.fillText('Wishing you the best day', cx, cy - (isSmall ? 56 : 86));

    octx.fillStyle = '#111111';
    const headlineSize = Math.max(42, Math.min(112, rect.width * 0.088));
    octx.font = `600 ${headlineSize}px "Fraunces", Georgia, serif`;
    octx.fillText('Happy Birthday', cx, cy);

    octx.fillStyle = '#5E5A54';
    octx.font = `italic ${isSmall ? 13 : 16}px "Newsreader", Georgia, serif`;
    octx.fillText(
      'To the most beautiful soul, may your year ahead shine as brightly as your smile.',
      cx,
      cy + (isSmall ? 56 : 84),
      rect.width * 0.86
    );

    offscreenRef.current = off;

    // Initial full paint
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(off, 0, 0);
    }
  }, []);

  const startLoop = useCallback(() => {
    if (rafRef.current !== null) return;

    const tick = (now: number) => {
      const canvas = canvasRef.current;
      const off = offscreenRef.current;
      if (!canvas || !off) {
        rafRef.current = null;
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        rafRef.current = null;
        return;
      }

      // Prune expired dots so spots the mouse left smoothly recover & close back up
      trailRef.current = trailRef.current.filter(
        (dot) => now - dot.createdAt < TRAIL_TOTAL_MS
      );

      // Draw crisp cream+text cover
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(off, 0, 0);

      // Punch out active self-healing brush trail
      const { dpr } = sizeRef.current;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'destination-out';

      for (let i = 0; i < trailRef.current.length; i += 1) {
        const dot = trailRef.current[i];
        const age = now - dot.createdAt;
        const fadeT =
          age <= TRAIL_HOLD_MS
            ? 1
            : Math.max(0, 1 - (age - TRAIL_HOLD_MS) / TRAIL_FADE_MS);
        // Smooth ease-out fade back to covered state
        const alpha = fadeT * fadeT * (3 - 2 * fadeT);
        if (alpha <= 0.01) continue;

        const r = dot.radius * (0.72 + 0.28 * alpha);
        const grad = ctx.createRadialGradient(dot.x, dot.y, r * 0.38, dot.x, dot.y, r);
        grad.addColorStop(0, `rgba(0,0,0,${alpha.toFixed(3)})`);
        grad.addColorStop(0.7, `rgba(0,0,0,${(alpha * 0.88).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(0,0,0,0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (trailRef.current.length > 0) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        await document.fonts.ready;
      } catch {
        // ignore
      }
      if (active) renderBuffer();
    };
    init();

    const observer = new ResizeObserver(() => {
      renderBuffer();
    });
    if (containerRef.current) observer.observe(containerRef.current);

    return () => {
      active = false;
      observer.disconnect();
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [renderBuffer]);

  const addBrushStroke = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const radius = rect.width < 640 ? 52 : 76;
    const now = performance.now();

    const prev = lastPointRef.current;
    if (prev) {
      const dist = Math.hypot(x - prev.x, y - prev.y);
      const steps = Math.max(1, Math.min(12, Math.ceil(dist / 14)));
      for (let i = 1; i <= steps; i += 1) {
        const t = i / steps;
        trailRef.current.push({
          x: prev.x + (x - prev.x) * t,
          y: prev.y + (y - prev.y) * t,
          createdAt: now,
          radius,
        });
      }
    } else {
      trailRef.current.push({ x, y, createdAt: now, radius });
    }

    // Cap array size cleanly
    if (trailRef.current.length > 260) {
      trailRef.current.splice(0, trailRef.current.length - 260);
    }

    lastPointRef.current = { x, y };
    startLoop();
  };

  return (
    <section
      ref={containerRef}
      aria-label="Interactive self-healing brush birthday reveal"
      onPointerDown={(e) => addBrushStroke(e.clientX, e.clientY)}
      onPointerMove={(e) => addBrushStroke(e.clientX, e.clientY)}
      onPointerLeave={() => {
        lastPointRef.current = null;
      }}
      className="relative h-[86dvh] sm:h-[94dvh] w-full overflow-hidden select-none bg-[#1c1613] touch-pan-y"
    >
      {/* Revealed full-bleed photograph underneath ("Wishing you the best day / Happy Birthday") */}
      <SafeImage
        src={contentConfig.brushRevealPhoto}
        alt="Mohuya birthday surprise portrait"
        className="w-full h-full object-cover object-[50%_20%]"
      />

      {/* Top cream + typography canvas that clears under cursor and self-heals behind */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full z-10 cursor-crosshair"
      />

      <div className="pointer-events-none absolute inset-x-4 bottom-16 sm:bottom-5 z-20 flex items-center justify-center">
        <span className="px-3.5 py-1.5 rounded-full bg-black/35 backdrop-blur-sm text-[10.5px] sm:text-[11px] font-medium tracking-wide text-white/95 text-center">
          Swipe or move across to reveal — fades back gently
        </span>
      </div>
    </section>
  );
};
