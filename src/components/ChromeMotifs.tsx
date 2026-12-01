interface ChromeMotifProps {
  className?: string;
  variant?: 'silver' | 'pink';
}

/**
 * Sculpted 3D liquid chrome heart in sterling silver or all-pink chrome metallic.
 */
export function ChromeHeartSculpt({
  className = 'w-8 h-8',
  variant = 'pink',
}: ChromeMotifProps) {
  const isPink = variant === 'pink';
  const bodyGradId = isPink ? 'pinkChromeHeartGrad' : 'silverChromeHeartGrad';
  const ringGradId = isPink ? 'pinkChromeRingGrad' : 'silverChromeRingGrad';
  const specId = isPink ? 'pinkChromeSpec' : 'silverChromeSpec';

  return (
    <svg
      viewBox="0 0 120 110"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bodyGradId} x1="18" y1="12" x2="98" y2="96" gradientUnits="userSpaceOnUse">
          {isPink ? (
            <>
              <stop offset="0%" stopColor="#FFF5FA" />
              <stop offset="22%" stopColor="#F9A8D4" />
              <stop offset="50%" stopColor="#C084FC" />
              <stop offset="76%" stopColor="#EC4899" />
              <stop offset="100%" stopColor="#701A75" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="25%" stopColor="#E9D5FF" />
              <stop offset="52%" stopColor="#94A3B8" />
              <stop offset="78%" stopColor="#F8FAFC" />
              <stop offset="100%" stopColor="#475569" />
            </>
          )}
        </linearGradient>
        <radialGradient
          id={specId}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(42 36) rotate(35) scale(26 18)"
        >
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={ringGradId} x1="8" y1="44" x2="112" y2="68" gradientUnits="userSpaceOnUse">
          {isPink ? (
            <>
              <stop offset="0%" stopColor="#C084FC" />
              <stop offset="32%" stopColor="#FFFFFF" />
              <stop offset="65%" stopColor="#DB2777" />
              <stop offset="100%" stopColor="#E9D5FF" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#94A3B8" />
              <stop offset="35%" stopColor="#FFFFFF" />
              <stop offset="65%" stopColor="#D8B4FE" />
              <stop offset="100%" stopColor="#E2E8F0" />
            </>
          )}
        </linearGradient>
      </defs>

      <path
        d="M12 58C10 43 34 32 62 36C90 40 112 53 110 66"
        stroke={`url(#${ringGradId})`}
        strokeWidth="3.5"
        strokeLinecap="round"
        opacity="0.6"
      />

      <path
        d="M60 95C60 95 20 68 20 41C20 26.5 31.5 16 45 16C52.8 16 57.8 20.1 60 24.4C62.2 20.1 67.2 16 75 16C88.5 16 100 26.5 100 41C100 68 60 95 60 95Z"
        fill={`url(#${bodyGradId})`}
        stroke={isPink ? '#A855F7' : '#94A3B8'}
        strokeOpacity="0.55"
        strokeWidth="1.3"
      />
      <path
        d="M60 95C60 95 20 68 20 41C20 26.5 31.5 16 45 16C52.8 16 57.8 20.1 60 24.4C62.2 20.1 67.2 16 75 16C88.5 16 100 26.5 100 41C100 68 60 95 60 95Z"
        fill={`url(#${specId})`}
      />

      <path
        d="M12 58C14 73 42 79 70 74C96 69 112 58 110 47"
        stroke={`url(#${ringGradId})`}
        strokeWidth="3.8"
        strokeLinecap="round"
      />

      <path
        d="M93 20L95.8 27.2L103 30L95.8 32.8L93 40L90.2 32.8L83 30L90.2 27.2L93 20Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function ChromeDiamondSculpt({ className = 'w-16 h-16' }: ChromeMotifProps) {
  return (
    <svg
      viewBox="0 0 110 110"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="diamondOuter" x1="15" y1="12" x2="95" y2="98" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="28%" stopColor="#FBCFE8" />
          <stop offset="56%" stopColor="#C084FC" />
          <stop offset="80%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#F9A8D4" />
        </linearGradient>
        <linearGradient id="diamondCore" x1="30" y1="24" x2="80" y2="88" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="50%" stopColor="#F9A8D4" />
          <stop offset="100%" stopColor="#E9D5FF" />
        </linearGradient>
      </defs>

      <polygon
        points="32,20 78,20 96,44 55,95 14,44"
        fill="url(#diamondOuter)"
        stroke="#FFFFFF"
        strokeOpacity="0.85"
        strokeWidth="1.4"
      />
      <polygon points="32,20 78,20 68,44 42,44" fill="url(#diamondCore)" opacity="0.85" />
      <polygon points="14,44 42,44 55,95" fill="#701A75" opacity="0.32" />
      <polygon points="96,44 68,44 55,95" fill="#FCE7F3" opacity="0.45" />
      <polygon points="42,44 68,44 55,95" fill="#FFFFFF" opacity="0.35" />
      <line x1="14" y1="44" x2="96" y2="44" stroke="#FFFFFF" strokeOpacity="0.85" strokeWidth="1.2" />
      <line x1="32" y1="20" x2="42" y2="44" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="1.1" />
      <line x1="78" y1="20" x2="68" y2="44" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="1.1" />
    </svg>
  );
}

export function ChromeFourPointStar({
  className = 'w-4 h-4',
  variant = 'pink',
}: ChromeMotifProps) {
  const isPink = variant === 'pink';
  const gradId = isPink ? 'pinkStarChrome' : 'silverStarChrome';

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          {isPink ? (
            <>
              <stop offset="0%" stopColor="#FFF5FA" />
              <stop offset="40%" stopColor="#F472B6" />
              <stop offset="75%" stopColor="#C084FC" />
              <stop offset="100%" stopColor="#86198F" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="48%" stopColor="#E9D5FF" />
              <stop offset="100%" stopColor="#64748B" />
            </>
          )}
        </linearGradient>
      </defs>
      <path
        d="M16 1L19.4 12.6L31 16L19.4 19.4L16 31L12.6 19.4L1 16L12.6 12.6L16 1Z"
        fill={`url(#${gradId})`}
      />
    </svg>
  );
}
