import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, ChevronLeft, ChevronRight, Sparkles, X } from 'lucide-react';
import { contentConfig } from '../content.config';
import { SafeImage } from './SafeImage';

interface StarPoint {
  left: number;
  top: number;
  size: number;
  opacity: number;
}

interface SphereCard {
  id: string;
  src: string;
  alt: string;
  crop?: string;
  date: string;
  title: string;
  caption: string;
  banglaNote: string;
  x: number;
  y: number;
  z: number;
}

const WORLD_MEMORY_NOTES: Array<{
  date: string;
  title: string;
  caption: string;
  banglaNote: string;
}> = [
  {
    date: '19 Dec · Chapter 01',
    title: 'Emerald & Beli Phul',
    caption: 'The way white blossoms and that soft smile made time stand still.',
    banglaNote: 'সাদা বেলি ফুলে আর তোমার এই মিষ্টি হাসিতে পুরো বিকেলটা সুন্দর হয়ে গিয়েছিল 🤍',
  },
  {
    date: 'Rooftop Glow · Chapter 02',
    title: 'The Cutest Pose',
    caption: 'Playful hands framing the smile that lights up my entire world.',
    banglaNote: 'নীল শাড়িতে তোমার এই দুষ্টু-মিষ্টি পোজটা আমার ভীষণ প্রিয় 💙✨',
  },
  {
    date: 'Pastel Bloom · Chapter 03',
    title: 'Pink Hijab & Hibiscus',
    caption: 'Soft pink, gentle eyes, and a single flower blooming right beside your smile.',
    banglaNote: 'গোলাপি হিজাব আর লাল ফুলটায় তোমাকে একদম পরীর মতো লাগছে 🌸💗',
  },
  {
    date: 'Golden Walk · Chapter 04',
    title: 'Hold My Hand',
    caption: 'Looking back over your shoulder like every road leads straight to joy.',
    banglaNote: 'হাত ধরে হাঁটার এই মুহূর্তটা আমার সারা জীবনের সেরা স্মৃতি 💗',
  },
  {
    date: 'Twilight Rooftop · Chapter 05',
    title: 'Golden Hour Glance',
    caption: 'Royal blue Banarasi catching the last warm rays of afternoon light.',
    banglaNote: 'বিকেলের নরম আলোয় তোমার ওই এক পলকের চাহনি ভোলা যায় না ✨',
  },
  {
    date: 'Cozy Frame · Chapter 06',
    title: 'Curly Hair & Cosmos',
    caption: 'A little purple flower tucked near your cheek and magic in your eyes.',
    banglaNote: 'কোঁকড়া চুল আর বেগুনি ফুলে তোমার মায়াবী হাসিটা অসাধারণ 💜',
  },
  {
    date: 'Bridge Breeze · Chapter 07',
    title: 'Sunshine by the Bridge',
    caption: 'Warm orange tones, bright laughter, and a breeze made just for you.',
    banglaNote: 'ব্রিজের ধারে রোদমাখা বিকেলে তোমার প্রাণখোলা হাসি ☀️',
  },
  {
    date: 'Rose Courtyard · Chapter 08',
    title: 'Embroidered Rose Grace',
    caption: 'Every delicate petal on your dress matched your effortless charm.',
    banglaNote: 'গোলাপি নকশি জামায় তোমাকে অসম্ভব সুন্দর আর মিষ্টি লাগছিল 🌷',
  },
  {
    date: 'Evening Magic · Chapter 09',
    title: 'Royal Blue Elegance',
    caption: 'Golden anchol spread beside you, calm, poised, and unforgettable.',
    banglaNote: 'রয়্যাল ব্লু শাড়িতে বসে থাকা এই ছবিটা যেন একটা কবিতা 💙',
  },
  {
    date: 'Quiet Detail · Chapter 10',
    title: 'Sweetest Quiet Glance',
    caption: 'Looking softly at your bangles while stealing my whole heart.',
    banglaNote: 'হাতের চুড়ির দিকে তাকিয়ে থাকা তোমার এই শান্ত সৌন্দর্যটাই সেরা 🫶',
  },
  {
    date: 'Soft Afternoon · Chapter 11',
    title: 'Mauve & Memories',
    caption: 'A peaceful moment frozen in time—soft, warm, and truly yours.',
    banglaNote: 'তোমার সাথে জমে থাকা প্রতিটা বিকেল আমার কাছে অমূল্য 🦋',
  },
  {
    date: 'Pure Joy · Chapter 12',
    title: 'Purest Candid Smile',
    caption: 'No filter, no pose—just the brightest laugh in the room.',
    banglaNote: 'কোনো সাজগোজ ছাড়াই তোমার এই প্রাণখোলা হাসিটা সবচেয়ে সুন্দর 💛',
  },
];

/**
 * Interactive 3D Starfield Photo World matching the video (00:06-00:10):
 * - Floating photo cards arranged in 3D space
 * - Drag anywhere with the mouse (or touch) to orbit & rotate the 3D world smoothly
 * - Click any photo to inspect it up close
 */
export const PhotoShowcaseSection: React.FC = () => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [focusedIdx, setFocusedIdx] = useState<number | null>(null);

  const rotRef = useRef({
    yaw: 0.35,
    pitch: -0.12,
    velYaw: 0.0022,
    velPitch: 0,
    isDragging: false,
    lastX: 0,
    lastY: 0,
    dragDist: 0,
  });

  const stars = useMemo<StarPoint[]>(() => {
    return Array.from({ length: 85 }, (_, i) => ({
      left: ((i * 73 + 19) % 100),
      top: ((i * 41 + 11) % 100),
      size: i % 5 === 0 ? 2.5 : i % 2 === 0 ? 1.8 : 1.2,
      opacity: 0.25 + ((i * 17) % 65) / 100,
    }));
  }, []);

  const worldCards = useMemo<SphereCard[]>(() => {
    const base = [
      ...contentConfig.magazinePhotos,
      ...contentConfig.magazinePhotos,
    ].slice(0, 12);

    // Distribute uniformly on a 3D Fibonacci sphere
    const n = base.length;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    return base.map((p, i) => {
      const y = 1 - (i / (n - 1)) * 2;
      const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const radius = 1;
      const meta = WORLD_MEMORY_NOTES[i % WORLD_MEMORY_NOTES.length];
      return {
        id: `${p.id}-world-${i}`,
        src: p.src,
        alt: p.alt,
        crop: p.crop,
        date: meta.date,
        title: meta.title,
        caption: meta.caption,
        banglaNote: meta.banglaNote,
        x: Math.cos(theta) * rAtY * radius,
        y: y * radius,
        z: Math.sin(theta) * rAtY * radius,
      };
    });
  }, []);

  useEffect(() => {
    let rafId = 0;

    const renderFrame = () => {
      const st = rotRef.current;
      if (!st.isDragging) {
        st.yaw += st.velYaw;
        st.pitch += st.velPitch;
        // Damping back toward gentle idle auto-orbit
        st.velYaw += (0.0022 - st.velYaw) * 0.04;
        st.velPitch *= 0.92;
        st.pitch = Math.max(-1.15, Math.min(1.15, st.pitch));
      }

      const rect = stageRef.current?.getBoundingClientRect();
      const stageW = rect?.width || 1280;
      const stageH = rect?.height || 760;
      const isCompact = stageW < 640;
      const sphereRadius = isCompact
        ? Math.min(stageW * 0.36, stageH * 0.34, 210)
        : Math.min(stageW * 0.34, stageH * 0.42, 340);
      const fov = isCompact ? 620 : 760;

      const cosY = Math.cos(st.yaw);
      const sinY = Math.sin(st.yaw);
      const cosX = Math.cos(st.pitch);
      const sinX = Math.sin(st.pitch);

      for (let i = 0; i < worldCards.length; i += 1) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const c = worldCards[i];

        // Rotate around Y (yaw)
        const x1 = c.x * cosY - c.z * sinY;
        const z1 = c.x * sinY + c.z * cosY;
        // Rotate around X (pitch)
        const y2 = c.y * cosX - z1 * sinX;
        const z2 = c.y * sinX + z1 * cosX;

        const wx = x1 * sphereRadius;
        const wy = y2 * sphereRadius;
        const wz = z2 * sphereRadius;

        const depth = fov / Math.max(180, fov - wz);
        const screenX = wx * depth;
        const screenY = wy * depth;
        const scale = Math.max(0.42, Math.min(1.55, depth * 0.92));
        const alpha = Math.max(0.28, Math.min(1, (z2 + 1.25) / 2.05));

        el.style.transform = `translate3d(${screenX.toFixed(1)}px, ${screenY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
        el.style.opacity = alpha.toFixed(3);
        el.style.zIndex = String(Math.round((z2 + 2) * 100));
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [worldCards]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = rotRef.current;
    st.isDragging = true;
    st.lastX = e.clientX;
    st.lastY = e.clientY;
    st.dragDist = 0;
  };

  useEffect(() => {
    const onWindowMove = (e: PointerEvent) => {
      const st = rotRef.current;
      if (!st.isDragging) return;
      const dx = e.clientX - st.lastX;
      const dy = e.clientY - st.lastY;
      st.lastX = e.clientX;
      st.lastY = e.clientY;
      st.dragDist += Math.hypot(dx, dy);

      const dYaw = dx * 0.0055;
      const dPitch = -dy * 0.0055;
      st.yaw += dYaw;
      st.pitch = Math.max(-1.15, Math.min(1.15, st.pitch + dPitch));
      st.velYaw = dYaw;
      st.velPitch = dPitch;
    };

    const onWindowUp = () => {
      rotRef.current.isDragging = false;
    };

    window.addEventListener('pointermove', onWindowMove);
    window.addEventListener('pointerup', onWindowUp);
    window.addEventListener('pointercancel', onWindowUp);
    return () => {
      window.removeEventListener('pointermove', onWindowMove);
      window.removeEventListener('pointerup', onWindowUp);
      window.removeEventListener('pointercancel', onWindowUp);
    };
  }, []);

  useEffect(() => {
    if (focusedIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFocusedIdx(null);
      else if (e.key === 'ArrowRight') {
        setFocusedIdx((prev) => (prev === null ? null : (prev + 1) % worldCards.length));
      } else if (e.key === 'ArrowLeft') {
        setFocusedIdx((prev) =>
          prev === null ? null : (prev - 1 + worldCards.length) % worldCards.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focusedIdx, worldCards.length]);

  return (
    <section
      aria-label="Interactive 3D Photo World"
      className="relative min-h-[100dvh] h-[100dvh] w-full bg-[#040407] text-white overflow-hidden flex flex-col items-center justify-center select-none"
    >
      {/* Subtle twinkling starfield */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {stars.map((s, idx) => (
          <span
            key={idx}
            className="absolute rounded-full bg-white"
            style={{
              left: `${s.left}%`,
              top: `${s.top}%`,
              width: s.size,
              height: s.size,
              opacity: s.opacity,
            }}
          />
        ))}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(232,137,26,0.08),transparent_58%)]" />
      </div>

      {/* Top instruction hint */}
      <div className="pointer-events-none absolute top-5 sm:top-7 inset-x-0 z-30 flex flex-col items-center text-center px-5">
        <p className="text-[10px] sm:text-xs uppercase tracking-[0.26em] text-white/60">
          Our 3D World of Memories
        </p>
        <p className="mt-1 font-hand text-lg sm:text-2xl text-[#fde6c4]">
          Drag to spin · Tap any photo
        </p>
      </div>

      {/* Interactive 3D Orbit Stage */}
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        className="relative z-10 w-full h-full cursor-grab active:cursor-grabbing touch-pan-y"
      >
        {worldCards.map((card, idx) => (
          <button
            key={card.id}
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            type="button"
            onClick={() => {
              if (rotRef.current.dragDist < 8) {
                setFocusedIdx(idx);
              }
            }}
            aria-label={`Inspect ${card.alt}`}
            style={{ left: '50%', top: '50%' }}
            className="absolute w-[104px] sm:w-[164px] md:w-[188px] aspect-[4/3] rounded-xl overflow-hidden bg-[#141418] p-1 border border-white/25 shadow-[0_18px_45px_rgba(0,0,0,0.7)] hover:border-[#E8891A] transition-colors cursor-pointer will-change-transform"
          >
            <SafeImage
              src={card.src}
              alt={card.alt}
              fallbackIndex={idx}
              draggable={false}
              className={`w-full h-full object-cover ${card.crop || 'object-[50%_24%]'} rounded-lg pointer-events-none`}
            />
          </button>
        ))}
      </div>

      {/* Lightbox preview with date + memory caption when clicking a photo in the 3D world */}
      <AnimatePresence>
        {focusedIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setFocusedIdx(null)}
            className="fixed inset-0 z-[80] bg-black/82 backdrop-blur-md flex items-center justify-center p-3 sm:p-4"
          >
            <motion.div
              key={worldCards[focusedIdx].id}
              initial={{ scale: 0.9, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 240, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-[min(94vw,760px)] max-h-[88dvh] overflow-y-auto w-full rounded-2xl bg-[#121116] border border-white/20 shadow-[0_32px_90px_rgba(0,0,0,0.85)] flex flex-col sm:flex-row"
            >
              {/* Photo Stage */}
              <div className="relative w-full sm:w-[56%] aspect-[4/3.6] sm:aspect-auto sm:min-h-[420px] bg-black overflow-hidden shrink-0">
                <SafeImage
                  src={worldCards[focusedIdx].src}
                  alt={worldCards[focusedIdx].alt}
                  className={`w-full h-full object-cover ${worldCards[focusedIdx].crop || 'object-[50%_22%]'}`}
                />
                <div className="absolute bottom-2.5 left-2.5 sm:bottom-3 sm:left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/15 text-[10.5px] sm:text-[11px] text-[#FDE6C4]">
                  <Calendar className="w-3 h-3 text-[#E8891A]" />
                  <span>{worldCards[focusedIdx].date}</span>
                </div>
              </div>

              {/* Memory Caption Panel */}
              <div className="flex-1 p-4 sm:p-6 flex flex-col justify-between gap-3 sm:gap-4 text-left bg-gradient-to-b from-[#17151c] to-[#100e13]">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-[#E8891A] font-accent">
                    <Sparkles className="w-3 h-3" />
                    <span>Memory {focusedIdx + 1} of {worldCards.length}</span>
                  </div>
                  <h3 className="mt-1.5 sm:mt-2 font-display text-xl sm:text-[26px] leading-tight text-[#FFF8EF]">
                    {worldCards[focusedIdx].title}
                  </h3>
                  <p className="mt-2 font-serif italic text-[13px] sm:text-sm text-white/80 leading-relaxed">
                    “{worldCards[focusedIdx].caption}”
                  </p>
                  <div className="mt-3 sm:mt-4 pt-3 border-t border-white/10">
                    <p
                      className="text-[13.5px] sm:text-[15px] leading-[1.68] text-[#FDE6C4]"
                      style={{ fontFamily: '"Noto Serif Bengali", "Outfit", sans-serif' }}
                    >
                      {worldCards[focusedIdx].banglaNote}
                    </p>
                  </div>
                </div>

                {/* Lightbox Prev / Next Navigation */}
                <div className="flex items-center justify-between gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      setFocusedIdx((prev) =>
                        prev === null ? 0 : (prev - 1 + worldCards.length) % worldCards.length
                      )
                    }
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs font-medium text-white cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setFocusedIdx((prev) =>
                        prev === null ? 0 : (prev + 1) % worldCards.length
                      )
                    }
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-full bg-[#E8891A] hover:bg-[#F29A2E] text-xs font-semibold text-white cursor-pointer transition-colors"
                  >
                    <span>Next Memory</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setFocusedIdx(null)}
                aria-label="Close photo preview"
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/60 hover:bg-black/85 border border-white/15 text-white flex items-center justify-center cursor-pointer z-20"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
