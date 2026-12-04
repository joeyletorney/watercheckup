const DROP_PATH =
  'M20 2 C20 2 6 15 6 24 C6 31.7 12.3 38 20 38 C27.7 38 34 31.7 34 24 C34 15 20 2 20 2Z';

/** Header / brand mark: drop icon + “Water” + “Checkup” that cannot overlap across fonts. */
export function LogoWordmark({ height = 44 }: { height?: number }) {
  const iconSize = Math.round((36 / 44) * height);
  return (
    <span className="wc-logo-wordmark" style={{ height }}>
      <svg
        className="wc-logo-wordmark__mark"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 40 40"
        width={iconSize}
        height={iconSize}
        aria-hidden
      >
        <defs>
          <linearGradient id="wc-logo-drop" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0891b2" />
            <stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>
          <radialGradient id="wc-logo-highlight" cx="38%" cy="28%" r="55%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.4)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </radialGradient>
        </defs>
        <path d={DROP_PATH} fill="url(#wc-logo-drop)" />
        <path d={DROP_PATH} fill="url(#wc-logo-highlight)" />
        <polyline
          points="12,24 18,31 28,18"
          fill="none"
          stroke="white"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="wc-logo-wordmark__text">
        <span className="wc-logo-wordmark__water">Water</span>
        <span className="wc-logo-wordmark__checkup">Checkup</span>
      </span>
    </span>
  );
}
