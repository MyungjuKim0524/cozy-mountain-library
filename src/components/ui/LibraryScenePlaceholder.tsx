export type LibraryScenePlaceholderProps = {
  /**
   * live: 실제 앱의 Three.js 장면이 들어갈 자리
   * still: 3D 미지원 기기용 노을 진 산장 도서관 정지 이미지 자리
   */
  variant: "live" | "still";
};

/** 디자인 토큰(CSS 변수, `globals.css`)을 SVG 색으로 쓴다. 컴포넌트에 hex 값을 직접 쓰지 않는다. */
const token = (name: string) => `var(--color-${name})`;

const BOOK_COLORS = [token("primary-container"), token("sage-mint"), token("apricot"), token("tertiary-container"), token("tertiary"), token("butter-yellow"), token("warm-wood")];

function Shelf({ x, flip }: { x: number; flip?: boolean }) {
  const rows = [170, 300, 430, 560];
  return (
    <g transform={flip ? `translate(${x * 2 + 300} 0) scale(-1 1)` : undefined}>
      <rect x={x} y={90} width={300} height={640} fill={token("inverse-surface")} />
      <rect x={x} y={90} width={300} height={640} fill="none" stroke={token("primary")} strokeWidth={10} />
      {rows.map((rowY, rowIndex) => (
        <g key={rowY}>
          <rect x={x} y={rowY + 100} width={300} height={10} fill={token("primary")} />
          {Array.from({ length: 11 }).map((_, i) => {
            const width = 18 + ((i * 7 + rowIndex * 3) % 10);
            const height = 70 + ((i * 13 + rowIndex * 5) % 28);
            const offset = 14 + i * 25;
            if (offset + width > 290) return null;
            return (
              <rect
                key={i}
                x={x + offset}
                y={rowY + 100 - height}
                width={width}
                height={height}
                rx={2}
                fill={BOOK_COLORS[(i + rowIndex * 2) % BOOK_COLORS.length]}
                opacity={0.55}
              />
            );
          })}
        </g>
      ))}
    </g>
  );
}

export function LibraryScenePlaceholder({ variant }: LibraryScenePlaceholderProps) {
  return (
    <div
      role="img"
      aria-label={variant === "live" ? "3D 도서관" : "노을 진 산장 도서관 정지 이미지"}
      data-scene-variant={variant}
      className="absolute inset-0 overflow-hidden bg-inverse-surface"
    >
      <svg
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        aria-hidden
        focusable={false}
      >
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={token("tertiary")} />
            <stop offset="0.35" stopColor={token("tertiary-container")} />
            <stop offset="0.72" stopColor={token("apricot")} />
            <stop offset="1" stopColor={token("butter-yellow")} />
          </linearGradient>
          <radialGradient id="fireGlow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor={token("butter-yellow")} stopOpacity="0.55" />
            <stop offset="0.5" stopColor={token("apricot")} stopOpacity="0.22" />
            <stop offset="1" stopColor={token("apricot")} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="sunsetGlow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor={token("apricot")} stopOpacity="0.35" />
            <stop offset="1" stopColor={token("apricot")} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={token("on-primary-container")} />
            <stop offset="1" stopColor={token("on-surface")} />
          </linearGradient>
          <clipPath id="windowClip">
            <path d="M560 560V260a240 160 0 0 1 480 0v300z" />
          </clipPath>
        </defs>

        <rect width="1600" height="900" fill={token("on-surface")} />
        {Array.from({ length: 16 }).map((_, i) => (
          <rect key={i} x={i * 100} y={0} width={2} height={730} fill={token("inverse-surface")} />
        ))}

        <Shelf x={60} />
        <Shelf x={60} flip />

        <g clipPath="url(#windowClip)">
          <rect x="560" y="90" width="480" height="480" fill="url(#sky)" />
          <circle cx="800" cy="470" r="56" fill={token("butter-yellow")} />
          <path d="M560 560L640 430l70 60 90-130 110 120 60-50 110 130z" fill={token("inverse-surface")} opacity="0.7" />
          <path d="M560 560l110-80 90 50 120-70 100 60 60-30v70z" fill={token("on-surface")} />
        </g>
        <path
          d="M560 560V260a240 160 0 0 1 480 0v300z"
          fill="none"
          stroke={token("primary")}
          strokeWidth="18"
        />
        <path d="M800 100v460M560 380h480" stroke={token("primary")} strokeWidth="10" />
        <rect x="540" y="556" width="520" height="22" rx="4" fill={token("warm-wood")} />
        <ellipse cx="800" cy="420" rx="420" ry="300" fill="url(#sunsetGlow)" />

        <rect x="0" y="730" width="1600" height="170" fill="url(#floor)" />

        <g>
          <ellipse cx="1180" cy="720" rx="260" ry="180" fill="url(#fireGlow)" />
          <rect x="1090" y="600" width="180" height="130" rx="8" fill={token("inverse-surface")} stroke={token("outline")} strokeWidth="10" />
          <path d="M1140 728c0-40 20-50 40-82 16 30 44 44 44 82z" fill={token("apricot")} />
          <path d="M1160 728c0-24 12-32 22-50 10 18 24 28 24 50z" fill={token("butter-yellow")} />
        </g>

        <rect x="300" y="760" width="1000" height="26" rx="6" fill={token("warm-wood")} />
        <rect x="360" y="786" width="20" height="114" fill={token("on-primary-container")} />
        <rect x="1220" y="786" width="20" height="114" fill={token("on-primary-container")} />
        <circle cx="520" cy="742" r="18" fill={token("butter-yellow")} opacity="0.65" />
        <rect x="510" y="742" width="20" height="18" fill={token("primary")} />
      </svg>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-on-surface/60 via-on-surface/25 to-on-surface/70" />
    </div>
  );
}
