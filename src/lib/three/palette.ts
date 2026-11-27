/**
 * 3D 산장 도서관 조명·재질 팔레트 상수 (`docs/DESIGN.md` 7.9절 대응).
 * 캐릭터 얼굴·털색(D-031)은 `builders.ts`의 `CHARACTER_STYLES`에 별도 보존한다.
 */
export const THREE_PALETTE = {
  /* 장면·조명 (DESIGN.md 7.9: 전등/벽난로 butter-yellow·apricot) */
  sceneBg: 0x241914,
  hemiSky: 0xfefae0, // butter-yellow
  hemiGround: 0x5b3912, // on-primary-container
  keyLight: 0xf4a261, // apricot

  /* 목재 (DESIGN.md 7.9: warm-wood #8B5E34 · primary #7d562d) */
  woodWarm: 0x8b5e34, // warm-wood
  woodPrimary: 0x7d562d, // primary
  woodDark: 0x5b3912, // on-primary-container
  woodDeep: 0x342f2c, // inverse-surface
  wallMain: 0x6b4a2b,
  wallSide: 0x5f4024,
  floorMain: 0x543822,
  ceilingMain: 0x452e1d,

  /* 가구·소품 */
  deskPartition: 0xf6ece6, // surface-container
  paperPage: 0xfcf2eb, // surface-container-low
  paperCover: 0x7d562d, // primary
  notebookLine: 0x8cb1ce, // tertiary-container
  rugOuter: 0xd4a373, // primary-container
  rugInner: 0x9a5546,
  fireplaceStone: 0x82756a, // outline
  fireplaceOpening: 0x1f1b17, // on-surface
  brass: 0xd4a373, // primary-container
  deskLampGreen: 0x245b43, // D-012 기본 초록 스탠드 유지

  /* 조명·불꽃·노을 (apricot · butter-yellow · tertiary-container) */
  pendantShade: 0xf4a261, // apricot
  pendantEmissive: 0x7d562d, // primary
  bulb: 0xfefae0, // butter-yellow
  pendantLight: 0xf4a261, // apricot
  fireCone: 0xf4a261, // apricot
  fireEmissive: 0xd96b27,
  fireLight: 0xf4a261, // apricot
  sunsetUpper: 0x8cb1ce, // tertiary-container
  sunsetSky: 0xf4a261, // apricot
  sunDisc: 0xfefae0, // butter-yellow
  ridge: 0x342f2c, // inverse-surface
  windowTint: 0xf0bd8b, // inverse-primary
  windowEmissive: 0xf4a261, // apricot
  garlandWarm: 0xfefae0, // butter-yellow
  garlandApricot: 0xf4a261, // apricot

  /* 포인트·책·포스트잇 */
  postIts: [0xfefae0, 0xf0bd8b, 0xccd5ae] as const,
  seatAccents: [0xf0bd8b, 0x8cb1ce, 0xccd5ae, 0xfefae0, 0xd4a373, 0xf4a261] as const,
  books: [0xd4a373, 0xccd5ae, 0xf4a261, 0x8cb1ce, 0xfefae0, 0x8b5e34, 0x3d627c] as const,
} as const;
