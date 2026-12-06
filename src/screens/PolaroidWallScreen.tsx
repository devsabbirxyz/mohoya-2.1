import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useInView, useReducedMotion } from 'motion/react';
import { X } from 'lucide-react';
import { contentConfig } from '../content.config';
import { SafeImage } from '../components/SafeImage';

interface ButterflySpec {
  id: string;
  color: string;
  wingLight: string;
  stroke: string;
  left: number;
  top: number;
  text: string;
}

const ButterflyButton: React.FC<{
  spec: ButterflySpec;
  index: number;
  isPhone: boolean;
  onSelect: (note: ButterflySpec) => void;
}> = ({ spec, index, isPhone, onSelect }) => {
  const driftX = index % 2 === 0 ? [0, 14, -8, 10, 0] : [0, -14, 10, -8, 0];
  const driftY = [0, -12, -3, -15, 0];
  const safeLeft = isPhone ? Math.min(spec.left, 78) : spec.left;

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(spec)}
      aria-label={`Tap butterfly ${index + 1} to read a Bangla love note`}
      title="Tap the butterfly"
      initial={{ opacity: 0, scale: 0.7 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      animate={{
        x: driftX,
        y: driftY,
        rotate: [-6, 8, -4, 6, -6],
      }}
      transition={{
        x: { duration: 6.5 + index * 0.8, repeat: Infinity, ease: 'easeInOut' },
        y: { duration: 4.8 + index * 0.6, repeat: Infinity, ease: 'easeInOut' },
        rotate: { duration: 5.5, repeat: Infinity, ease: 'easeInOut' },
      }}
      whileHover={{ scale: 1.25 }}
      whileTap={{ scale: 0.92 }}
      style={{ left: `${safeLeft}%`, top: `${spec.top}%` }}
      className="absolute z-30 p-2.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E8891A] rounded-full"
    >
      <motion.svg
        width="36"
        height="32"
        viewBox="0 0 42 36"
        fill="none"
        animate={{ scaleX: [1, 0.7, 1] }}
        transition={{ duration: 0.45 + index * 0.05, repeat: Infinity, ease: 'easeInOut' }}
        className="drop-shadow-[0_4px_10px_rgba(40,20,10,0.28)]"
      >
        {/* Left upper & lower wing */}
        <path
          d="M20 17 C13 6, 2 4, 4 14 C5 20, 14 21, 20 19 Z"
          fill={spec.color}
          stroke={spec.stroke}
          strokeWidth="1"
        />
        <path
          d="M20 19 C13 21, 6 26, 10 31 C14 34, 19 26, 20 21 Z"
          fill={spec.wingLight}
          stroke={spec.stroke}
          strokeWidth="0.9"
        />
        {/* Right upper & lower wing */}
        <path
          d="M22 17 C29 6, 40 4, 38 14 C37 20, 28 21, 22 19 Z"
          fill={spec.color}
          stroke={spec.stroke}
          strokeWidth="1"
        />
        <path
          d="M22 19 C29 21, 36 26, 32 31 C28 34, 23 26, 22 21 Z"
          fill={spec.wingLight}
          stroke={spec.stroke}
          strokeWidth="0.9"
        />
        <circle cx="11" cy="12" r="2" fill="#FFF8EE" opacity="0.82" />
        <circle cx="31" cy="12" r="2" fill="#FFF8EE" opacity="0.82" />
        <rect x="19.8" y="11" width="2.4" height="14" rx="1.2" fill="#3B2B20" />
        <path d="M20.5 11 Q17 6 14 6" stroke="#3B2B20" strokeWidth="1" strokeLinecap="round" />
        <path d="M21.5 11 Q25 6 28 6" stroke="#3B2B20" strokeWidth="1" strokeLinecap="round" />
      </motion.svg>
    </motion.button>
  );
};

export const PolaroidWallScreen: React.FC = () => {
  const prefersReduced = Boolean(useReducedMotion());
  const sectionRef = useRef<HTMLElement | null>(null);
  const wallRef = useRef<HTMLDivElement | null>(null);
  const wallInView = useInView(sectionRef, { once: true, amount: 0.05 });
  const [zOrder, setZOrder] = useState<Record<string, number>>({});
  const topZRef = useRef(25);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeNote, setActiveNote] = useState<ButterflySpec | null>(null);
  const [isPhone, setIsPhone] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  const polaroids = contentConfig.polaroidWall.polaroids;
  const butterflies = contentConfig.polaroidWall.butterflyNotes;

  useEffect(() => {
    const onResize = () => setIsPhone(window.innerWidth < 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const bringToFront = (id: string) => {
    topZRef.current += 1;
    const nextZ = topZRef.current;
    setActiveId(id);
    setZOrder((prev) => ({ ...prev, [id]: nextZ }));
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Polaroid photo memories wall"
      className="relative w-full paper-cream text-[#111111] overflow-hidden select-none py-10 sm:py-14"
    >
      {/* Barely visible doodle icons (stars, hearts, ribbon) at 6% opacity */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full z-0 opacity-[0.06] text-[#3B2B20]"
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <path
          d="M110 120 L118 142 L140 150 L118 158 L110 180 L102 158 L80 150 L102 142 Z"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path
          d="M1040 110 C1025 85, 1055 68, 1072 88 C1089 68, 1119 85, 1104 110 C1089 135, 1072 152, 1072 152 C1072 152, 1055 135, 1040 110 Z"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path
          d="M160 660 Q 210 610 260 660 T 360 660"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M960 620 C940 590, 995 570, 990 610 C1025 590, 1040 640, 1000 650 L1030 710 M990 610 L955 705"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M590 70 L595 85 L610 90 L595 95 L590 110 L585 95 L570 90 L585 85 Z"
          stroke="currentColor"
          strokeWidth="1.8"
        />
      </svg>

      {/* Polaroid Wall Canvas */}
      <div
        ref={wallRef}
        className={`relative z-10 w-full transition-[filter] duration-300 ${
          isPhone ? 'pb-16' : 'h-[86dvh] min-h-[640px] max-h-[820px]'
        } ${activeNote ? 'blur-[4px]' : 'blur-0'}`}
      >
        {/* Subtle handwritten wall title */}
        <motion.h2
          initial={{ opacity: 0, y: 8 }}
          animate={wallInView ? { opacity: 1, y: 0 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="text-center font-hand text-[28px] sm:text-[32px] leading-none text-[#5E5A54] pointer-events-none mb-6 sm:mb-0 px-4"
        >
          {contentConfig.polaroidWall.wallHeading}
        </motion.h2>

        {/* Multiple fluttering butterflies — clicking any opens a Bengali birthday/love message */}
        {butterflies.map((spec, idx) => (
          <ButterflyButton
            key={spec.id}
            spec={spec}
            index={idx}
            isPhone={isPhone}
            onSelect={setActiveNote}
          />
        ))}

        {isPhone ? (
          /* Clean 2-column staggered mobile Polaroid grid: zero edge clipping, zero scroll trap */
          <div className="relative z-10 grid grid-cols-2 gap-x-3.5 gap-y-5 pl-3.5 pr-9 pt-1">
            {polaroids.map((item, idx) => {
              const isActive = activeId === item.id;
              const gentleTilt = idx % 2 === 0 ? -2.2 : 2.2;
              const staggerDown = idx % 2 === 1 ? 'mt-4' : '';

              return (
                <motion.button
                  key={`phone-${item.id}`}
                  type="button"
                  onClick={() => bringToFront(item.id)}
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 16, rotate: gentleTilt }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    rotate: isActive ? 0 : gentleTilt,
                    scale: isActive ? 1.04 : 1,
                  }}
                  transition={{
                    opacity: { duration: 0.3, delay: prefersReduced ? 0 : idx * 0.04 },
                    y: { type: 'spring', stiffness: 170, damping: 18, delay: prefersReduced ? 0 : idx * 0.04 },
                    rotate: { type: 'spring', stiffness: 220, damping: 18 },
                    scale: { type: 'spring', stiffness: 240, damping: 18 },
                  }}
                  style={{ zIndex: isActive ? 35 : 12 + idx }}
                  className={`relative block w-full text-left cursor-pointer touch-pan-y will-change-transform ${staggerDown}`}
                >
                  <div
                    className={`relative bg-[#FFFFFF] rounded-[3px] pt-[7px] px-[7px] pb-[30px] transition-shadow duration-200 ${
                      isActive
                        ? 'shadow-[0_18px_36px_rgba(40,30,20,0.3)]'
                        : 'shadow-[0_6px_14px_rgba(40,30,20,0.18)]'
                    }`}
                  >
                    <svg
                      aria-hidden="true"
                      width="15"
                      height="14"
                      viewBox="0 0 16 15"
                      fill="none"
                      className="absolute -top-[7px] left-1/2 -translate-x-1/2 drop-shadow-sm pointer-events-none"
                    >
                      <path
                        d="M8 14.2C8 14.2 1 9.6 1 4.8C1 2.5 2.8 0.8 5 0.8C6.4 0.8 7.5 1.5 8 2.6C8.5 1.5 9.6 0.8 11 0.8C13.2 0.8 15 2.5 15 4.8C15 9.6 8 14.2 8 14.2Z"
                        fill="#F0506E"
                      />
                      <circle cx="5.2" cy="4.2" r="1.2" fill="rgba(255,255,255,0.65)" />
                    </svg>

                    <div className="relative aspect-square w-full overflow-hidden rounded-[1px] pointer-events-none">
                      <SafeImage
                        src={item.src}
                        alt={item.alt}
                        fallbackIndex={idx}
                        draggable={false}
                        className={`w-full h-full object-cover ${item.crop || 'object-[50%_24%]'}`}
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 shadow-[inset_0_0_8px_rgba(0,0,0,0.14)]"
                      />
                    </div>

                    <p className="absolute inset-x-1.5 bottom-[7px] text-center font-hand text-[16px] leading-none text-[#4A443D] truncate pointer-events-none">
                      {item.caption}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        ) : (
          /* Desktop Freeform Draggable Polaroid Wall — all 10 cards animate cleanly together */
          polaroids.map((item, idx) => {
            const cardZ = zOrder[item.id] ?? 12 + idx;
            const isActive = activeId === item.id;
            const dropDelay = prefersReduced ? 0 : idx * 0.05;

            return (
              <motion.div
                key={`desktop-${item.id}`}
                drag
                dragConstraints={wallRef}
                dragElastic={0.08}
                dragMomentum={false}
                initial={
                  prefersReduced
                    ? { opacity: 0, rotate: item.rotation }
                    : { opacity: 0, y: -26, rotate: item.rotation + 8 }
                }
                animate={
                  wallInView
                    ? { opacity: 1, y: 0, rotate: item.rotation }
                    : { opacity: 1, y: 0, rotate: item.rotation }
                }
                whileHover={prefersReduced ? undefined : { scale: 1.04 }}
                whileDrag={{
                  scale: 1.08,
                  rotate: 0,
                  cursor: 'grabbing',
                }}
                transition={{
                  opacity: { duration: 0.3, delay: dropDelay },
                  y: { type: 'spring', stiffness: 160, damping: 16, delay: dropDelay },
                  rotate: { type: 'spring', stiffness: 160, damping: 16, delay: dropDelay },
                }}
                onPointerDown={() => bringToFront(item.id)}
                style={{
                  position: 'absolute',
                  left: `${item.desktopLeft}%`,
                  top: `${item.desktopTop}%`,
                  width: `${item.desktopWidth}px`,
                  zIndex: cardZ,
                }}
                className="cursor-grab active:cursor-grabbing touch-none will-change-transform"
              >
                <div
                  className={`relative bg-[#FFFFFF] rounded-[3px] pt-[10px] px-[10px] pb-[36px] transition-shadow duration-200 ${
                    isActive
                      ? 'shadow-[0_18px_36px_rgba(40,30,20,0.28)]'
                      : 'shadow-[0_6px_14px_rgba(40,30,20,0.18)]'
                  }`}
                >
                  <svg
                    aria-hidden="true"
                    width="16"
                    height="15"
                    viewBox="0 0 16 15"
                    fill="none"
                    className="absolute -top-[8px] left-1/2 -translate-x-1/2 drop-shadow-sm pointer-events-none"
                  >
                    <path
                      d="M8 14.2C8 14.2 1 9.6 1 4.8C1 2.5 2.8 0.8 5 0.8C6.4 0.8 7.5 1.5 8 2.6C8.5 1.5 9.6 0.8 11 0.8C13.2 0.8 15 2.5 15 4.8C15 9.6 8 14.2 8 14.2Z"
                      fill="#F0506E"
                    />
                    <circle cx="5.2" cy="4.2" r="1.2" fill="rgba(255,255,255,0.65)" />
                  </svg>

                  <div className="relative aspect-square w-full overflow-hidden rounded-[1px] pointer-events-none">
                    <SafeImage
                      src={item.src}
                      alt={item.alt}
                      fallbackIndex={idx}
                      draggable={false}
                      className={`w-full h-full object-cover ${item.crop || 'object-[50%_24%]'}`}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 shadow-[inset_0_0_8px_rgba(0,0,0,0.14)]"
                    />
                  </div>

                  <p className="absolute inset-x-2 bottom-[8px] text-center font-hand text-[19px] leading-none text-[#4A443D] truncate pointer-events-none">
                    {item.caption}
                  </p>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Bengali Birthday / Love Note Popup triggered by clicking any butterfly */}
      <AnimatePresence>
        {activeNote && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setActiveNote(null)}
            className="absolute inset-0 z-50 bg-black/25 flex items-center justify-center px-4"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Bangla birthday love note"
              onClick={(e) => e.stopPropagation()}
              initial={prefersReduced ? { opacity: 0 } : { scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.94, y: 12, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 220, damping: 22 }}
              className="w-[min(88vw,430px)] rounded-[22px] bg-[rgba(24,24,27,0.95)] backdrop-blur-[12px] px-[20px] py-[18px] shadow-[0_24px_60px_rgba(0,0,0,0.5)] border border-white/12 text-left"
            >
              <div className="flex items-center justify-between text-[11px] text-[#B8B2A8] mb-2.5">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full inline-block"
                    style={{ backgroundColor: activeNote.color }}
                  />
                  <span className="tabular-nums font-medium">
                    {contentConfig.polaroidWall.messageTime}
                  </span>
                  <span>·</span>
                  <span style={{ fontFamily: '"Noto Serif Bengali", serif' }}>
                    {contentConfig.polaroidWall.messageStatus}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveNote(null)}
                  aria-label="Close note"
                  className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 text-white/80 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <p
                className="text-[16px] sm:text-[17px] leading-[1.75] text-white font-normal"
                style={{ fontFamily: '"Noto Serif Bengali", "Outfit", sans-serif' }}
              >
                {activeNote.text}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
