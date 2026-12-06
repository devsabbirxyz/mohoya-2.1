import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import { contentConfig } from '../content.config';
import { getPreloadedVideoUrl, preloadVideoBlob } from '../utils/imagePreloader';

interface CakeBlowScreenProps {
  onNext: () => void;
}

type CakePhase = 'playing' | 'done';

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
}

const CONFETTI_COLORS = [
  '#F59E0B',
  '#FDE68A',
  '#FB7185',
  '#F9A8D4',
  '#FBBF24',
  '#FFF7ED',
  '#E8891A',
];

const AMBIENT_SPARKS = [
  { left: '8%', top: '18%', size: 5, delay: 0, dur: 4.4 },
  { left: '16%', top: '76%', size: 4, delay: 1.1, dur: 5.2 },
  { left: '84%', top: '22%', size: 6, delay: 0.6, dur: 4.8 },
  { left: '91%', top: '68%', size: 4, delay: 1.8, dur: 5.5 },
  { left: '26%', top: '12%', size: 3, delay: 0.3, dur: 4.1 },
  { left: '72%', top: '84%', size: 5, delay: 1.4, dur: 4.9 },
];

export const CakeBlowScreen: React.FC<CakeBlowScreenProps> = ({ onNext }) => {
  const prefersReduced = Boolean(useReducedMotion());
  const cfg = contentConfig.cakeScreen;
  const maxClipSec = cfg.clipDurationSec; // strictly first 5 seconds

  const [phase, setPhase] = useState<CakePhase>('playing');
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [videoSrc, setVideoSrc] = useState<string>(() => getPreloadedVideoUrl(cfg.videoSrc));
  const [isBuffering, setIsBuffering] = useState<boolean>(
    () => getPreloadedVideoUrl(cfg.videoSrc) === cfg.videoSrc
  );

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef<CakePhase>('playing');
  const isMutedRef = useRef<boolean>(false);
  const rafPlaybackRef = useRef<number | null>(null);
  const rafConfettiRef = useRef<number | null>(null);
  const confettiFiredRef = useRef<boolean>(false);
  const particlesRef = useRef<ConfettiPiece[]>([]);
  const playStartWallRef = useRef<number>(0);
  const hasPlayedFrameRef = useRef<boolean>(false);

  // If the preloaded RAM blob wasn't finished yet when mounted, swap seamlessly if not started
  useEffect(() => {
    let active = true;
    if (videoSrc === cfg.videoSrc) {
      void preloadVideoBlob(cfg.videoSrc).then((resolved) => {
        if (active && resolved !== cfg.videoSrc && !hasPlayedFrameRef.current) {
          setVideoSrc(resolved);
        }
      });
    }
    return () => {
      active = false;
    };
  }, [cfg.videoSrc, videoSrc]);

  const launchConfetti = useCallback(() => {
    if (prefersReduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;

    const spawned: ConfettiPiece[] = [];
    // Launch twin celebratory bursts from left & right sides so her face stays 100% clear
    for (let i = 0; i < 72; i += 1) {
      const fromLeft = i % 2 === 0;
      const originX = fromLeft ? w * 0.12 : w * 0.88;
      const originY = h * 0.62 + (Math.random() - 0.5) * 90;
      const baseAngle = fromLeft ? -Math.PI * 0.34 : -Math.PI * 0.66;
      const angle = baseAngle + (Math.random() - 0.5) * 0.55;
      const speed = 260 + Math.random() * 320;
      spawned.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 6 + Math.random() * 6,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 7,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        alpha: 1,
        life: 0,
        maxLife: 1.9 + Math.random() * 0.8,
      });
    }
    particlesRef.current = spawned;

    if (rafConfettiRef.current !== null) {
      cancelAnimationFrame(rafConfettiRef.current);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let lastNow = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      let alive = 0;
      for (const p of particlesRef.current) {
        p.life += dt;
        if (p.life >= p.maxLife) continue;
        alive += 1;
        p.vy += 420 * dt;
        p.vx *= Math.pow(0.45, dt);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rotation += p.vRot * dt;
        p.alpha = Math.max(0, 1 - p.life / p.maxLife);

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size * 0.5, -p.size * 0.3, p.size, p.size * 0.6);
        ctx.restore();
      }

      if (alive > 0) {
        rafConfettiRef.current = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, w, h);
        rafConfettiRef.current = null;
      }
    };

    rafConfettiRef.current = requestAnimationFrame(tick);
  }, [prefersReduced]);

  const finishClip = useCallback(() => {
    if (phaseRef.current === 'done') return;
    phaseRef.current = 'done';
    if (rafPlaybackRef.current !== null) {
      cancelAnimationFrame(rafPlaybackRef.current);
      rafPlaybackRef.current = null;
    }
    const video = videoRef.current;
    if (video) {
      video.pause();
      // Park cleanly on her 5.0s smiling frame (never enters the 6s-9s reverse loop)
      if (Math.abs(video.currentTime - maxClipSec) > 0.08) {
        try {
          video.currentTime = maxClipSec;
        } catch {
          // ignore seek restriction
        }
      }
    }
    setElapsedSec(maxClipSec);
    setPhase('done');
    if (!confettiFiredRef.current) {
      confettiFiredRef.current = true;
      launchConfetti();
    }
  }, [launchConfetti, maxClipSec]);

  const startAutoPlay = useCallback(async () => {
    confettiFiredRef.current = false;
    phaseRef.current = 'playing';
    setPhase('playing');
    setElapsedSec(0);

    const video = videoRef.current;
    if (!video) {
      finishClip();
      return;
    }

    if (rafPlaybackRef.current !== null) {
      cancelAnimationFrame(rafPlaybackRef.current);
      rafPlaybackRef.current = null;
    }

    try {
      video.currentTime = 0;
    } catch {
      // ignore if metadata still hydrating
    }

    video.muted = isMutedRef.current;
    try {
      await video.play();
    } catch {
      // Fallback to muted autoplay if browser blocks unmuted audio
      video.muted = true;
      isMutedRef.current = true;
      setIsMuted(true);
      try {
        await video.play();
      } catch {
        // Fallback wall timer still completes smoothly
      }
    }

    if (phaseRef.current !== 'playing') return;
    hasPlayedFrameRef.current = false;
    playStartWallRef.current = performance.now();

    const monitor = () => {
      if (phaseRef.current !== 'playing') return;
      const v = videoRef.current;
      const hasFrame = Boolean(v && v.readyState >= 2 && v.currentTime > 0.02);
      if (hasFrame && !hasPlayedFrameRef.current) {
        hasPlayedFrameRef.current = true;
        playStartWallRef.current = performance.now() - (v ? v.currentTime * 1000 : 0);
        setIsBuffering(false);
      }

      const wallElapsed = hasPlayedFrameRef.current
        ? (performance.now() - playStartWallRef.current) / 1000
        : 0;
      const rawWaitSec = (performance.now() - playStartWallRef.current) / 1000;
      const t = v && Number.isFinite(v.currentTime) && hasFrame ? v.currentTime : wallElapsed;
      const clamped = Math.min(maxClipSec, Math.max(0, t));
      setElapsedSec(clamped);

      // Pop twin side confetti right as she blows out the candle (~2.15s)
      if (!confettiFiredRef.current && clamped >= 2.15) {
        confettiFiredRef.current = true;
        launchConfetti();
      }

      // Strictly stop at 5.0s once playing (with generous 12s safety fallback if network stalls)
      if (
        clamped >= maxClipSec - 0.02 ||
        (v && v.ended) ||
        (hasPlayedFrameRef.current && wallElapsed >= maxClipSec + 2.2) ||
        (!hasPlayedFrameRef.current && rawWaitSec >= 12)
      ) {
        finishClip();
        return;
      }

      rafPlaybackRef.current = requestAnimationFrame(monitor);
    };

    rafPlaybackRef.current = requestAnimationFrame(monitor);
  }, [finishClip, launchConfetti, maxClipSec]);

  // Autoplay immediately as soon as the screen mounts — zero button click needed
  useEffect(() => {
    void startAutoPlay();
    return () => {
      if (rafPlaybackRef.current !== null) cancelAnimationFrame(rafPlaybackRef.current);
      if (rafConfettiRef.current !== null) cancelAnimationFrame(rafConfettiRef.current);
    };
  }, [startAutoPlay]);

  const handleToggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      isMutedRef.current = next;
      if (videoRef.current) videoRef.current.muted = next;
      return next;
    });
  };

  const progressPct = Math.min(100, (elapsedSec / maxClipSec) * 100);
  const remainingSec = Math.max(0, maxClipSec - elapsedSec);

  return (
    <section
      aria-label="Birthday cake and candle blowing video moment"
      className="relative h-[100dvh] w-screen overflow-hidden bg-[#0a0706] text-[#FDF8F2] flex flex-col items-center justify-between px-3 sm:px-8 py-4 sm:py-7 select-none"
    >
      {/* Warm Candlelight Ambient Radial Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(232,137,26,0.22)_0%,rgba(190,62,92,0.09)_38%,rgba(10,7,6,0.96)_76%)]"
      />

      {/* Subtle Floating Golden Candle Sparks */}
      {!prefersReduced && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {AMBIENT_SPARKS.map((s, idx) => (
            <motion.span
              key={idx}
              initial={{ opacity: 0.2, y: 0 }}
              animate={{ opacity: [0.18, 0.72, 0.2], y: [-8, -28, -8] }}
              transition={{
                duration: s.dur,
                delay: s.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              style={{
                left: s.left,
                top: s.top,
                width: s.size,
                height: s.size,
              }}
              className="absolute rounded-full bg-[#FDE68A] blur-[0.5px] shadow-[0_0_12px_#F59E0B]"
            />
          ))}
        </div>
      )}

      {/* Confetti Celebration Canvas Overlay */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 w-full h-full z-40"
      />

      {/* Top Header + Audio Toggle */}
      <div className="relative z-20 w-full max-w-4xl flex items-start justify-between gap-2 sm:gap-3">
        <div className="w-9 sm:w-10 shrink-0" aria-hidden="true" />
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="text-center flex-1"
        >
          <p className="font-accent text-[9.5px] sm:text-[11px] tracking-[0.26em] uppercase text-[#F5C57A]/85">
            {cfg.kicker}
          </p>
          <h1 className="mt-1 font-display text-[clamp(1.45rem,6vw,2.85rem)] font-medium leading-tight text-[#FFF8EF] drop-shadow-[0_4px_20px_rgba(0,0,0,0.65)]">
            {phase === 'done' ? cfg.doneTitle : cfg.title}
          </h1>
          <p
            className="mt-1 text-[12.5px] sm:text-[15px] text-[#EED9C4]/90"
            style={{ fontFamily: '"Noto Serif Bengali", "Outfit", sans-serif' }}
          >
            {phase === 'done' ? cfg.doneBangla : cfg.banglaPrompt}
          </p>
        </motion.div>

        <button
          type="button"
          onClick={handleToggleMute}
          aria-label={isMuted ? 'Unmute video sound' : 'Mute video sound'}
          className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 backdrop-blur-md flex items-center justify-center text-[#FFF8EF] transition-colors cursor-pointer shrink-0"
        >
          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>

      {/* Center Cinematic Video Stage */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-20 w-full max-w-[min(95vw,860px)] flex-1 flex items-center justify-center my-2 sm:my-3 min-h-0"
      >
        <div className="relative w-full max-h-full aspect-video rounded-[18px] sm:rounded-[28px] overflow-hidden bg-[#140e0c] border border-[#F5D0A9]/25 shadow-[0_30px_90px_rgba(0,0,0,0.85),0_0_60px_rgba(232,137,26,0.16)]">
          <video
            ref={videoRef}
            src={videoSrc}
            poster="/assets/cake-poster.jpg"
            autoPlay
            playsInline
            preload="auto"
            onPlaying={() => {
              hasPlayedFrameRef.current = true;
              setIsBuffering(false);
            }}
            onCanPlay={() => {
              setIsBuffering(false);
            }}
            onTimeUpdate={(e) => {
              if (e.currentTarget.currentTime > 0.02) {
                hasPlayedFrameRef.current = true;
                setIsBuffering(false);
              }
              if (phaseRef.current === 'playing' && e.currentTarget.currentTime >= maxClipSec) {
                finishClip();
              }
            }}
            onEnded={() => {
              if (phaseRef.current === 'playing') finishClip();
            }}
            className="w-full h-full object-cover object-center"
          />

          {/* Subtle loading indicator only if first frame hasn't arrived yet */}
          {phase === 'playing' && isBuffering && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25">
              <div className="w-9 h-9 rounded-full border-2 border-[#FDE68A]/35 border-t-[#F59E0B] animate-spin" />
            </div>
          )}

          {/* Soft vignette around edges */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_58%,rgba(10,6,5,0.52)_100%)]"
          />

          {/* Status badge top-left inside frame */}
          <div className="pointer-events-none absolute top-3 left-3 sm:top-4 sm:left-4 z-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-[11px] sm:text-xs font-medium text-[#FDE6C4]">
              {phase === 'playing' ? (
                <>
                  <Wind className="w-3.5 h-3.5 text-[#FBBF24]" />
                  <span className="tabular-nums">
                    {cfg.blowingHint} {remainingSec.toFixed(1)}s
                  </span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-[#FDE68A]" />
                  <span>Wish Made! Happy 18th 🎂</span>
                </>
              )}
            </span>
          </div>

          {/* Sleek 5-Second Golden Progress Bar along bottom edge of video */}
          {phase === 'playing' && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1.5 bg-black/45">
              <div
                style={{ width: `${progressPct}%` }}
                className="h-full bg-gradient-to-r from-[#E8891A] via-[#FBBF24] to-[#FDE68A] transition-[width] duration-75"
              />
            </div>
          )}
        </div>
      </motion.div>

      {/* Bottom Area: Clean live timer while playing -> CTA Buttons appear strictly after 5s */}
      <div className="relative z-20 w-full max-w-xl min-h-[78px] flex flex-col items-center justify-center gap-2">
        <AnimatePresence mode="wait">
          {phase === 'playing' ? (
            <motion.div
              key="playing-status"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col items-center gap-1.5"
            >
              <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/8 border border-white/15 backdrop-blur-md">
                <span className="w-2 h-2 rounded-full bg-[#F59E0B] animate-ping" />
                <span className="text-xs sm:text-sm text-[#FDE6C4] font-medium tabular-nums">
                  Blowing candle… {elapsedSec.toFixed(1)}s / {maxClipSec.toFixed(0)}s
                </span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="done-cta"
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ type: 'spring', stiffness: 220, damping: 22 }}
              className="flex flex-wrap items-center justify-center gap-3"
            >
              <button
                type="button"
                onClick={onNext}
                className="btn-brand-orange inline-flex items-center gap-2 min-h-[46px] sm:min-h-[50px] px-5 sm:px-8 py-2.5 sm:py-3 rounded-full text-[13.5px] sm:text-base font-semibold tracking-wide cursor-pointer shadow-[0_12px_32px_rgba(232,137,26,0.45)]"
              >
                <span>{cfg.nextButtonLabel}</span>
                <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              <button
                type="button"
                onClick={() => void startAutoPlay()}
                className="inline-flex items-center gap-1.5 sm:gap-2 min-h-[46px] sm:min-h-[50px] px-4 sm:px-5 py-2.5 sm:py-3 rounded-full bg-white/10 hover:bg-white/18 border border-white/20 backdrop-blur-md text-xs sm:text-sm font-medium text-white/90 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>{cfg.replayButtonLabel}</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
