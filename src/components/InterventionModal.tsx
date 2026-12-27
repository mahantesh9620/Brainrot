import { useEffect, useRef } from 'react';
import { X, ShieldCheck, Clock } from 'lucide-react';
import { TrackedApp, getBrainStatus } from '../types';
import { APP_META, TrackedAppIcon } from './AppIcons';

interface InterventionModalProps {
  appName: TrackedApp | null;
  brainHealth: number;
  onResist: (app: TrackedApp) => void;
  onAllowBreak: (app: TrackedApp) => void;
  onDismiss: () => void;
}

export function InterventionModal({
  appName,
  brainHealth,
  onResist,
  onAllowBreak,
  onDismiss,
}: InterventionModalProps) {
  const primaryButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!appName) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      primaryButtonRef.current?.focus();
    }, 40);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onDismiss();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [appName, onDismiss]);

  if (!appName) return null;

  const status = getBrainStatus(brainHealth);
  const appMeta = APP_META[appName];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#07080B]/88 backdrop-blur-md animate-backdrop-enter"
      role="dialog"
      aria-modal="true"
      aria-labelledby="intervention-title"
      aria-describedby="intervention-desc"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onDismiss();
        }
      }}
    >
      <div className="relative w-full max-w-md bg-[#1A1E26] border border-[#2A303C] rounded-[28px] p-6 sm:p-8 animate-modal-enter overflow-hidden">
        {/* Ambient tint matching current brain health */}
        <div
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full opacity-20 blur-3xl"
          style={{ backgroundColor: status.color }}
          aria-hidden="true"
        />

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss intervention"
          className="absolute top-4 right-4 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-[#B0B7C3] hover:text-white hover:bg-[#222731] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B0B7C3]"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="relative flex flex-col items-center text-center pt-2">
          {/* Current Brain Health Avatar */}
          <div
            className="w-24 h-24 rounded-[26px] flex items-center justify-center mb-4"
            style={{ backgroundColor: status.softBg }}
          >
            <span
              className="text-4xl leading-none select-none animate-avatar-breathe"
              role="img"
              aria-label={status.label}
            >
              {status.emoji}
            </span>
          </div>

          {/* Unboxed Current Score & Status Metadata */}
          <div className="flex items-center gap-2 text-sm font-medium mb-6">
            <span className="font-mono font-bold text-white tabular-nums">
              {brainHealth}%
            </span>
            <span className="text-[#B0B7C3]/50" aria-hidden="true">
              ·
            </span>
            <span style={{ color: status.color }}>{status.label}</span>
          </div>

          {/* App Context Line */}
          <div className="flex items-center gap-2 text-xs text-[#B0B7C3] mb-2">
            <span
              className="w-5 h-5 rounded-md inline-flex items-center justify-center shrink-0"
              style={{ backgroundColor: appMeta.tintBg, color: appMeta.tintColor }}
            >
              <TrackedAppIcon app={appName} className="w-3.5 h-3.5" />
            </span>
            <span>Mindful pause before launching {appName}</span>
          </div>

          <h2
            id="intervention-title"
            className="font-display text-2xl sm:text-[26px] font-bold text-white leading-snug text-balance"
          >
            Do you really want to open {appName}?
          </h2>

          <p
            id="intervention-desc"
            className="text-sm text-[#B0B7C3] mt-3 leading-relaxed max-w-xs"
          >
            Take one slow breath. Closing it now protects your streak and lifts your Brain Health.
          </p>

          {/* Action Buttons */}
          <div className="w-full flex flex-col gap-3 mt-8">
            <button
              ref={primaryButtonRef}
              type="button"
              onClick={() => onResist(appName)}
              className="min-h-[52px] w-full px-5 py-3.5 rounded-2xl bg-[#4CAF50] hover:bg-[#43A047] active:scale-[0.985] text-[#0B140C] font-bold text-sm flex items-center justify-center gap-2 transition-all whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4CAF50]"
            >
              <ShieldCheck className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
              <span>Close App (Save Brain +3%)</span>
            </button>

            <button
              type="button"
              onClick={() => onAllowBreak(appName)}
              className="min-h-[52px] w-full px-5 py-3.5 rounded-2xl bg-transparent border border-[#3A4150] hover:border-[#F44336]/60 hover:bg-[#F44336]/10 active:scale-[0.985] text-[#F5F7FA] font-semibold text-sm flex items-center justify-center gap-2 transition-all whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F44336]"
            >
              <Clock className="w-[18px] h-[18px] text-[#B0B7C3] shrink-0" aria-hidden="true" />
              <span>Allow 5-Min Break (-5%)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
