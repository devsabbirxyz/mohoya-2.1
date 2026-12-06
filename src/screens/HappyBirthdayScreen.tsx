import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { contentConfig } from '../content.config';
import { SafeImage } from '../components/SafeImage';

interface Point2D {
  x: number;
  y: number;
}

interface PathSample {
  x: number;
  y: number;
  angle: number;
}

function sampleCubic(p0: Point2D, p1: Point2D, p2: Point2D, p3: Point2D, t: number): Point2D {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return {
    x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
    y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y,
  };
}

/**
 * Uniform arc-length LUT positioned lower with an open, smooth circular loop ("gul")
 * and airy spacing between frames (no crowding).
 */
function buildArcLengthLUT(isPhone: boolean): PathSample[] {
  const segments: Array<[Point2D, Point2D, Point2D, Point2D]> = isPhone
    ? [
        [
          { x: -10, y: 78 },
          { x: 10, y: 85 },
          { x: 36, y: 85 },
          { x: 56, y: 75 },
        ],
        [
          { x: 56, y: 75 },
          { x: 75, y: 65 },
          { x: 73, y: 47 },
          { x: 55, y: 46 },
        ],
        [
          { x: 55, y: 46 },
          { x: 37, y: 45 },
          { x: 35, y: 65 },
          { x: 51, y: 74 },
        ],
        [
          { x: 51, y: 74 },
          { x: 67, y: 82 },
          { x: 88, y: 72 },
          { x: 112, y: 58 },
        ],
      ]
    : [
        // 1. Raised left start shifted slightly lower, gentle smile dip into the loop
        [
          { x: -6, y: 67 },
          { x: 11, y: 76 },
          { x: 36, y: 76 },
          { x: 55, y: 64 },
        ],
        // 2. Smooth open circular arc climbing right side of loop
        [
          { x: 55, y: 64 },
          { x: 71, y: 54 },
          { x: 72, y: 27 },
          { x: 58, y: 24 },
        ],
        // 3. Smooth open circular arc across top and down left side of loop
        [
          { x: 58, y: 24 },
          { x: 45, y: 22 },
          { x: 44, y: 48 },
          { x: 55, y: 61 },
        ],
        // 4. Clean crossing and smooth upward exit toward mid-right edge
        [
          { x: 55, y: 61 },
          { x: 66, y: 72 },
          { x: 85, y: 61 },
          { x: 106, y: 45 },
        ],
      ];

  const dense: Point2D[] = [];
  const stepsPerSeg = 110;
  segments.forEach((seg, sIdx) => {
    const start = sIdx === 0 ? 0 : 1;
    for (let i = start; i <= stepsPerSeg; i += 1) {
      dense.push(sampleCubic(seg[0], seg[1], seg[2], seg[3], i / stepsPerSeg));
    }
  });

  const cumLen: number[] = [0];
  for (let i = 1; i < dense.length; i += 1) {
    cumLen.push(
      cumLen[i - 1] + Math.hypot(dense[i].x - dense[i - 1].x, dense[i].y - dense[i - 1].y)
    );
  }
  const totalLen = cumLen[cumLen.length - 1] || 1;

  const lutCount = 480;
  const lut: PathSample[] = [];
  let prevAngle: number | null = null;

  for (let i = 0; i <= lutCount; i += 1) {
    const target = (i / lutCount) * totalLen;
    let lo = 0;
    while (lo < cumLen.length - 2 && cumLen[lo + 1] < target) {
      lo += 1;
    }
    const pA = dense[lo];
    const pB = dense[Math.min(dense.length - 1, lo + 1)];
    const segLen = Math.max(0.0001, cumLen[Math.min(cumLen.length - 1, lo + 1)] - cumLen[lo]);
    const frac = Math.max(0, Math.min(1, (target - cumLen[lo]) / segLen));
    const x = pA.x + (pB.x - pA.x) * frac;
    const y = pA.y + (pB.y - pA.y) * frac;

    const dx = pB.x - pA.x;
    const dy = (pB.y - pA.y) * (isPhone ? 1.15 : 0.625);
    const rawDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
    let angle = rawDeg;
    if (prevAngle !== null) {
      const diff = ((rawDeg - prevAngle + 540) % 360) - 180;
      angle = prevAngle + diff;
    }
    prevAngle = angle;

    lut.push({ x, y, angle });
  }
  return lut;
}

function sampleLUT(lut: PathSample[], u: number): PathSample {
  const wrapped = ((u % 1) + 1) % 1;
  const exact = wrapped * (lut.length - 1);
  const idx = Math.floor(exact);
  const next = Math.min(lut.length - 1, idx + 1);
  const f = exact - idx;
  return {
    x: lut[idx].x + (lut[next].x - lut[idx].x) * f,
    y: lut[idx].y + (lut[next].y - lut[idx].y) * f,
    angle: lut[idx].angle + (lut[next].angle - lut[idx].angle) * f,
  };
}

export const HappyBirthdayScreen: React.FC = () => {
  const prefersReduced = Boolean(useReducedMotion());
  const [coloredId, setColoredId] = useState<string | null>(null);
  const touchResetTimer = useRef<number | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const tileRefs = useRef<Array<HTMLDivElement | null>>([]);
  const stageSizeRef = useRef({ w: 1280, h: 800 });

  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));

  useEffect(() => {
    const updateSize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
      if (stageRef.current) {
        const rect = stageRef.current.getBoundingClientRect();
        stageSizeRef.current = {
          w: rect.width || window.innerWidth,
          h: rect.height || window.innerHeight,
        };
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  useEffect(() => {
    return () => {
      if (touchResetTimer.current !== null) clearTimeout(touchResetTimer.current);
    };
  }, []);

  const isPhone = viewport.w < 640;

  // Fewer images (22 on desktop, 14 on phone) so each photo has clean spacing without crowding
  const ribbonPhotos = useMemo(() => {
    const base = contentConfig.garlandPhotos;
    const count = isPhone ? 14 : 22;
    return Array.from({ length: count }, (_, idx) => {
      const item = base[idx % base.length];
      return {
        ...item,
        uid: `${item.id}-airy-${idx}`,
      };
    });
  }, [isPhone]);

  const lut = useMemo(() => buildArcLengthLUT(isPhone), [isPhone]);

  // Continuous 60fps conveyor animation along the ribbon — never pauses on hover
  useEffect(() => {
    const total = ribbonPhotos.length;
    const updateTilePositions = (offset: number) => {
      const { w, h } = stageSizeRef.current;
      for (let i = 0; i < total; i += 1) {
        const el = tileRefs.current[i];
        if (!el) continue;
        const u = i / total + offset;
        const pos = sampleLUT(lut, u);
        const px = (pos.x / 100) * w;
        const py = (pos.y / 100) * h;
        el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${pos.angle.toFixed(2)}deg)`;
      }
    };

    if (stageRef.current) {
      const rect = stageRef.current.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        stageSizeRef.current = { w: rect.width, h: rect.height };
      }
    }

    if (prefersReduced) {
      updateTilePositions(0);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();
    const speedPerMs = 1 / 46000;

    const tick = (now: number) => {
      const offset = ((now - startTime) * speedPerMs) % 1;
      updateTilePositions(offset);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [lut, prefersReduced, ribbonPhotos]);

  const handlePhotoTap = (uid: string) => {
    setColoredId((prev) => (prev === uid ? null : uid));
    if (touchResetTimer.current !== null) clearTimeout(touchResetTimer.current);
    touchResetTimer.current = window.setTimeout(() => {
      setColoredId((prev) => (prev === uid ? null : prev));
    }, 1400);
  };

  const tileSize = isPhone ? 46 : Math.min(68, Math.max(54, viewport.w * 0.049));

  return (
    <section
      aria-label="Happy Birthday Mohuya"
      className="relative min-h-[100dvh] h-[100dvh] w-full paper-cream text-[#111111] overflow-hidden flex flex-col justify-start"
    >
      {/* Top-left editorial greeting block */}
      <div
        className={`relative z-20 w-full pointer-events-none ${
          isPhone
            ? 'px-5 pt-8 pb-3 pr-10 flex flex-col items-start'
            : 'px-[7vw] pt-[10vh] max-w-[490px] flex flex-col items-start'
        }`}
      >
        <h1
          className={`font-sans tracking-[-0.025em] leading-[0.94] ${
            isPhone
              ? 'text-[clamp(42px,12.5vw,58px)]'
              : 'text-[clamp(48px,6vw,84px)]'
          }`}
        >
          <motion.span
            initial={prefersReduced ? { opacity: 0 } : { y: 20, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="block font-normal text-[#111111]"
          >
            {contentConfig.happyBirthday.headingLine1}
          </motion.span>
          <motion.span
            initial={prefersReduced ? { opacity: 0 } : { y: 20, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="block font-bold text-[#111111]"
          >
            {contentConfig.happyBirthday.headingLine2}
          </motion.span>
          <motion.span
            initial={prefersReduced ? { opacity: 0 } : { y: 20, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
            style={{ fontFamily: '"Alex Brush", "Pinyon Script", cursive' }}
            className={`block font-signature font-normal tracking-normal text-[1.34em] leading-[1.05] mt-1 pr-2 ${
              prefersReduced ? 'text-[#E8891A]' : 'animate-orange-wipe'
            }`}
          >
            {contentConfig.happyBirthday.headingLine3}
          </motion.span>
        </h1>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, delay: 0.36 }}
          className="mt-4 text-[13.5px] sm:text-[15px] leading-[1.6] text-[#5E5A54] max-w-[355px] font-normal"
        >
          {contentConfig.happyBirthday.wishesParagraph}
        </motion.p>
      </div>

      {/* Continuously Flowing Airy Ribbon Loop */}
      <div
        ref={stageRef}
        className="absolute inset-0 pointer-events-none overflow-hidden"
      >
        {ribbonPhotos.map((photo, idx) => {
          const isColored = coloredId === photo.uid;

          return (
            <div
              key={photo.uid}
              ref={(el) => {
                tileRefs.current[idx] = el;
              }}
              style={{
                width: tileSize,
                height: tileSize,
              }}
              className={`pointer-events-auto absolute top-0 left-0 will-change-transform ${
                isColored ? 'z-30' : 'z-10 hover:z-30'
              }`}
            >
              <button
                type="button"
                onMouseEnter={() => setColoredId(photo.uid)}
                onMouseLeave={() => setColoredId((prev) => (prev === photo.uid ? null : prev))}
                onClick={() => handlePhotoTap(photo.uid)}
                aria-label={photo.alt}
                className={`group block w-full h-full bg-white p-[3px] rounded-[3px] shadow-[0_6px_14px_rgba(40,30,20,0.18)] transition-all duration-200 ease-out cursor-pointer ${
                  isColored
                    ? '-translate-y-2 scale-[1.24] shadow-[0_18px_34px_rgba(40,30,20,0.3)]'
                    : 'hover:-translate-y-2 hover:scale-[1.24] hover:shadow-[0_18px_34px_rgba(40,30,20,0.3)]'
                }`}
              >
                <SafeImage
                  src={photo.src}
                  alt={photo.alt}
                  fallbackIndex={idx}
                  className={`w-full h-full object-cover rounded-[1px] transition-[filter] duration-200 ${
                    photo.crop || 'object-center'
                  } ${
                    isColored
                      ? 'filter-none'
                      : 'grayscale contrast-[1.06] group-hover:grayscale-0 group-hover:contrast-100'
                  }`}
                />
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
};
