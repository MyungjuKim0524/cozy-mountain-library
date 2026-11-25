import type { CharacterId } from "./types";

export type CharacterFaceProps = {
  id: CharacterId;
  className?: string;
};

const OUTLINE = "#66503F";
const INK = "#29231F";

function Features() {
  return (
    <g>
      <circle cx="25" cy="38" r="2.4" fill={INK} />
      <circle cx="39" cy="38" r="2.4" fill={INK} />
      <ellipse cx="32" cy="43.5" rx="2.6" ry="1.9" fill={INK} />
      <path d="M28.5 47c1.8 1.6 5.2 1.6 7 0" stroke={INK} strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </g>
  );
}

/** 귀 모양과 얼굴 색(builders.ts 털색 기준)으로 6종을 구분한 단순한 얼굴 그림 */
export function CharacterFace({ id, className }: CharacterFaceProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden focusable={false}>
      {id === "beige-dog" && (
        <g>
          <circle cx="32" cy="38" r="18" fill="#E3C9A6" stroke={OUTLINE} strokeWidth="1.5" />
          <ellipse cx="14.5" cy="36" rx="6.5" ry="12.5" transform="rotate(14 14.5 36)" fill="#E3C9A6" stroke={OUTLINE} strokeWidth="1.5" />
          <ellipse cx="49.5" cy="36" rx="6.5" ry="12.5" transform="rotate(-14 49.5 36)" fill="#E3C9A6" stroke={OUTLINE} strokeWidth="1.5" />
          <Features />
        </g>
      )}

      {id === "dark-cat" && (
        <g>
          <path d="M15 30L19 8l12 14z" fill="#7A7C82" stroke={OUTLINE} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M49 30L45 8 33 22z" fill="#7A7C82" stroke={OUTLINE} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M19.5 25l1.8-10 5 6zM44.5 25l-1.8-10-5 6z" fill="#F3D6E0" />
          <circle cx="32" cy="38" r="18" fill="#7A7C82" stroke={OUTLINE} strokeWidth="1.5" />
          <Features />
        </g>
      )}

      {id === "beanie-wolf" && (
        <g>
          <circle cx="32" cy="38" r="18" fill="#C0C3C9" stroke={OUTLINE} strokeWidth="1.5" />
          <ellipse cx="32" cy="44.5" rx="9" ry="6.5" fill="#FFFDF9" />
          <path d="M13.5 33a18.5 18.5 0 0 1 37 0z" fill="#A7ACB5" stroke={OUTLINE} strokeWidth="1.5" />
          <rect x="12.5" y="29" width="39" height="6" rx="3" fill="#8F949D" />
          <path d="M18 29v6M24 29v6M30 29v6M36 29v6M42 29v6M48 29v6" stroke="#A7ACB5" strokeWidth="1.2" />
          <circle cx="32" cy="13" r="4.5" fill="#F7C6D4" stroke={OUTLINE} strokeWidth="1.5" />
          <Features />
        </g>
      )}

      {id === "cream-dog" && (
        <g>
          <ellipse cx="20" cy="19" rx="5.5" ry="10" transform="rotate(-16 20 19)" fill="#F6EAD8" stroke={OUTLINE} strokeWidth="1.5" />
          <ellipse cx="44" cy="19" rx="5.5" ry="10" transform="rotate(16 44 19)" fill="#F6EAD8" stroke={OUTLINE} strokeWidth="1.5" />
          <circle cx="32" cy="38" r="18" fill="#F6EAD8" stroke={OUTLINE} strokeWidth="1.5" />
          <Features />
        </g>
      )}

      {id === "white-fox" && (
        <g>
          <path d="M10 34L14 4l18 20z" fill="#FBF8F2" stroke={OUTLINE} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M54 34L50 4 32 24z" fill="#FBF8F2" stroke={OUTLINE} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M15 28l2-17 9 11zM49 28l-2-17-9 11z" fill="#F9CFD6" />
          <path d="M14 36c0-10 8-18 18-18s18 8 18 18c0 6-8 18-18 18S14 42 14 36z" fill="#FBF8F2" stroke={OUTLINE} strokeWidth="1.5" />
          <Features />
        </g>
      )}

      {id === "cheese-cat" && (
        <g>
          <path d="M14 30L17 11l15 9z" fill="#F0AA62" stroke={OUTLINE} strokeWidth="3" strokeLinejoin="round" />
          <path d="M50 30L47 11l-15 9z" fill="#F0AA62" stroke={OUTLINE} strokeWidth="3" strokeLinejoin="round" />
          <circle cx="32" cy="38" r="18" fill="#F0AA62" stroke={OUTLINE} strokeWidth="1.5" />
          <path d="M28 22v5M32 21v6M36 22v5" stroke="#C9793A" strokeWidth="2.2" strokeLinecap="round" />
          <Features />
        </g>
      )}
    </svg>
  );
}
