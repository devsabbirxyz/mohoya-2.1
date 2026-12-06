import React, { useEffect, useRef, useState } from 'react';
import { contentConfig } from '../content.config';
import { preloadAllAssets } from '../utils/imagePreloader';
import { HappyBirthdayScreen } from './HappyBirthdayScreen';
import { PolaroidWallScreen } from './PolaroidWallScreen';
import { MagazineScreen } from './MagazineScreen';
import { PhotoShowcaseSection } from '../components/PhotoShowcaseSection';
import { BrushRevealSection } from '../components/BrushRevealSection';
import { LanyardScreen } from './LanyardScreen';
import { PhoneChatScreen } from './PhoneChatScreen';
import { MusicPlayerCard } from '../components/MusicPlayerCard';

interface StoryFlowScreenProps {
  onReplay: () => void;
}

const CHAPTERS = [
  { id: 'chapter-birthday', label: 'Birthday' },
  { id: 'chapter-moments', label: 'Moments' },
  { id: 'chapter-diary', label: 'Diary' },
  { id: 'chapter-world', label: '3D World' },
  { id: 'chapter-brush', label: 'Brush' },
  { id: 'chapter-pass', label: 'Pass' },
  { id: 'chapter-sms', label: 'SMS' },
] as const;

type ChapterId = (typeof CHAPTERS)[number]['id'];

export const StoryFlowScreen: React.FC<StoryFlowScreenProps> = ({ onReplay }) => {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [activeChapter, setActiveChapter] = useState<ChapterId>('chapter-birthday');
  const [filmMode, setFilmMode] = useState<boolean>(false);

  useEffect(() => {
    const urls = [
      ...contentConfig.magazinePhotos.map((p) => p.src),
      ...contentConfig.heartPhotos.map((p) => p.src),
    ];
    preloadAllAssets(urls);
  }, []);

  useEffect(() => {
    const root = scrollContainerRef.current;
    if (!root) return;

    const observer = new IntersectionObserver(
      (entries) => {
        let bestId: ChapterId | null = null;
        let bestRatio = 0;
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= bestRatio) {
            bestRatio = entry.intersectionRatio;
            bestId = entry.target.id as ChapterId;
          }
        }
        if (bestId) {
          setActiveChapter(bestId);
        }
      },
      {
        root,
        threshold: [0.35, 0.55, 0.75],
      }
    );

    CHAPTERS.forEach((ch) => {
      const el = sectionRefs.current[ch.id];
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const handleJumpChapter = (id: ChapterId) => {
    const el = sectionRefs.current[id];
    if (!el) return;
    setActiveChapter(id);
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div
      ref={scrollContainerRef}
      className="relative h-full w-full overflow-y-auto overflow-x-hidden scroll-smooth paper-cream"
    >
      {/* Floating Side Chapter Navigation Dots */}
      <nav
        aria-label="Birthday story chapters"
        className={`fixed right-1.5 sm:right-4 top-1/2 -translate-y-1/2 z-[55] flex flex-col items-end gap-1.5 sm:gap-2 px-1 sm:px-2 py-2 sm:py-3 rounded-full bg-[#161413]/58 sm:bg-[#161413]/72 backdrop-blur-md border border-white/15 shadow-[0_14px_34px_rgba(0,0,0,0.35)] transition-opacity duration-300 ${
          filmMode ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        {CHAPTERS.map((ch) => {
          const isActive = activeChapter === ch.id;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => handleJumpChapter(ch.id)}
              aria-label={`Jump to ${ch.label}`}
              aria-current={isActive ? 'true' : undefined}
              className="group relative flex items-center justify-center w-5 h-5 sm:w-6 sm:h-6 cursor-pointer"
            >
              <span
                className={`pointer-events-none absolute right-7 sm:right-8 px-2.5 py-1 rounded-full text-[11px] font-medium tracking-wide whitespace-nowrap border backdrop-blur-md shadow-md transition-all duration-200 ${
                  isActive
                    ? 'bg-[#E8891A] text-white border-[#FDE68A]/40 opacity-0 group-hover:opacity-100 translate-x-1 group-hover:translate-x-0'
                    : 'bg-[#161413]/90 text-[#F3EFE6] border-white/15 opacity-0 group-hover:opacity-100 translate-x-1 group-hover:translate-x-0'
                }`}
              >
                {ch.label}
              </span>

              <span
                className={`block rounded-full transition-all duration-300 ${
                  isActive
                    ? 'w-2 h-4 sm:w-2.5 sm:h-5 bg-[#E8891A] shadow-[0_0_12px_rgba(232,137,26,0.85)]'
                    : 'w-1.5 h-1.5 sm:w-2 sm:h-2 bg-white/45 group-hover:bg-white/90 group-hover:scale-125'
                }`}
              />
            </button>
          );
        })}
      </nav>

      {/* Floating Birthday Music Player */}
      <MusicPlayerCard
        visible
        dimmed={filmMode}
        compactTopRight={activeChapter === 'chapter-sms' || activeChapter === 'chapter-diary'}
      />

      <div
        id="chapter-birthday"
        ref={(el) => {
          sectionRefs.current['chapter-birthday'] = el;
        }}
      >
        <HappyBirthdayScreen />
      </div>

      <div
        id="chapter-moments"
        ref={(el) => {
          sectionRefs.current['chapter-moments'] = el;
        }}
      >
        <PolaroidWallScreen />
      </div>

      <div
        id="chapter-diary"
        ref={(el) => {
          sectionRefs.current['chapter-diary'] = el;
        }}
      >
        <MagazineScreen onFilmModeChange={setFilmMode} />
      </div>

      <div
        id="chapter-world"
        ref={(el) => {
          sectionRefs.current['chapter-world'] = el;
        }}
      >
        <PhotoShowcaseSection />
      </div>

      <div
        id="chapter-brush"
        ref={(el) => {
          sectionRefs.current['chapter-brush'] = el;
        }}
      >
        <BrushRevealSection />
      </div>

      <div
        id="chapter-pass"
        ref={(el) => {
          sectionRefs.current['chapter-pass'] = el;
        }}
      >
        <LanyardScreen />
      </div>

      <div
        id="chapter-sms"
        ref={(el) => {
          sectionRefs.current['chapter-sms'] = el;
        }}
      >
        <PhoneChatScreen onReplay={onReplay} />
      </div>
    </div>
  );
};
