import { useState } from 'react';
import {
  ShieldCheck,
  Clock,
  Timer,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import {
  ALL_APPS,
  DailyLogEntry,
  LogEntryType,
  TrackedApp,
  formatTimeAgo,
} from '../types';
import { APP_META, TrackedAppIcon } from './AppIcons';

type FilterType = 'all' | LogEntryType;

interface HistoryViewProps {
  logs: DailyLogEntry[];
  blockedApps: TrackedApp[];
  onTriggerIntervention: (app?: TrackedApp) => void;
  onResetDailyStats: () => void;
}

const FILTERS: { id: FilterType; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'resist', label: 'Resisted' },
  { id: 'break', label: 'Breaks' },
  { id: 'focus', label: 'Focus' },
];

export function HistoryView({
  logs,
  blockedApps,
  onTriggerIntervention,
  onResetDailyStats,
}: HistoryViewProps) {
  const [filter, setFilter] = useState<FilterType>('all');
  const [confirmingReset, setConfirmingReset] = useState(false);

  const filteredLogs =
    filter === 'all' ? logs : logs.filter((entry) => entry.type === filter);

  const blockedSet = new Set(blockedApps);

  const resistedTotal = logs.filter((l) => l.type === 'resist').length;
  const breakTotal = logs.filter((l) => l.type === 'break').length;
  const focusTotal = logs.filter((l) => l.type === 'focus').length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
      {/* Primary Column: Activity Logs */}
      <section
        aria-label="Recent Activity Logs"
        className="lg:col-span-7 bg-[#1A1E26] rounded-[24px] p-5 sm:p-6 border border-[#2A303C]/80"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#2A303C]/70">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white">
              Intervention History
            </h2>
            <p className="text-xs sm:text-sm text-[#B0B7C3] mt-0.5 tabular-nums">
              {resistedTotal} resisted · {breakTotal} breaks · {focusTotal} focus
            </p>
          </div>

          {!confirmingReset ? (
            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#222731] hover:bg-[#2A303C] active:scale-[0.985] text-[#F5F7FA] text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F44336]"
            >
              <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Reset Daily Stats</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#222731] hover:bg-[#2A303C] text-[#B0B7C3] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetDailyStats();
                  setConfirmingReset(false);
                }}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F44336] hover:bg-[#E53935] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                Confirm Reset
              </button>
            </div>
          )}
        </div>

        {/* Interactive Filter Segmented Bar */}
        <div
          className="mt-4 inline-flex items-center gap-1 p-1 bg-[#0F1115] rounded-xl max-w-full overflow-x-auto"
          role="group"
          aria-label="Filter logs by action type"
        >
          {FILTERS.map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                aria-pressed={active}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4CAF50] ${
                  active
                    ? 'bg-[#222731] text-white'
                    : 'text-[#B0B7C3] hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Logs List */}
        {filteredLogs.length === 0 ? (
          <div className="py-12 text-center px-4">
            <p className="text-sm font-medium text-white">
              {logs.length === 0
                ? 'No actions logged yet today'
                : `No ${filter} entries yet`}
            </p>
            <p className="text-xs sm:text-sm text-[#B0B7C3] mt-1.5 max-w-sm mx-auto leading-relaxed">
              {logs.length === 0
                ? 'Test a mindful intervention or finish a focus session to see your progress recorded here.'
                : 'Try switching back to All or trigger a new intervention.'}
            </p>
            {logs.length === 0 && (
              <button
                type="button"
                onClick={() => onTriggerIntervention()}
                className="mt-5 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#4CAF50] hover:bg-[#43A047] text-[#0B140C] text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
              >
                <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Test Intervention</span>
              </button>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-[#2A303C]/60 mt-3">
            {filteredLogs.map((entry) => {
              const isPositive = entry.delta >= 0;
              const deltaColor = isPositive ? '#4CAF50' : '#F44336';
              const iconBg =
                entry.type === 'break'
                  ? 'rgba(244, 67, 54, 0.14)'
                  : 'rgba(76, 175, 80, 0.14)';

              return (
                <li
                  key={entry.id}
                  className="flex items-center justify-between gap-3 py-3.5 min-h-[64px]"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: iconBg, color: deltaColor }}
                    >
                      {entry.type === 'resist' && (
                        <ShieldCheck className="w-[18px] h-[18px]" aria-hidden="true" />
                      )}
                      {entry.type === 'break' && (
                        <Clock className="w-[18px] h-[18px]" aria-hidden="true" />
                      )}
                      {entry.type === 'focus' && (
                        <Timer className="w-[18px] h-[18px]" aria-hidden="true" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">
                        {entry.label}
                      </p>
                      <p className="text-xs text-[#B0B7C3] mt-0.5 flex items-center gap-1.5">
                        <span>
                          {entry.type === 'resist'
                            ? 'Resisted impulse'
                            : entry.type === 'break'
                              ? 'Short break'
                              : 'Focus session'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{formatTimeAgo(entry.timestamp)}</span>
                      </p>
                    </div>
                  </div>

                  <span
                    className="font-mono text-sm font-bold tabular-nums shrink-0"
                    style={{ color: deltaColor }}
                  >
                    {isPositive ? `+${entry.delta}%` : `${entry.delta}%`}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Secondary Column: Interactive Intervention Simulator */}
      <section
        aria-label="Intervention Simulator"
        className="lg:col-span-5 bg-[#1A1E26] rounded-[24px] p-5 sm:p-6 border border-[#2A303C]/80"
      >
        <div className="pb-4 border-b border-[#2A303C]/70">
          <h2 className="text-base sm:text-lg font-bold text-white">
            Simulate App Launch
          </h2>
          <p className="text-xs sm:text-sm text-[#B0B7C3] mt-0.5 leading-relaxed">
            Pick an app below to preview how the mindful intervention modal pauses an impulse before doomscrolling starts.
          </p>
        </div>

        <div className="flex flex-col divide-y divide-[#2A303C]/60 mt-1">
          {ALL_APPS.map((app) => {
            const meta = APP_META[app];
            const isBlocked = blockedSet.has(app);
            return (
              <button
                key={app}
                type="button"
                onClick={() => onTriggerIntervention(app)}
                className="w-full flex items-center justify-between gap-3 py-3.5 min-h-[60px] text-left hover:bg-[#222731]/60 -mx-2 px-2 rounded-xl transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#4CAF50]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: meta.tintBg, color: meta.tintColor }}
                  >
                    <TrackedAppIcon app={app} className="w-[18px] h-[18px]" />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-sm font-semibold text-white truncate">
                      {app}
                    </span>
                    <span className="block text-xs text-[#B0B7C3] mt-0.5">
                      {isBlocked ? 'Blocking enabled' : 'Not currently blocked'}
                    </span>
                  </div>
                </div>
                <span className="text-xs font-semibold text-[#4CAF50] whitespace-nowrap shrink-0">
                  Simulate
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
