interface SnackbarProps {
  message: string | null;
  tone: 'positive' | 'negative' | 'neutral';
}

export function Snackbar({ message, tone }: SnackbarProps) {
  if (!message) return null;

  const accentColor =
    tone === 'positive' ? '#4CAF50' : tone === 'negative' ? '#F44336' : '#B0B7C3';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-7 left-1/2 -translate-x-1/2 z-40 px-4 py-3 rounded-2xl bg-[#222731] border border-[#323A49] text-sm font-medium text-white shadow-xl shadow-black/40 whitespace-nowrap animate-snackbar-enter flex items-center gap-2.5 max-w-[calc(100vw-2rem)]"
    >
      <span
        className="w-2 h-2 rounded-full shrink-0"
        style={{ backgroundColor: accentColor }}
        aria-hidden="true"
      />
      <span className="truncate">{message}</span>
    </div>
  );
}
