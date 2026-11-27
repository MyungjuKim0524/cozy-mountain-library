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
  deskPartition: 0xd2c6a7, // secondary-fixed-dim (1인칭 정면에서 눈부시지 않게 한 단계 어둡게)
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

/**
 * 3D 장면 밝기. "어두운 방에 호롱불을 켜 둔" 정도로, 오래 띄워 둬도 눈이 편하되 침침하지 않게 맞춘다.
 * 1인칭은 책상 스탠드와 종이가 가까워 더 밝게 보이므로 노출을 따로 낮춘다.
 */
export const THREE_LIGHTING = {
  exposure: { first: 0.48, third: 0.78 },
  hemisphere: 0.65,
  key: 0.7,
  pendant: { main: 14, entrance: 12, corner: 9, reading: 8 },
  fire: 12,
  deskLamp: 1.3,
} as const;
