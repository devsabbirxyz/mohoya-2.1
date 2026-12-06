import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useInView, useReducedMotion } from 'motion/react';
import {
  ArrowUp,
  Mic,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { contentConfig } from '../content.config';
import { SafeImage } from '../components/SafeImage';
import { birthdayAudio } from '../utils/audioEngine';

interface PhoneChatScreenProps {
  onReplay: () => void;
}

interface ChatMessage {
  id: string;
  sender: 'me' | 'mohuya';
  text: string;
  kind?: 'text' | 'voice';
  voiceDuration?: string;
}

const VOICE_BAR_HEIGHTS = [
  28, 52, 74, 44, 88, 62, 36, 95, 70, 48, 84, 58, 40, 92, 66, 50, 78, 42, 68, 54, 34, 60,
];

interface ConfettiDot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  color: string;
  life: number;
  maxLife: number;
}

const CHAT_CONFETTI_COLORS = [
  '#F59E0B',
  '#FB7185',
  '#FDE68A',
  '#38BDF8',
  '#C084FC',
  '#34D399',
  '#FFFFFF',
];

interface CustomSmsConfig {
  contactName: string;
  autoTypedMessage: string;
  replies: Array<{ id: string; text: string }>;
  footerText: string;
}

const STORAGE_KEY = 'mohuya_custom_sms_v1';

function getDefaultSmsConfig(): CustomSmsConfig {
  return {
    contactName: contentConfig.phoneChat.contactName,
    autoTypedMessage: contentConfig.phoneChat.autoTypedMessage,
    replies: contentConfig.phoneChat.replies.map((r) => ({ ...r })),
    footerText: contentConfig.phoneChat.footerText,
  };
}

function loadSavedSmsConfig(): CustomSmsConfig {
  if (typeof window === 'undefined') return getDefaultSmsConfig();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultSmsConfig();
    const parsed = JSON.parse(raw) as Partial<CustomSmsConfig>;
    if (!parsed.autoTypedMessage || !Array.isArray(parsed.replies)) {
      return getDefaultSmsConfig();
    }
    return {
      contactName: parsed.contactName || contentConfig.phoneChat.contactName,
      autoTypedMessage: parsed.autoTypedMessage,
      replies: parsed.replies.filter((r) => r && typeof r.text === 'string' && r.text.trim()),
      footerText: parsed.footerText ?? contentConfig.phoneChat.footerText,
    };
  } catch {
    return getDefaultSmsConfig();
  }
}

function useVisibilityTimeout() {
  const timersRef = useRef<
    Array<{
      fn: () => void;
      remaining: number;
      startedAt: number;
      id: number | null;
      done: boolean;
    }>
  >([]);

  const schedule = useCallback((fn: () => void, delayMs: number) => {
    const entry = {
      fn,
      remaining: Math.max(0, delayMs),
      startedAt: performance.now(),
      id: null as number | null,
      done: false,
    };

    const startEntry = () => {
      if (entry.done) return;
      entry.startedAt = performance.now();
      entry.id = window.setTimeout(() => {
        entry.done = true;
        entry.id = null;
        entry.fn();
      }, entry.remaining);
    };

    timersRef.current.push(entry);
    if (!document.hidden) {
      startEntry();
    }
  }, []);

  const clearAll = useCallback(() => {
    for (const entry of timersRef.current) {
      if (entry.id !== null) {
        window.clearTimeout(entry.id);
      }
      entry.done = true;
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    const handleVisibility = () => {
      const now = performance.now();
      if (document.hidden) {
        for (const entry of timersRef.current) {
          if (!entry.done && entry.id !== null) {
            window.clearTimeout(entry.id);
            entry.id = null;
            entry.remaining = Math.max(0, entry.remaining - (now - entry.startedAt));
          }
        }
      } else {
        for (const entry of timersRef.current) {
          if (!entry.done && entry.id === null) {
            entry.startedAt = now;
            entry.id = window.setTimeout(() => {
              entry.done = true;
              entry.id = null;
              entry.fn();
            }, entry.remaining);
          }
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      clearAll();
    };
  }, [clearAll]);

  return { schedule, clearAll };
}

const TypingIndicator: React.FC = () => (
  <motion.div
    initial={{ opacity: 0, scale: 0.85, y: 6 }}
    animate={{ opacity: 1, scale: 1, y: 0 }}
    exit={{ opacity: 0, scale: 0.85 }}
    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
    aria-label="Typing"
    className="self-start inline-flex items-center gap-1.5 rounded-[20px_20px_20px_6px] bg-[#26262B] px-4 py-3"
  >
    {[0, 1, 2].map((dot) => (
      <motion.span
        key={dot}
        animate={{ y: [0, -4, 0], opacity: [0.45, 1, 0.45] }}
        transition={{
          duration: 0.9,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: dot * 0.16,
        }}
        className="w-1.5 h-1.5 rounded-full bg-[#B4B4BC]"
      />
    ))}
  </motion.div>
);

export const PhoneChatScreen: React.FC<PhoneChatScreenProps> = ({ onReplay }) => {
  const prefersReduced = Boolean(useReducedMotion());
  const sectionRef = useRef<HTMLElement | null>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.35 });
  const { schedule, clearAll } = useVisibilityTimeout();

  const [smsConfig, setSmsConfig] = useState<CustomSmsConfig>(() => loadSavedSmsConfig());
  const [runCounter, setRunCounter] = useState(0);

  const [showTimestamp, setShowTimestamp] = useState(false);
  const [typedText, setTypedText] = useState('');
  const [readyToSend, setReadyToSend] = useState(false);
  const [hasSent, setHasSent] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTypingReply, setIsTypingReply] = useState(false);
  const [showFooter, setShowFooter] = useState(false);
  const [liveInput, setLiveInput] = useState('');
  const [replayLocked, setReplayLocked] = useState(false);

  // Voice note playback & confetti finale state
  const [voicePlayingId, setVoicePlayingId] = useState<string | null>(null);
  const [voiceProgress, setVoiceProgress] = useState<number>(0);
  const [voiceElapsed, setVoiceElapsed] = useState<number>(0);
  const confettiCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const confettiRafRef = useRef<number | null>(null);

  // SMS Customizer drawer state
  const [showEditor, setShowEditor] = useState(false);
  const [draftConfig, setDraftConfig] = useState<CustomSmsConfig>(() => loadSavedSmsConfig());

  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const fullOutgoingText = smsConfig.autoTypedMessage;

  const fireCelebrationConfetti = useCallback(() => {
    if (prefersReduced) return;
    const canvas = confettiCanvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;

    const pieces: ConfettiDot[] = [];
    for (let i = 0; i < 90; i += 1) {
      const fromLeft = i % 2 === 0;
      const angle = (fromLeft ? -Math.PI * 0.34 : -Math.PI * 0.66) + (Math.random() - 0.5) * 0.7;
      const speed = 280 + Math.random() * 380;
      pieces.push({
        x: fromLeft ? w * 0.12 : w * 0.88,
        y: h * 0.72 + (Math.random() - 0.5) * 80,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 6 + Math.random() * 6,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 8,
        color: CHAT_CONFETTI_COLORS[i % CHAT_CONFETTI_COLORS.length],
        life: 0,
        maxLife: 2.2 + Math.random() * 0.9,
      });
    }

    if (confettiRafRef.current !== null) cancelAnimationFrame(confettiRafRef.current);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      let alive = 0;
      for (const p of pieces) {
        p.life += dt;
        if (p.life >= p.maxLife) continue;
        alive += 1;
        p.vy += 410 * dt;
        p.vx *= Math.pow(0.45, dt);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vRot * dt;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size * 0.5, -p.size * 0.3, p.size, p.size * 0.6);
        ctx.restore();
      }
      if (alive > 0) {
        confettiRafRef.current = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, w, h);
        confettiRafRef.current = null;
      }
    };
    confettiRafRef.current = requestAnimationFrame(tick);
  }, [prefersReduced]);

  useEffect(() => {
    return () => {
      birthdayAudio.stopVoiceNote();
      if (confettiRafRef.current !== null) cancelAnimationFrame(confettiRafRef.current);
    };
  }, []);

  const handleToggleVoiceNote = (msgId: string) => {
    if (voicePlayingId === msgId) {
      birthdayAudio.stopVoiceNote();
      setVoicePlayingId(null);
      return;
    }
    setVoicePlayingId(msgId);
    setVoiceProgress(0);
    setVoiceElapsed(0);
    birthdayAudio.playVoiceNote(
      (prog, elapsed) => {
        setVoiceProgress(prog);
        setVoiceElapsed(elapsed);
      },
      () => {
        setVoicePlayingId(null);
        setVoiceProgress(0);
        setVoiceElapsed(0);
      }
    );
  };

  useEffect(() => {
    const el = chatScrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [messages, isTypingReply]);

  useEffect(() => {
    if (!inView) return;
    clearAll();
    setShowTimestamp(false);
    setTypedText('');
    setReadyToSend(false);
    setHasSent(false);
    setMessages([]);
    setIsTypingReply(false);
    setShowFooter(false);

    const tsDelay = prefersReduced ? 180 : 600;
    const typeStartDelay = prefersReduced ? 400 : 1400;
    const charInterval = prefersReduced ? 16 : 55;

    schedule(() => {
      setShowTimestamp(true);
    }, tsDelay);

    for (let i = 1; i <= fullOutgoingText.length; i += 1) {
      schedule(() => {
        setTypedText(fullOutgoingText.slice(0, i));
        if (i === fullOutgoingText.length) {
          setReadyToSend(true);
        }
      }, typeStartDelay + (i - 1) * charInterval);
    }

    return () => clearAll();
  }, [clearAll, fullOutgoingText, inView, prefersReduced, runCounter, schedule]);

  const handleSend = useCallback(() => {
    if (!readyToSend || hasSent) return;
    setHasSent(true);
    setReadyToSend(false);
    setTypedText('');

    const sendPopDelay = prefersReduced ? 120 : 280;
    const waitBetween = prefersReduced ? 320 : 850;
    const typingDur = prefersReduced ? 420 : 1300;
    const footerDelay = prefersReduced ? 220 : 550;

    schedule(() => {
      birthdayAudio.playSendPop();
      setMessages([{ id: 'sent-1', sender: 'me', text: fullOutgoingText, kind: 'text' }]);
    }, sendPopDelay);

    const activeReplies = smsConfig.replies;
    if (activeReplies.length === 0) {
      schedule(() => {
        setShowFooter(true);
        fireCelebrationConfetti();
      }, sendPopDelay + footerDelay);
      return;
    }

    let cursor = sendPopDelay;
    activeReplies.forEach((reply) => {
      cursor += waitBetween;
      const showTypingAt = cursor;
      schedule(() => {
        setIsTypingReply(true);
      }, showTypingAt);

      cursor += typingDur;
      const deliverAt = cursor;
      schedule(() => {
        setIsTypingReply(false);
        birthdayAudio.playMessageTing();
        setMessages((prev) => [
          ...prev,
          { id: `${reply.id}-${Date.now()}`, sender: 'mohuya', text: reply.text, kind: 'text' },
        ]);
      }, deliverAt);
    });

    // Deliver clickable Birthday Voice Note bubble right after text replies, followed by confetti finale
    const voiceTypingAt = cursor + waitBetween;
    const voiceDeliverAt = voiceTypingAt + (prefersReduced ? 360 : 1050);
    schedule(() => {
      setIsTypingReply(true);
    }, voiceTypingAt);

    schedule(() => {
      setIsTypingReply(false);
      birthdayAudio.playMessageTing();
      setMessages((prev) => [
        ...prev,
        {
          id: `voice-note-${Date.now()}`,
          sender: 'mohuya',
          kind: 'voice',
          voiceDuration: '0:12',
          text: 'শুভ ১৮তম জন্মদিন মোহো · আমার ভালোবাসার ভয়েস নোট 💛',
        },
      ]);
      setShowFooter(true);
      fireCelebrationConfetti();
    }, voiceDeliverAt);
  }, [
    fireCelebrationConfetti,
    fullOutgoingText,
    hasSent,
    prefersReduced,
    readyToSend,
    schedule,
    smsConfig.replies,
  ]);

  const handleSendLiveMessage = () => {
    const trimmed = liveInput.trim();
    if (!trimmed) return;
    birthdayAudio.playSendPop();
    setMessages((prev) => [
      ...prev,
      { id: `custom-${Date.now()}`, sender: 'me', text: trimmed, kind: 'text' },
    ]);
    setLiveInput('');
  };

  useEffect(() => {
    if (!readyToSend || hasSent || showEditor) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleSend();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSend, hasSent, readyToSend, showEditor]);

  const handleReplayClick = () => {
    if (replayLocked) return;
    setReplayLocked(true);
    onReplay();
  };

  const handleOpenEditor = () => {
    setDraftConfig({
      ...smsConfig,
      replies: smsConfig.replies.map((r) => ({ ...r })),
    });
    setShowEditor(true);
  };

  const handleSaveCustomSms = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned: CustomSmsConfig = {
      contactName: draftConfig.contactName.trim() || contentConfig.phoneChat.contactName,
      autoTypedMessage:
        draftConfig.autoTypedMessage.trim() || contentConfig.phoneChat.autoTypedMessage,
      replies: draftConfig.replies
        .map((r) => ({ ...r, text: r.text.trim() }))
        .filter((r) => r.text.length > 0),
      footerText: draftConfig.footerText.trim(),
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cleaned));
    } catch {
      // ignore storage quota errors
    }
    setSmsConfig(cleaned);
    setShowEditor(false);
    setRunCounter((c) => c + 1);
  };

  const handleResetDefaultSms = () => {
    const def = getDefaultSmsConfig();
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setDraftConfig(def);
    setSmsConfig(def);
    setShowEditor(false);
    setRunCounter((c) => c + 1);
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Birthday message chat with Mohuya"
      className="relative min-h-[100dvh] h-[100dvh] w-full overflow-hidden flex flex-col items-center justify-center px-4 py-5"
      style={{
        background: 'linear-gradient(110deg, #E58C86 0%, #C9A0B5 45%, #9FB9E3 100%)',
      }}
    >
      {/* Celebration Confetti Overlay */}
      <canvas
        ref={confettiCanvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full z-30"
      />

      {/* Centered Phone Frame rising from bottom */}
      <motion.div
        initial={prefersReduced ? { opacity: 0 } : { y: 120, opacity: 0 }}
        animate={inView ? { y: 0, opacity: 1 } : undefined}
        transition={
          prefersReduced
            ? { duration: 0.3 }
            : { type: 'spring', stiffness: 120, damping: 18, mass: 1 }
        }
        className="relative z-10 w-[min(86vw,312px)] sm:w-[300px] h-[min(515px,64dvh)] sm:h-[min(620px,78dvh)] rounded-[38px] sm:rounded-[44px] bg-[#0B0B0D] p-[8px] sm:p-[10px] shadow-[0_32px_80px_rgba(18,12,24,0.44),0_6px_20px_rgba(0,0,0,0.28)] ring-1 ring-white/20 flex flex-col"
      >
        <div className="relative flex-1 rounded-[31px] sm:rounded-[35px] bg-[#0D0D10] overflow-hidden flex flex-col text-white">
          {/* Status bar + Dynamic Island */}
          <div className="relative px-5 pt-3 pb-2 flex items-center justify-between text-[11px] font-semibold tracking-tight text-white/90 shrink-0">
            <span>{contentConfig.phoneChat.statusTime}</span>

            <div
              aria-hidden="true"
              className="absolute left-1/2 -translate-x-1/2 top-2.5 w-[96px] h-[26px] rounded-full bg-black flex items-center justify-end pr-3"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[#13141C] ring-1 ring-white/10" />
            </div>

            <div aria-hidden="true" className="flex items-center gap-1.5 opacity-85">
              <div className="flex items-end gap-[1.5px] h-2.5">
                <span className="w-[2px] h-1 bg-white rounded-full" />
                <span className="w-[2px] h-1.5 bg-white rounded-full" />
                <span className="w-[2px] h-2 bg-white rounded-full" />
                <span className="w-[2px] h-2.5 bg-white rounded-full" />
              </div>
              <div className="w-5 h-2.5 rounded-[3px] border border-white/75 p-[1.5px] flex items-center">
                <div className="h-full w-full rounded-[1px] bg-white" />
              </div>
            </div>
          </div>

          {/* Contact Header Row */}
          <header className="px-4 pt-2 pb-3 flex items-center gap-3 border-b border-white/10 shrink-0">
            <div className="w-[34px] h-[34px] rounded-full overflow-hidden shrink-0 ring-1 ring-white/15">
              <SafeImage
                src={contentConfig.phoneChat.avatar}
                alt={smsConfig.contactName}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="min-w-0 flex-1 text-left">
              <p className="text-[15px] font-bold text-white leading-tight truncate">
                {smsConfig.contactName}
              </p>
              <p className="text-[11px] text-[#8C877F] leading-tight mt-0.5 truncate">
                {contentConfig.phoneChat.contactStatus}
              </p>
            </div>
          </header>

          {/* Messages Viewport */}
          <div
            ref={chatScrollRef}
            className="flex-1 overflow-y-auto px-3.5 py-4 flex flex-col gap-2.5"
          >
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: showTimestamp ? 1 : 0 }}
              transition={{ duration: 0.4 }}
              className="text-center text-[10px] font-medium uppercase tracking-[0.14em] text-[#8C877F] mb-2 select-none"
            >
              {contentConfig.phoneChat.dayLabel}
            </motion.p>

            <AnimatePresence initial={false}>
              {messages.map((msg) => {
                const isMe = msg.sender === 'me';
                if (msg.kind === 'voice') {
                  const isPlaying = voicePlayingId === msg.id;
                  const timeLabel = isPlaying
                    ? `0:${Math.floor(voiceElapsed).toString().padStart(2, '0')}`
                    : msg.voiceDuration || '0:12';
                  return (
                    <motion.div
                      key={msg.id}
                      initial={
                        prefersReduced
                          ? { opacity: 0 }
                          : { opacity: 0, scale: 0.82, y: 10 }
                      }
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                      className="self-start max-w-[86%] rounded-[20px_20px_20px_6px] bg-gradient-to-br from-[#2d2638] to-[#1e1b26] border border-[#E8891A]/35 px-3 py-2.5 text-white shadow-lg"
                    >
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleToggleVoiceNote(msg.id)}
                          aria-label={isPlaying ? 'Pause voice note' : 'Play birthday voice note'}
                          className="w-8 h-8 rounded-full bg-[#E8891A] hover:bg-[#F29A2E] text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors shadow"
                        >
                          {isPlaying ? (
                            <Pause className="w-3.5 h-3.5 fill-current" />
                          ) : (
                            <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                          )}
                        </button>

                        <div
                          className="flex items-center gap-[2px] h-7 flex-1 min-w-[112px]"
                          aria-hidden="true"
                        >
                          {VOICE_BAR_HEIGHTS.map((barH, bIdx) => {
                            const filled =
                              isPlaying && bIdx / VOICE_BAR_HEIGHTS.length <= voiceProgress;
                            return (
                              <span
                                key={bIdx}
                                style={{ height: `${Math.round((barH / 100) * 24)}px` }}
                                className={`w-[3px] rounded-full transition-colors duration-150 ${
                                  filled
                                    ? 'bg-[#FBBF24]'
                                    : isPlaying
                                    ? 'bg-white/40 animate-pulse'
                                    : 'bg-white/35'
                                }`}
                              />
                            );
                          })}
                        </div>

                        <span className="text-[10px] font-medium tabular-nums text-[#FDE6C4] shrink-0">
                          {timeLabel}
                        </span>
                      </div>

                      <div className="mt-1.5 flex items-center gap-1.5 text-[10.5px] text-white/75">
                        <Mic className="w-3 h-3 text-[#FBBF24] shrink-0" />
                        <span
                          className="leading-snug"
                          style={{ fontFamily: '"Noto Serif Bengali", "Outfit", sans-serif' }}
                        >
                          {msg.text}
                        </span>
                      </div>
                    </motion.div>
                  );
                }

                return (
                  <motion.div
                    key={msg.id}
                    initial={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.8, y: 8 }
                    }
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={
                      prefersReduced
                        ? { duration: 0.25 }
                        : { type: 'spring', stiffness: 320, damping: 24 }
                    }
                    className={`max-w-[74%] px-3.5 py-2.5 text-[14.5px] leading-[1.35] break-words ${
                      isMe
                        ? 'self-end bg-[#2F7BFF] text-white rounded-[20px_20px_6px_20px]'
                        : 'self-start bg-[#26262B] text-[#F2F2F5] rounded-[20px_20px_20px_6px]'
                    }`}
                  >
                    {msg.text}
                  </motion.div>
                );
              })}

              {isTypingReply && <TypingIndicator key="typing-dots" />}
            </AnimatePresence>
          </div>

          {/* Bottom iMessage Input Bar (auto-types first, then lets user type custom live SMS) */}
          <div className="px-3 pb-3.5 pt-2 shrink-0 bg-[#0D0D10]">
            {hasSent ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendLiveMessage();
                }}
                className="h-[44px] rounded-full bg-[#1C1C20] border border-[#2B2B31] pl-4 pr-1 flex items-center justify-between gap-2"
              >
                <input
                  type="text"
                  value={liveInput}
                  onChange={(e) => setLiveInput(e.target.value)}
                  placeholder="Write your own SMS..."
                  aria-label="Write your own SMS message"
                  className="min-w-0 flex-1 bg-transparent text-[14px] text-white placeholder-[#8C877F] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!liveInput.trim()}
                  aria-label="Send custom SMS"
                  className={`relative w-[36px] h-[36px] rounded-full flex items-center justify-center shrink-0 transition-colors ${
                    liveInput.trim()
                      ? 'bg-[#2F7BFF] text-white cursor-pointer hover:bg-[#498dff]'
                      : 'bg-white/10 text-white/40 cursor-default'
                  }`}
                >
                  <ArrowUp className="w-4 h-4 stroke-[2.75]" />
                </button>
              </form>
            ) : (
              <div className="h-[44px] rounded-full bg-[#1C1C20] border border-[#2B2B31] pl-4 pr-1 flex items-center justify-between gap-2">
                <div
                  onClick={readyToSend ? handleSend : undefined}
                  className={`min-w-0 flex-1 text-[14px] truncate text-left select-none ${
                    typedText ? 'text-white' : 'text-[#8C877F]'
                  } ${readyToSend ? 'cursor-pointer' : ''}`}
                >
                  {typedText || 'iMessage'}
                  {!readyToSend && !hasSent && typedText.length > 0 && (
                    <span className="inline-block w-[1.5px] h-3.5 bg-[#F28C28] ml-0.5 align-middle animate-pulse" />
                  )}
                </div>

                <motion.button
                  type="button"
                  onClick={handleSend}
                  disabled={!readyToSend || hasSent}
                  aria-label="Send birthday message"
                  animate={
                    readyToSend && !prefersReduced
                      ? {
                          scale: [1, 1.1, 1],
                          boxShadow: [
                            '0 0 0 0 rgba(242, 140, 40, 0.55)',
                            '0 0 0 8px rgba(242, 140, 40, 0)',
                            '0 0 0 0 rgba(242, 140, 40, 0)',
                          ],
                        }
                      : { scale: 1, boxShadow: '0 0 0 0 rgba(0,0,0,0)' }
                  }
                  transition={
                    readyToSend
                      ? { duration: 1.5, repeat: Infinity, ease: 'easeInOut' }
                      : { duration: 0.2 }
                  }
                  className={`relative w-[36px] h-[36px] rounded-full flex items-center justify-center shrink-0 transition-colors ${
                    readyToSend
                      ? 'bg-[#F28C28] text-white cursor-pointer hover:bg-[#ff9c3b]'
                      : 'bg-[#F28C28]/35 text-white/60 cursor-default'
                  }`}
                >
                  <span className="absolute -inset-1" aria-hidden="true" />
                  <ArrowUp className="w-4 h-4 stroke-[2.75]" />
                </motion.button>
              </div>
            )}

            <div
              aria-hidden="true"
              className="mx-auto mt-2.5 w-[108px] h-[4px] rounded-full bg-white/25"
            />
          </div>
        </div>
      </motion.div>

      {/* Footer text beneath phone */}
      <motion.p
        initial={{ opacity: 0, y: 6 }}
        animate={showFooter ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 mt-2.5 sm:mt-5 mb-12 sm:mb-0 text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.22em] sm:tracking-[0.28em] text-white/85 text-center select-none px-4"
      >
        {smsConfig.footerText}
      </motion.p>

      {/* Bottom-left Customize SMS button */}
      <button
        type="button"
        onClick={handleOpenEditor}
        className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 z-30 min-h-[38px] sm:min-h-[44px] px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-black/25 hover:bg-black/40 backdrop-blur-md text-white/95 text-[11.5px] sm:text-[13px] font-medium tracking-wide inline-flex items-center gap-1.5 border border-white/20 transition-colors cursor-pointer"
      >
        <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Customize SMS</span>
      </button>

      {/* Bottom-right Celebrate + Replay buttons */}
      <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 z-30 flex items-center gap-1.5 sm:gap-2">
        {showFooter && (
          <button
            type="button"
            onClick={fireCelebrationConfetti}
            aria-label="Celebrate with confetti"
            className="min-h-[38px] sm:min-h-[44px] px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-full bg-[#E8891A]/90 hover:bg-[#F29A2E] backdrop-blur-md text-white text-[11.5px] sm:text-[12px] font-semibold tracking-wide inline-flex items-center gap-1.5 border border-white/25 transition-colors cursor-pointer shadow-lg"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Celebrate</span>
          </button>
        )}
        <button
          type="button"
          onClick={handleReplayClick}
          disabled={replayLocked}
          className="min-h-[38px] sm:min-h-[44px] px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-black/20 hover:bg-black/32 backdrop-blur-md text-white/95 text-[11.5px] sm:text-[13px] font-medium tracking-wide inline-flex items-center gap-1.5 border border-white/20 transition-colors cursor-pointer"
        >
          <span>{contentConfig.phoneChat.replayButtonLabel.replace('↺', '').trim()}</span>
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* SMS Customizer Modal */}
      <AnimatePresence>
        {showEditor && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowEditor(false)}
            className="fixed inset-0 z-[90] bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.form
              onSubmit={handleSaveCustomSms}
              onClick={(e) => e.stopPropagation()}
              initial={{ scale: 0.94, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 12 }}
              className="w-full max-w-md rounded-2xl bg-[#18181b] text-white border border-white/15 shadow-2xl p-5 flex flex-col gap-3.5 max-h-[86dvh] overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold">Customize Phone SMS</h3>
                <button
                  type="button"
                  onClick={() => setShowEditor(false)}
                  aria-label="Close SMS editor"
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <label className="flex flex-col gap-1 text-xs text-white/70">
                Contact Name
                <input
                  type="text"
                  value={draftConfig.contactName}
                  onChange={(e) =>
                    setDraftConfig((prev) => ({ ...prev, contactName: e.target.value }))
                  }
                  className="rounded-lg bg-black/40 border border-white/15 px-3 py-2 text-sm text-white focus:border-[#E8891A] focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1 text-xs text-white/70">
                First Sent SMS (Auto-typed)
                <input
                  type="text"
                  value={draftConfig.autoTypedMessage}
                  onChange={(e) =>
                    setDraftConfig((prev) => ({ ...prev, autoTypedMessage: e.target.value }))
                  }
                  className="rounded-lg bg-black/40 border border-white/15 px-3 py-2 text-sm text-white focus:border-[#E8891A] focus:outline-none"
                />
              </label>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs text-white/70">
                  <span>Reply Messages</span>
                  <button
                    type="button"
                    onClick={() =>
                      setDraftConfig((prev) => ({
                        ...prev,
                        replies: [
                          ...prev.replies,
                          { id: `rep-${Date.now()}`, text: '' },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1 text-[#F28C28] hover:text-[#ffa54d] font-medium cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add reply
                  </button>
                </div>

                {draftConfig.replies.map((rep, idx) => (
                  <div key={rep.id} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={rep.text}
                      placeholder={`Reply ${idx + 1}`}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDraftConfig((prev) => ({
                          ...prev,
                          replies: prev.replies.map((item, i) =>
                            i === idx ? { ...item, text: val } : item
                          ),
                        }));
                      }}
                      className="flex-1 rounded-lg bg-black/40 border border-white/15 px-3 py-2 text-sm text-white focus:border-[#E8891A] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          replies: prev.replies.filter((_, i) => i !== idx),
                        }))
                      }
                      aria-label={`Remove reply ${idx + 1}`}
                      className="w-8 h-8 rounded-lg bg-white/10 hover:bg-rose-500/30 text-white/70 hover:text-white flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <label className="flex flex-col gap-1 text-xs text-white/70">
                Bottom Footer Text
                <input
                  type="text"
                  value={draftConfig.footerText}
                  onChange={(e) =>
                    setDraftConfig((prev) => ({ ...prev, footerText: e.target.value }))
                  }
                  className="rounded-lg bg-black/40 border border-white/15 px-3 py-2 text-sm text-white focus:border-[#E8891A] focus:outline-none"
                />
              </label>

              <div className="flex items-center justify-between gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleResetDefaultSms}
                  className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white/80 cursor-pointer"
                >
                  Reset Default
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#E8891A] hover:bg-[#F29A2E] text-xs font-semibold text-white cursor-pointer"
                >
                  Save &amp; Replay Chat
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
