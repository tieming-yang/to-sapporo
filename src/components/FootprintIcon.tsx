import type { ReactElement } from 'react';
import type { TrackKind } from '../game/types';

interface FootprintIconProps {
  readonly kind: TrackKind;
  readonly className?: string;
}

/** Custom inline SVG stamps for the 4 embossed Sapporo snow track styles. */
export function FootprintIcon({
  kind,
  className = 'h-4 w-4',
}: FootprintIconProps): ReactElement {
  switch (kind) {
    case 'alien':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <circle cx="7" cy="6.5" r="2.1" />
          <circle cx="12" cy="4.8" r="2.2" />
          <circle cx="17" cy="6.5" r="2.1" />
          <path d="M8 12.5c0-2.1 1.8-3.5 4-3.5s4 1.4 4 3.5c0 2.7-1.6 6.5-4 6.5s-4-3.8-4-6.5Z" />
        </svg>
      );
    case 'boot':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <rect x="7" y="3.5" width="10" height="10" rx="4.5" />
          <rect x="7.5" y="15.5" width="9" height="5" rx="2" />
          <path d="M8.5 7.5h7M8.5 10.5h7" stroke="#EEF3F9" strokeWidth="1.2" />
        </svg>
      );
    case 'board':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M4.5 16.5c4.5-6.5 9.5-9.5 15-10.5 1.1-.2 1.8 1 .9 1.8-5.1 4.4-9.5 7.4-13.6 10.6-.9.7-2.8-1.1-2.3-1.9Z" />
        </svg>
      );
    case 'geta':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <rect x="6.5" y="4" width="11" height="16" rx="2.5" opacity="0.35" />
          <rect x="7.5" y="7" width="9" height="2.6" rx="0.8" />
          <rect x="7.5" y="14.4" width="9" height="2.6" rx="0.8" />
        </svg>
      );
  }
}

/** Human-readable display label for a snow track stamp kind. */
export function trackKindLabel(kind: TrackKind): string {
  switch (kind) {
    case 'alien':
      return 'Alien Print';
    case 'boot':
      return 'Snow Boot';
    case 'board':
      return 'Board Edge';
    case 'geta':
      return 'Onsen Geta';
  }
}
