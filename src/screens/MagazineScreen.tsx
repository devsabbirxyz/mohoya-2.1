import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Download,
  Maximize2,
  Minimize2,
  PenTool,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { contentConfig } from '../content.config';
import { MagazinePage, type DiaryPhotoZoomPayload } from '../components/MagazinePages';
import { birthdayAudio } from '../utils/audioEngine';

const SIGN_STORAGE_KEY = 'mohuya_diary_signature_v1';
const NOTE_STORAGE_KEY = 'mohuya_diary_note_v1';

const BOOKMARK_TABS = [
  { label: 'Cover', page: 1, color: '#E8891A' },
  { label: 'Vinyl', page: 2, color: '#e11d48' },
  { label: 'Music', page: 8, color: '#7c3aed' },
  { label: 'Index', page: 10, color: '#0ea5e9' },
  { label: 'Heart', page: 14, color: '#ec4899' },
  { label: 'Sign', page: 18, color: '#10b981' },
];

const PEN_COLORS = [
  { name: 'Midnight Ink', hex: '#18181b' },
  { name: 'Rose Crimson', hex: '#be123c' },
  { name: 'Amber Gold', hex: '#d97706' },
];

interface MagazineScreenProps {
  onFilmModeChange?: (active: boolean) => void;
}

interface ViewSlot {
  leftPage: number | null;
  rightPage: number | null;
  singlePage: number | null;
  counterLabel: string;
}

function buildDesktopSlots(): ViewSlot[] {
  const slots: ViewSlot[] = [
    { leftPage: null, rightPage: null, singlePage: 1, counterLabel: '1 / 18' },
  ];
  for (let p = 2; p <= 16; p += 2) {
    slots.push({
      leftPage: p,
      rightPage: p + 1,
      singlePage: null,
      counterLabel: `${p} – ${p + 1} / 18`,
    });
  }
  slots.push({
    leftPage: null,
    rightPage: null,
    singlePage: 18,
    counterLabel: '18 / 18',
  });
  return slots;
}

function buildPhoneSlots(): ViewSlot[] {
  return Array.from({ length: 18 }, (_, i) => ({
    leftPage: null,
    rightPage: null,
    singlePage: i + 1,
    counterLabel: `${i + 1} / 18`,
  }));
}

/** Luxury champagne-gold twin-wire spiral binding rings along spine/edge */
const SpiralRingColumn: React.FC<{
  position: 'left' | 'center' | 'right';
  ringCount?: number;
}> = ({ position, ringCount = 13 }) => {
  const posClass =
    position === 'center'
      ? 'left-1/2 -translate-x-1/2'
      : position === 'left'
      ? 'left-1.5 sm:left-2.5'
      : 'right-1.5 sm:right-2.5';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-y-3 ${posClass} z-40 flex flex-col justify-between py-2`}
    >
      {Array.from({ length: ringCount }).map((_, idx) => (
        <div key={idx} className="relative flex items-center justify-center">
          {position === 'center' ? (
            <>
              <span className="w-2.5 h-2.5 rounded-full bg-[#1a1310] border border-[#523d22]/55 shadow-[inset_0_2px_3px_rgba(0,0,0,0.85)] -mr-2" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#1a1310] border border-[#523d22]/55 shadow-[inset_0_2px_3px_rgba(0,0,0,0.85)] ml-5" />
            </>
          ) : (
            <span className="w-2 h-2 rounded-full bg-[#150f0c] border border-white/15 shadow-inner" />
          )}
          {/* Upper champagne-gold twin wire */}
          <span
            className={`absolute -top-[1.5px] h-[4.5px] sm:h-[5px] rounded-full shadow-[0_2px_4px_rgba(0,0,0,0.65)] ${
              position === 'center' ? 'w-8 sm:w-10' : 'w-4 sm:w-5'
            }`}
            style={{
              background:
                'linear-gradient(180deg, #fff6db 0%, #eac77c 38%, #a67a2c 78%, #543b12 100%)',
            }}
          />
          {/* Lower twin wire */}
          <span
            className={`absolute top-[4px] h-[3.5px] sm:h-[4px] rounded-full shadow-[0_2px_4px_rgba(0,0,0,0.55)] opacity-90 ${
              position === 'center' ? 'w-8 sm:w-10' : 'w-4 sm:w-5'
            }`}
            style={{
              background:
                'linear-gradient(180deg, #fcefc8 0%, #d4ab58 45%, #845e1e 85%, #432e0e 100%)',
            }}
          />
        </div>
      ))}
    </div>
  );
};

export const MagazineScreen: React.FC<MagazineScreenProps> = ({
  onFilmModeChange,
}) => {
  const prefersReduced = Boolean(useReducedMotion());
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));

  const isSingleMode = viewport.w < 700;
  const slots = useMemo(
    () => (isSingleMode ? buildPhoneSlots() : buildDesktopSlots()),
    [isSingleMode]
  );

  const [currentPage, setCurrentPage] = useState<number>(1);
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(true);
  const [zoomedPhoto, setZoomedPhoto] = useState<DiaryPhotoZoomPayload | null>(null);
  const [showSignPad, setShowSignPad] = useState<boolean>(false);
  const [penColor, setPenColor] = useState<string>(PEN_COLORS[0].hex);
  const [savedSignature, setSavedSignature] = useState<string | null>(() => {
    try {
      return typeof window !== 'undefined' ? window.localStorage.getItem(SIGN_STORAGE_KEY) : null;
    } catch {
      return null;
    }
  });
  const [savedNote, setSavedNote] = useState<string>(() => {
    try {
      return typeof window !== 'undefined' ? window.localStorage.getItem(NOTE_STORAGE_KEY) || '' : '';
    } catch {
      return '';
    }
  });
  const [draftNote, setDraftNote] = useState<string>('');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [saveToast, setSaveToast] = useState<string | null>(null);

  const sectionRef = useRef<HTMLElement | null>(null);
  const signCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef<boolean>(false);
  const hasDrawnRef = useRef<boolean>(false);

  const slotIndex = useMemo(() => {
    const idx = slots.findIndex(
      (s) =>
        s.singlePage === currentPage ||
        s.leftPage === currentPage ||
        s.rightPage === currentPage
    );
    return idx >= 0 ? idx : 0;
  }, [currentPage, slots]);

  const [flip, setFlip] = useState<{
    direction: 'next' | 'prev';
    fromSlot: ViewSlot;
    toSlot: ViewSlot;
    targetPage: number;
    progress: number;
    cornerBias: number; // -1 (top) .. +1 (bottom) for diagonal paper curl feel
  } | null>(null);

  const [dragPeel, setDragPeel] = useState<{
    direction: 'next' | 'prev';
    progress: number;
    fromSlot: ViewSlot;
    toSlot: ViewSlot;
    targetPage: number;
    cornerBias: number;
  } | null>(null);

  const [cornerHover, setCornerHover] = useState<'none' | 'next' | 'prev'>('none');
  const [autoFlip, setAutoFlip] = useState(false);
  const [filmMode, setFilmMode] = useState(false);
  const [fit16x9, setFit16x9] = useState(false);
  const [manualPauseUntil, setManualPauseUntil] = useState<number>(0);

  const bookRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<{
    x: number;
    width: number;
    direction: 'next' | 'prev';
    cornerBias: number;
  } | null>(null);
  const flipRafRef = useRef<number | null>(null);

  useEffect(() => {
    const onResize = () =>
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    onFilmModeChange?.(filmMode);
    return () => onFilmModeChange?.(false);
  }, [filmMode, onFilmModeChange]);

  const commitSlot = useCallback(
    (targetIdx: number) => {
      const slot = slots[targetIdx];
      if (!slot) return;
      const newPage = slot.singlePage ?? slot.leftPage ?? 1;
      setCurrentPage(newPage);
    },
    [slots]
  );

  const runFlipAnimation = useCallback(
    (
      direction: 'next' | 'prev',
      fromSlot: ViewSlot,
      toSlot: ViewSlot,
      targetIdx: number,
      startProgress = 0,
      cornerBias = 0.65
    ) => {
      if (sfxEnabled) {
        birthdayAudio.playPaperFlip();
      }
      const targetPage = toSlot.singlePage ?? toSlot.leftPage ?? 1;
      if (prefersReduced) {
        commitSlot(targetIdx);
        return;
      }

      if (flipRafRef.current !== null) cancelAnimationFrame(flipRafRef.current);

      const remaining = Math.max(0.15, 1 - startProgress);
      const duration = 820 * remaining;
      const startTime = performance.now();

      const tick = (now: number) => {
        const raw = Math.min(1, (now - startTime) / duration);
        // Smooth physical paper acceleration & gentle settle
        const eased =
          raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
        const progress = startProgress + eased * (1 - startProgress);

        if (raw < 1) {
          setFlip({ direction, fromSlot, toSlot, targetPage, progress, cornerBias });
          flipRafRef.current = requestAnimationFrame(tick);
        } else {
          setFlip(null);
          commitSlot(targetIdx);
        }
      };

      setFlip({ direction, fromSlot, toSlot, targetPage, progress: startProgress, cornerBias });
      flipRafRef.current = requestAnimationFrame(tick);
    },
    [commitSlot, prefersReduced, sfxEnabled]
  );

  useEffect(() => {
    return () => {
      if (flipRafRef.current !== null) cancelAnimationFrame(flipRafRef.current);
    };
  }, []);

  const flipToIndex = useCallback(
    (targetIdx: number, isManual = true, cornerBias = 0.65) => {
      if (flip || dragPeel) return;
      if (targetIdx < 0 || targetIdx >= slots.length || targetIdx === slotIndex) return;

      if (isManual && autoFlip) {
        setManualPauseUntil(Date.now() + 6000);
      }

      const direction = targetIdx > slotIndex ? 'next' : 'prev';
      runFlipAnimation(direction, slots[slotIndex], slots[targetIdx], targetIdx, 0, cornerBias);
    },
    [autoFlip, dragPeel, flip, runFlipAnimation, slotIndex, slots]
  );

  const goNext = useCallback(
    (isManual = true) => {
      if (slotIndex < slots.length - 1) {
        flipToIndex(slotIndex + 1, isManual, 0.7);
      } else {
        setAutoFlip(false);
      }
    },
    [flipToIndex, slotIndex, slots.length]
  );

  const goPrev = useCallback(
    (isManual = true) => {
      if (slotIndex > 0) {
        flipToIndex(slotIndex - 1, isManual, 0.7);
      }
    },
    [flipToIndex, slotIndex]
  );

  useEffect(() => {
    if (!autoFlip && !filmMode) return;
    let elapsed = 0;
    let lastTick = performance.now();

    const timer = window.setInterval(() => {
      if (document.hidden || flip || dragPeel || Date.now() < manualPauseUntil) {
        lastTick = performance.now();
        return;
      }
      const now = performance.now();
      elapsed += now - lastTick;
      lastTick = now;

      if (elapsed >= 4000) {
        elapsed = 0;
        if (slotIndex >= slots.length - 1) {
          setAutoFlip(false);
        } else {
          goNext(false);
        }
      }
    }, 150);

    return () => clearInterval(timer);
  }, [autoFlip, dragPeel, filmMode, flip, goNext, manualPauseUntil, slotIndex, slots.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') goNext(true);
      else if (e.key === 'ArrowLeft') goPrev(true);
      else if (e.key === 'Escape' && filmMode) {
        setFilmMode(false);
        setAutoFlip(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [filmMode, goNext, goPrev]);

  const handleBookPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (flip || !bookRef.current) return;
    const target = e.target as HTMLElement;
    if (target.closest('button')) return;

    const rect = bookRef.current.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;
    const direction: 'next' | 'prev' = relX >= 0.45 ? 'next' : 'prev';

    if (direction === 'next' && slotIndex >= slots.length - 1) return;
    if (direction === 'prev' && slotIndex <= 0) return;

    const cornerBias = (relY - 0.5) * 2; // -1 top corner .. +1 bottom corner
    dragStartRef.current = { x: e.clientX, width: rect.width, direction, cornerBias };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleBookPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (bookRef.current && !dragStartRef.current && !flip) {
      const rect = bookRef.current.getBoundingClientRect();
      const rx = (e.clientX - rect.left) / rect.width;
      const ry = (e.clientY - rect.top) / rect.height;
      if (rx > 0.8 && ry > 0.72 && slotIndex < slots.length - 1) {
        setCornerHover('next');
      } else if (rx < 0.2 && ry > 0.72 && slotIndex > 0) {
        setCornerHover('prev');
      } else if (cornerHover !== 'none') {
        setCornerHover('none');
      }
    }

    const start = dragStartRef.current;
    if (!start || flip) return;

    const dx = e.clientX - start.x;
    const rawProgress =
      start.direction === 'next'
        ? Math.max(0, Math.min(1, -dx / (start.width * 0.45)))
        : Math.max(0, Math.min(1, dx / (start.width * 0.45)));

    if (rawProgress > 0.02) {
      const targetIdx = start.direction === 'next' ? slotIndex + 1 : slotIndex - 1;
      const toSlot = slots[targetIdx];
      if (!toSlot) return;
      setDragPeel({
        direction: start.direction,
        progress: rawProgress,
        fromSlot: slots[slotIndex],
        toSlot,
        targetPage: toSlot.singlePage ?? toSlot.leftPage ?? 1,
        cornerBias: start.cornerBias,
      });
    }
  };

  const handleBookPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = dragStartRef.current;
    if (!start) return;
    dragStartRef.current = null;

    const dx = Math.abs(e.clientX - start.x);
    const targetIdx = start.direction === 'next' ? slotIndex + 1 : slotIndex - 1;

    if (dragPeel) {
      const peelProgress = dragPeel.progress;
      const fromSlot = dragPeel.fromSlot;
      const toSlot = dragPeel.toSlot;
      const bias = dragPeel.cornerBias;
      setDragPeel(null);

      if (peelProgress >= 0.16) {
        if (autoFlip) setManualPauseUntil(Date.now() + 6000);
        runFlipAnimation(start.direction, fromSlot, toSlot, targetIdx, peelProgress, bias);
      }
    } else if (dx < 10) {
      flipToIndex(targetIdx, true, start.cornerBias);
    }
  };

  const handleStartFilmMode = () => {
    setFilmMode(true);
    setAutoFlip(true);
    if (slotIndex === slots.length - 1) {
      setCurrentPage(1);
    }
  };

  const jumpToPageNumber = useCallback(
    (pageNum: number) => {
      const targetIdx = slots.findIndex(
        (s) => s.singlePage === pageNum || s.leftPage === pageNum || s.rightPage === pageNum
      );
      if (targetIdx >= 0) {
        flipToIndex(targetIdx, true, 0.45);
      }
    },
    [flipToIndex, slots]
  );

  const handleOpenSignPad = useCallback(() => {
    setDraftNote(savedNote);
    hasDrawnRef.current = false;
    setShowSignPad(true);
  }, [savedNote]);

  // Hydrate existing signature onto sign canvas when modal opens
  useEffect(() => {
    if (!showSignPad) return;
    const canvas = signCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (savedSignature) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = savedSignature;
    }
  }, [savedSignature, showSignPad]);

  const handleSignPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = signCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    isDrawingRef.current = true;
    hasDrawnRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    ctx.strokeStyle = penColor;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handleSignPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = signCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handleSignPointerUp = () => {
    isDrawingRef.current = false;
  };

  const handleClearSign = () => {
    const canvas = signCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    hasDrawnRef.current = true;
  };

  const handleSaveSignature = (e: React.FormEvent) => {
    e.preventDefault();
    const canvas = signCanvasRef.current;
    let nextSig = savedSignature;
    if (canvas && hasDrawnRef.current) {
      const ctx = canvas.getContext('2d');
      const pixels = ctx ? ctx.getImageData(0, 0, canvas.width, canvas.height).data : null;
      let hasInk = false;
      if (pixels) {
        for (let i = 3; i < pixels.length; i += 4) {
          if (pixels[i] > 10) {
            hasInk = true;
            break;
          }
        }
      }
      nextSig = hasInk ? canvas.toDataURL('image/png') : null;
    }

    const cleanNote = draftNote.trim();
    try {
      if (nextSig) window.localStorage.setItem(SIGN_STORAGE_KEY, nextSig);
      else window.localStorage.removeItem(SIGN_STORAGE_KEY);
      if (cleanNote) window.localStorage.setItem(NOTE_STORAGE_KEY, cleanNote);
      else window.localStorage.removeItem(NOTE_STORAGE_KEY);
    } catch {
      // ignore storage quota errors
    }

    setSavedSignature(nextSig);
    setSavedNote(cleanNote);
    setShowSignPad(false);
    setSaveToast('Saved to your diary ♥');
    window.setTimeout(() => setSaveToast(null), 2600);
    jumpToPageNumber(18);
  };

  const handleToggleFullscreen = async () => {
    const el = sectionRef.current;
    try {
      if (!document.fullscreenElement && el?.requestFullscreen) {
        await el.requestFullscreen();
        setIsFullscreen(true);
        return;
      }
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
        setIsFullscreen(false);
        return;
      }
    } catch {
      // Fallback gracefully to 16:9 stage mode
    }
    setFit16x9((prev) => !prev);
  };

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleDownloadKeepsake = async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 800;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Warm cream linen background
    ctx.fillStyle = '#F5EFE4';
    ctx.fillRect(0, 0, 1200, 800);
    ctx.strokeStyle = 'rgba(59,43,32,0.06)';
    ctx.lineWidth = 1;
    for (let x = 0; x < 1200; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 800);
      ctx.stroke();
    }
    for (let y = 0; y < 800; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(1200, y);
      ctx.stroke();
    }

    // Outer vintage border
    ctx.strokeStyle = '#D9CCB8';
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 36, 1128, 728);

    // Draw Polaroid Frame on left
    const loadImg = (src: string) =>
      new Promise<HTMLImageElement | null>((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      });

    const portrait = await loadImg(contentConfig.magazine.coverPhoto);
    ctx.save();
    ctx.translate(290, 405);
    ctx.rotate(-0.045);
    ctx.shadowColor = 'rgba(30,20,10,0.22)';
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 14;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-195, -245, 390, 490);
    ctx.shadowColor = 'transparent';
    if (portrait) {
      const targetW = 354;
      const targetH = 385;
      const scale = Math.max(targetW / portrait.width, targetH / portrait.height);
      const sw = targetW / scale;
      const sh = targetH / scale;
      const sx = (portrait.width - sw) / 2;
      const sy = Math.max(0, (portrait.height - sh) * 0.2);
      ctx.drawImage(portrait, sx, sy, sw, sh, -177, -225, targetW, targetH);
    }
    ctx.fillStyle = '#3B2B20';
    ctx.font = 'italic 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Mohuya · 18th Edition', 0, 212);
    ctx.restore();

    // Right Editorial Keepsake Text
    ctx.fillStyle = '#E8891A';
    ctx.font = '600 18px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('18TH BIRTHDAY SCRAPBOOK KEEPSAKE', 560, 195);

    ctx.fillStyle = '#181412';
    ctx.font = '600 58px Georgia, serif';
    ctx.fillText('Happy 18th,', 560, 278);
    ctx.fillStyle = '#be123c';
    ctx.fillText('Mohuya ♥', 560, 348);

    ctx.fillStyle = '#4B4036';
    ctx.font = 'italic 24px Georgia, serif';
    const noteLine =
      savedNote ||
      'May every single page of your 18th year shine with love, laughter & magic.';
    const words = noteLine.split(' ');
    let line = '';
    let ly = 425;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > 540) {
        ctx.fillText(line, 560, ly);
        line = w;
        ly += 36;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, 560, ly);

    if (savedSignature) {
      const sigImg = await loadImg(savedSignature);
      if (sigImg) {
        ctx.drawImage(sigImg, 560, Math.min(585, ly + 30), 220, 90);
      }
    }

    ctx.fillStyle = '#8C877F';
    ctx.font = '16px monospace';
    ctx.fillText('M O H U Y A   ·   1 8 T H   D I A R Y   ·   2 0 2 6', 560, 710);

    try {
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = 'mohuya-18th-keepsake.png';
      a.click();
      setSaveToast('Keepsake card saved! 💌');
      window.setTimeout(() => setSaveToast(null), 2600);
    } catch {
      setSaveToast('Could not export card');
      window.setTimeout(() => setSaveToast(null), 2400);
    }
  };

  const activeSlot = slots[slotIndex] || slots[0];
  const activeTurn = flip || dragPeel;
  const turnProgress = activeTurn?.progress ?? 0;
  const bendSin = Math.sin(turnProgress * Math.PI);
  const shadowAlpha = bendSin * 0.45;
  const skewDeg = (activeTurn?.cornerBias ?? 0.65) * bendSin * -4.2;
  const isSingleCardNow = activeSlot.singlePage !== null && !activeTurn;

  return (
    <section
      ref={sectionRef}
      aria-label="Interactive spiral-bound birthday scrapbook diary"
      className="relative min-h-[100dvh] h-[100dvh] w-full bg-[#0b0809] text-[#F3EFE6] overflow-hidden flex flex-col items-center justify-between px-2.5 sm:px-6 pt-3.5 sm:pt-5 pb-3.5 sm:pb-6 select-none"
    >
      {/* Warm candlelit desk reading-lamp glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_46%,rgba(232,155,66,0.16)_0%,rgba(165,42,74,0.08)_42%,rgba(8,6,7,0.96)_78%)]"
      />

      <motion.header
        animate={{ opacity: filmMode ? 0 : 1, y: filmMode ? -10 : 0 }}
        transition={{ duration: 0.3 }}
        className={`relative z-20 w-full max-w-6xl flex items-center justify-between gap-2 px-1 ${
          filmMode ? 'pointer-events-none' : ''
        }`}
      >
        <div className="flex items-center gap-2 sm:gap-2.5">
          <span className="font-hand text-xl sm:text-[26px] text-[#f5ebd8] leading-none">
            {contentConfig.magazine.brandLogo}
          </span>
          <button
            type="button"
            onClick={() => setSfxEnabled((prev) => !prev)}
            aria-label={sfxEnabled ? 'Mute page turn sound' : 'Unmute page turn sound'}
            title={sfxEnabled ? 'Paper turn SFX: ON' : 'Paper turn SFX: OFF'}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-[#f5ebd8] cursor-pointer transition-colors"
          >
            {sfxEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Colored Bookmark Chapter Ribbon Tabs */}
        <div className="hidden md:flex items-center gap-1.5">
          {BOOKMARK_TABS.map((tab) => {
            const isActive =
              activeSlot.singlePage === tab.page ||
              activeSlot.leftPage === tab.page ||
              activeSlot.rightPage === tab.page;
            return (
              <button
                key={tab.label}
                type="button"
                onClick={() => jumpToPageNumber(tab.page)}
                style={{
                  borderColor: isActive ? tab.color : 'rgba(255,255,255,0.14)',
                  backgroundColor: isActive ? `${tab.color}28` : 'rgba(255,255,255,0.05)',
                }}
                className="px-2.5 py-1 rounded-full border text-[10px] font-semibold uppercase tracking-wider text-[#F3EFE6] hover:bg-white/15 transition-colors cursor-pointer inline-flex items-center gap-1.5"
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: tab.color }}
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <span className="hidden lg:inline text-[11px] font-serif text-white/60 pr-40">
          Drag corner or tap photos
        </span>
      </motion.header>

      {/* Mobile Horizontally Scrollable Bookmark Chapter Tabs */}
      <motion.div
        animate={{ opacity: filmMode ? 0 : 1 }}
        transition={{ duration: 0.25 }}
        className={`relative z-20 flex md:hidden items-center gap-1.5 w-full overflow-x-auto no-scrollbar py-1 px-1 mt-1 ${
          filmMode ? 'pointer-events-none' : ''
        }`}
      >
        {BOOKMARK_TABS.map((tab) => {
          const isActive =
            activeSlot.singlePage === tab.page ||
            activeSlot.leftPage === tab.page ||
            activeSlot.rightPage === tab.page;
          return (
            <button
              key={`mob-${tab.label}`}
              type="button"
              onClick={() => jumpToPageNumber(tab.page)}
              style={{
                borderColor: isActive ? tab.color : 'rgba(255,255,255,0.16)',
                backgroundColor: isActive ? `${tab.color}2e` : 'rgba(255,255,255,0.06)',
              }}
              className="shrink-0 px-2.5 py-1 rounded-full border text-[10px] font-semibold uppercase tracking-wider text-[#F3EFE6] cursor-pointer inline-flex items-center gap-1.5"
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: tab.color }}
              />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </motion.div>

      {filmMode && (
        <button
          type="button"
          onClick={() => {
            setFilmMode(false);
            setAutoFlip(false);
          }}
          aria-label="Exit Film and Share mode"
          className="fixed top-2 right-2 z-[70] w-12 h-12 rounded-full opacity-0 hover:opacity-80 focus-visible:opacity-100 bg-white/15 text-white text-[10px] font-medium flex items-center justify-center cursor-pointer transition-opacity"
        >
          ESC
        </button>
      )}

      {/* Centered Spiral-Bound Scrapbook Stage */}
      <div className="relative z-[30] flex-1 w-full flex items-center justify-center overflow-hidden py-2">
        <motion.div
          animate={
            fit16x9
              ? { scale: 0.9, borderRadius: 12 }
              : { scale: filmMode ? 1.04 : 1, borderRadius: 0 }
          }
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className={`flex items-center justify-center transition-colors duration-500 ${
            fit16x9
              ? 'w-[min(92vw,960px)] aspect-video bg-[#141210] p-3 sm:p-5 shadow-2xl'
              : 'w-full h-full'
          }`}
        >
          <motion.div
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, rotateY: -4, y: 14 }}
            whileInView={{ opacity: 1, rotateY: 0, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: prefersReduced ? 0.3 : 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="magazine-perspective relative flex items-center justify-center w-full h-full"
          >
            <div
              ref={bookRef}
              onPointerDown={handleBookPointerDown}
              onPointerMove={handleBookPointerMove}
              onPointerUp={handleBookPointerUp}
              onPointerCancel={handleBookPointerUp}
              onPointerLeave={() => setCornerHover('none')}
              style={{
                height: fit16x9
                  ? '100%'
                  : filmMode
                  ? 'min(78dvh, 660px)'
                  : isSingleMode
                  ? 'min(54dvh, 450px)'
                  : 'min(68dvh, 570px)',
                maxWidth: isSingleMode ? '86vw' : '94vw',
                aspectRatio: isSingleCardNow || isSingleMode ? '3 / 4' : '3 / 2',
              }}
              className="relative cursor-grab active:cursor-grabbing touch-pan-y shadow-[0_34px_90px_rgba(0,0,0,0.88)] rounded-[8px] overflow-visible"
            >
              {/* Protruding Dark Hardcover Backing Board + Stacked Cream Paper Thickness Edges */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-[5px] sm:-inset-[6px] rounded-[10px] bg-gradient-to-br from-[#2b1a1c] via-[#171112] to-[#0f0b0b] border border-[#f5dfa8]/28 shadow-[0_24px_65px_rgba(0,0,0,0.8)] -z-20"
              />
              {!isSingleCardNow && !isSingleMode && (
                <>
                  {/* Left page-stack edge thickness */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-[3px] -left-[4px] w-[5px] rounded-l-[3px] -z-10"
                    style={{
                      background:
                        'repeating-linear-gradient(90deg, #ede5d5 0px, #ede5d5 1px, #c4b59e 1px, #c4b59e 2px)',
                    }}
                  />
                  {/* Right page-stack edge thickness */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-[3px] -right-[4px] w-[5px] rounded-r-[3px] -z-10"
                    style={{
                      background:
                        'repeating-linear-gradient(90deg, #c4b59e 0px, #c4b59e 1px, #ede5d5 1px, #ede5d5 2px)',
                    }}
                  />
                  {/* Hanging Crimson Silk Bookmark Ribbon peeking below center spine */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 -translate-x-1/2 -bottom-7 w-4 h-9 -z-10 drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)]"
                    style={{
                      background:
                        'linear-gradient(90deg, #881337 0%, #be123c 45%, #e11d48 65%, #7f1030 100%)',
                      clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 76%, 0 100%)',
                    }}
                  />
                </>
              )}

              {/* SINGLE PAGE MODE (Fixed 2-sided 3D flip leaf so mobile & covers never vanish mid-turn) */}
              {isSingleCardNow || isSingleMode ? (
                <div className="relative w-full h-full rounded-[6px] overflow-hidden bg-[#FBF8F2] border border-white/15">
                  <SpiralRingColumn
                    position={(activeSlot.singlePage ?? currentPage) === 18 ? 'right' : 'left'}
                  />
                  <MagazinePage
                    pageNumber={
                      activeTurn
                        ? activeTurn.direction === 'next'
                          ? activeTurn.toSlot.singlePage ?? activeTurn.targetPage
                          : activeTurn.fromSlot.singlePage ?? currentPage
                        : activeSlot.singlePage ?? currentPage
                    }
                    animateEntrance={!activeTurn}
                    onJumpToPage={jumpToPageNumber}
                    onZoomPhoto={setZoomedPhoto}
                    onOpenSignPad={handleOpenSignPad}
                    savedSignature={savedSignature}
                    savedPersonalNote={savedNote}
                  />

                  {activeTurn && (
                    <div
                      aria-hidden="true"
                      style={{ opacity: shadowAlpha }}
                      className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/75 via-black/30 to-transparent z-10"
                    />
                  )}

                  {activeTurn && (
                    <div
                      style={{
                        transformOrigin: 'left center',
                        transform: `rotateY(${
                          activeTurn.direction === 'next'
                            ? -activeTurn.progress * 180
                            : -(1 - activeTurn.progress) * 180
                        }deg) skewY(${skewDeg.toFixed(2)}deg)`,
                        borderTopRightRadius: `${Math.round(bendSin * 24)}px`,
                        borderBottomRightRadius: `${Math.round(bendSin * 24)}px`,
                      }}
                      className="preserve-3d absolute inset-0 z-20 pointer-events-none will-change-transform"
                    >
                      {/* Front face of turning sheet */}
                      <div className="backface-hidden absolute inset-0 overflow-hidden shadow-[-16px_0_38px_rgba(0,0,0,0.45)]">
                        <MagazinePage
                          pageNumber={
                            activeTurn.direction === 'next'
                              ? activeTurn.fromSlot.singlePage ?? currentPage
                              : activeTurn.toSlot.singlePage ?? activeTurn.targetPage
                          }
                          animateEntrance={false}
                          savedSignature={savedSignature}
                          savedPersonalNote={savedNote}
                        />
                        <div
                          style={{
                            opacity: Math.min(1, bendSin * 1.1),
                            background:
                              'linear-gradient(90deg, rgba(0,0,0,0.12) 0%, rgba(255,255,255,0.44) 48%, rgba(0,0,0,0.28) 100%)',
                          }}
                          className="absolute inset-0"
                        />
                      </div>

                      {/* Real Paper Back face of turning sheet (prevents vanishing past 90deg!) */}
                      <div
                        style={{ transform: 'rotateY(180deg)' }}
                        className="backface-hidden absolute inset-0 overflow-hidden bg-[#EFE8DA] shadow-[16px_0_38px_rgba(0,0,0,0.4)]"
                      >
                        <div
                          className="w-full h-full opacity-90"
                          style={{
                            background:
                              'linear-gradient(270deg, rgba(0,0,0,0.14) 0%, rgba(255,255,255,0.4) 50%, rgba(0,0,0,0.22) 100%)',
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* TWO-PAGE OPEN SPIRAL SCRAPBOOK SPREAD WITH REALISTIC PAPER CURL */
                <div className="relative w-full h-full grid grid-cols-2 rounded-[6px] overflow-hidden bg-[#FBF8F2] border border-white/15">
                  <SpiralRingColumn position="center" />

                  {/* Left Spread Page */}
                  <div className="relative w-full h-full overflow-hidden border-r border-[#D9D2C4]">
                    <MagazinePage
                      pageNumber={
                        activeTurn && activeTurn.direction === 'prev'
                          ? activeTurn.toSlot.leftPage ?? activeTurn.toSlot.singlePage ?? 1
                          : activeSlot.leftPage ?? activeSlot.singlePage ?? 1
                      }
                      animateEntrance={!activeTurn}
                      onJumpToPage={jumpToPageNumber}
                      onZoomPhoto={setZoomedPhoto}
                      onOpenSignPad={handleOpenSignPad}
                      savedSignature={savedSignature}
                      savedPersonalNote={savedNote}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 right-0 w-9 bg-gradient-to-l from-black/18 via-black/5 to-transparent"
                    />
                    {activeTurn && (
                      <div
                        aria-hidden="true"
                        style={{ opacity: shadowAlpha }}
                        className="pointer-events-none absolute inset-0 bg-gradient-to-l from-black/65 via-black/20 to-transparent"
                      />
                    )}
                  </div>

                  {/* Right Spread Page */}
                  <div className="relative w-full h-full overflow-hidden">
                    <MagazinePage
                      pageNumber={
                        activeTurn && activeTurn.direction === 'next'
                          ? activeTurn.toSlot.rightPage ?? activeTurn.toSlot.singlePage ?? 18
                          : activeSlot.rightPage ?? activeSlot.singlePage ?? 18
                      }
                      animateEntrance={!activeTurn}
                      onJumpToPage={jumpToPageNumber}
                      onZoomPhoto={setZoomedPhoto}
                      onOpenSignPad={handleOpenSignPad}
                      savedSignature={savedSignature}
                      savedPersonalNote={savedNote}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-0 w-9 bg-gradient-to-r from-black/18 via-black/5 to-transparent"
                    />
                    {activeTurn && (
                      <div
                        aria-hidden="true"
                        style={{ opacity: shadowAlpha }}
                        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/65 via-black/20 to-transparent"
                      />
                    )}
                  </div>

                  {/* Interactive paper corner dog-ear curl hint */}
                  {!activeTurn && slotIndex < slots.length - 1 && (
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute right-0 bottom-0 z-20 transition-all duration-200 ${
                        cornerHover === 'next' ? 'w-11 h-11' : 'w-6 h-6'
                      }`}
                      style={{
                        background:
                          'linear-gradient(135deg, rgba(251,248,242,0.98) 46%, rgba(0,0,0,0.22) 50%, #d6cbb8 54%, #efe8da 100%)',
                        boxShadow: '-3px -3px 10px rgba(0,0,0,0.18)',
                        borderTopLeftRadius: '6px',
                      }}
                    />
                  )}
                  {!activeTurn && slotIndex > 0 && (
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute left-0 bottom-0 z-20 transition-all duration-200 ${
                        cornerHover === 'prev' ? 'w-11 h-11' : 'w-6 h-6'
                      }`}
                      style={{
                        background:
                          'linear-gradient(225deg, rgba(251,248,242,0.98) 46%, rgba(0,0,0,0.22) 50%, #d6cbb8 54%, #efe8da 100%)',
                        boxShadow: '3px -3px 10px rgba(0,0,0,0.18)',
                        borderTopRightRadius: '6px',
                      }}
                    />
                  )}

                  {/* Turning 3D Paper Leaf with conical skew + cylindrical curl sheen */}
                  {activeTurn && (
                    <div
                      style={{
                        transformOrigin: 'left center',
                        transform: `rotateY(${
                          activeTurn.direction === 'next'
                            ? -activeTurn.progress * 180
                            : -(1 - activeTurn.progress) * 180
                        }deg) skewY(${skewDeg.toFixed(2)}deg)`,
                        borderTopRightRadius: `${Math.round(bendSin * 28)}px`,
                        borderBottomRightRadius: `${Math.round(bendSin * 28)}px`,
                      }}
                      className="preserve-3d absolute inset-y-0 right-0 w-1/2 z-30 pointer-events-none will-change-transform"
                    >
                      {/* Front face of curling page */}
                      <div className="backface-hidden absolute inset-0 overflow-hidden shadow-[-18px_0_40px_rgba(0,0,0,0.36)]">
                        <MagazinePage
                          pageNumber={
                            activeTurn.direction === 'next'
                              ? activeTurn.fromSlot.rightPage ?? activeTurn.fromSlot.singlePage ?? 1
                              : activeTurn.toSlot.rightPage ?? activeTurn.toSlot.singlePage ?? 1
                          }
                          animateEntrance={false}
                        />
                        <div
                          style={{
                            opacity: Math.min(1, bendSin * 1.1),
                            background:
                              'linear-gradient(90deg, rgba(0,0,0,0.12) 0%, rgba(255,255,255,0.48) 52%, rgba(0,0,0,0.28) 100%)',
                          }}
                          className="absolute inset-0"
                        />
                        <div className="absolute inset-y-0 right-0 w-[2px] bg-white/70" />
                      </div>

                      {/* Back face of curling page */}
                      <div
                        style={{ transform: 'rotateY(180deg)' }}
                        className="backface-hidden absolute inset-0 overflow-hidden shadow-[18px_0_40px_rgba(0,0,0,0.36)]"
                      >
                        <MagazinePage
                          pageNumber={
                            activeTurn.direction === 'next'
                              ? activeTurn.toSlot.leftPage ?? activeTurn.toSlot.singlePage ?? 18
                              : activeTurn.fromSlot.leftPage ?? activeTurn.fromSlot.singlePage ?? 18
                          }
                          animateEntrance={false}
                        />
                        <div
                          style={{
                            opacity: Math.min(1, bendSin * 1.1),
                            background:
                              'linear-gradient(270deg, rgba(0,0,0,0.12) 0%, rgba(255,255,255,0.48) 52%, rgba(0,0,0,0.28) 100%)',
                          }}
                          className="absolute inset-0"
                        />
                        <div className="absolute inset-y-0 left-0 w-[2px] bg-white/70" />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Interactive Mini Spread Progress Dots */}
      <motion.div
        animate={{ opacity: filmMode ? 0 : 1 }}
        transition={{ duration: 0.25 }}
        className={`relative z-[35] flex items-center justify-center gap-1.5 mb-1.5 ${
          filmMode ? 'pointer-events-none' : ''
        }`}
      >
        {slots.map((s, idx) => {
          const isActive = idx === slotIndex;
          return (
            <button
              key={s.counterLabel}
              type="button"
              onClick={() => flipToIndex(idx, true, 0.5)}
              aria-label={`Go to pages ${s.counterLabel}`}
              title={s.counterLabel}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                isActive
                  ? 'w-6 bg-[#E8891A] shadow-[0_0_10px_rgba(232,137,26,0.75)]'
                  : 'w-1.5 bg-white/25 hover:bg-white/60'
              }`}
            />
          );
        })}
      </motion.div>

      {/* Floating Bottom Control Bar */}
      <motion.div
        animate={{ opacity: filmMode ? 0 : 1, y: filmMode ? 16 : 0 }}
        transition={{ duration: 0.3 }}
        className={`relative z-[40] flex flex-wrap items-center justify-center gap-0.5 sm:gap-1.5 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-[24px] sm:rounded-[999px] bg-[#1a1514]/92 backdrop-blur-md text-[#F3EFE6] shadow-[0_14px_34px_rgba(0,0,0,0.55)] border border-[#f5dfa8]/20 max-w-full ${
          filmMode ? 'pointer-events-none' : 'pointer-events-auto'
        }`}
      >
        <button
          type="button"
          onClick={() => goPrev(true)}
          disabled={slotIndex === 0 || Boolean(flip)}
          className="min-h-[34px] sm:min-h-[40px] px-2 sm:px-3 rounded-full text-[10px] sm:text-xs font-semibold tracking-wider uppercase text-[#F3EFE6] hover:bg-white/10 disabled:opacity-35 transition-colors cursor-pointer whitespace-nowrap"
        >
          ‹ PREV
        </button>

        <span className="px-1.5 sm:px-2 text-[10px] sm:text-xs font-serif tabular-nums text-[#E9DDC8] whitespace-nowrap">
          {activeSlot.counterLabel}
        </span>

        <button
          type="button"
          onClick={() => goNext(true)}
          disabled={slotIndex === slots.length - 1 || Boolean(flip)}
          className="min-h-[34px] sm:min-h-[40px] px-2 sm:px-3 rounded-full text-[10px] sm:text-xs font-semibold tracking-wider uppercase text-[#F3EFE6] hover:bg-white/10 disabled:opacity-35 transition-colors cursor-pointer whitespace-nowrap"
        >
          NEXT ›
        </button>

        <span aria-hidden="true" className="h-4 w-px bg-white/15 hidden sm:block" />

        <button
          type="button"
          onClick={() => {
            setManualPauseUntil(0);
            setAutoFlip((prev) => !prev);
          }}
          className={`min-h-[34px] sm:min-h-[40px] px-2 sm:px-3 rounded-full text-[10px] sm:text-xs font-semibold tracking-wider uppercase transition-colors cursor-pointer whitespace-nowrap ${
            autoFlip ? 'bg-[#E8891A] text-white' : 'text-[#F3EFE6] hover:bg-white/10'
          }`}
        >
          AUTO<span className="hidden sm:inline"> FLIP</span>
        </button>

        <button
          type="button"
          onClick={handleStartFilmMode}
          className="min-h-[34px] sm:min-h-[40px] px-2 sm:px-3 rounded-full text-[10px] sm:text-xs font-semibold tracking-wider uppercase text-[#F3EFE6] hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
        >
          FILM<span className="hidden sm:inline"> MODE</span>
        </button>

        <button
          type="button"
          onClick={handleOpenSignPad}
          className="min-h-[34px] sm:min-h-[40px] px-2 sm:px-3 rounded-full text-[10px] sm:text-xs font-semibold tracking-wider uppercase text-[#FDE68A] hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1"
        >
          <PenTool className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
          <span>SIGN</span>
        </button>

        <button
          type="button"
          onClick={() => void handleDownloadKeepsake()}
          className="min-h-[34px] sm:min-h-[40px] px-2 sm:px-3 rounded-full text-[10px] sm:text-xs font-semibold tracking-wider uppercase text-[#F3EFE6] hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1"
        >
          <Download className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
          <span>SAVE<span className="hidden sm:inline"> CARD</span></span>
        </button>

        <button
          type="button"
          onClick={() => void handleToggleFullscreen()}
          className={`min-h-[34px] sm:min-h-[40px] px-2 sm:px-3 rounded-full text-[10px] sm:text-xs font-semibold tracking-wider uppercase transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1 ${
            isFullscreen || fit16x9
              ? 'bg-[#E9DDC8] text-[#1e1b18]'
              : 'text-[#F3EFE6] hover:bg-white/10'
          }`}
        >
          {isFullscreen ? <Minimize2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> : <Maximize2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />}
          <span className="hidden sm:inline">{isFullscreen ? 'EXIT FULL' : 'FULLSCREEN'}</span>
        </button>
      </motion.div>

      {/* Toast confirmation */}
      <AnimatePresence>
        {saveToast && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="fixed bottom-20 left-1/2 -translate-x-1/2 z-[85] px-4 py-2 rounded-full bg-[#E8891A] text-white text-xs font-semibold shadow-xl"
          >
            {saveToast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Diary Photo Zoom + Secret Handwritten Note Lightbox */}
      <AnimatePresence>
        {zoomedPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomedPhoto(null)}
            className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-[min(90vw,420px)] rounded-2xl bg-[#FBF8F2] p-3 pb-5 shadow-2xl text-[#1c1714]"
            >
              <button
                type="button"
                onClick={() => setZoomedPhoto(null)}
                aria-label="Close diary photo"
                className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-[#18181b] text-white border border-white/20 flex items-center justify-center shadow-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="aspect-[4/4.4] w-full overflow-hidden rounded-xl bg-black">
                <img
                  src={zoomedPhoto.src}
                  alt={zoomedPhoto.caption}
                  className="w-full h-full object-cover object-[50%_22%]"
                />
              </div>
              <p className="mt-3 text-center font-hand text-2xl text-[#3B2B20]">
                {zoomedPhoto.caption}
              </p>
              <p
                className="mt-1.5 text-center text-[13.5px] text-[#7c2d12] px-2 leading-relaxed"
                style={{ fontFamily: '"Noto Serif Bengali", serif' }}
              >
                {zoomedPhoto.secretNote}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Handwritten Signature & Personal Birthday Note Studio Modal */}
      <AnimatePresence>
        {showSignPad && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowSignPad(false)}
            className="fixed inset-0 z-[95] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.form
              onSubmit={handleSaveSignature}
              onClick={(e) => e.stopPropagation()}
              initial={{ scale: 0.94, opacity: 0, y: 14 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-2xl bg-[#18161a] text-[#FDF8F2] border border-white/15 shadow-2xl p-4 sm:p-5 flex flex-col gap-3.5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-lg text-[#FFF8EF]">Sign Your 18th Diary</h3>
                  <p className="text-[11px] text-white/60">
                    Draw your signature or heart &amp; write a birthday memory
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSignPad(false)}
                  aria-label="Close signature studio"
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Ink selector + clear */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {PEN_COLORS.map((ink) => (
                    <button
                      key={ink.hex}
                      type="button"
                      onClick={() => setPenColor(ink.hex)}
                      aria-label={ink.name}
                      style={{ backgroundColor: ink.hex }}
                      className={`w-6 h-6 rounded-full border-2 cursor-pointer transition-transform ${
                        penColor === ink.hex ? 'border-white scale-110' : 'border-white/25'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleClearSign}
                  className="inline-flex items-center gap-1 text-xs text-white/70 hover:text-white cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              </div>

              {/* Cream Paper Signature Canvas */}
              <canvas
                ref={signCanvasRef}
                width={420}
                height={150}
                onPointerDown={handleSignPointerDown}
                onPointerMove={handleSignPointerMove}
                onPointerUp={handleSignPointerUp}
                onPointerCancel={handleSignPointerUp}
                className="w-full h-[140px] rounded-xl bg-[#FBF8F2] border border-[#D9D2C4] cursor-crosshair touch-none shadow-inner"
              />

              <label className="flex flex-col gap-1 text-xs text-white/75">
                Your 18th Birthday Note (saved inside diary)
                <input
                  type="text"
                  value={draftNote}
                  onChange={(e) => setDraftNote(e.target.value)}
                  placeholder="Write a birthday wish or memory in Bangla / English…"
                  className="rounded-lg bg-black/45 border border-white/15 px-3 py-2 text-sm text-white placeholder:text-white/35 focus:border-[#E8891A] focus:outline-none"
                />
              </label>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowSignPad(false)}
                  className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#E8891A] hover:bg-[#F29A2E] text-xs font-semibold text-white cursor-pointer"
                >
                  Save to Diary ♥
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
