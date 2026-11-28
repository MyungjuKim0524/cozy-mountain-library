import * as THREE from "three";
import type { CharacterId } from "@/lib/storage/schema";
import { THREE_LIGHTING, THREE_PALETTE } from "@/lib/three/palette";

const mat = (color: THREE.ColorRepresentation, roughness = .8, emissive: THREE.ColorRepresentation = 0) => new THREE.MeshStandardMaterial({ color, roughness, emissive, emissiveIntensity: emissive ? .6 : 0 });
const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material, position: [number, number, number], name?: string) => { const value = new THREE.Mesh(geometry, material); value.position.set(...position); value.castShadow = true; value.receiveShadow = true; if (name) value.name = name; return value; };
const box = (size: [number, number, number], color: THREE.ColorRepresentation, position: [number, number, number]) => mesh(new THREE.BoxGeometry(...size), mat(color), position);

/* ───────────────────────── 좌석 배치 (독서실) ───────────────────────── */

/** 좌석 원점 = 의자 위치. 로컬 +z 방향에 책상이 있고, 앉은 캐릭터도 +z를 바라봅니다. */
export interface Seat { x: number; z: number; rotY: number }
export const CHARACTER_SCALE = .85;
export const SEAT_TOP = .5;
/** 바지 밑단(로컬 y .32)이 의자 좌판 위에 닿도록 하는 루트 높이 */
export const SEATED_Y = SEAT_TOP - .32 * CHARACTER_SCALE;
export const PLAYER_SEAT: Seat = { x: 0, z: -2.2, rotY: Math.PI };
export const NPC_SEATS: Seat[] = [
  { x: -2.4, z: -2.2, rotY: Math.PI }, { x: 2.4, z: -2.2, rotY: Math.PI },
  { x: -2.4, z: 1.4, rotY: Math.PI }, { x: 0, z: 1.4, rotY: Math.PI }, { x: 2.4, z: 1.4, rotY: Math.PI },
];
const DESK_OFFSET = .8, DESK_TOP = .98, CEILING = 7;

/** 좌석 로컬 좌표 → 월드 좌표 */
export function seatPoint(seat: Seat, lx: number, y: number, lz: number) {
  const c = Math.cos(seat.rotY), s = Math.sin(seat.rotY);
  return new THREE.Vector3(seat.x + lx * c + lz * s, y, seat.z - lx * s + lz * c);
}

/* ───────────────────────── 캐릭터 (오일 파스텔 인형 스타일) ───────────────────────── */

type Vec3 = [number, number, number];
interface HeadShape { cy: number; a: number; b: number; c: number }

const OUTLINE = 0x4c3e35, PANTS = 0xf7f1e7, EYE = 0x2b201d, HEAD_RADIUS = .63, HEAD_Y = 1.74, NECK_Y = 1.22;
const BLUSH = 0xf58fa6, PAW_PAD = 0xf6b3c0, WHITE = 0xfffdf9;

const toon = (color: THREE.ColorRepresentation, emissive: THREE.ColorRepresentation = 0) => new THREE.MeshToonMaterial({ color, emissive, emissiveIntensity: emissive ? .45 : 0 });
const part = (geometry: THREE.BufferGeometry, color: THREE.ColorRepresentation, position: Vec3, scale: Vec3 = [1, 1, 1], name?: string) => {
  const value = new THREE.Mesh(geometry, toon(color)); value.position.set(...position); value.scale.set(...scale);
  value.castShadow = true; value.receiveShadow = true; if (name) value.name = name; return value;
};
const blob = (radius: number, color: THREE.ColorRepresentation, position: Vec3, scale: Vec3 = [1, 1, 1], name?: string) => part(new THREE.SphereGeometry(radius, 28, 20), color, position, scale, name);
const cone = (radius: number, height: number, color: THREE.ColorRepresentation, position: Vec3, scale: Vec3 = [1, 1, 1]) => part(new THREE.ConeGeometry(radius, height, 24), color, position, scale);
const basic = (color: THREE.ColorRepresentation) => new THREE.MeshBasicMaterial({ color });
/** 외곽선을 그리지 않을 장식(눈, 볼터치 등)에 표시합니다. */
const flat = <T extends THREE.Object3D>(object: T) => { object.traverse((child) => { child.userData.noOutline = true; }); return object; };

function softDotTexture() {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d"); if (!ctx) return null;
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "rgba(255,255,255,1)"); gradient.addColorStop(.5, "rgba(255,255,255,.7)"); gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, 64, 64);
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; return texture;
}

function extruded(shape: THREE.Shape, size: number, depth: number) {
  const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: depth * .5, bevelSize: depth * .5, bevelSegments: 3, curveSegments: 12 });
  geometry.center(); geometry.scale(size, size, 1); return geometry;
}
function heartGeometry(size: number, depth = .02) {
  const s = new THREE.Shape(); s.moveTo(0, -.5);
  s.bezierCurveTo(-.15, -.35, -.5, -.1, -.5, .18); s.bezierCurveTo(-.5, .45, -.18, .55, 0, .32);
  s.bezierCurveTo(.18, .55, .5, .45, .5, .18); s.bezierCurveTo(.5, -.1, .15, -.35, 0, -.5);
  return extruded(s, size, depth);
}
function starGeometry(size: number, depth = .02) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i += 1) { const r = i % 2 ? .22 : .5, a = Math.PI / 2 + i * Math.PI / 5; const x = Math.cos(a) * r, y = Math.sin(a) * r; if (i) s.lineTo(x, y); else s.moveTo(x, y); }
  s.closePath(); return extruded(s, size, depth);
}

/** 리본 (정면 +z) */
function ribbonBow(color: THREE.ColorRepresentation, size = 1) {
  const g = new THREE.Group();
  [-1, 1].forEach((side) => {
    const loop = blob(.09 * size, color, [side * .1 * size, 0, 0], [1.25, .85, .5]); loop.rotation.z = side * .35; g.add(loop);
    const tail = part(new THREE.CapsuleGeometry(.024 * size, .09 * size, 4, 8), color, [side * .045 * size, -.1 * size, 0], [1, 1, .5]); tail.rotation.z = side * .5; g.add(tail);
  });
  g.add(blob(.045 * size, color, [0, 0, .015], [1, 1, .8])); return g;
}
function daisy(size = 1) {
  const g = new THREE.Group();
  for (let i = 0; i < 6; i += 1) { const a = i / 6 * Math.PI * 2; const petal = blob(.045 * size, WHITE, [Math.cos(a) * .06 * size, Math.sin(a) * .06 * size, 0], [1.3, .75, .5]); petal.rotation.z = a; g.add(petal); }
  g.add(blob(.035 * size, 0xffd35c, [0, 0, .02], [1, 1, .7])); return g;
}
function strawberry(size = 1) {
  const g = new THREE.Group();
  const berry = blob(.07 * size, 0xf26b7a, [0, 0, 0], [1, 1.15, .7]); berry.rotation.z = Math.PI;
  const leaf = cone(.065 * size, .035 * size, 0x7cc47f, [0, .075 * size, 0]);
  g.add(berry, leaf);
  [[-.025, .01], [.025, .015], [0, -.035]].forEach(([x, y]) => g.add(flat(new THREE.Mesh(new THREE.CircleGeometry(.008 * size, 6), basic(0xfff1c4))).translateX(x * size).translateY(y * size).translateZ(.05 * size)));
  return g;
}
/** 연필 (로컬 +z 방향으로 뾰족) */
function pencil() {
  const g = new THREE.Group();
  const body = part(new THREE.CylinderGeometry(.014, .014, .2, 6), 0xffd36b, [0, 0, 0]);
  const tip = cone(.014, .04, 0xf2d2a9, [0, -.12, 0]); tip.rotation.z = Math.PI;
  const eraser = part(new THREE.CylinderGeometry(.015, .015, .03, 8), 0xf7a1b5, [0, .115, 0]);
  g.add(body, tip, eraser); g.rotation.x = -Math.PI / 2 - .5; return flat(g);
}

function onHead(h: HeadShape, x: number, y: number, lift = 0) {
  const dx = x / h.a, dy = (y - h.cy) / h.b, z = h.c * Math.sqrt(Math.max(.02, 1 - dx * dx - dy * dy));
  const normal = new THREE.Vector3(x / (h.a * h.a), (y - h.cy) / (h.b * h.b), z / (h.c * h.c)).normalize();
  return { point: new THREE.Vector3(x, y, z).addScaledVector(normal, lift), normal };
}
function facePlate(h: HeadShape, x: number, y: number, lift = .004) {
  const plate = new THREE.Group(), { point, normal } = onHead(h, x, y, lift);
  plate.position.copy(point); plate.lookAt(point.clone().add(normal)); return plate;
}

/** inverted hull 방식의 크레용 외곽선 */
function addOutlines(root: THREE.Object3D, color: THREE.ColorRepresentation, width = .022) {
  root.updateMatrixWorld(true);
  const material = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide }), targets: THREE.Mesh[] = [];
  root.traverse((object) => { if (object instanceof THREE.Mesh && !object.userData.noOutline) targets.push(object); });
  const worldScale = new THREE.Vector3();
  targets.forEach((target) => {
    target.geometry.computeBoundingSphere(); const radius = target.geometry.boundingSphere?.radius ?? 1;
    target.getWorldScale(worldScale); const average = (worldScale.x + worldScale.y + worldScale.z) / 3;
    const shell = new THREE.Mesh(target.geometry, material); shell.scale.setScalar(1 + width / Math.max(.01, radius * average));
    shell.userData.noOutline = true; shell.raycast = () => undefined; target.add(shell);
  });
}

function curvedTail(points: Vec3[], radius: number, color: THREE.ColorRepresentation) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const tube = part(new THREE.TubeGeometry(curve, 40, radius, 12), color, [0, 0, 0]); tube.userData.noOutline = true;
  const shell = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, radius + .02, 12), new THREE.MeshBasicMaterial({ color: OUTLINE, side: THREE.BackSide })); shell.userData.noOutline = true; tube.add(shell);
  const tip = blob(radius * 1.25, color, points[points.length - 1]);
  return { tube, tip, curve };
}

/** fur=털, top=파스텔 니트, patch=가슴 하트 패치 */
interface Look { fur: number; headScale: Vec3; top: number; patch: number }
const looks: Record<CharacterId, Look> = {
  "beige-dog": { fur: 0xe3c9a6, headScale: [1.08, .9, .92], top: 0xffe7a3, patch: 0xf58fa6 },
  "dark-cat": { fur: 0x7a7c82, headScale: [.98, .92, .9], top: 0xdccbf2, patch: 0xffffff },
  "beanie-wolf": { fur: 0xc0c3c9, headScale: [1.04, .92, .92], top: 0xc8dff3, patch: 0xffd96a },
  "cream-dog": { fur: 0xf6ead8, headScale: [.98, 1.04, .92], top: 0xcdeedd, patch: 0xf7a1b5 },
  "white-fox": { fur: 0xfbf8f2, headScale: [1.08, .9, .9], top: 0xfad3df, patch: 0xffffff },
  "cheese-cat": { fur: 0xf0aa62, headScale: [1.04, .94, .9], top: 0xffd5bd, patch: 0xf26b7a },
};

export function buildAnimal(id: CharacterId): THREE.Group {
  const look = looks[id], fur = look.fur, top = look.top;
  const group = new THREE.Group(); group.name = `animal-${id}`;
  // 머리는 목을 축으로 끄덕일 수 있도록 피벗 그룹에 담습니다. (1인칭에서는 이 그룹만 숨깁니다)
  const headPivot = new THREE.Group(); headPivot.name = "head-group"; headPivot.position.set(0, NECK_Y, 0); group.add(headPivot);
  const head = new THREE.Group(); head.position.set(0, -NECK_Y, 0); headPivot.add(head);
  const h: HeadShape = { cy: HEAD_Y, a: HEAD_RADIUS * look.headScale[0], b: HEAD_RADIUS * look.headScale[1], c: HEAD_RADIUS * look.headScale[2] };
  const blushTexture = softDotTexture();

  // ── 얼굴 디테일 ──
  const eye = (x: number, y: number, rx: number, ry: number, lashes = false) => {
    const side = Math.sign(x), plate = facePlate(h, x, y, -.012); plate.name = "eye";
    const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), toon(EYE)); ball.scale.set(rx, ry, .045);
    const glow = new THREE.Mesh(new THREE.CircleGeometry(1, 20), basic(0x7a5546)); glow.scale.set(rx * .55, ry * .32, 1); glow.position.set(0, -ry * .42, .044);
    const shine = new THREE.Mesh(new THREE.CircleGeometry(1, 16), basic(0xffffff)); shine.scale.setScalar(rx * .4); shine.position.set(-rx * .28, ry * .3, .048);
    const sparkle = new THREE.Mesh(new THREE.CircleGeometry(1, 12), basic(0xffffff)); sparkle.scale.setScalar(rx * .16); sparkle.position.set(rx * .34, -ry * .2, .048);
    plate.add(ball, glow, shine, sparkle);
    if (lashes) [0, 1].forEach((k) => { const lash = new THREE.Mesh(new THREE.CapsuleGeometry(.0075, .032, 3, 6), toon(EYE)); lash.position.set(side * rx * (.92 + k * .12), ry * (.62 - k * .32), .02); lash.rotation.z = -side * (.75 + k * .5); plate.add(lash); });
    head.add(flat(plate));
  };
  const brow = (x: number, y: number, length: number, thickness: number, tilt: number, color: THREE.ColorRepresentation, outlined = false) => {
    const plate = facePlate(h, x, y, .006);
    const bar = part(new THREE.CapsuleGeometry(thickness, length, 4, 10), color, [0, 0, 0], [1, 1, .45]); bar.rotation.z = Math.PI / 2 + tilt;
    plate.add(bar); head.add(outlined ? plate : flat(plate));
  };
  const arcBrow = (x: number, y: number, color: THREE.ColorRepresentation) => {
    const plate = facePlate(h, x, y, .006), arc = Math.PI * .6;
    const line = part(new THREE.TorusGeometry(.055, .012, 6, 16, arc), color, [0, -.04, 0], [1, 1, .5]); line.rotation.z = (Math.PI - arc) / 2;
    plate.add(line); head.add(flat(plate));
  };
  const nose = (y: number, width: number, color: THREE.ColorRepresentation = EYE, lift = .004) => {
    const plate = facePlate(h, 0, y, lift), tip = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), toon(color)); tip.scale.set(width, width * .66, .035);
    const shine = new THREE.Mesh(new THREE.CircleGeometry(width * .22, 10), basic(0xffffff)); shine.position.set(-width * .3, width * .2, .036);
    plate.add(tip, shine); head.add(flat(plate));
  };
  const heartNose = (y: number, size: number, color: THREE.ColorRepresentation, lift = .006) => {
    const plate = facePlate(h, 0, y, lift), tip = new THREE.Mesh(heartGeometry(size, .012), toon(color)); tip.rotation.z = Math.PI;
    tip.scale.y = .8; plate.add(tip); head.add(flat(plate));
  };
  /** 'ω' 입 */
  const mouth = (y: number, lift = .006) => {
    const plate = facePlate(h, 0, y, lift);
    [-1, 1].forEach((side) => { const arc = new THREE.Mesh(new THREE.TorusGeometry(.021, .0065, 6, 12, Math.PI), toon(OUTLINE)); arc.rotation.z = Math.PI; arc.position.x = side * .021; plate.add(arc); });
    head.add(flat(plate));
  };
  const blush = (x: number, y: number, opacity = .6) => {
    if (!blushTexture) return;
    const plate = facePlate(h, x, y, .016), cheek = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: BLUSH, map: blushTexture, transparent: true, opacity, depthWrite: false }));
    cheek.scale.set(.22, .13, 1); plate.add(cheek);
    const dot = new THREE.Mesh(new THREE.CircleGeometry(.011, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85 })); dot.position.set(-Math.sign(x) * .03, .02, .002); plate.add(dot);
    head.add(flat(plate));
  };
  const dot = (x: number, y: number, radius: number, color: THREE.ColorRepresentation) => {
    const plate = facePlate(h, x, y, .005); plate.add(new THREE.Mesh(new THREE.CircleGeometry(radius, 12), basic(color))); head.add(flat(plate));
  };
  const onFace = (object: THREE.Object3D, x: number, y: number, lift: number, tilt = 0) => { const plate = facePlate(h, x, y, lift); object.rotation.z += tilt; plate.add(object); head.add(plate); };
  const cheekFluff = (color: THREE.ColorRepresentation) => [-1, 1].forEach((side) => head.add(blob(.19, color, onHead(h, side * .15, 1.53, -.06).point.toArray() as Vec3, [1.15, .78, .62])));
  const pointedEars = (radius: number, height: number, x: number, y: number, outward: number, inner: number) => [-1, 1].forEach((side) => {
    const ear = cone(radius, height, fur, [side * x, y, -.03]); ear.rotation.z = -side * outward; head.add(ear);
    const lining = cone(radius * .55, height * .6, inner, [side * (x - .01), y - .02, .07], [1, 1, .45]); lining.rotation.z = ear.rotation.z; head.add(lining);
  });
  const tail = new THREE.Group(); tail.name = "tail"; tail.position.set(0, .6, -.3); group.add(tail);

  // ── 몸통: 큰 머리·짧은 팔다리의 인형 비율, 파스텔 니트 + 피터팬 카라 ──
  head.add(blob(HEAD_RADIUS, fur, [0, HEAD_Y, 0], look.headScale, "head"));
  group.add(blob(.38, top, [0, .85, 0], [1, 1.02, .84], "body"));
  group.add(blob(.37, PANTS, [0, .52, 0], [1.04, .55, .86]));
  [-1, 1].forEach((side) => { const collar = blob(.12, WHITE, [side * .09, 1.16, .17], [1.1, .42, .62]); collar.rotation.set(-.45, 0, side * .35); group.add(collar); });
  { const patch = part(heartGeometry(.13, .02), look.patch, [-.13, .92, .3]); patch.rotation.set(-.08, -.35, 0); group.add(patch); }
  [-1, 1].forEach((side) => {
    // 다리는 엉덩이 축 피벗: 앉으면 앞으로 90° 접힙니다. 발바닥 젤리가 보이도록 패드를 붙입니다.
    const leg = new THREE.Group(); leg.name = side < 0 ? "leg-left" : "leg-right"; leg.position.set(side * .15, .4, 0);
    leg.add(part(new THREE.CapsuleGeometry(.115, .1, 6, 14), PANTS, [0, -.13, 0]), blob(.13, fur, [0, -.3, .05], [1, .62, 1.2]));
    leg.add(flat(blob(.055, PAW_PAD, [0, -.383, .04], [1, .3, 1.05])));
    [-.045, 0, .045].forEach((dx) => leg.add(flat(blob(.022, PAW_PAD, [dx, -.375, .12], [1, .4, 1]))));
    group.add(leg);
    const arm = new THREE.Group(); arm.name = side < 0 ? "arm-left" : "arm-right"; arm.position.set(side * .34, 1.1, 0); arm.rotation.z = side * .2;
    arm.add(part(new THREE.CapsuleGeometry(.1, .2, 6, 14), top, [0, -.16, 0]), blob(.11, fur, [0, -.36, 0]));
    if (side < 0) { const pen = pencil(); pen.position.set(.03, -.4, .08); arm.add(pen); }
    group.add(arm);
  });

  // ── 종별 캐릭터성 + 소녀 감성 소품 ──
  if (id === "beige-dog") {
    // 복슬 처진 귀, 정수리 앞머리, 굵은 일자 눈썹, 눈 밑 점, 하트 머리핀
    [-1, 1].forEach((side) => { const ear = blob(.22, fur, [side * .62, 1.66, -.03], [.6, 1.12, .72]); ear.rotation.z = side * .22; head.add(ear); });
    [-.09, 0, .09].forEach((x) => { const tuft = cone(.05, .15, fur, [x, 2.27 - Math.abs(x) * .4, .14]); tuft.rotation.set(.4, 0, -x * 3); head.add(tuft); });
    [-1, 1].forEach((side) => { brow(side * .22, 1.86, .08, .026, 0, 0x3a2e28); eye(side * .22, 1.68, .068, .076); blush(side * .37, 1.57); });
    dot(-.36, 1.6, .012, OUTLINE); nose(1.59, .05); mouth(1.535);
    onFace(new THREE.Mesh(heartGeometry(.11, .025), toon(0xf58fa6)), .38, 2.04, .02, -.35);
    tail.add(blob(.17, fur, [0, 0, -.12], [1, .95, 1.15]));
  }

  if (id === "dark-cat") {
    // 큰 뾰족 귀, 사선 눈썹, 속눈썹, 라벤더 리본, 방울 목걸이, 긴 꼬리
    pointedEars(.2, .44, .34, 2.16, .38, 0xf3d6e0);
    [-1, 1].forEach((side) => { brow(side * .21, 1.84, .085, .017, side * .15, 0x3f3936); eye(side * .21, 1.68, .064, .078, true); blush(side * .36, 1.57, .45); });
    heartNose(1.59, .055, 0xe48a9a); mouth(1.54);
    [-1, 1].forEach((side) => [0, 1].forEach((k) => { const plate = facePlate(h, side * .43, 1.56 - k * .045, .006); const whisker = new THREE.Mesh(new THREE.CapsuleGeometry(.005, .07, 2, 4), toon(0xe9e3ee)); whisker.rotation.z = Math.PI / 2 - side * (k ? -.12 : .12); plate.add(whisker); head.add(flat(plate)); }));
    const bow = ribbonBow(0xc9a7e8, 1.05); bow.position.set(-.4, 2.12, .1); bow.rotation.set(-.1, -.4, .45); head.add(bow);
    const { tube, tip } = curvedTail([[0, 0, 0], [.12, -.05, -.22], [.36, .08, -.32], [.48, .38, -.26], [.44, .6, -.16]], .05, fur); tail.add(tube, tip);
    const tailBow = ribbonBow(0xc9a7e8, .6); tailBow.position.set(.47, .42, -.2); tailBow.rotation.y = -.8; tail.add(tailBow);
    group.add(blob(.055, 0xf2cf6b, [0, 1.1, .28]));
  }

  if (id === "beanie-wolf") {
    // 비스듬한 니트 비니 + 핑크 방울 + 별 핀, 한쪽만 보이는 귀, 흰 볼털, 흰 눈썹, 삐죽 꼬리
    cheekFluff(WHITE);
    [-1, 1].forEach((side) => [0, 1].forEach((k) => { const spike = cone(.07, .18, fur, [side * .6, 1.64 - k * .13, .04]); spike.rotation.z = -side * (Math.PI / 2 + k * .35); head.add(spike); }));
    const ear = cone(.17, .46, fur, [.32, 2.16, -.05]); ear.rotation.z = -.32; const lining = cone(.09, .28, 0xf6d3dc, [.31, 2.13, .05], [1, 1, .45]); lining.rotation.z = -.32; head.add(ear, lining);
    const beanie = new THREE.Group(); beanie.position.set(-.1, 2.05, -.02); beanie.rotation.set(-.08, 0, .3);
    const brim = part(new THREE.TorusGeometry(.52, .085, 12, 32), 0x8f949d, [0, .02, 0]); brim.rotation.x = Math.PI / 2;
    const star = part(starGeometry(.13, .025), 0xffd96a, [.16, .05, .55]); star.rotation.y = .28;
    beanie.add(part(new THREE.SphereGeometry(.5, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), 0xa7acb5, [0, 0, 0], [1.08, 1.05, 1.08]), brim, blob(.11, 0xf7c6d4, [0, .54, 0]), star); head.add(beanie);
    [-1, 1].forEach((side) => { brow(side * .21, 1.84, .08, .03, side * .1, 0xffffff, true); eye(side * .21, 1.69, .064, .074); blush(side * .37, 1.58, .5); });
    nose(1.6, .048, EYE, .05); mouth(1.545, .07);
    [-1, 0, 1].forEach((k) => { const rotation = new THREE.Euler(-1.9, 0, k * .45), dir = new THREE.Vector3(0, 1, 0).applyEuler(rotation); const spike = cone(.1, .32, fur, dir.multiplyScalar(.16).toArray() as Vec3); spike.rotation.copy(rotation); tail.add(spike); });
  }

  if (id === "cream-dog") {
    // 위로 접힌 일체형 귀, 짧은 눈썹, 데이지 꽃, 땀방울 한 방울, 쫑긋 꼬리
    [-1, 1].forEach((side) => { const ear = blob(.2, fur, [side * .48, 2.02, -.02], [.95, .62, .72]); ear.rotation.z = -side * .55; head.add(ear); });
    [-1, 1].forEach((side) => { brow(side * .2, 1.86, .055, .021, 0, OUTLINE); eye(side * .2, 1.7, .065, .076); blush(side * .35, 1.58); });
    nose(1.6, .048); mouth(1.545);
    const flower = daisy(1.1); onFace(flower, -.4, 2.0, .03, .2);
    const drop = new THREE.Group(); drop.add(blob(.04, 0xd9f1ff, [0, 0, 0]), cone(.04, .07, 0xd9f1ff, [0, .045, 0])); onFace(drop, .43, 1.86, .03);
    const upTail = blob(.14, fur, [0, .1, -.12], [.75, 1.25, .75]); upTail.rotation.x = -.6; tail.add(upTail);
  }

  if (id === "white-fox") {
    // 작은 귀와 연분홍 속귀, 모찌 볼살, 옅은 아치 눈썹, 속눈썹 큰 눈, 하트 코, 핑크 리본, 풍성한 꼬리
    pointedEars(.16, .32, .34, 2.14, .42, 0xf9cfd6);
    [-1, 1].forEach((side) => { head.add(blob(.18, fur, [side * .56, 1.52, .02], [.7, .6, .7])); arcBrow(side * .21, 1.85, 0xb9a597); eye(side * .21, 1.68, .072, .084, true); blush(side * .36, 1.56, .7); });
    heartNose(1.585, .05, 0x5a4440); mouth(1.535);
    { const bow = ribbonBow(0xf58fa6, 1.3); bow.position.set(.3, 2.2, .1); bow.rotation.set(-.2, .3, -.35); head.add(bow); }
    const plume = blob(.26, fur, [.12, .22, -.2], [.85, 1.55, .85]); plume.rotation.set(-.4, 0, -.55);
    tail.add(plume, blob(.14, 0xf3e6ea, [.29, .47, -.32], [.8, 1, .8]));
  }

  if (id === "cheese-cat") {
    // 큰 귀, 하트형 크림 하관, 이마 줄무늬, 분홍 하트 코, 딸기 머리핀, 줄무늬 꼬리
    pointedEars(.22, .42, .36, 2.14, .4, 0xfbe2e6);
    cheekFluff(0xfff3e2);
    [[-.08, 2.03], [0, 2.07], [.08, 2.03]].forEach(([x, y]) => { const plate = facePlate(h, x, y, .005); plate.add(part(new THREE.CapsuleGeometry(.018, .07, 4, 8), 0xc9793a, [0, 0, 0], [1, 1, .4])); head.add(flat(plate)); });
    [-1, 1].forEach((side) => { eye(side * .21, 1.69, .066, .078, true); blush(side * .37, 1.58); });
    heartNose(1.6, .055, 0xe8798a, .055); mouth(1.545, .07);
    const berry = strawberry(1.2); onFace(berry, .42, 2.0, .04, -.3);
    const { tube, tip, curve } = curvedTail([[0, 0, 0], [.1, -.04, -.24], [.3, .1, -.36], [.38, .42, -.32], [.32, .62, -.2]], .055, fur); tail.add(tube, tip);
    [.45, .65, .85].forEach((t) => { const point = curve.getPointAt(t), ring = part(new THREE.TorusGeometry(.062, .018, 8, 20), 0xc9793a, point.toArray() as Vec3); ring.lookAt(point.clone().add(curve.getTangentAt(t))); tail.add(flat(ring)); });
  }

  addOutlines(group, OUTLINE);
  return group;
}

/* ───────────────────────── 산장 열람실 ───────────────────────── */

const BOOK_COLORS = [0xc96f6f, 0x6f9ac9, 0xe0b55e, 0x7fb08a, 0xb48ccf, 0xe79aa8, 0x8a6b4f, 0x5f7f99, 0xf2d6a2];
function seededRandom(seed: number) { let value = seed; return () => { value = (value * 16807) % 2147483647; return (value - 1) / 2147483646; }; }

/** 칸막이 책상 + 의자 + 노트·펼친 책·책 더미가 있는 독서실 좌석 */
function addStudySeat(cabin: THREE.Group, seat: Seat, accent: number) {
  const g = new THREE.Group(); g.position.set(seat.x, 0, seat.z); g.rotation.y = seat.rotY;
  const wood = THREE_PALETTE.woodWarm, darkWood = THREE_PALETTE.woodPrimary;
  // 의자 (좌판 윗면 = SEAT_TOP)
  g.add(box([.56, .06, .52], wood, [0, .43, 0]), box([.5, .04, .46], accent, [0, .48, 0]));
  [-.23, .23].forEach((x) => [-.21, .21].forEach((z) => g.add(box([.05, .4, .05], darkWood, [x, .2, z]))));
  [-.23, .23].forEach((x) => g.add(box([.05, .6, .05], darkWood, [x, .76, -.24])));
  g.add(box([.52, .14, .05], wood, [0, .98, -.24]));
  // 책상
  const dz = DESK_OFFSET;
  g.add(box([1.9, .07, 1], THREE_PALETTE.woodWarm, [0, DESK_TOP - .035, dz]));
  [-.93, .93].forEach((x) => g.add(box([.05, DESK_TOP - .07, .95], darkWood, [x, (DESK_TOP - .07) / 2, dz])));
  // 칸막이 (독서실 느낌)
  const panel = THREE_PALETTE.deskPartition;
  g.add(box([1.9, .58, .04], panel, [0, DESK_TOP + .29, dz + .5]));
  [-.93, .93].forEach((x) => g.add(box([.04, .58, .98], panel, [x, DESK_TOP + .29, dz])));
  g.add(box([1.94, .03, .06], darkWood, [0, DESK_TOP + .595, dz + .5]));
  [-.93, .93].forEach((x) => g.add(box([.06, .03, 1], darkWood, [x, DESK_TOP + .595, dz])));
  // 칸막이에 붙은 포스트잇
  [[.45, 1.36, THREE_PALETTE.postIts[0]], [.62, 1.27, THREE_PALETTE.postIts[1]], [-.55, 1.33, THREE_PALETTE.postIts[2]]].forEach(([x, y, color], i) => { const note = box([.14, .14, .006], color, [x, y, dz + .477]); note.rotation.z = (i - 1) * .12; g.add(note); });
  // 펼친 노트 (필기하는 손 쪽) + 줄
  const notebook = new THREE.Group(); notebook.position.set(-.3, DESK_TOP + .005, dz - .25); notebook.rotation.y = .12;
  notebook.add(box([.34, .012, .44], THREE_PALETTE.paperPage, [0, 0, 0]));
  for (let i = 0; i < 6; i += 1) notebook.add(box([.28, .002, .006], THREE_PALETTE.notebookLine, [0, .007, -.15 + i * .06]));
  notebook.add(box([.012, .016, .44], accent, [.17, 0, 0]));
  g.add(notebook);
  // 펼친 책
  const book = new THREE.Group(); book.position.set(.28, DESK_TOP + .01, dz - .2); book.rotation.y = -.15;
  book.add(box([.58, .016, .4], THREE_PALETTE.paperCover, [0, 0, 0]));
  [-1, 1].forEach((side) => { const page = box([.27, .02, .37], THREE_PALETTE.paperPage, [side * .14, .016, 0]); page.rotation.z = side * .07; book.add(page); });
  g.add(book);
  // 책 더미와 필통
  const random = seededRandom(Math.round(seat.x * 97 + seat.z * 31 + 1000));
  for (let i = 0; i < 3; i += 1) { const b = box([.36 - i * .03, .07, .26], THREE_PALETTE.books[Math.floor(random() * THREE_PALETTE.books.length)], [0, DESK_TOP + .035 + i * .07, dz + .33]); b.rotation.y = (random() - .5) * .3; g.add(b); }
  g.add(mesh(new THREE.CylinderGeometry(.06, .06, .16, 12), mat(accent), [-.72, DESK_TOP + .08, dz + .3]));
  cabin.add(g);
}

/** 벽면 책장 (책은 InstancedMesh 한 개로 그립니다) */
function addBookshelf(cabin: THREE.Group, books: { matrix: THREE.Matrix4; color: THREE.Color }[], x: number, z: number, rotY: number, width: number, height = 3.1) {
  const shelf = new THREE.Group(); shelf.position.set(x, 0, z); shelf.rotation.y = rotY;
  const wood = THREE_PALETTE.woodPrimary;
  shelf.add(box([width, height, .05], THREE_PALETTE.woodDark, [0, height / 2, -.2]));
  [-1, 1].forEach((side) => shelf.add(box([.08, height, .45], wood, [side * width / 2, height / 2, 0])));
  const levels = Math.floor(height / .75);
  for (let i = 0; i <= levels; i += 1) shelf.add(box([width, .06, .45], wood, [0, .05 + i * .75, 0]));
  shelf.updateMatrixWorld(true);
  const random = seededRandom(Math.round(x * 13 + z * 7 + 500));
  for (let level = 0; level < levels; level += 1) {
    let bx = -width / 2 + .08;
    while (bx < width / 2 - .14) {
      const w = .06 + random() * .06, bh = .42 + random() * .2, lean = random() < .08 ? .25 : 0;
      const matrix = new THREE.Matrix4().compose(new THREE.Vector3(bx + w / 2, .08 + level * .75 + bh / 2, .02), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, lean)), new THREE.Vector3(w, bh, .3));
      books.push({ matrix: matrix.premultiply(shelf.matrixWorld), color: new THREE.Color(THREE_PALETTE.books[Math.floor(random() * THREE_PALETTE.books.length)]) });
      bx += w + .008 + (lean ? .08 : 0);
    }
  }
  cabin.add(shelf);
}

/** 천장에 매단 노란빛 펜던트 조명 */
function addPendant(cabin: THREE.Group, x: number, z: number, dropY: number, intensity: number = THREE_LIGHTING.pendant.main) {
  cabin.add(mesh(new THREE.CylinderGeometry(.012, .012, CEILING - dropY, 6), mat(THREE_PALETTE.woodDeep), [x, (CEILING + dropY) / 2, z]));
  const shade = new THREE.Mesh(new THREE.ConeGeometry(.34, .3, 24, 1, true), new THREE.MeshStandardMaterial({ color: THREE_PALETTE.pendantShade, roughness: .6, side: THREE.DoubleSide, emissive: THREE_PALETTE.pendantEmissive, emissiveIntensity: .45 }));
  shade.position.set(x, dropY, z);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.1, 12, 8), new THREE.MeshBasicMaterial({ color: THREE_PALETTE.bulb })); bulb.position.set(x, dropY - .1, z);
  const light = new THREE.PointLight(THREE_PALETTE.pendantLight, intensity, 11, 1.7); light.position.set(x, dropY - .22, z);
  cabin.add(shade, bulb, light);
}

/**
 * 뒷벽에 붙은 도서관 입구: 아치 머리를 단 문틀, 패널 양문과 놋쇠 손잡이, 위쪽 노을빛 채광창, 문 앞 매트.
 * 조명은 두지 않는다(그림자 패스를 늘리지 않음). `wallZ`는 문틀 뒷면이 닿는 벽 안쪽 면 위치다.
 */
function addLibraryDoorway(cabin: THREE.Group, x: number, wallZ: number) {
  const doorway = new THREE.Group(); doorway.name = "library-doorway"; doorway.position.set(x, 0, wallZ);
  const frame = THREE_PALETTE.woodDeep, panel = THREE_PALETTE.woodPrimary, trim = THREE_PALETTE.woodWarm;
  // 문틀(기둥 두 개 + 상인방) 과 아치 머리
  doorway.add(box([.32, 3.3, .3], frame, [-1.32, 1.65, .15]), box([.32, 3.3, .3], frame, [1.32, 1.65, .15]), box([2.96, .3, .3], frame, [0, 3.3, .15]));
  // 반원 아치: 원기둥 반쪽(위쪽)을 눕혀 벽에 붙인다. rotation.x = -π/2면 원기둥의 +z 반쪽이 위(+y)로 선다.
  const arch = mesh(new THREE.CylinderGeometry(1.48, 1.48, .3, 24, 1, false, -Math.PI / 2, Math.PI), mat(frame), [0, 3.45, .15]);
  arch.rotation.x = -Math.PI / 2; doorway.add(arch);
  // 채광창(빛을 내지 않는 노을빛 유리)과 창살 세 개
  doorway.add(mesh(new THREE.CircleGeometry(1.2, 24, 0, Math.PI), new THREE.MeshStandardMaterial({ color: THREE_PALETTE.windowTint, emissive: THREE_PALETTE.windowEmissive, emissiveIntensity: .35 }), [0, 3.47, .31]));
  ([[-.54, .98], [0, 1.15], [.54, .98]] as const).forEach(([dx, h]) => doorway.add(box([.05, h, .04], frame, [dx, 3.47 + h / 2, .33])));
  // 패널 양문
  [-1, 1].forEach((side) => {
    const leaf = box([1.14, 3.08, .12], panel, [side * .58, 1.58, .2]);
    leaf.add(box([.86, .9, .04], trim, [0, .7, .07]), box([.86, 1.2, .04], trim, [0, -.65, .07]));
    leaf.add(mesh(new THREE.SphereGeometry(.07, 10, 8), mat(THREE_PALETTE.brass, .35), [-side * .42, -.05, .1]));
    doorway.add(leaf);
  });
  // 문지방과 문 앞 매트
  doorway.add(box([2.9, .06, .45], frame, [0, .03, .45]), box([2.2, .02, 1.1], THREE_PALETTE.rugInner, [0, .012, 1.1]));
  cabin.add(doorway);
}

export function buildCabin(): THREE.Group {
  const cabin = new THREE.Group(); cabin.name = "cabin";
  cabin.add(box([18, .3, 15], THREE_PALETTE.floorMain, [0, -.15, 0]), box([18, 7, .3], THREE_PALETTE.wallMain, [0, 3.5, -7.4]), box([.3, 7, 15], THREE_PALETTE.wallSide, [-8.85, 3.5, 0]), box([.3, 7, 15], THREE_PALETTE.wallSide, [8.85, 3.5, 0]));
  for (let x = -7.5; x <= 7.5; x += 3) cabin.add(box([.18, 7, .35], THREE_PALETTE.woodDeep, [x, 3.5, -7.15]));
  for (let z = -6; z <= 6; z += 2) cabin.add(box([18, .04, .04], THREE_PALETTE.woodDeep, [0, .02, z]));
  // 천장과 들보
  cabin.add(box([18, .3, 15], THREE_PALETTE.ceilingMain, [0, CEILING + .15, 0]));
  for (let z = -6; z <= 6; z += 2.4) cabin.add(box([18, .3, .3], THREE_PALETTE.woodDeep, [0, CEILING - .15, z]));
  // 러그
  cabin.add(box([8.4, .02, 6.6], THREE_PALETTE.rugOuter, [0, .011, -.4]), box([8, .03, 6.2], THREE_PALETTE.rugInner, [0, .02, -.4]));
  // 도서관 입구(D-067): 불이 꺼진 벽난로 대신 뒷벽 왼쪽에 문틀·양문·채광창을 둔다. 문은 닫혀 있고 빛을 내지 않는다(V2-P9-T12).
  addLibraryDoorway(cabin, -5.9, -7.25);
  // 단층 산장(D-016): 초기 기획의 복층(메자닌)·난간·계단은 두지 않는다(V2-P9-T10).
  // 창문과 해 질 녘 노을 배경(D-016, V2-P2-T07, DESIGN.md 7.9: apricot → tertiary-container)
  const sunsetMat = new THREE.MeshBasicMaterial({ color: THREE_PALETTE.sunsetSky });
  const sunsetTopMat = new THREE.MeshBasicMaterial({ color: THREE_PALETTE.sunsetUpper });
  const sunMat = new THREE.MeshBasicMaterial({ color: THREE_PALETTE.sunDisc });
  const ridgeMat = new THREE.MeshBasicMaterial({ color: THREE_PALETTE.ridge });
  const windowMat = new THREE.MeshStandardMaterial({ color: THREE_PALETTE.windowTint, emissive: THREE_PALETTE.windowEmissive, emissiveIntensity: .3, transparent: true, opacity: .38 });
  [-3, 1, 5].forEach((x) => {
    cabin.add(mesh(new THREE.PlaneGeometry(2.6, 2.4), sunsetMat, [x, 4.6, -7.32]));
    cabin.add(mesh(new THREE.PlaneGeometry(2.6, 1.05), sunsetTopMat, [x, 5.28, -7.31]));
    cabin.add(mesh(new THREE.CircleGeometry(.48, 20), sunMat, [x + .2, 4.45, -7.28]));
    cabin.add(mesh(new THREE.PlaneGeometry(2.6, .75), ridgeMat, [x, 3.82, -7.26]));
    cabin.add(mesh(new THREE.PlaneGeometry(2.5, 2.3), windowMat, [x, 4.6, -7.18]));
  });
  // 전구 가랜드
  for (let i = 0; i < 12; i += 1) { const bulb = mesh(new THREE.SphereGeometry(.07, 8, 6), mat(i % 2 ? THREE_PALETTE.garlandWarm : THREE_PALETTE.garlandApricot, .4, THREE_PALETTE.garlandApricot), [-7.2 + i * 1.3, 5.85 + Math.sin(i * .8) * .22, -6.8]); cabin.add(bulb); }
  // 독서실 좌석 (플레이어 + NPC 5석)
  [PLAYER_SEAT, ...NPC_SEATS].forEach((seat, i) => addStudySeat(cabin, seat, THREE_PALETTE.seatAccents[i % THREE_PALETTE.seatAccents.length]));
  // 벽면 책장
  const books: { matrix: THREE.Matrix4; color: THREE.Color }[] = [];
  [-4.6, -1.5, 1.6, 4.7].forEach((z) => addBookshelf(cabin, books, -8.55, z, Math.PI / 2, 2.8));
  [-2.3, 1.2, 4.6].forEach((x) => addBookshelf(cabin, books, x, -6.95, 0, 2.9));
  [4.2, 6.3].forEach((z) => addBookshelf(cabin, books, 8.55, z, -Math.PI / 2, 1.9));
  const bookMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: .75 }), books.length);
  books.forEach((b, i) => { bookMesh.setMatrixAt(i, b.matrix); bookMesh.setColorAt(i, b.color); }); bookMesh.castShadow = true; bookMesh.receiveShadow = true; cabin.add(bookMesh);
  // 천장 펜던트 조명 (노란빛)
  [-2.4, 0, 2.4].forEach((x) => { addPendant(cabin, x, -1.5, 4.2); addPendant(cabin, x, 1.9, 4.2); });
  // 좌측 뒤 독서 구석(-5.6, -3.6)·오른쪽 뒤 구석(5, -4.5) 펜던트는 비대칭이라 사용자 요청으로 지웠다(V2-P9-T12).
  addPendant(cabin, 0, 5.2, 4.6, THREE_LIGHTING.pendant.entrance);
  // 안내 데스크
  cabin.add(box([4.4, 1.3, 1.2], THREE_PALETTE.woodPrimary, [0, .65, 5.2]), box([4.6, .08, 1.35], THREE_PALETTE.woodWarm, [0, 1.33, 5.2]));
  // 입실 장면용 하프 팀버 양문. 문짝은 경첩 축을 기준으로 열립니다.
  cabin.add(box([3.5, .22, .28], THREE_PALETTE.woodDeep, [0, 3.35, 7.05]), box([.25, 3.5, .28], THREE_PALETTE.woodDeep, [-1.72, 1.65, 7.05]), box([.25, 3.5, .28], THREE_PALETTE.woodDeep, [1.72, 1.65, 7.05]));
  const leftDoor = new THREE.Group(); leftDoor.name = "door-left"; leftDoor.position.set(-1.55, 1.65, 7);
  const leftPanel = box([1.5, 3.1, .18], THREE_PALETTE.woodPrimary, [.75, 0, 0]); leftDoor.add(leftPanel);
  const rightDoor = new THREE.Group(); rightDoor.name = "door-right"; rightDoor.position.set(1.55, 1.65, 7);
  const rightPanel = box([1.5, 3.1, .18], THREE_PALETTE.woodPrimary, [-.75, 0, 0]); rightDoor.add(rightPanel);
  [leftPanel, rightPanel].forEach((panel) => { panel.add(box([1.15, .1, .08], THREE_PALETTE.woodDeep, [0, .75, .14]), box([1.15, .1, .08], THREE_PALETTE.woodDeep, [0, -.75, .14])); });
  const leftKnob = mesh(new THREE.SphereGeometry(.07, 10, 8), mat(THREE_PALETTE.brass, .35), [1.28, 0, .18]); leftDoor.add(leftKnob);
  const rightKnob = mesh(new THREE.SphereGeometry(.07, 10, 8), mat(THREE_PALETTE.brass, .35), [-1.28, 0, .18]); rightDoor.add(rightKnob);
  cabin.add(leftDoor, rightDoor);
  return cabin;
}

/** 내 책상(플레이어 좌석)의 고정 장식: 기본 초록 스탠드(`lamp_green`) 하나만 둔다(D-012). */
export function buildDeskDecor(): THREE.Group {
  const group = new THREE.Group(); group.name = "desk-decor";
  const at = (lx: number, y: number, lz: number) => seatPoint(PLAYER_SEAT, lx, y, DESK_OFFSET + lz).toArray() as [number, number, number];
  const baseColor = THREE_PALETTE.deskLampGreen;
  group.add(mesh(new THREE.CylinderGeometry(.16, .2, .06, 16), mat(baseColor), at(.7, DESK_TOP + .03, .3), "lamp-base"));
  group.add(mesh(new THREE.CylinderGeometry(.025, .025, .5, 8), mat(THREE_PALETTE.brass), at(.7, DESK_TOP + .3, .3), "lamp-pole"));
  group.add(mesh(new THREE.ConeGeometry(.22, .2, 16, 1, true), mat(baseColor, .6, THREE_PALETTE.pendantEmissive), at(.7, DESK_TOP + .58, .3), "lamp-shade"));
  const light = new THREE.PointLight(THREE_PALETTE.bulb, THREE_LIGHTING.deskLamp, 3); light.name = "lamp-light"; light.position.set(...at(.6, DESK_TOP + .45, .1)); group.add(light);
  return group;
}

/** 장면 등장 캐릭터: 나 1명 + 나와 겹치지 않는 NPC 5명(D-011). */
export const ALL_CHARACTER_IDS: readonly CharacterId[] = ["beige-dog", "dark-cat", "beanie-wolf", "cream-dog", "white-fox", "cheese-cat"];
export function npcIdsFor(playerId: CharacterId): CharacterId[] {
  return ALL_CHARACTER_IDS.filter((id) => id !== playerId).slice(0, NPC_SEATS.length);
}

export function disposeObject(root: THREE.Object3D) {
  root.traverse((object) => { if (object instanceof THREE.Mesh || object instanceof THREE.Points) { object.geometry.dispose(); const materials = Array.isArray(object.material) ? object.material : [object.material]; materials.forEach((material) => { Object.values(material).forEach((value) => { if (value instanceof THREE.Texture) value.dispose(); }); material.dispose(); }); } });
}
