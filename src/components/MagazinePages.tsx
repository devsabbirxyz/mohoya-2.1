import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Play, Pause, SkipBack, SkipForward, Heart, Sparkles, PenTool, ZoomIn } from 'lucide-react';
import { contentConfig } from '../content.config';
import { SafeImage } from './SafeImage';
import { birthdayAudio, type AudioState } from '../utils/audioEngine';

/** 18-page Spiral-Bound Scrapbook Diary matching all 6 reference spreads + advanced interactions. */

export interface DiaryPhotoZoomPayload {
  src: string;
  caption: string;
  secretNote: string;
}

interface MagazinePageProps {
  pageNumber: number; // 1..18
  animateEntrance?: boolean;
  onJumpToPage?: (pageNum: number) => void;
  onZoomPhoto?: (payload: DiaryPhotoZoomPayload) => void;
  onOpenSignPad?: () => void;
  savedSignature?: string | null;
  savedPersonalNote?: string;
}

const TOC_TARGET_PAGES = [2, 4, 6, 8, 12, 14];

function formatAudioTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;
}

const LiveMeltingMusicCard: React.FC<{ coverPhoto: string }> = ({ coverPhoto }) => {
  const [audioState, setAudioState] = useState<AudioState>(() => birthdayAudio.getState());

  useEffect(() => {
    return birthdayAudio.subscribe(setAudioState);
  }, []);

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    void birthdayAudio.toggle();
  };

  const handleRestart = (e: React.MouseEvent) => {
    e.stopPropagation();
    birthdayAudio.restartTrack();
  };

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      className="relative w-[78%] max-w-[208px] my-1"
    >
      <div className="rounded-t-[14px] rounded-b-[4px] bg-[#232220] text-white p-2.5 shadow-lg">
        <div className="relative aspect-[4/3.6] w-full overflow-hidden rounded-[8px]">
          <SafeImage
            src={coverPhoto}
            alt="Favorite memory"
            className="w-full h-full object-cover object-top"
          />
          {audioState.isPlaying && (
            <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded-full bg-black/65 text-[8px] font-medium text-[#FDE68A] tracking-wider uppercase">
              Playing ♪
            </span>
          )}
        </div>
        <div className="mt-2 flex items-center justify-center gap-3 text-white/90">
          <button
            type="button"
            onClick={handleRestart}
            aria-label="Restart birthday song"
            className="p-1 rounded-full hover:bg-white/15 transition-colors cursor-pointer"
          >
            <SkipBack className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={handleToggle}
            aria-label={audioState.isPlaying ? 'Pause birthday song' : 'Play birthday song'}
            className="w-7 h-7 rounded-full bg-white hover:bg-[#FDE68A] text-[#161413] flex items-center justify-center shadow transition-colors cursor-pointer"
          >
            {audioState.isPlaying ? (
              <Pause className="w-3.5 h-3.5 fill-current" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
            )}
          </button>
          <button
            type="button"
            onClick={handleRestart}
            aria-label="Replay melody"
            className="p-1 rounded-full hover:bg-white/15 transition-colors cursor-pointer"
          >
            <SkipForward className="w-3 h-3" />
          </button>
        </div>
        <div className="mt-2 flex items-center gap-1.5">
          <div className="h-1 flex-1 rounded-full bg-white/20 overflow-hidden">
            <div
              className="h-full bg-[#E8891A] rounded-full transition-transform duration-300 origin-left"
              style={{ transform: `scaleX(${Math.max(0.06, audioState.progress)})` }}
            />
          </div>
          <span className="text-[8px] tabular-nums text-white/65 shrink-0">
            {formatAudioTime(audioState.currentTime)}
          </span>
        </div>
      </div>
      <svg
        viewBox="0 0 200 34"
        className="w-full h-7 -mt-0.5 text-[#232220] block"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 0 H200 V4 C190 4, 188 22, 182 22 C176 22, 174 5, 164 5 C154 5, 150 28, 143 28 C136 28, 134 6, 122 6 C112 6, 109 18, 103 18 C97 18, 95 4, 84 4 C74 4, 70 30, 62 30 C54 30, 52 7, 42 7 C32 7, 30 20, 24 20 C18 20, 16 4, 0 4 Z"
          fill="currentColor"
        />
      </svg>
    </div>
  );
};

const SpinningVinylDisc: React.FC<{ coverPhoto: string }> = ({ coverPhoto }) => {
  const [audioState, setAudioState] = useState<AudioState>(() => birthdayAudio.getState());

  useEffect(() => {
    return birthdayAudio.subscribe(setAudioState);
  }, []);

  return (
    <button
      type="button"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        void birthdayAudio.toggle();
      }}
      aria-label={audioState.isPlaying ? 'Pause vinyl music' : 'Play vinyl music'}
      title={audioState.isPlaying ? 'Pause song' : 'Tap vinyl to play song'}
      className="group absolute -left-16 top-[22%] w-36 h-36 sm:w-44 sm:h-44 rounded-full border-[3px] border-[#e7cfa0]/75 shadow-[0_14px_34px_rgba(0,0,0,0.45)] flex items-center justify-center cursor-pointer z-20 transition-transform hover:scale-105"
      style={{
        background:
          'repeating-radial-gradient(circle at center, #111013 0px, #111013 2px, #1f1e24 2.5px, #111013 4px)',
      }}
    >
      {/* Subtle diagonal vinyl light reflection */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full opacity-35"
        style={{
          background:
            'conic-gradient(from 35deg, transparent 0deg, rgba(255,255,255,0.45) 28deg, transparent 60deg, transparent 180deg, rgba(255,255,255,0.35) 205deg, transparent 245deg)',
        }}
      />
      <div
        className="w-full h-full rounded-full flex items-center justify-center"
        style={{
          animation: 'spin 9s linear infinite',
          animationPlayState: audioState.isPlaying ? 'running' : 'paused',
        }}
      >
        <div className="w-[54%] h-[54%] rounded-full overflow-hidden border-2 border-[#e11d48] shadow-inner">
          <SafeImage
            src={coverPhoto}
            alt="Vinyl disc"
            className="w-full h-full object-cover object-[50%_20%]"
          />
        </div>
        <span className="absolute w-4 h-4 rounded-full bg-[#FBF8F2] flex items-center justify-center shadow">
          <span className="w-1.5 h-1.5 rounded-full bg-[#18181b]" />
        </span>
      </div>
      <span className="pointer-events-none absolute right-2 bottom-2 px-1.5 py-0.5 rounded-full bg-black/80 border border-[#f5dfa8]/35 text-[8px] font-semibold text-[#FDE68A] opacity-95 group-hover:opacity-100">
        {audioState.isPlaying ? '♪ ON' : '▶ TAP'}
      </span>
    </button>
  );
};

const PressedBotanicalSvg: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 80 110" fill="none" className={className} aria-hidden="true">
    <path d="M40 104 C40 76, 36 48, 44 16" stroke="#786552" strokeWidth="1.4" strokeLinecap="round" />
    <path d="M41 72 C24 68, 16 56, 12 46 C24 48, 35 58, 41 72 Z" fill="#a3b18a" opacity="0.55" />
    <path d="M40 54 C56 48, 66 36, 70 26 C58 29, 46 40, 40 54 Z" fill="#a3b18a" opacity="0.55" />
    <circle cx="44" cy="18" r="7" fill="#fda4af" opacity="0.82" />
    <circle cx="37" cy="22" r="5" fill="#fecdd3" opacity="0.85" />
    <circle cx="51" cy="22" r="5" fill="#fecdd3" opacity="0.85" />
    <circle cx="44" cy="19" r="2.6" fill="#f59e0b" />
  </svg>
);

const BarcodeGraphic: React.FC<{ code: string; darkMode?: boolean }> = ({
  code,
  darkMode = false,
}) => (
  <div
    className={`w-[70px] h-[34px] px-1.5 py-1 rounded-[2px] flex flex-col items-center justify-between ${
      darkMode ? 'bg-white/95' : 'bg-white'
    }`}
  >
    <div className="flex items-end gap-[1.3px] h-[18px] w-full justify-center">
      {[2, 1, 2.5, 1, 1.5, 1, 2, 1, 3, 1, 1.5, 2, 1, 2].map((w, i) => (
        <span key={i} className="bg-[#111111] h-full" style={{ width: `${w}px` }} />
      ))}
    </div>
    <span className="text-[5.5px] font-mono tracking-[0.12em] text-[#111111] leading-none">
      {code}
    </span>
  </div>
);

const WashiTape: React.FC<{ className?: string; color?: string }> = ({
  className = '',
  color = 'bg-[#E9C46A]/80',
}) => (
  <span
    aria-hidden="true"
    className={`pointer-events-none absolute w-10 h-3 ${color} shadow-[0_1px_2px_rgba(0,0,0,0.14)] ${className}`}
  />
);

const GinghamPatch: React.FC<{ className?: string; style?: React.CSSProperties }> = ({
  className = '',
  style,
}) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none absolute ${className}`}
    style={{
      backgroundImage:
        'linear-gradient(90deg, rgba(210,45,62,0.48) 50%, transparent 50%), linear-gradient(rgba(210,45,62,0.48) 50%, transparent 50%)',
      backgroundSize: '12px 12px',
      backgroundColor: '#fff6f6',
      ...style,
    }}
  />
);

const CherryBowSvg: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <path d="M32 18 C24 30, 18 36, 18 42" stroke="#3f6212" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M32 18 C40 30, 46 36, 46 42" stroke="#3f6212" strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="18" cy="46" r="9.5" fill="#dc2626" />
    <circle cx="15" cy="43" r="2.2" fill="#fca5a5" opacity="0.7" />
    <circle cx="46" cy="46" r="9.5" fill="#dc2626" />
    <circle cx="43" cy="43" r="2.2" fill="#fca5a5" opacity="0.7" />
    {/* Pink ribbon bow at top */}
    <path d="M32 18 C20 10, 16 20, 26 22 Z" fill="#f9a8d4" stroke="#db2777" strokeWidth="1" />
    <path d="M32 18 C44 10, 48 20, 38 22 Z" fill="#f9a8d4" stroke="#db2777" strokeWidth="1" />
    <circle cx="32" cy="19" r="3" fill="#f472b6" />
  </svg>
);

const VintageCameraSvg: React.FC<{ photoSrc: string }> = ({ photoSrc }) => (
  <div className="relative w-[178px] sm:w-[205px] h-[126px] sm:h-[144px] rounded-[14px] bg-gradient-to-br from-[#e5e7eb] via-[#cbd5e1] to-[#94a3b8] p-2.5 shadow-[0_18px_36px_rgba(0,0,0,0.55)] border border-white/70 rotate-[-4deg] flex items-center justify-between">
    {/* Camera top shutter & flash */}
    <span className="absolute -top-2.5 left-5 w-7 h-2.5 rounded-t bg-[#64748b] border border-white/40" />
    <span className="absolute top-2.5 right-3 w-6 h-4 rounded-sm bg-[#1e293b] border border-white/40" />
    {/* Left dark grip with mini moon/photo lens */}
    <div className="w-[48%] h-full rounded-[10px] bg-[#18181b] p-1.5 flex items-center justify-center border border-white/20">
      <div className="w-full h-full rounded-full overflow-hidden border-2 border-[#cbd5e1]/60">
        <SafeImage src={photoSrc} alt="Camera lens memory" className="w-full h-full object-cover object-[50%_24%]" />
      </div>
    </div>
    {/* Right metallic dials & lens ring */}
    <div className="w-[46%] h-full flex flex-col items-center justify-center gap-2">
      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-[#334155] to-[#0f172a] border-4 border-[#f8fafc] shadow-inner flex items-center justify-center">
        <div className="w-9 h-9 rounded-full bg-[#1e293b] border border-white/30 flex items-center justify-center">
          <div className="w-4 h-4 rounded-full bg-sky-300/40" />
        </div>
      </div>
    </div>
  </div>
);

const RedRibbonBow: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 48 30" fill="none" className={className} aria-hidden="true">
    <path d="M24 14 C10 2, 4 18, 18 18 Z" fill="#e11d48" />
    <path d="M24 14 C38 2, 44 18, 30 18 Z" fill="#e11d48" />
    <path d="M22 15 L14 28 M26 15 L34 28" stroke="#be123c" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="24" cy="14" r="3.2" fill="#fda4af" />
  </svg>
);

const StarSticker: React.FC<{ className?: string; color?: string }> = ({
  className = '',
  color = '#dc2626',
}) => (
  <svg viewBox="0 0 32 32" fill={color} className={className} aria-hidden="true">
    <path d="M16 2 L20 11 L30 12 L22.5 18.5 L24.5 29 L16 23.5 L7.5 29 L9.5 18.5 L2 12 L12 11 Z" />
  </svg>
);

const DiaryButterflySvg: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 56 46" fill="none" className={className} aria-hidden="true">
    <path d="M27 22 C16 4, 2 4, 5 19 C7 27, 19 28, 27 25 Z" fill="#334155" stroke="#0f172a" strokeWidth="1.2" />
    <path d="M27 25 C17 28, 8 36, 14 42 C20 45, 25 34, 27 27 Z" fill="#64748b" stroke="#0f172a" strokeWidth="1" />
    <path d="M29 22 C40 4, 54 4, 51 19 C49 27, 37 28, 29 25 Z" fill="#334155" stroke="#0f172a" strokeWidth="1.2" />
    <path d="M29 25 C39 28, 48 36, 42 42 C36 45, 31 34, 29 27 Z" fill="#64748b" stroke="#0f172a" strokeWidth="1" />
    <circle cx="14" cy="15" r="3" fill="#f8fafc" opacity="0.7" />
    <circle cx="42" cy="15" r="3" fill="#f8fafc" opacity="0.7" />
    <rect x="26.5" y="13" width="3" height="20" rx="1.5" fill="#0f172a" />
  </svg>
);

const FeatherSvg: React.FC = () => (
  <svg viewBox="0 0 64 64" fill="none" className="w-9 h-9 sm:w-11 sm:h-11 text-[#8C877F]/60" aria-hidden="true">
    <path
      d="M52 10 C38 12, 22 24, 14 42 L10 54 L22 50 C40 42, 52 26, 52 10 Z"
      stroke="currentColor"
      strokeWidth="1.2"
      fill="rgba(185, 138, 90, 0.08)"
    />
    <path d="M52 10 L10 54" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
    <path d="M36 26 L26 24 M30 32 L21 31 M42 20 L34 18 M25 38 L27 46" stroke="currentColor" strokeWidth="0.9" />
  </svg>
);

const CountUpStat: React.FC<{
  target: number | null;
  display: string;
  active: boolean;
}> = ({ target, display, active }) => {
  const [val, setVal] = useState<number>(0);

  useEffect(() => {
    if (target === null) return;
    if (!active) {
      setVal(target);
      return;
    }
    const start = performance.now();
    const duration = 1200;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setVal(Math.round(eased * target));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, target]);

  return <span>{target === null ? display : val}</span>;
};

const PageFooterNumber: React.FC<{ num: number; align: 'left' | 'right' }> = ({
  num,
  align,
}) => (
  <span
    className={`absolute bottom-2.5 ${
      align === 'left' ? 'left-3.5' : 'right-3.5'
    } font-serif text-[10px] text-[#8C877F] tabular-nums select-none`}
  >
    {String(num).padStart(2, '0')}
  </span>
);

const RANSOM_LETTERS = [
  { ch: 'S', bg: '#18181b', fg: '#f8fafc', rot: '-4deg' },
  { ch: 'k', bg: '#f8fafc', fg: '#18181b', rot: '3deg' },
  { ch: 'e', bg: '#fda4af', fg: '#18181b', rot: '-2deg' },
  { ch: 't', bg: '#18181b', fg: '#f8fafc', rot: '4deg' },
  { ch: 'c', bg: '#f8fafc', fg: '#be123c', rot: '-3deg' },
  { ch: 'h', bg: '#18181b', fg: '#f8fafc', rot: '2deg' },
  { ch: 'b', bg: '#fef08a', fg: '#18181b', rot: '-3deg' },
  { ch: 'o', bg: '#18181b', fg: '#f8fafc', rot: '3deg' },
  { ch: 'o', bg: '#f8fafc', fg: '#18181b', rot: '-2deg' },
  { ch: 'k', bg: '#be123c', fg: '#fff1f2', rot: '4deg' },
];

export const MagazinePage: React.FC<MagazinePageProps> = ({
  pageNumber,
  animateEntrance = true,
  onJumpToPage,
  onZoomPhoto,
  onOpenSignPad,
  savedSignature,
  savedPersonalNote,
}) => {
  const mag = contentConfig.magazine;
  const openZoom = (src: string, caption: string, secretNote: string) => (e: React.MouseEvent) => {
    e.stopPropagation();
    onZoomPhoto?.({ src, caption, secretNote });
  };
  const itemAnim = (idx: number) =>
    animateEntrance
      ? {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: 0.4,
            delay: idx * 0.06,
            ease: [0.22, 1, 0.36, 1] as const,
          },
        }
      : { initial: false as const, animate: { opacity: 1, y: 0 } };

  switch (pageNumber) {
    // PAGE 1: CUSTOM PHOTO-PRINTED HARDCOVER DIARY COVER
    case 1:
      return (
        <div className="relative w-full h-full overflow-hidden bg-[#141216] text-white select-none">
          {/* Full-bleed Printed Cover Photograph */}
          <SafeImage
            src={mag.diaryCoverPhoto}
            alt="Mohuya printed hardcover diary cover"
            className="absolute inset-0 w-full h-full object-cover object-[50%_20%] contrast-[1.03] saturate-[1.06]"
          />

          {/* Subtle matte printed paper grain + glossy hardcover light reflection */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.14] mix-blend-overlay"
            style={{
              backgroundImage:
                'repeating-linear-gradient(0deg, rgba(255,255,255,0.4) 0px, rgba(255,255,255,0.4) 1px, transparent 1px, transparent 3px), repeating-linear-gradient(90deg, rgba(0,0,0,0.35) 0px, rgba(0,0,0,0.35) 1px, transparent 1px, transparent 3px)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(125deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.03) 34%, transparent 56%, rgba(0,0,0,0.28) 100%)',
            }}
          />

          {/* Top & bottom soft editorial readability vignettes (keeping her face & blue saree 100% clear) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[30%] bg-gradient-to-b from-black/72 via-black/32 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[36%] bg-gradient-to-t from-[#0d0a0c]/92 via-[#0d0a0c]/58 to-transparent"
          />

          {/* Realistic vertical hardcover binding groove next to spiral rings */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-7 sm:left-8 w-[3px] bg-gradient-to-r from-black/55 via-white/30 to-transparent z-10"
          />

          {/* Fine Gold-Foil Embossed Collector Border Frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-3 right-3 bottom-3 left-9 sm:left-10 rounded-[3px] border border-[#f5dfa8]/55 shadow-[inset_0_0_16px_rgba(0,0,0,0.25)] z-10"
          />

          {/* Printed Cover Typography Layer */}
          <div className="relative z-20 w-full h-full pl-11 pr-5 py-5 flex flex-col justify-between">
            {/* Top Foil Masthead */}
            <div className="flex flex-col items-center text-center pt-0.5">
              <span className="font-accent text-[7.5px] sm:text-[8.5px] tracking-[0.34em] uppercase text-[#f7e2b3]/95 drop-shadow">
                {mag.issueLine} · PRINTED EDITION
              </span>
              <h2
                className="mt-1 font-display text-[28px] sm:text-[36px] tracking-[0.2em] uppercase leading-none text-[#FFF9EE]"
                style={{
                  textShadow:
                    '0 2px 14px rgba(0,0,0,0.65), 0 1px 0 rgba(245,216,154,0.55)',
                }}
              >
                {mag.masthead}
              </h2>
              <span className="mt-1.5 inline-block h-[1px] w-16 bg-gradient-to-r from-transparent via-[#f5dfa8]/80 to-transparent" />
            </div>

            {/* Bottom Hardcover Foil Title + Collector Barcode */}
            <div className="flex flex-col gap-2.5 pb-0.5">
              <div className="text-center">
                <p
                  className="font-signature text-[32px] sm:text-[38px] leading-none text-[#FDE6B8]"
                  style={{
                    fontFamily: '"Alex Brush", "Pinyon Script", cursive',
                    textShadow: '0 3px 16px rgba(0,0,0,0.75)',
                  }}
                >
                  Private Birthday Diary
                </p>
                <p className="mt-1 font-serif italic text-[10px] sm:text-[11px] text-white/85 tracking-wide drop-shadow">
                  Eighteen &amp; Unforgettable · Printed With Love
                </p>
              </div>

              <div className="flex items-end justify-between gap-2 pt-1.5 border-t border-[#f5dfa8]/30">
                <div className="text-left">
                  <p className="font-accent text-[7px] sm:text-[8px] tracking-[0.22em] uppercase text-[#f5dfa8]/90">
                    COLLECTOR&apos;S HARDCOVER
                  </p>
                  <p className="font-serif text-[8.5px] sm:text-[9.5px] text-white/80">
                    For {contentConfig.name} ({contentConfig.nickname}) ♥
                  </p>
                </div>
                <BarcodeGraphic code={mag.barcodeCode} />
              </div>
            </div>
          </div>
        </div>
      );

    // PAGE 2: INTERACTIVE SPINNING VINYL CD + RED STARS + CLICK-TO-ZOOM SNAPSHOTS
    case 2:
      return (
        <div className="relative w-full h-full bg-[#FBF8F2] p-4 sm:p-5 pr-6 sm:pr-8 flex flex-col justify-between text-[#111111] overflow-hidden select-none">
          {/* Interactive Half-bleeding Spinning Vinyl Disc on left edge */}
          <SpinningVinylDisc coverPhoto={mag.coverPhoto} />

          <div className="relative z-10 ml-12 sm:ml-16 flex flex-col gap-3 my-auto">
            <motion.button
              type="button"
              {...itemAnim(0)}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={openZoom(
                mag.gallery.collagePhotos[0].src,
                'Sweetest Candid Smile',
                'তোমার এই হাসিটা দেখলেই মন ভালো হয়ে যায়, মোহো 💛'
              )}
              className="group relative w-[78%] ml-auto bg-white p-1.5 shadow-md rotate-[3deg] cursor-pointer text-left transition-transform hover:scale-[1.03]"
            >
              <WashiTape className="-top-1.5 left-1/3" color="bg-[#fda4af]/80" />
              <div className="relative aspect-[16/10] overflow-hidden">
                <SafeImage src={mag.gallery.collagePhotos[0].src} alt="Memory" className="w-full h-full object-cover object-[50%_24%]" />
                <span className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-black/55 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <ZoomIn className="w-3 h-3" />
                </span>
              </div>
            </motion.button>

            <motion.button
              type="button"
              {...itemAnim(1)}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={openZoom(
                mag.gallery.collagePhotos[2].src,
                'Hold My Hand Forever',
                'সবসময় ঠিক এভাবেই হাত ধরে পাশে থেকো 💗'
              )}
              className="group relative w-[74%] bg-white p-1.5 shadow-md rotate-[-3deg] cursor-pointer text-left transition-transform hover:scale-[1.03]"
            >
              <WashiTape className="-top-1.5 right-4" />
              <div className="relative aspect-[4/3] overflow-hidden">
                <SafeImage src={mag.gallery.collagePhotos[2].src} alt="Memory 2" className="w-full h-full object-cover object-[50%_24%]" />
                <span className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-black/55 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <ZoomIn className="w-3 h-3" />
                </span>
              </div>
            </motion.button>
          </div>

          {/* Bold Red Star Stickers */}
          <StarSticker className="w-7 h-7 sm:w-8 sm:h-8 absolute left-8 bottom-12 -rotate-12" />
          <StarSticker className="w-5 h-5 sm:w-6 sm:h-6 absolute left-16 bottom-6 rotate-12" />

          <div className="relative z-10 text-right">
            <p className="font-hand text-base sm:text-lg text-[#be123c] leading-none">
              our sweetest chapter ♥
            </p>
            <p
              className="mt-1 text-[10px] sm:text-[11px] text-[#785a46]"
              style={{ fontFamily: '"Noto Serif Bengali", serif' }}
            >
              তোমার হাসিই আমার প্রিয় গান ♪
            </p>
          </div>
          <PageFooterNumber num={2} align="left" />
        </div>
      );

    // PAGE 3: HANDWRITTEN NOTE + PRESSED BOTANICAL + TAPED SNAPSHOT
    case 3:
      return (
        <div className="relative w-full h-full bg-[#FBF8F2] p-4 sm:p-6 pl-6 sm:pl-8 flex flex-col justify-between overflow-hidden select-none">
          {/* Torn vintage floral paper accent bottom-right */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-0 w-[64%] h-[48%] bg-[#ede4d3] opacity-90"
            style={{ clipPath: 'polygon(28% 12%, 100% 0, 100% 100%, 0 100%, 8% 48%)' }}
          />
          <PressedBotanicalSvg className="pointer-events-none absolute left-3 bottom-7 w-14 h-20 opacity-80 -rotate-12" />
          <div className="relative z-10 mt-2">
            <p className="font-hand text-lg sm:text-xl text-[#9f1239] leading-snug">
              “You make every quiet day feel like a celebration.”
            </p>
          </div>

          <motion.button
            type="button"
            {...itemAnim(0)}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={openZoom(
              mag.insideFrontPhoto,
              mag.insideFrontCredit,
              'প্রতিটা সাধারণ দিনও তোমার সাথে থাকলে উৎসব হয়ে যায় ✨'
            )}
            className="group relative z-10 w-[72%] mx-auto my-auto bg-white p-1.5 pb-6 shadow-lg rotate-[-2deg] cursor-pointer transition-transform hover:scale-[1.03]"
          >
            <WashiTape className="-top-1.5 left-1/2 -translate-x-1/2" color="bg-[#fda4af]/85" />
            <div className="relative aspect-[4/3.6] overflow-hidden">
              <SafeImage src={mag.insideFrontPhoto} alt="Botanical snapshot" className="w-full h-full object-cover object-[50%_24%]" />
              <span className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-black/55 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <ZoomIn className="w-3 h-3" />
              </span>
            </div>
            <p className="absolute inset-x-2 bottom-1 text-center font-hand text-sm text-[#3B2B20]">
              {mag.insideFrontCredit}
            </p>
          </motion.button>

          <CherryBowSvg className="relative z-10 w-10 h-10 ml-auto rotate-12" />
          <PageFooterNumber num={3} align="right" />
        </div>
      );

    // PAGE 4: GINGHAM CORNER + MOON + TILTED POLAROID (Image 2 Left!)
    case 4:
      return (
        <div className="relative w-full h-full bg-[#FBF8F2] p-4 sm:p-6 pr-6 sm:pr-8 flex flex-col justify-between text-[#111111] overflow-hidden select-none">
          <GinghamPatch
            className="left-0 bottom-0 w-[56%] h-[36%]"
            style={{ clipPath: 'polygon(0 0, 100% 100%, 0 100%)' } as React.CSSProperties}
          />
          <div className="relative z-10 flex items-center justify-between">
            <StarSticker className="w-6 h-6 rotate-12" color="#e11d48" />
            <span className="font-hand text-base text-[#5E5A54]">always shining</span>
          </div>

          <motion.button
            type="button"
            {...itemAnim(0)}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={openZoom(
              mag.whosThatGirl.photo,
              'My Favorite Person',
              'নীল শাড়ি আর বেলি ফুলে তোমাকে স্বপ্নের মতো সুন্দর লাগে 💙🤍'
            )}
            className="group relative z-10 w-[76%] mx-auto bg-white p-1.5 pb-5 shadow-lg rotate-[3deg] cursor-pointer transition-transform hover:scale-[1.03]"
          >
            <WashiTape className="-top-1.5 left-4" color="bg-[#fda4af]/80" />
            <div className="relative aspect-[4/3.6] overflow-hidden">
              <SafeImage src={mag.whosThatGirl.photo} alt="Mohuya" className="w-full h-full object-cover object-[50%_18%]" />
              <span className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-black/55 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <ZoomIn className="w-3 h-3" />
              </span>
            </div>
            <p className="absolute inset-x-2 bottom-1 text-center font-hand text-sm text-[#3B2B20]">
              my favorite person
            </p>
          </motion.button>

          <div className="relative z-10 flex items-end justify-between gap-2 mb-2">
            {/* Circular moon cutout */}
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden border-2 border-white shadow-lg shrink-0">
              <SafeImage src={mag.signOff.sunsetPhoto} alt="Moon glow" className="w-full h-full object-cover object-[50%_24%]" />
            </div>
            <p className="font-hand text-sm sm:text-base text-[#be123c] bg-white/90 px-2.5 py-1.5 rounded shadow-sm rotate-[-2deg]">
              even the moon envies your glow ♥
            </p>
          </div>
          <PageFooterNumber num={4} align="left" />
        </div>
      );

    // PAGE 5: BOUQUET COLLAGE + INSTAGRAM GRID (Image 2 Right!)
    case 5:
      return (
        <div className="relative w-full h-full bg-[#FBF8F2] p-4 sm:p-6 pl-6 sm:pl-8 flex flex-col justify-center overflow-hidden select-none">
          <div className="flex items-center justify-between mb-2">
            <p className="font-hand text-lg sm:text-xl text-[#3B2B20]">
              {mag.whosThatGirl.instagramLabel} ★
            </p>
            <RedRibbonBow className="w-8 h-5" />
          </div>
          <div className="w-full aspect-square grid grid-cols-3 grid-rows-3 gap-1.5 sm:gap-2">
            {mag.whosThatGirl.instagramPhotos.map((src, idx) => (
              <motion.button
                key={idx}
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={openZoom(
                  src,
                  `Mohuya · Moment 0${idx + 1}`,
                  'তোমার প্রতিটি ছবিই আমার কাছে ভীষণ প্রিয় ✨'
                )}
                initial={animateEntrance ? { opacity: 0, scale: 0.94 } : false}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35, delay: idx * 0.04 }}
                className="overflow-hidden rounded-[2px] bg-white p-0.5 shadow-sm cursor-pointer hover:scale-105 hover:z-10 transition-transform"
              >
                <SafeImage
                  src={src}
                  alt={`Mohuya grid moment ${idx + 1}`}
                  fallbackIndex={idx}
                  className="w-full h-full object-cover object-[50%_22%]"
                />
              </motion.button>
            ))}
          </div>
          <PageFooterNumber num={5} align="right" />
        </div>
      );

    // PAGE 6: TORN VINTAGE PAPER + BUTTERFLY STICKER (Image 4 Left!)
    case 6:
      return (
        <div className="relative w-full h-full bg-[#FBF8F2] p-4 sm:p-6 pr-6 sm:pr-8 flex flex-col justify-between overflow-hidden select-none">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 w-[62%] h-[42%] bg-[#efe7d8]"
            style={{ clipPath: 'polygon(0 0, 100% 0, 62% 55%, 18% 85%, 0 100%)' }}
          />
          <motion.button
            type="button"
            {...itemAnim(0)}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={openZoom(
              mag.thingsAbout.largePhoto,
              'Sweetest Days Together',
              'গোলাপি রঙে আর মিষ্টি হাসিতে ভরা একটা সুন্দর বিকেল 🌸'
            )}
            className="group relative z-10 w-[72%] ml-auto mt-3 bg-white p-1.5 shadow-md rotate-[2deg] cursor-pointer transition-transform hover:scale-[1.03]"
          >
            <WashiTape className="-top-1.5 left-1/3" />
            <div className="relative aspect-[4/3.6] overflow-hidden">
              <SafeImage src={mag.thingsAbout.largePhoto} alt="Featured photo" className="w-full h-full object-cover object-[50%_20%]" />
              <span className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-black/55 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <ZoomIn className="w-3 h-3" />
              </span>
            </div>
          </motion.button>

          <div className="relative z-10 flex items-center justify-between gap-2 my-auto">
            <DiaryButterflySvg className="w-14 h-12 -rotate-12 shrink-0" />
            <div className="bg-[#fff1f2] px-3 py-1.5 rounded border border-[#fecdd3] shadow-sm text-right">
              <p className="font-hand text-sm sm:text-base text-[#9f1239] leading-none">
                little butterflies &amp; sweet days
              </p>
              <p
                className="mt-1 text-[9.5px] text-[#881337]"
                style={{ fontFamily: '"Noto Serif Bengali", serif' }}
              >
                প্রজাপতির ডানায় লেখা থাকুক তোমার নাম 🦋
              </p>
            </div>
          </div>
          <PageFooterNumber num={6} align="left" />
        </div>
      );

    // PAGE 7: 3-FRAME BOW PHOTO STRIP + 12 THINGS (Image 4 Right!)
    case 7:
      return (
        <div className="relative w-full h-full bg-[#FBF8F2] p-3.5 sm:p-5 pl-6 sm:pl-8 flex gap-2.5 text-[#111111] overflow-hidden select-none">
          <div className="flex-1 flex flex-col justify-between py-1">
            <div>
              <span className="font-serif text-[8.5px] tracking-[0.22em] uppercase text-[#8C877F]">
                {mag.thingsAbout.kicker}
              </span>
              <h3 className="font-display text-lg sm:text-2xl leading-none text-[#111111] mt-0.5">
                {mag.thingsAbout.title}
              </h3>
            </div>
            <div className="grid grid-cols-1 gap-1 my-auto">
              {mag.thingsAbout.items.slice(0, 6).map((item, idx) => (
                <motion.div key={item.number} {...itemAnim(idx)} className="border-t border-[#D9D2C4] pt-0.5">
                  <p className="font-serif text-[8.5px] sm:text-[9.5px] font-bold uppercase text-[#111111] truncate">
                    <span className="text-[#E8891A] mr-1">{item.number}</span>
                    {item.title}
                  </p>
                  <p className="font-serif italic text-[8px] sm:text-[9px] text-[#5E5A54] truncate">
                    {item.caption}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Right angled 3-frame vertical photo strip tied with red bows (Image 4!) */}
          <div className="relative w-[36%] shrink-0 flex flex-col justify-center items-center py-2">
            <RedRibbonBow className="w-7 h-5 -mb-2 z-20" />
            <div className="w-full bg-[#fffdf8] p-1 shadow-lg rotate-[4deg] flex flex-col gap-1 border border-[#D9D2C4]">
              {mag.thingsAbout.stripPhotos.slice(0, 3).map((src, idx) => (
                <button
                  key={idx}
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={openZoom(
                    src,
                    `Photo Strip · Frame 0${idx + 1}`,
                    'ছোট ছোট ফ্রেমে বন্দি আমাদের সেরা স্মৃতিগুলো 🎀'
                  )}
                  className="aspect-[4/3] overflow-hidden cursor-pointer hover:opacity-90 transition-opacity"
                >
                  <SafeImage src={src} alt={`Strip ${idx + 1}`} className="w-full h-full object-cover object-[50%_22%]" />
                </button>
              ))}
            </div>
            <RedRibbonBow className="w-7 h-5 -mt-2 z-20" />
          </div>
          <PageFooterNumber num={7} align="right" />
        </div>
      );

    // PAGE 8: FAVOURITE MEMORY OF US — MELTING DRIP MUSIC CARD (Image 5 Left!)
    case 8:
      return (
        <div className="relative w-full h-full bg-[#FBF8F2] p-4 sm:p-6 pr-6 sm:pr-8 flex flex-col items-center justify-between text-[#111111] overflow-hidden select-none">
          <div className="text-center mt-1">
            <motion.p
              {...itemAnim(0)}
              className="text-[9px] tracking-[0.3em] uppercase text-[#8C877F] font-serif"
            >
              {mag.favoriteMemory.heading}
            </motion.p>
            <motion.h3
              {...itemAnim(1)}
              className="font-hand text-[24px] sm:text-[30px] leading-none text-[#111111]"
            >
              {mag.favoriteMemory.subHeading}
            </motion.h3>
          </div>

          <motion.div {...itemAnim(2)} className="w-full flex justify-center">
            <LiveMeltingMusicCard coverPhoto={mag.favoriteMemory.coverPhoto} />
          </motion.div>

          <motion.p
            {...itemAnim(3)}
            className="font-serif italic text-[9.5px] sm:text-[11px] text-[#5E5A54] text-center mb-2"
          >
            {mag.favoriteMemory.note}
          </motion.p>
          <PageFooterNumber num={8} align="left" />
        </div>
      );

    // PAGE 9: 3-ROW CHECKERED TIMELINE GRID (CLICK-TO-ZOOM)
    case 9:
      return (
        <div className="relative w-full h-full bg-[#FBF8F2] p-4 sm:p-5 pl-6 sm:pl-8 flex flex-col justify-center gap-2.5 overflow-hidden select-none">
          <div className="grid grid-cols-2 gap-2.5 items-center">
            <div className="text-right pr-1">
              <span className="font-accent text-[8px] tracking-[0.22em] text-[#E8891A]">01</span>
              <p className="font-serif text-[9px] uppercase tracking-wider text-[#3B2B20] font-semibold">
                THE DAY WE SMILED
              </p>
            </div>
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={openZoom(
                mag.gallery.collagePhotos[0].src,
                'The Day We Smiled',
                'তোমার প্রাণখোলা হাসিটা আজও চোখে ভাসে 😊'
              )}
              className="aspect-[16/10] bg-white p-1 shadow-md overflow-hidden cursor-pointer hover:scale-[1.03] transition-transform"
            >
              <SafeImage src={mag.gallery.collagePhotos[0].src} alt="Timeline 1" className="w-full h-full object-cover object-[50%_26%]" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2.5 items-center">
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={openZoom(
                mag.favoriteMemory.snapTopPhoto,
                'Brighter Every Year',
                'প্রতিটা বছর তোমার সাথে আরও সুন্দর হয়ে উঠছে ✨'
              )}
              className="aspect-[16/10] bg-white p-1 shadow-md overflow-hidden cursor-pointer hover:scale-[1.03] transition-transform"
            >
              <SafeImage src={mag.favoriteMemory.snapTopPhoto} alt="Timeline 2" className="w-full h-full object-cover object-[50%_20%]" />
            </button>
            <div className="pl-1">
              <span className="font-accent text-[8px] tracking-[0.22em] text-[#E8891A]">02</span>
              <p className="font-serif text-[9px] uppercase tracking-wider text-[#3B2B20] font-semibold">
                BRIGHTER EVERY YEAR
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5 items-center">
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={openZoom(
                mag.signOff.sunsetPhoto,
                'Forever & Always',
                'সবুজ ছায়ায় মিষ্টি একটা বিকেল, চিরদিন মনে থাকবে 🌿'
              )}
              className="aspect-[16/10] bg-white p-1 shadow-md overflow-hidden cursor-pointer hover:scale-[1.03] transition-transform"
            >
              <SafeImage src={mag.signOff.sunsetPhoto} alt="Timeline 3" className="w-full h-full object-cover object-[50%_24%]" />
            </button>
            <div className="pl-1">
              <span className="font-accent text-[8px] tracking-[0.22em] text-[#E8891A]">03</span>
              <p className="font-serif text-[9px] uppercase tracking-wider text-[#3B2B20] font-semibold">
                FOREVER &amp; ALWAYS
              </p>
            </div>
          </div>
          <PageFooterNumber num={9} align="right" />
        </div>
      );

    // PAGE 10: TABLE OF CONTENTS
    case 10:
      return (
        <div className="relative w-full h-full bg-[#FBF8F2] p-4 sm:p-6 pr-6 sm:pr-8 flex gap-2.5 sm:gap-4 text-[#111111] overflow-hidden select-none">
          <div className="w-4 shrink-0 flex items-center justify-center">
            <span
              className="text-[8px] sm:text-[10px] tracking-[0.3em] uppercase text-[#8C877F] whitespace-nowrap font-serif"
              style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
            >
              {mag.tocLabel}
            </span>
          </div>
          <div className="flex-1 min-w-0 flex flex-col justify-center">
            <p className="text-[8.5px] uppercase tracking-[0.2em] text-[#8C877F] mb-1.5">
              Tap any chapter to flip straight there →
            </p>
            <div className="divide-y divide-[#D9D2C4]">
              {mag.tocRows.map((row, idx) => {
                const targetPage = TOC_TARGET_PAGES[idx] ?? 2;
                return (
                  <motion.button
                    key={row.number}
                    type="button"
                    {...itemAnim(idx)}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onJumpToPage?.(targetPage);
                    }}
                    className="w-full py-[5px] px-1 -mx-1 rounded flex items-baseline gap-2 text-left hover:bg-[#E8891A]/12 transition-colors cursor-pointer group"
                  >
                    <span className="font-serif text-[10px] sm:text-[11px] font-semibold text-[#E8891A] tabular-nums shrink-0">
                      {row.number}
                    </span>
                    <div className="min-w-0 flex-1 flex items-baseline justify-between gap-2">
                      <span className="font-serif text-[9px] sm:text-[10.5px] uppercase tracking-[0.08em] font-semibold truncate group-hover:text-[#be123c] transition-colors">
                        {row.title}
                      </span>
                      <span className="font-serif italic text-[8px] sm:text-[9.5px] text-[#5E5A54] truncate">
                        {row.caption}
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
          <PageFooterNumber num={10} align="left" />
        </div>
      );

    // PAGE 11: WHO IS MOHUYA STATS
    case 11:
      return (
        <div className="relative w-full h-full bg-[#FBF8F2] p-6 sm:p-9 pl-7 sm:pl-10 flex flex-col justify-center text-[#111111] overflow-hidden select-none">
          <div className="divide-y divide-[#D9D2C4]">
            {mag.whoIsMohuya.stats.map((stat, idx) => (
              <motion.div
                key={stat.label}
                {...itemAnim(idx)}
                className="py-4 sm:py-5 flex flex-col items-center text-center"
              >
                <span className="font-display text-4xl sm:text-5xl leading-none text-[#111111] tabular-nums">
                  <CountUpStat target={stat.target} display={stat.display} active={animateEntrance} />
                </span>
                <span className="mt-2 font-serif text-[9px] sm:text-[10.5px] tracking-[0.22em] uppercase text-[#5E5A54]">
                  {stat.label}
                </span>
              </motion.div>
            ))}
          </div>
          <PageFooterNumber num={11} align="right" />
        </div>
      );

    // PAGE 12: FIVE REASONS (LEFT)
    case 12:
      return (
        <div className="relative w-full h-full bg-[#FBF8F2] p-4 sm:p-6 pr-6 sm:pr-8 flex flex-col justify-between text-[#111111] overflow-hidden select-none">
          <div>
            <motion.h3
              {...itemAnim(0)}
              className="font-hand text-[22px] sm:text-[28px] leading-none text-[#111111]"
            >
              {mag.fiveReasons.title}
            </motion.h3>
            <motion.p
              {...itemAnim(1)}
              className="font-serif italic text-[10px] sm:text-[12px] text-[#5E5A54] mt-1"
            >
              {mag.fiveReasons.subtitle}
            </motion.p>

            <div className="mt-3 sm:mt-4 divide-y divide-[#D9D2C4]">
              {mag.fiveReasons.items.map((reason, idx) => (
                <motion.div key={reason.number} {...itemAnim(idx + 1)} className="py-2 flex items-center gap-2.5">
                  <div className="w-[32px] h-[32px] sm:w-[36px] sm:h-[36px] rounded-full overflow-hidden shrink-0 border border-[#D9D2C4]">
                    <SafeImage src={reason.thumb} alt={reason.title} className="w-full h-full object-cover object-[50%_24%]" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-serif text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.08em] leading-tight">
                      <span className="text-[#E8891A] mr-1 tabular-nums">{reason.number}</span>
                      {reason.title}
                    </p>
                    <p className="font-serif text-[10px] sm:text-[11.5px] text-[#5E5A54] leading-snug truncate">
                      {reason.line}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
          <PageFooterNumber num={12} align="left" />
        </div>
      );

    // PAGE 13: FEATURED PORTRAIT (RIGHT)
    case 13:
      return (
        <div className="relative w-full h-full bg-[#FBF8F2] p-4 sm:p-6 pl-6 sm:pl-8 flex flex-col items-center justify-center overflow-hidden select-none">
          <motion.span
            {...itemAnim(0)}
            className="text-[9px] sm:text-[10px] tracking-[0.28em] uppercase text-[#8C877F] font-serif mb-2"
          >
            {mag.masthead}
          </motion.span>
          <motion.div
            {...itemAnim(1)}
            className="relative w-[82%] flex-1 max-h-[72%] bg-white p-1.5 shadow-[0_12px_28px_rgba(40,30,20,0.16)] overflow-hidden rotate-1"
          >
            <WashiTape className="-top-1.5 left-1/2 -translate-x-1/2 -rotate-2" />
            <SafeImage
              src={mag.fiveReasons.polaroidPhoto}
              alt={mag.fiveReasons.polaroidCaption}
              className="w-full h-full object-cover object-[50%_24%]"
            />
          </motion.div>
          <motion.p {...itemAnim(2)} className="mt-2.5 font-hand text-base sm:text-lg text-[#3B2B20]">
            {mag.herSmile.featureRightCaption}
          </motion.p>
          <PageFooterNumber num={13} align="right" />
        </div>
      );

    // PAGE 14: MY ONLY LOVE — HEART MOSAIC (Image 6 Left!)
    case 14: {
      const heartRows = [
        [0, 1],
        [2, 3, 4],
        [5, 6, 7, 8],
        [9, 10, 11],
        [12, 13],
        [14],
      ];
      return (
        <div className="relative w-full h-full bg-[#FBF8F2] p-4 sm:p-6 pr-6 sm:pr-8 flex flex-col items-center justify-between overflow-hidden select-none">
          <div className="absolute top-3 right-6 pointer-events-none">
            <FeatherSvg />
          </div>
          <motion.h3
            {...itemAnim(0)}
            className="font-hand text-[26px] sm:text-[34px] leading-none text-[#111111] mt-1"
          >
            {mag.myOnlyLove.title}
          </motion.h3>
          <div className="flex flex-col items-center gap-[3px] sm:gap-[4px] my-1">
            {heartRows.map((rowIndices, rIdx) => (
              <div
                key={rIdx}
                className={`flex items-center justify-center ${
                  rIdx === 0 ? 'gap-[18px] sm:gap-[24px]' : 'gap-[3px] sm:gap-[4px]'
                }`}
              >
                {rowIndices.map((photoIdx) => {
                  const p = mag.myOnlyLove.photos[photoIdx % mag.myOnlyLove.photos.length];
                  const rot = (photoIdx % 2 === 0 ? -1 : 1) * ((photoIdx % 3) + 1);
                  return (
                    <motion.button
                      key={photoIdx}
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={openZoom(
                        p.src,
                        `My Only Love · #${photoIdx + 1}`,
                        'আমার পুরো হৃদয় জুড়ে শুধু তুমিই আছো, শুভ জন্মদিন মোহো 💗'
                      )}
                      initial={animateEntrance ? { opacity: 0, scale: 0.6, rotate: rot * 3 } : false}
                      animate={{ opacity: 1, scale: 1, rotate: rot }}
                      transition={{ type: 'spring', stiffness: 240, damping: 18, delay: photoIdx * 0.05 }}
                      className="w-[30px] h-[30px] sm:w-[42px] sm:h-[42px] overflow-hidden rounded-[2px] shadow-sm bg-white p-[1.5px] cursor-pointer hover:scale-125 hover:z-20 transition-transform"
                    >
                      <SafeImage src={p.src} alt={p.alt} fallbackIndex={photoIdx} className={`w-full h-full object-cover ${p.crop || 'object-[50%_24%]'} rounded-[1px]`} />
                    </motion.button>
                  );
                })}
              </div>
            ))}
          </div>
          <p className="font-serif italic text-[10px] sm:text-[13px] text-center text-[#5E5A54] leading-snug max-w-[88%] mb-2">
            {mag.myOnlyLove.closingLine}
          </p>
          <PageFooterNumber num={14} align="left" />
        </div>
      );
    }

    // PAGE 15: HER SMILE FULL-BLEED PORTRAIT (RIGHT)
    case 15:
      return (
        <div className="relative w-full h-full overflow-hidden bg-[#1e1a17] select-none">
          <SafeImage src={mag.herSmile.photo} alt="Portrait of Mohuya smiling" className="w-full h-full object-cover object-[50%_24%]" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t from-black/70 via-black/25 to-transparent"
          />
          <div className="absolute inset-x-5 bottom-6 text-center text-white">
            <p className="font-display italic text-lg sm:text-2xl leading-snug drop-shadow">
              “{mag.herSmile.pullQuote}”
            </p>
            <p className="mt-1.5 font-serif text-[8.5px] sm:text-[9.5px] tracking-[0.24em] uppercase text-white/80">
              {mag.herSmile.credit}
            </p>
          </div>
          <PageFooterNumber num={15} align="right" />
        </div>
      );

    // PAGE 16: FINE STATIONERY EDITORIAL LETTER (LEFT)
    case 16:
      return (
        <div
          className="relative w-full h-full bg-[#FBF8F2] p-5 sm:p-7 pr-6 sm:pr-8 flex flex-col justify-between text-[#111111] overflow-hidden select-none"
          style={{
            backgroundImage:
              'repeating-linear-gradient(180deg, transparent 0px, transparent 23px, rgba(185,155,115,0.14) 23px, rgba(185,155,115,0.14) 24px)',
          }}
        >
          <div className="my-auto relative z-10">
            <div className="flex items-center justify-between border-b border-[#D9D2C4] pb-2">
              <motion.h3
                {...itemAnim(0)}
                className="font-display text-[20px] sm:text-[26px] text-[#111111] leading-tight"
              >
                {mag.editorialLetter.title}
              </motion.h3>
              {/* Mini crimson wax heart dot */}
              <span
                aria-hidden="true"
                className="w-6 h-6 rounded-full bg-gradient-to-br from-[#e11d48] to-[#881337] text-[#fff1f2] text-[10px] flex items-center justify-center shadow-md border border-[#fda4af]/50 shrink-0"
              >
                ♥
              </span>
            </div>
            <motion.p
              {...itemAnim(1)}
              className="mt-3.5 font-serif text-[11px] sm:text-[13px] leading-[1.72] text-[#3B2B20]"
            >
              <span className="float-left font-display text-[46px] sm:text-[58px] leading-[0.78] pr-2 pt-1 text-[#b45309]">
                {mag.editorialLetter.dropCap}
              </span>
              {mag.editorialLetter.bodyAfterDropCap}
            </motion.p>
            <div className="mt-5 flex items-end justify-between gap-3">
              <div>
                <motion.p
                  {...itemAnim(2)}
                  className="font-signature text-[26px] sm:text-[32px] leading-none text-[#7c2d12]"
                  style={{ fontFamily: '"Alex Brush", "Pinyon Script", cursive' }}
                >
                  {mag.signOff.signature}
                </motion.p>
                <p
                  className="mt-1 text-[10px] text-[#785a46]"
                  style={{ fontFamily: '"Noto Serif Bengali", serif' }}
                >
                  শুভ ১৮তম জন্মদিন, মোহো 💛
                </p>
              </div>
              <motion.button
                type="button"
                {...itemAnim(3)}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={openZoom(
                  mag.editorialLetter.rightPhoto,
                  'Forever Yours',
                  'প্রতিটি চিঠির প্রতিটি অক্ষরে শুধু তোমার জন্যই ভালোবাসা 💌'
                )}
                className="w-14 h-16 bg-white p-1 pb-2.5 shadow-md rotate-[4deg] shrink-0 cursor-pointer hover:scale-110 transition-transform"
              >
                <SafeImage src={mag.editorialLetter.rightPhoto} alt="Letter snapshot" className="w-full h-full object-cover object-[50%_24%]" />
              </motion.button>
            </div>
          </div>
          <PageFooterNumber num={16} align="left" />
        </div>
      );

    // PAGE 17: 3 TAPED PHOTOS COLLAGE (CLICK-TO-ZOOM)
    case 17:
      return (
        <div className="relative w-full h-full bg-[#FBF8F2] p-4 sm:p-6 pl-6 sm:pl-8 flex flex-col justify-between overflow-hidden select-none">
          <PressedBotanicalSvg className="pointer-events-none absolute right-2 top-3 w-12 h-16 opacity-65 rotate-12" />
          <div className="relative flex-1 w-full">
            <motion.button
              type="button"
              {...itemAnim(0)}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={openZoom(
                mag.gallery.collagePhotos[0].src,
                'Warmest Laugh',
                'তোমার এই হাসিটা সারা জীবন অটুট থাকুক 💛'
              )}
              className="absolute left-2 top-3 w-[64%] aspect-[4/3] bg-white p-1.5 shadow-md -rotate-3 cursor-pointer hover:scale-105 hover:z-20 transition-transform"
            >
              <WashiTape className="-top-1.5 left-1/3 rotate-3" />
              <SafeImage src={mag.gallery.collagePhotos[0].src} alt="Memory frame 1" className="w-full h-full object-cover object-[50%_24%]" />
            </motion.button>
            <motion.button
              type="button"
              {...itemAnim(1)}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={openZoom(
                mag.signOff.sunsetPhoto,
                'Peaceful Green Afternoon',
                'সবুজের মাঝে তোমার শান্ত স্নিগ্ধ হাসি 🌿'
              )}
              className="absolute right-1 top-[30%] w-[62%] aspect-[4/3] bg-white p-1.5 shadow-md rotate-3 z-10 cursor-pointer hover:scale-105 hover:z-20 transition-transform"
            >
              <WashiTape className="-top-1.5 right-4 -rotate-6" color="bg-[#fda4af]/80" />
              <SafeImage src={mag.signOff.sunsetPhoto} alt="Memory frame 2" className="w-full h-full object-cover object-[50%_24%]" />
            </motion.button>
            <motion.button
              type="button"
              {...itemAnim(2)}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={openZoom(
                mag.gallery.collagePhotos[2].src,
                'Always Side By Side',
                'হাত ধরে পথ চলার শুরুটা হোক চিরস্থায়ী 💗'
              )}
              className="absolute left-4 bottom-3 w-[60%] aspect-[4/3] bg-white p-1.5 shadow-md -rotate-2 cursor-pointer hover:scale-105 hover:z-20 transition-transform"
            >
              <WashiTape className="-top-1.5 left-4 rotate-6" />
              <SafeImage src={mag.gallery.collagePhotos[2].src} alt="Memory frame 3" className="w-full h-full object-cover object-[50%_24%]" />
            </motion.button>
          </div>
          <p className="text-center font-serif text-[9px] tracking-[0.24em] uppercase text-[#8C877F] mt-1">
            {mag.signOff.caption}
          </p>
          <PageFooterNumber num={17} align="right" />
        </div>
      );

    // PAGE 18: MATCHING LUXURY GOLD-FOIL HARDCOVER BACK COVER
    case 18:
    default:
      return (
        <div className="relative w-full h-full bg-gradient-to-br from-[#231015] via-[#150d0e] to-[#0e0a0b] text-[#FBF8F2] flex flex-col items-center justify-center p-6 pr-11 text-center select-none overflow-hidden">
          {/* Fine Gold-Foil Collector Frame matching Page 1 Front Cover */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-3 left-3 bottom-3 right-9 sm:right-10 rounded-[3px] border border-[#f5dfa8]/50 shadow-[inset_0_0_24px_rgba(0,0,0,0.45)]"
          />
          <GinghamPatch className="left-0 bottom-0 w-24 h-24 opacity-55" />
          <div className="relative z-10 my-auto flex flex-col items-center gap-3.5 max-w-[88%]">
            <span className="font-accent text-[8px] tracking-[0.32em] uppercase text-[#f5dfa8]/85">
              END OF VOLUME 18 · FOREVER YOURS
            </span>
            <p
              className="font-signature text-4xl sm:text-[44px] leading-none text-[#FDE6B8]"
              style={{ fontFamily: '"Alex Brush", "Pinyon Script", cursive' }}
            >
              {mag.backCover.title}
            </p>

            {savedPersonalNote && (
              <p
                className="text-xs sm:text-sm text-[#FDE6C4] bg-white/8 border border-[#f5dfa8]/25 rounded-xl px-3.5 py-2 leading-relaxed max-w-full"
                style={{ fontFamily: '"Noto Serif Bengali", "Newsreader", serif' }}
              >
                “{savedPersonalNote}”
              </p>
            )}

            {savedSignature && (
              <div className="bg-[#FBF8F2]/95 rounded-lg px-3 py-1.5 shadow-md border border-[#f5dfa8]/40">
                <img
                  src={savedSignature}
                  alt="Mohuya handwritten signature"
                  className="h-11 sm:h-14 w-auto object-contain"
                />
              </div>
            )}

            {onOpenSignPad && (
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenSignPad();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#E8891A] hover:bg-[#F29A2E] text-white text-[11px] font-semibold tracking-wide shadow cursor-pointer transition-colors"
              >
                <PenTool className="w-3 h-3" />
                <span>{savedSignature ? 'Edit Signature & Note' : 'Sign Your Diary'}</span>
              </button>
            )}

            <div className="mt-1">
              <BarcodeGraphic code={mag.backCover.barcodeCode} darkMode />
            </div>
          </div>
          <span className="absolute bottom-3 left-6 text-[9px] font-serif tracking-[0.22em] text-[#f5dfa8]/60">
            18 / 18
          </span>
        </div>
      );
  }
};
