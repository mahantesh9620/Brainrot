import type { TrackedApp } from '../types';

interface AppIconProps {
  app: TrackedApp;
  className?: string;
}

export const APP_META: Record<
  TrackedApp,
  { subtitle: string; tintBg: string; tintColor: string }
> = {
  Instagram: {
    subtitle: 'Reels & feed',
    tintBg: 'rgba(225, 48, 108, 0.14)',
    tintColor: '#F06292',
  },
  YouTube: {
    subtitle: 'Shorts & autoplay',
    tintBg: 'rgba(244, 67, 54, 0.14)',
    tintColor: '#EF5350',
  },
  'X (Twitter)': {
    subtitle: 'For You timeline',
    tintBg: 'rgba(176, 183, 195, 0.14)',
    tintColor: '#E2E7EE',
  },
  Reddit: {
    subtitle: 'Endless threads',
    tintBg: 'rgba(255, 112, 67, 0.14)',
    tintColor: '#FF8A65',
  },
  Facebook: {
    subtitle: 'Video & news feed',
    tintBg: 'rgba(66, 165, 245, 0.14)',
    tintColor: '#64B5F6',
  },
};

export function TrackedAppIcon({ app, className = 'w-5 h-5' }: AppIconProps) {
  switch (app) {
    case 'Instagram':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'YouTube':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <rect x="2.5" y="5" width="19" height="14" rx="4" />
          <path d="M10 9.5l5 2.5-5 2.5v-5z" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'X (Twitter)':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M4 4l16 16" />
          <path d="M20 4L4 20" />
        </svg>
      );
    case 'Reddit':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <circle cx="12" cy="13.5" r="6.5" />
          <path d="M12 7l1.8-3.5L17.5 4" />
          <circle cx="18.2" cy="4.2" r="1.2" fill="currentColor" stroke="none" />
          <circle cx="9.5" cy="12.5" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="14.5" cy="12.5" r="0.9" fill="currentColor" stroke="none" />
          <path d="M9.5 16c.8.8 1.6 1.1 2.5 1.1s1.7-.3 2.5-1.1" />
        </svg>
      );
    case 'Facebook':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M15 3h-2.5A3.5 3.5 0 0 0 9 6.5V10H6.5v3.5H9V21h3.8v-7.5H15.5l.5-3.5h-3.2V7a.8.8 0 0 1 .8-.8H15V3z" />
        </svg>
      );
  }
}
