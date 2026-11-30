import type { JSX } from 'react';

type IconProps = { size?: number };

const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true as const,
};

export function IconUpload({ size = 20 }: IconProps): JSX.Element {
  return (
    <svg width={size} height={size} {...base}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" x2="12" y1="3" y2="15" />
    </svg>
  );
}

export function IconCamera({ size = 20 }: IconProps): JSX.Element {
  return (
    <svg width={size} height={size} {...base}>
      <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
      <circle cx="12" cy="13" r="3" />
    </svg>
  );
}

export function IconFlask({ size = 20 }: IconProps): JSX.Element {
  return (
    <svg width={size} height={size} {...base}>
      <path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2" />
      <path d="M8.5 2h7" />
      <path d="M7 16h10" />
    </svg>
  );
}

export function IconLock({ size = 20 }: IconProps): JSX.Element {
  return (
    <svg width={size} height={size} {...base}>
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

export function IconInfo({ size = 20 }: IconProps): JSX.Element {
  return (
    <svg width={size} height={size} {...base}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  );
}

export function IconChevronLeft({ size = 20 }: IconProps): JSX.Element {
  return (
    <svg width={size} height={size} {...base}>
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

export function IconAlert({ size = 20 }: IconProps): JSX.Element {
  return (
    <svg width={size} height={size} {...base}>
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  );
}

export function IconReset({ size = 20 }: IconProps): JSX.Element {
  return (
    <svg width={size} height={size} {...base}>
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

export function IconX({ size = 20 }: IconProps): JSX.Element {
  return (
    <svg width={size} height={size} {...base}>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}
