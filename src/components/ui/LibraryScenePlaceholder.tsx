export type LibraryScenePlaceholderProps = {
  /**
   * live: 실제 앱의 Three.js 장면이 들어갈 자리
   * still: 3D 미지원 기기용 노을 진 산장 도서관 정지 이미지 자리
   */
  variant: "live" | "still";
};

const BOOK_COLORS = ["#d4a373", "#CCD5AE", "#F4A261", "#8cb1ce", "#3d627c", "#FEFAE0", "#8B5E34"];

function Shelf({ x, flip }: { x: number; flip?: boolean }) {
  const rows = [170, 300, 430, 560];
  return (
    <g transform={flip ? `translate(${x * 2 + 300} 0) scale(-1 1)` : undefined}>
      <rect x={x} y={90} width={300} height={640} fill="#342f2c" />
      <rect x={x} y={90} width={300} height={640} fill="none" stroke="#7d562d" strokeWidth={10} />
      {rows.map((rowY, rowIndex) => (
        <g key={rowY}>
          <rect x={x} y={rowY + 100} width={300} height={10} fill="#7d562d" />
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
            <stop offset="0" stopColor="#3d627c" />
            <stop offset="0.35" stopColor="#8cb1ce" />
            <stop offset="0.72" stopColor="#F4A261" />
            <stop offset="1" stopColor="#FEFAE0" />
          </linearGradient>
          <radialGradient id="fireGlow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#FEFAE0" stopOpacity="0.55" />
            <stop offset="0.5" stopColor="#F4A261" stopOpacity="0.22" />
            <stop offset="1" stopColor="#F4A261" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="sunsetGlow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#F4A261" stopOpacity="0.35" />
            <stop offset="1" stopColor="#F4A261" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5b3912" />
            <stop offset="1" stopColor="#1f1b17" />
          </linearGradient>
          <clipPath id="windowClip">
            <path d="M560 560V260a240 160 0 0 1 480 0v300z" />
          </clipPath>
        </defs>

        <rect width="1600" height="900" fill="#1f1b17" />
        {Array.from({ length: 16 }).map((_, i) => (
          <rect key={i} x={i * 100} y={0} width={2} height={730} fill="#342f2c" />
        ))}

        <Shelf x={60} />
        <Shelf x={60} flip />

        <g clipPath="url(#windowClip)">
          <rect x="560" y="90" width="480" height="480" fill="url(#sky)" />
          <circle cx="800" cy="470" r="56" fill="#FEFAE0" />
          <path d="M560 560L640 430l70 60 90-130 110 120 60-50 110 130z" fill="#342f2c" opacity="0.7" />
          <path d="M560 560l110-80 90 50 120-70 100 60 60-30v70z" fill="#1f1b17" />
        </g>
        <path
          d="M560 560V260a240 160 0 0 1 480 0v300z"
          fill="none"
          stroke="#7d562d"
          strokeWidth="18"
        />
        <path d="M800 100v460M560 380h480" stroke="#7d562d" strokeWidth="10" />
        <rect x="540" y="556" width="520" height="22" rx="4" fill="#8B5E34" />
        <ellipse cx="800" cy="420" rx="420" ry="300" fill="url(#sunsetGlow)" />

        <rect x="0" y="730" width="1600" height="170" fill="url(#floor)" />

        <g>
          <ellipse cx="1180" cy="720" rx="260" ry="180" fill="url(#fireGlow)" />
          <rect x="1090" y="600" width="180" height="130" rx="8" fill="#342f2c" stroke="#82756a" strokeWidth="10" />
          <path d="M1140 728c0-40 20-50 40-82 16 30 44 44 44 82z" fill="#F4A261" />
          <path d="M1160 728c0-24 12-32 22-50 10 18 24 28 24 50z" fill="#FEFAE0" />
        </g>

        <rect x="300" y="760" width="1000" height="26" rx="6" fill="#8B5E34" />
        <rect x="360" y="786" width="20" height="114" fill="#5b3912" />
        <rect x="1220" y="786" width="20" height="114" fill="#5b3912" />
        <circle cx="520" cy="742" r="18" fill="#FEFAE0" opacity="0.65" />
        <rect x="510" y="742" width="20" height="18" fill="#7d562d" />
      </svg>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-on-surface/45 via-transparent to-on-surface/55" />
    </div>
  );
}
