import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ALL_IMAGE_URLS, contentConfig } from './content.config';
import { preloadAllAssets, preloadVideoBlob } from './utils/imagePreloader';
import { ScreenTransition } from './components/ScreenTransition';
import { IntroScreen } from './screens/IntroScreen';
import { LockScreen } from './screens/LockScreen';
import { CurtainScreen } from './screens/CurtainScreen';
import { AgeScreen } from './screens/AgeScreen';
import { CakeBlowScreen } from './screens/CakeBlowScreen';

// Lazy-load the heavy 7-chapter StoryFlow bundle so IntroScreen paints twice as fast on mobile,
// then silently prefetch it in the background while the user is on Lock / Curtain / Age screens.
const loadStoryFlowModule = () =>
  import('./screens/StoryFlowScreen').then((m) => ({ default: m.StoryFlowScreen }));
const StoryFlowScreen = lazy(loadStoryFlowModule);

export type ScreenId = 'intro' | 'lock' | 'curtain' | 'age' | 'cake' | 'story';

export default function App() {
  const prefersReduced = Boolean(useReducedMotion());
  const [screen, setScreen] = useState<ScreenId>('intro');
  const [unlockedThisSession, setUnlockedThisSession] = useState<boolean>(false);
  const [transitionLocked, setTransitionLocked] = useState<boolean>(false);
  const [assetsReady, setAssetsReady] = useState<boolean>(false);

  // Staged priority preloader:
  // Wave 1 (immediate): Intro film strips + Lock backdrop + Age silhouette + Cake poster
  // Wave 2 (right after Wave 1): Cake 5s MP4 into RAM Blob URL + StoryFlow JS chunk
  // Wave 3 (background): Remaining gallery/diary photos in controlled batches of 4
  useEffect(() => {
    let active = true;
    const safetyTimer = window.setTimeout(() => {
      if (active) setAssetsReady(true);
    }, 2800);

    const introUrls = [
      ...contentConfig.intro.topStripPhotos.map((p) => p.src),
      ...contentConfig.intro.bottomStripPhotos.map((p) => p.src),
      contentConfig.lock.backdropPhoto,
      contentConfig.ageScreen.silhouettePhoto,
      '/assets/cake-poster.jpg',
    ];
    const introSet = new Set(introUrls);
    const remainingUrls = ALL_IMAGE_URLS.filter((u) => !introSet.has(u));

    const runPipeline = async () => {
      // Wave 1: Visible Intro + next 2 screens first (fast, zero bandwidth contention)
      await preloadAllAssets(introUrls, 4);
      if (!active) return;

      // Wave 2: Warm the 690KB faststart cake video straight into RAM + prefetch StoryFlow JS chunk
      void loadStoryFlowModule();
      await Promise.all([
        preloadVideoBlob(contentConfig.cakeScreen.videoSrc),
        preloadAllAssets(remainingUrls, 4),
      ]);
    };

    runPipeline()
      .catch(() => undefined)
      .finally(() => {
        if (active) {
          window.clearTimeout(safetyTimer);
          setAssetsReady(true);
        }
      });

    return () => {
      active = false;
      window.clearTimeout(safetyTimer);
    };
  }, []);

  // Also ensure video & StoryFlow chunk start warming immediately if user taps quickly past Intro
  useEffect(() => {
    if (screen === 'lock' || screen === 'curtain' || screen === 'age') {
      void preloadVideoBlob(contentConfig.cakeScreen.videoSrc);
      void loadStoryFlowModule();
    }
  }, [screen]);

  // Browser Back button & URL guard: keep experience strictly linear without jumping or skipping
  useEffect(() => {
    try {
      window.history.replaceState({ birthdayStep: true }, '', window.location.pathname);
      window.history.pushState({ birthdayStep: true }, '', window.location.pathname);
    } catch {
      // Ignore if sandboxed iframe restricts history mutations
    }

    const handlePopState = () => {
      try {
        window.history.pushState({ birthdayStep: true }, '', window.location.pathname);
      } catch {
        // Ignore if restricted
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = useCallback(
    (next: ScreenId) => {
      if (transitionLocked) return;
      setTransitionLocked(true);
      setScreen(next);
      window.setTimeout(() => {
        setTransitionLocked(false);
      }, prefersReduced ? 320 : 720);
    },
    [prefersReduced, transitionLocked]
  );

  const handleOpenSurprise = useCallback(() => {
    navigateTo(unlockedThisSession ? 'curtain' : 'lock');
  }, [navigateTo, unlockedThisSession]);

  const handleUnlock = useCallback(() => {
    setUnlockedThisSession(true);
    navigateTo('curtain');
  }, [navigateTo]);

  const handleReplay = useCallback(() => {
    // Replay returns directly to Curtain without repeating the PIN lock
    navigateTo('curtain');
  }, [navigateTo]);

  const showPreparingOverlay = !assetsReady && screen === 'story';

  return (
    <main className="relative h-[100dvh] w-screen overflow-hidden bg-[#0a0808]">
      <ScreenTransition screenKey={screen}>
        {screen === 'intro' && <IntroScreen onOpenSurprise={handleOpenSurprise} />}
        {screen === 'lock' && <LockScreen onUnlock={handleUnlock} />}
        {screen === 'curtain' && (
          <CurtainScreen onCurtainOpened={() => navigateTo('age')} />
        )}
        {screen === 'age' && <AgeScreen onNext={() => navigateTo('cake')} />}
        {screen === 'cake' && <CakeBlowScreen onNext={() => navigateTo('story')} />}
        {screen === 'story' && (
          <Suspense
            fallback={
              <div className="paper-cream h-full w-full flex flex-col items-center justify-center gap-3 text-[#3B2B20]">
                <div className="w-6 h-6 rounded-full border-2 border-[#E8891A]/30 border-t-[#E8891A] animate-spin" />
                <p className="text-sm font-medium tracking-wide">Opening your surprise…</p>
              </div>
            }
          >
            <StoryFlowScreen onReplay={handleReplay} />
          </Suspense>
        )}
      </ScreenTransition>

      {/* Slow-network soft cream guard while images decode */}
      <AnimatePresence>
        {showPreparingOverlay && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            role="status"
            aria-live="polite"
            className="paper-cream fixed inset-0 z-[70] flex flex-col items-center justify-center gap-3 text-[#3B2B20]"
          >
            <div className="w-6 h-6 rounded-full border-2 border-[#E8891A]/30 border-t-[#E8891A] animate-spin" />
            <p className="text-sm font-medium tracking-wide">Preparing your surprise…</p>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
