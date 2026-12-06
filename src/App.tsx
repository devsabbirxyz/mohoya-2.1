import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ALL_IMAGE_URLS } from './content.config';
import { preloadAllAssets } from './utils/imagePreloader';
import { ScreenTransition } from './components/ScreenTransition';
import { IntroScreen } from './screens/IntroScreen';
import { LockScreen } from './screens/LockScreen';
import { CurtainScreen } from './screens/CurtainScreen';
import { AgeScreen } from './screens/AgeScreen';
import { CakeBlowScreen } from './screens/CakeBlowScreen';
import { StoryFlowScreen } from './screens/StoryFlowScreen';

export type ScreenId = 'intro' | 'lock' | 'curtain' | 'age' | 'cake' | 'story';

export default function App() {
  const prefersReduced = Boolean(useReducedMotion());
  const [screen, setScreen] = useState<ScreenId>('intro');
  const [unlockedThisSession, setUnlockedThisSession] = useState<boolean>(false);
  const [transitionLocked, setTransitionLocked] = useState<boolean>(false);
  const [assetsReady, setAssetsReady] = useState<boolean>(false);

  // Background asset preloader (img.decode + document.fonts.ready) runs immediately behind Intro
  useEffect(() => {
    let active = true;
    const safetyTimer = window.setTimeout(() => {
      if (active) setAssetsReady(true);
    }, 2500);

    preloadAllAssets(ALL_IMAGE_URLS)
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
        {screen === 'story' && <StoryFlowScreen onReplay={handleReplay} />}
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
