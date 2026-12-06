import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { RotateCw, Heart } from 'lucide-react';
import { contentConfig } from '../content.config';
import { SafeImage } from '../components/SafeImage';

const PENDULUM_L = 420;
const PENDULUM_G = 980;
const PENDULUM_DAMPING = 0.9;
const INITIAL_ANGLE_RAD = (16 * Math.PI) / 180;

/** 12-fold delicate SVG petal mandala with 5 concentric circles */
const MandalaArtwork: React.FC = () => {
  const petals = Array.from({ length: 12 }, (_, i) => i * 30);
  const innerPetals = Array.from({ length: 12 }, (_, i) => i * 30 + 15);
  const radii = [26, 46, 68, 92, 114];

  return (
    <svg
      viewBox="0 0 260 260"
      aria-hidden="true"
      className="w-[236px] h-[236px] select-none pointer-events-none"
      fill="none"
    >
      <g transform="translate(130 130)" stroke="#B9A98C" strokeWidth="1.2" opacity="0.65">
        {radii.map((r) => (
          <circle key={r} cx="0" cy="0" r={r} />
        ))}
        {petals.map((angle) => (
          <g key={`outer-${angle}`} transform={`rotate(${angle})`}>
            <path d="M 0 -46 C 14 -68, 15 -94, 0 -114 C -15 -94, -14 -68, 0 -46 Z" />
            <path d="M 0 -26 C 7 -36, 7 -54, 0 -68 C -7 -54, -7 -36, 0 -26 Z" />
            <circle cx="0" cy="-102" r="2.2" fill="#B9A98C" stroke="none" />
          </g>
        ))}
        {innerPetals.map((angle) => (
          <g key={`inner-${angle}`} transform={`rotate(${angle})`}>
            <path d="M 0 -68 C 10 -82, 9 -100, 0 -114 C -9 -100, -10 -82, 0 -68 Z" opacity="0.65" />
            <line x1="0" y1="-26" x2="0" y2="-46" opacity="0.7" />
          </g>
        ))}
        <circle cx="0" cy="0" r="9" />
        <circle cx="0" cy="0" r="3" fill="#B9A98C" stroke="none" />
      </g>
    </svg>
  );
};

export const LanyardScreen: React.FC = () => {
  const prefersReduced = Boolean(useReducedMotion());
  const sectionRef = useRef<HTMLElement | null>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.25 });
  const [isFlipped, setIsFlipped] = useState(false);
  const [orientationEnabled, setOrientationEnabled] = useState(false);

  const swingPivotRef = useRef<HTMLDivElement | null>(null);
  const card3DRef = useRef<HTMLDivElement | null>(null);

  const physicsRef = useRef({
    theta: prefersReduced ? 0 : INITIAL_ANGLE_RAD,
    omega: 0,
    isDragging: false,
    dragStartX: 0,
    lastPointerX: 0,
    lastPointerTime: 0,
    dragVelocity: 0,
    dragRotateY: 0,
    flippedByDrag: false,
  });

  const tiltRef = useRef({
    targetX: 0,
    targetY: 0,
    currentX: 0,
    currentY: 0,
    currentFlipY: 0,
    targetFlipY: 0,
    ready: true,
  });

  useEffect(() => {
    tiltRef.current.targetFlipY = isFlipped ? 180 : 0;
  }, [isFlipped]);

  useEffect(() => {
    if (inView && !prefersReduced) {
      physicsRef.current.theta = INITIAL_ANGLE_RAD;
      physicsRef.current.omega = 0;
    }
  }, [inView, prefersReduced]);

  // 60fps damped pendulum + smooth 3D flip & tilt loop
  useEffect(() => {
    if (prefersReduced) return;

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.032);
      lastTime = now;

      const p = physicsRef.current;
      if (!p.isDragging) {
        const alpha = -(PENDULUM_G / PENDULUM_L) * Math.sin(p.theta) - PENDULUM_DAMPING * p.omega;
        p.omega += alpha * dt;
        p.theta += p.omega * dt;

        if (Math.abs(p.theta) < 0.0004 && Math.abs(p.omega) < 0.0004) {
          p.theta = 0;
          p.omega = 0;
        }
      }

      if (swingPivotRef.current) {
        const deg = (p.theta * 180) / Math.PI;
        swingPivotRef.current.style.transform = `rotate(${deg.toFixed(3)}deg)`;
      }

      const t = tiltRef.current;
      if (t.ready) {
        t.currentX += (t.targetX - t.currentX) * 0.09;
        t.currentY += (t.targetY - t.currentY) * 0.09;
        const flipTarget = p.isDragging ? t.targetFlipY + p.dragRotateY : t.targetFlipY;
        t.currentFlipY += (flipTarget - t.currentFlipY) * 0.14;

        if (card3DRef.current) {
          card3DRef.current.style.transform = `rotateX(${t.currentX.toFixed(
            2
          )}deg) rotateY(${(t.currentY + t.currentFlipY).toFixed(2)}deg)`;
        }
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [prefersReduced]);

  useEffect(() => {
    if (prefersReduced) return;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const nx = e.clientX / Math.max(1, window.innerWidth);
      const ny = e.clientY / Math.max(1, window.innerHeight);
      tiltRef.current.targetY = Math.max(-7, Math.min(7, (nx - 0.5) * 14));
      tiltRef.current.targetX = Math.max(-6, Math.min(6, -(ny - 0.5) * 10));
    };

    const handlePointerLeave = () => {
      tiltRef.current.targetX = 0;
      tiltRef.current.targetY = 0;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [prefersReduced]);

  useEffect(() => {
    if (prefersReduced || !orientationEnabled) return;
    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      tiltRef.current.targetY = Math.max(-7, Math.min(7, (e.gamma / 30) * 7));
      tiltRef.current.targetX = Math.max(-6, Math.min(6, -((e.beta - 45) / 30) * 6));
    };
    window.addEventListener('deviceorientation', handleOrientation);
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, [prefersReduced, orientationEnabled]);

  const maybeRequestGyroPermission = () => {
    if (orientationEnabled || prefersReduced) return;
    const DevOrient = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (DevOrient && typeof DevOrient.requestPermission === 'function') {
      DevOrient.requestPermission()
        .then((res) => {
          if (res === 'granted') setOrientationEnabled(true);
        })
        .catch(() => undefined);
    } else if ('DeviceOrientationEvent' in window) {
      setOrientationEnabled(true);
    }
  };

  // Grabbing & pulling horizontally swings AND flips the 3D card to show the back birthday wish message
  const handleCardPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced) {
      setIsFlipped((prev) => !prev);
      return;
    }
    maybeRequestGyroPermission();
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = physicsRef.current;
    p.isDragging = true;
    p.dragStartX = e.clientX;
    p.lastPointerX = e.clientX;
    p.lastPointerTime = performance.now();
    p.dragVelocity = 0;
    p.dragRotateY = 0;
    p.flippedByDrag = false;
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = physicsRef.current;
    if (!p.isDragging || prefersReduced) return;

    const now = performance.now();
    const dxFromStart = e.clientX - p.dragStartX;
    const dxStep = e.clientX - p.lastPointerX;
    const dtStep = Math.max(8, now - p.lastPointerTime) / 1000;

    const maxAngleRad = (20 * Math.PI) / 180;
    p.theta = Math.max(-maxAngleRad, Math.min(maxAngleRad, -dxFromStart / 420));
    p.dragRotateY = Math.max(-150, Math.min(150, dxFromStart * 0.72));
    p.dragVelocity = -(dxStep / 380) / dtStep;
    p.lastPointerX = e.clientX;
    p.lastPointerTime = now;
  };

  const handleCardPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = physicsRef.current;
    if (!p.isDragging || prefersReduced) return;
    p.isDragging = false;
    p.dragRotateY = 0;

    const dxFromStart = e.clientX - p.dragStartX;
    if (Math.abs(dxFromStart) < 8) {
      // Tap/click flips smoothly and adds subtle swing
      const dir = p.theta >= 0 ? -1 : 1;
      p.omega += dir * 1.05;
      setIsFlipped((prev) => !prev);
    } else if (Math.abs(dxFromStart) >= 36) {
      // Pulling/dragging horizontally flips to the other side (wish message <-> front card)
      p.omega = Math.max(-2.4, Math.min(2.4, p.dragVelocity * 0.45));
      setIsFlipped((prev) => !prev);
    } else {
      p.omega = Math.max(-2.4, Math.min(2.4, p.dragVelocity * 0.55));
    }
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Birthday ID badge on lanyard"
      className="paper-cream relative min-h-[94dvh] w-full overflow-hidden flex flex-col items-center justify-between pb-10 select-none"
    >
      {/* Subtle 6% opacity warm editorial doodles */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.06]"
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <g stroke="#3B2B20" strokeWidth="1.5" strokeLinecap="round">
          <path d="M90 140 Q130 100 175 145 T250 130" />
          <circle cx="1040" cy="150" r="28" strokeDasharray="4 6" />
          <path d="M1018 150 L1062 150 M1040 128 L1040 172" />
          <path d="M135 560 C165 520, 215 540, 195 585 C175 625, 115 600, 135 560 Z" />
          <path d="M980 510 Q1035 460 1085 520 T1155 505" />
          <path d="M290 280 l8 -16 l8 16 l16 8 l-16 8 l-8 16 l-8 -16 l-16 -8 z" />
          <path d="M890 290 l6 -12 l6 12 l12 6 l-12 6 l-6 12 l-6 -12 l-12 -6 z" />
          <path d="M170 400 c18 -14 38 6 18 24 c-20 18 -38 -6 -18 -24 z" />
          <path d="M950 385 c18 -14 38 6 18 24 c-20 18 -38 -6 -18 -24 z" />
        </g>
      </svg>

      {/* Rising pink-to-blue atmospheric glow flowing into the Phone Chat below */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[48vh]"
        style={{
          background: 'linear-gradient(110deg, #E58C86 0%, #C9A0B5 45%, #9FB9E3 100%)',
          opacity: 0.28,
          maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.45) 55%, rgba(0,0,0,0) 100%)',
          WebkitMaskImage:
            'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.45) 55%, rgba(0,0,0,0) 100%)',
        }}
      />

      {/* Hanging lanyard + Two-sided ID card assembly */}
      <motion.div
        initial={prefersReduced ? { opacity: 0 } : { y: -320, opacity: 0.9 }}
        animate={inView ? { y: 0, opacity: 1 } : undefined}
        transition={
          prefersReduced
            ? { duration: 0.3 }
            : { type: 'spring', stiffness: 120, damping: 18, mass: 1 }
        }
        className="relative z-10 flex flex-col items-center w-full"
      >
        <div
          ref={swingPivotRef}
          className="relative flex flex-col items-center origin-top will-change-transform"
          style={{ transformOrigin: '50% -18px' }}
        >
          {/* Black woven lanyard V-strap */}
          <div className="relative h-[136px] sm:h-[168px] w-[220px] flex justify-center -mt-6 pointer-events-none">
            <svg viewBox="0 0 220 180" className="h-full w-full overflow-visible" aria-hidden="true">
              <defs>
                <pattern
                  id="lanyardWeave"
                  width="8"
                  height="8"
                  patternUnits="userSpaceOnUse"
                  patternTransform="rotate(35)"
                >
                  <rect width="8" height="8" fill="#151515" />
                  <line x1="0" y1="0" x2="0" y2="8" stroke="#262629" strokeWidth="2.2" />
                  <line x1="4" y1="0" x2="4" y2="8" stroke="#0d0d0f" strokeWidth="1.2" />
                </pattern>
                <linearGradient id="metalClipGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#E6E7EB" />
                  <stop offset="48%" stopColor="#B8BCC4" />
                  <stop offset="100%" stopColor="#7C8088" />
                </linearGradient>
              </defs>
              <polygon points="34,-24 62,-24 118,154 96,154" fill="url(#lanyardWeave)" />
              <polygon points="158,-24 186,-24 124,154 102,154" fill="url(#lanyardWeave)" />
              <rect
                x="93"
                y="138"
                width="34"
                height="24"
                rx="4"
                fill="#18181A"
                stroke="#2E2E32"
                strokeWidth="1"
              />
              <line
                x1="98"
                y1="146"
                x2="122"
                y2="146"
                stroke="#3A3A40"
                strokeDasharray="3 2"
                strokeWidth="1"
              />
              <rect
                x="101"
                y="158"
                width="18"
                height="28"
                rx="6"
                fill="url(#metalClipGrad)"
                stroke="#6E727A"
                strokeWidth="1"
              />
              <rect
                x="106"
                y="164"
                width="8"
                height="14"
                rx="3"
                fill="#F3EFE6"
                opacity="0.85"
              />
            </svg>
          </div>

          {/* Two-Sided 3D Flippable Badge Card (perspective on wrapper so backface-visibility works cleanly) */}
          <div style={{ perspective: '1100px' }} className="-mt-[14px]">
          <div
            ref={card3DRef}
            role="button"
            tabIndex={0}
            aria-label="Birthday ID badge for Mohuya. Drag or click to flip to birthday wish message."
            onPointerDown={handleCardPointerDown}
            onPointerMove={handleCardPointerMove}
            onPointerUp={handleCardPointerUp}
            onPointerCancel={handleCardPointerUp}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setIsFlipped((prev) => !prev);
              }
            }}
            style={
              prefersReduced
                ? { transform: `rotateY(${isFlipped ? 180 : 0}deg)`, transition: 'transform 0.4s ease' }
                : undefined
            }
            className="preserve-3d relative w-[min(66vw,252px)] sm:w-[256px] aspect-[2/3] cursor-grab active:cursor-grabbing touch-pan-y will-change-transform"
          >
            {/* FRONT FACE: Fixed Portrait Photo + HAPPY BIRTHDAY MOHUYA + Mandala */}
            <div
              className="backface-hidden absolute inset-0 rounded-[18px] overflow-hidden shadow-[0_26px_54px_rgba(45,35,22,0.18),0_8px_20px_rgba(45,35,22,0.10)] border border-[#D4C3A3]/75"
              style={{
                background: 'linear-gradient(155deg, #EFE4D0 0%, #E7D8BE 52%, #DCCBAE 100%)',
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.06] mix-blend-multiply"
                style={{
                  backgroundImage:
                    'radial-gradient(rgba(59,43,32,0.65) 0.55px, transparent 0.55px)',
                  backgroundSize: '4px 4px',
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(125deg, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.06) 36%, rgba(255,255,255,0) 60%)',
                }}
              />
              {/* Lanyard slot + clip */}
              <div
                aria-hidden="true"
                className="absolute top-[15px] left-1/2 -translate-x-1/2 w-[44px] h-[10px] rounded-[5px] bg-[#ECE5D8] shadow-[inset_0_2px_4px_rgba(42,32,20,0.42),0_1px_0_rgba(255,255,255,0.65)]"
              />
              <div
                aria-hidden="true"
                className="absolute top-0 left-1/2 -translate-x-1/2 w-[10px] h-[22px] rounded-b-[4px] shadow-[0_2px_4px_rgba(0,0,0,0.22)]"
                style={{
                  background: 'linear-gradient(90deg, #A2A6AE 0%, #E4E6EA 50%, #868A92 100%)',
                }}
              />

              {/* Mandala background motif */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-[34px] -right-[38px] w-[88%] h-[58%] flex items-end justify-end"
              >
                <MandalaArtwork />
              </div>

              {/* Typography */}
              <div className="relative z-10 pl-[20px] pr-4 pt-[21%] text-left">
                <p className="text-[10px] sm:text-[10.5px] font-medium uppercase tracking-[0.22em] text-[#3A3228] leading-tight">
                  {contentConfig.lanyard.topText}
                </p>
                <h1 className="mt-1 font-accent text-[25px] sm:text-[29px] font-extrabold tracking-[-0.02em] text-[#1A1A1A] leading-none">
                  {contentConfig.lanyard.nameText}
                </h1>
              </div>

              {/* Permanently Fixed Portrait Photo on Front Card */}
              <div className="relative z-10 mx-auto mt-3.5 w-[74%] aspect-[4/4.35] rounded-[12px] overflow-hidden bg-white p-1.5 shadow-[0_10px_24px_rgba(30,20,10,0.2)] border border-white/80">
                <SafeImage
                  src={contentConfig.lanyard.photo}
                  alt="Mohuya birthday badge portrait"
                  draggable={false}
                  className="w-full h-full object-cover object-top rounded-[8px] pointer-events-none"
                />
              </div>
            </div>

            {/* BACK FACE: Birthday Wish Message revealed when dragged/pulled/flipped */}
            <div
              style={{
                transform: 'rotateY(180deg)',
                background: 'linear-gradient(155deg, #2B1F1B 0%, #1F1614 60%, #16100F 100%)',
              }}
              className="backface-hidden absolute inset-0 rounded-[18px] overflow-hidden shadow-[0_26px_54px_rgba(45,35,22,0.26),0_8px_20px_rgba(45,35,22,0.14)] border border-[#D4C3A3]/45 text-[#FBF8F2] flex flex-col justify-between p-5 pt-11 text-center"
            >
              {/* Lanyard slot + clip on back */}
              <div
                aria-hidden="true"
                className="absolute top-[15px] left-1/2 -translate-x-1/2 w-[44px] h-[10px] rounded-[5px] bg-[#100C0B] shadow-[inset_0_2px_4px_rgba(0,0,0,0.65)]"
              />
              <div
                aria-hidden="true"
                className="absolute top-0 left-1/2 -translate-x-1/2 w-[10px] h-[22px] rounded-b-[4px] shadow-[0_2px_4px_rgba(0,0,0,0.3)]"
                style={{
                  background: 'linear-gradient(90deg, #A2A6AE 0%, #E4E6EA 50%, #868A92 100%)',
                }}
              />

              <div className="mt-2">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#E8891A]/20 text-[#F5B062] mb-2">
                  <Heart className="w-4 h-4 fill-current" />
                </span>
                <h2 className="font-hand text-2xl sm:text-[28px] text-[#FDE6C4] leading-tight">
                  {contentConfig.lanyard.backTitle}
                </h2>
              </div>

              <p className="font-serif italic text-[13px] sm:text-[14px] leading-[1.6] text-[#F3EFE6]/92 px-1">
                {contentConfig.lanyard.backMessage}
              </p>

              <p className="text-[9px] tracking-[0.22em] uppercase text-[#D4C3A3]/75 pb-1">
                {contentConfig.lanyard.backFooter}
              </p>
            </div>
          </div>
          </div>
        </div>
      </motion.div>

      {/* Subtle flip hint pill */}
      <button
        type="button"
        onClick={() => setIsFlipped((prev) => !prev)}
        className="relative z-20 mt-4 mb-12 sm:mb-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#3B2B20]/85 hover:bg-[#3B2B20] text-[#F3EFE6] text-xs font-medium tracking-wide shadow-md transition-colors cursor-pointer"
      >
        <RotateCw className="w-3.5 h-3.5" />
        <span>{isFlipped ? 'Flip back to front' : 'Pull or tap card for birthday wish'}</span>
      </button>
    </section>
  );
};
