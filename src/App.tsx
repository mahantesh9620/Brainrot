/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutDashboard,
  Timer,
  History,
  ShieldAlert,
} from 'lucide-react';
import {
  ALL_APPS,
  BrainrotState,
  DEFAULT_BLOCKED_APPS,
  DailyLogEntry,
  TabId,
  TrackedApp,
  clampHealth,
  getBrainStatus,
} from './types';
import {
  createLogId,
  loadBrainrotState,
  saveBrainrotState,
} from './storage';
import { DashboardView } from './components/DashboardView';
import { FocusTimerView } from './components/FocusTimerView';
import { HistoryView } from './components/HistoryView';
import { InterventionModal } from './components/InterventionModal';
import { Snackbar } from './components/Snackbar';

const NAV_ITEMS: { id: TabId; label: string; shortLabel: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
  { id: 'timer', label: 'Focus Timer', shortLabel: 'Focus', icon: Timer },
  { id: 'history', label: 'History', shortLabel: 'Logs', icon: History },
];

export default function App() {
  const [state, setState] = useState<BrainrotState>(() => loadBrainrotState());
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [interventionApp, setInterventionApp] = useState<TrackedApp | null>(null);

  // Snackbar feedback state
  const [snackbar, setSnackbar] = useState<{
    message: string;
    tone: 'positive' | 'negative' | 'neutral';
  } | null>(null);
  const snackbarTimerRef = useRef<number | null>(null);

  // Persistent Focus Timer state (lives at root so switching tabs preserves countdown)
  const [selectedMinutes, setSelectedMinutes] = useState<number>(25);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(25 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [isTimerCompleted, setIsTimerCompleted] = useState<boolean>(false);
  const endTimeRef = useRef<number | null>(null);

  // Persist to localStorage (mirrors Android SharedPreferences)
  useEffect(() => {
    saveBrainrotState(state);
  }, [state]);

  const showSnackbar = useCallback(
    (message: string, tone: 'positive' | 'negative' | 'neutral' = 'neutral') => {
      if (snackbarTimerRef.current) {
        window.clearTimeout(snackbarTimerRef.current);
      }
      setSnackbar({ message, tone });
      snackbarTimerRef.current = window.setTimeout(() => {
        setSnackbar(null);
      }, 2800);
    },
    [],
  );

  useEffect(() => {
    return () => {
      if (snackbarTimerRef.current) {
        window.clearTimeout(snackbarTimerRef.current);
      }
    };
  }, []);

  const appendLog = useCallback((entry: Omit<DailyLogEntry, 'id' | 'timestamp'>, healthDelta: number, incrementSaved: boolean) => {
    const newEntry: DailyLogEntry = {
      ...entry,
      id: createLogId(),
      timestamp: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      brainHealth: clampHealth(prev.brainHealth + healthDelta),
      savedCount: incrementSaved ? prev.savedCount + 1 : prev.savedCount,
      dailyLogs: [newEntry, ...prev.dailyLogs].slice(0, 100),
    }));
  }, []);

  // Focus timer completion handler
  const completeFocusSession = useCallback(
    (minutes: number) => {
      setIsTimerRunning(false);
      setIsTimerCompleted(true);
      setRemainingSeconds(0);
      endTimeRef.current = null;
      appendLog(
        {
          type: 'focus',
          label: `Completed ${minutes}m Focus (+10%)`,
          delta: 10,
        },
        10,
        true,
      );
      showSnackbar(`Focus session complete! Brain Health +10%`, 'positive');
    },
    [appendLog, showSnackbar],
  );

  // Drift-free timer loop using wall clock endTimeRef
  useEffect(() => {
    if (!isTimerRunning) return;

    const intervalId = window.setInterval(() => {
      if (endTimeRef.current === null) return;
      const msLeft = endTimeRef.current - Date.now();
      const secsLeft = Math.ceil(msLeft / 1000);
      if (secsLeft <= 0) {
        completeFocusSession(selectedMinutes);
      } else {
        setRemainingSeconds(secsLeft);
      }
    }, 250);

    return () => window.clearInterval(intervalId);
  }, [isTimerRunning, selectedMinutes, completeFocusSession]);

  const handleSelectPreset = useCallback((minutes: number) => {
    setIsTimerRunning(false);
    setIsTimerCompleted(false);
    endTimeRef.current = null;
    setSelectedMinutes(minutes);
    setRemainingSeconds(minutes * 60);
  }, []);

  const handleStartTimer = useCallback(() => {
    const secondsToRun =
      isTimerCompleted || remainingSeconds <= 0
        ? selectedMinutes * 60
        : remainingSeconds;
    setIsTimerCompleted(false);
    setRemainingSeconds(secondsToRun);
    endTimeRef.current = Date.now() + secondsToRun * 1000;
    setIsTimerRunning(true);
  }, [isTimerCompleted, remainingSeconds, selectedMinutes]);

  const handlePauseTimer = useCallback(() => {
    if (endTimeRef.current !== null) {
      const secsLeft = Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000));
      setRemainingSeconds(secsLeft);
    }
    endTimeRef.current = null;
    setIsTimerRunning(false);
  }, []);

  const handleResetTimer = useCallback(() => {
    endTimeRef.current = null;
    setIsTimerRunning(false);
    setIsTimerCompleted(false);
    setRemainingSeconds(selectedMinutes * 60);
  }, [selectedMinutes]);

  const handleToggleApp = useCallback((app: TrackedApp) => {
    setState((prev) => {
      const exists = prev.blockedApps.includes(app);
      const nextBlocked = exists
        ? prev.blockedApps.filter((item) => item !== app)
        : [...prev.blockedApps, app];
      return {
        ...prev,
        blockedApps: nextBlocked,
      };
    });
  }, []);

  const handleOpenIntervention = useCallback(
    (app?: TrackedApp) => {
      if (app) {
        setInterventionApp(app);
        return;
      }
      const pool = state.blockedApps.length > 0 ? state.blockedApps : ALL_APPS;
      const randomApp = pool[Math.floor(Math.random() * pool.length)];
      setInterventionApp(randomApp);
    },
    [state.blockedApps],
  );

  const handleResist = useCallback(
    (app: TrackedApp) => {
      appendLog(
        {
          type: 'resist',
          appName: app,
          label: `Resisted ${app} (+3%)`,
          delta: 3,
        },
        3,
        true,
      );
      setInterventionApp(null);
      showSnackbar(`Resisted ${app} · Brain Health +3%`, 'positive');
    },
    [appendLog, showSnackbar],
  );

  const handleAllowBreak = useCallback(
    (app: TrackedApp) => {
      appendLog(
        {
          type: 'break',
          appName: app,
          label: `Took 5-min ${app} break (-5%)`,
          delta: -5,
        },
        -5,
        false,
      );
      setInterventionApp(null);
      showSnackbar(`5-min ${app} break logged · Brain Health -5%`, 'negative');
    },
    [appendLog, showSnackbar],
  );

  const handleResetDailyStats = useCallback(() => {
    endTimeRef.current = null;
    setIsTimerRunning(false);
    setIsTimerCompleted(false);
    setRemainingSeconds(selectedMinutes * 60);
    setState((prev) => ({
      brainHealth: 85,
      savedCount: 0,
      focusStreakDays: 1,
      blockedApps: prev.blockedApps.length > 0 ? prev.blockedApps : [...DEFAULT_BLOCKED_APPS],
      dailyLogs: [],
    }));
    showSnackbar('Daily stats reset to defaults', 'neutral');
  }, [selectedMinutes, showSnackbar]);

  const statusMeta = getBrainStatus(state.brainHealth);

  const focusLogs = useMemo(
    () => state.dailyLogs.filter((entry) => entry.type === 'focus'),
    [state.dailyLogs],
  );

  return (
    <div className="min-h-screen bg-[#0F1115] text-[#F5F7FA] flex flex-col">
      {/* Top Bar: Clean 3-zone contract on desktop, compact h-14 header on mobile */}
      <header className="sticky top-0 z-30 bg-[#0F1115]/90 backdrop-blur-md border-b border-[#2A303C]/60">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-14 lg:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark only */}
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="font-display text-lg lg:text-xl font-extrabold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4CAF50] rounded-lg"
          >
            Brainrot
          </button>

          {/* Zone 2: Desktop Navigation (single-line clean typography) */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-8"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4CAF50] rounded ${
                    active ? 'text-white' : 'text-[#B0B7C3] hover:text-white'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      className="absolute left-0 right-0 -bottom-[17px] h-[2px] rounded-full"
                      style={{ backgroundColor: statusMeta.color }}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action on desktop / compact score readout on mobile */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => handleOpenIntervention()}
              className="hidden lg:inline-flex min-h-[40px] px-4 py-2 rounded-xl bg-[#1A1E26] hover:bg-[#222731] border border-[#2A303C] text-xs font-semibold text-white items-center gap-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4CAF50]"
            >
              <ShieldAlert className="w-4 h-4 text-[#4CAF50] shrink-0" aria-hidden="true" />
              <span>Test Intervention</span>
            </button>

            <span
              className="lg:hidden font-mono text-sm font-bold tabular-nums whitespace-nowrap shrink-0"
              style={{ color: statusMeta.color }}
              aria-label={`Brain Health ${state.brainHealth} percent`}
            >
              {state.brainHealth}%
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-24 lg:pt-8 lg:pb-12">
        <div className="mb-5 lg:mb-6 flex items-baseline justify-between gap-4">
          <h1 className="font-display text-2xl sm:text-[28px] font-bold text-white text-balance">
            {activeTab === 'dashboard' && 'Your Focus Dashboard'}
            {activeTab === 'timer' && 'Focus Timer'}
            {activeTab === 'history' && 'Intervention Simulator'}
          </h1>

          {isTimerRunning && activeTab !== 'timer' && (
            <button
              type="button"
              onClick={() => setActiveTab('timer')}
              className="text-xs font-mono font-semibold text-[#4CAF50] hover:underline whitespace-nowrap shrink-0 tabular-nums"
            >
              Focus active · {Math.floor(remainingSeconds / 60)}:
              {String(remainingSeconds % 60).padStart(2, '0')}
            </button>
          )}
        </div>

        {activeTab === 'dashboard' && (
          <DashboardView
            brainHealth={state.brainHealth}
            savedCount={state.savedCount}
            focusStreakDays={state.focusStreakDays}
            blockedApps={state.blockedApps}
            onToggleApp={handleToggleApp}
            onTestIntervention={handleOpenIntervention}
            onOpenTimer={() => setActiveTab('timer')}
          />
        )}

        {activeTab === 'timer' && (
          <FocusTimerView
            brainHealth={state.brainHealth}
            selectedMinutes={selectedMinutes}
            remainingSeconds={remainingSeconds}
            isRunning={isTimerRunning}
            isCompleted={isTimerCompleted}
            focusLogs={focusLogs}
            onSelectPreset={handleSelectPreset}
            onStart={handleStartTimer}
            onPause={handlePauseTimer}
            onReset={handleResetTimer}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            logs={state.dailyLogs}
            blockedApps={state.blockedApps}
            onTriggerIntervention={handleOpenIntervention}
            onResetDailyStats={handleResetDailyStats}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar (3 Tabs, Material 3 Dark) */}
      <nav
        aria-label="Bottom navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#1A1E26]/95 backdrop-blur-md border-t border-[#2A303C]/80 pb-safe"
      >
        <div className="grid grid-cols-3 h-16 items-center max-w-lg mx-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#4CAF50] ${
                  active ? 'text-white' : 'text-[#B0B7C3]'
                }`}
              >
                <span
                  className={`px-4 py-1 rounded-full transition-colors ${
                    active ? 'bg-[#4CAF50]/20 text-[#4CAF50]' : ''
                  }`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="text-[11px] font-medium leading-none tracking-tight whitespace-nowrap">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Full-Screen Mindful Intervention Modal */}
      <InterventionModal
        appName={interventionApp}
        brainHealth={state.brainHealth}
        onResist={handleResist}
        onAllowBreak={handleAllowBreak}
        onDismiss={() => setInterventionApp(null)}
      />

      {/* Action Feedback Snackbar */}
      <Snackbar
        message={snackbar?.message ?? null}
        tone={snackbar?.tone ?? 'neutral'}
      />
    </div>
  );
}
