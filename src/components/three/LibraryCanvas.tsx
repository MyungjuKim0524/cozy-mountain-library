"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { buildAnimal, buildCabin, buildDeskDecor, disposeObject, CHARACTER_SCALE, NPC_SEATS, PLAYER_SEAT, SEATED_Y, seatPoint, type Seat } from "./builders";
import type { CharacterId, DeskLayout } from "@/types/database";

/** first = 내 캐릭터 시점(기본), third = 내 캐릭터를 360° 둘러보는 3인칭 */
export type CameraView = "entrance" | "first" | "third" | "checkout";
type Pose = "idle" | "focus" | "break" | "stand";
interface Props { view: CameraView; phase: "idle" | "focus" | "break"; characterId: CharacterId; deskLayout: DeskLayout }

const ALL_IDS: CharacterId[] = ["beige-dog", "dark-cat", "beanie-wolf", "cream-dog", "white-fox", "cheese-cat"];
const presets: Record<"entrance" | "checkout", { position: THREE.Vector3; target: THREE.Vector3 }> = {
  entrance: { position: new THREE.Vector3(0, 2.2, 10.5), target: new THREE.Vector3(0, 1.55, 6.25) },
  checkout: { position: new THREE.Vector3(1.2, 2.35, 8), target: new THREE.Vector3(0, 1.25, 5.1) },
};
const BASE_FOV = 50;

function sitDown(animal: THREE.Object3D, seat: Seat) {
  animal.scale.setScalar(CHARACTER_SCALE); animal.position.set(seat.x, SEATED_Y, seat.z); animal.rotation.y = seat.rotY;
  ["leg-left", "leg-right"].forEach((name) => { const leg = animal.getObjectByName(name); if (leg) leg.rotation.x = -Math.PI / 2; });
}

export default function LibraryCanvas({ view, phase, characterId, deskLayout }: Props) {
  const mountRef = useRef<HTMLDivElement>(null), viewRef = useRef(view), phaseRef = useRef(phase), layoutRef = useRef(deskLayout);
  useEffect(() => { viewRef.current = view; }, [view]); useEffect(() => { phaseRef.current = phase; }, [phase]); useEffect(() => { layoutRef.current = deskLayout; }, [deskLayout]);
  useEffect(() => {
    const mount = mountRef.current!; const scene = new THREE.Scene(); scene.background = new THREE.Color(0x17120f); scene.fog = new THREE.FogExp2(0x17120f, .016);
    const camera = new THREE.PerspectiveCamera(BASE_FOV, mount.clientWidth / mount.clientHeight, .05, 100); camera.position.copy(presets.entrance.position);
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" }); renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.setSize(mount.clientWidth, mount.clientHeight); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.08; mount.appendChild(renderer.domElement);
    // 따뜻한 실내 조명: 반구광 + 은은한 주광(그림자) + 천장 펜던트(빌더에서 추가)
    scene.add(new THREE.HemisphereLight(0xffe2bd, 0x3b2a20, 1.35));
    const key = new THREE.DirectionalLight(0xffd9a8, 1.1); key.position.set(4, 8, 5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 }); key.shadow.bias = -.0005; scene.add(key);
    const cabin = buildCabin(); scene.add(cabin);
    const librarian = buildAnimal("white-fox", true); librarian.position.set(0, 0, 4.55); librarian.scale.setScalar(.95); scene.add(librarian);
    // 플레이어와 겹치지 않는 다른 5종이 독서실 좌석에서 공부합니다.
    const npcs = ALL_IDS.filter((id) => id !== characterId).slice(0, NPC_SEATS.length).map((id, i) => { const animal = buildAnimal(id); sitDown(animal, NPC_SEATS[i]); scene.add(animal); return animal; });
    const player = buildAnimal(characterId); sitDown(player, PLAYER_SEAT); scene.add(player);
    const playerHead = player.getObjectByName("head-group");
    const rig = (root: THREE.Object3D, pose: Pose | null, baseY: number) => { const eyes: THREE.Object3D[] = []; root.traverse((object) => { if (object.name === "eye") eyes.push(object); }); return { root, pose, baseY, left: root.getObjectByName("arm-left"), right: root.getObjectByName("arm-right"), tail: root.getObjectByName("tail"), head: root.getObjectByName("head-group"), eyes }; };
    const rigs = [...npcs.map((npc) => rig(npc, "focus", SEATED_Y)), rig(librarian, "stand", 0), rig(player, null, SEATED_Y)];
    let decor = buildDeskDecor(layoutRef.current);
    let disposed = false, previousLayout = JSON.stringify(layoutRef.current), frame = 0, hidden = document.hidden;
    scene.add(decor);
    const clock = new THREE.Clock();

    // ── 카메라 조작 ──
    const eye = seatPoint(PLAYER_SEAT, 0, SEATED_Y + 1.7 * CHARACTER_SCALE, .1 * CHARACTER_SCALE);
    const orbitCenter = new THREE.Vector3(PLAYER_SEAT.x, SEATED_Y + 1.05, PLAYER_SEAT.z);
    let lookYaw = 0, lookPitch = -.62, fpFov = BASE_FOV, orbitAngle = .75, orbitElevation = .45, orbitRadius = 3.6, dragging = false, lastX = 0, lastY = 0;
    const lookTarget = presets.entrance.target.clone();
    const interactive = () => viewRef.current === "first" || viewRef.current === "third";
    renderer.domElement.style.touchAction = "none";
    const pointerDown = (event: PointerEvent) => { if (!interactive()) return; dragging = true; lastX = event.clientX; lastY = event.clientY; renderer.domElement.setPointerCapture(event.pointerId); };
    const pointerMove = (event: PointerEvent) => {
      if (!dragging) return; const dx = event.clientX - lastX, dy = event.clientY - lastY; lastX = event.clientX; lastY = event.clientY;
      if (viewRef.current === "first") { lookYaw = THREE.MathUtils.clamp(lookYaw - dx * .004, -1.4, 1.4); lookPitch = THREE.MathUtils.clamp(lookPitch - dy * .003, -1.2, .55); }
      else { orbitAngle -= dx * .008; orbitElevation = THREE.MathUtils.clamp(orbitElevation + dy * .004, -.15, 1.3); }
    };
    const pointerUp = (event: PointerEvent) => { dragging = false; if (renderer.domElement.hasPointerCapture(event.pointerId)) renderer.domElement.releasePointerCapture(event.pointerId); };
    const wheel = (event: WheelEvent) => { if (!interactive()) return; event.preventDefault(); if (viewRef.current === "first") fpFov = THREE.MathUtils.clamp(fpFov + event.deltaY * .02, 30, 65); else orbitRadius = THREE.MathUtils.clamp(orbitRadius + event.deltaY * .004, 2, 11); };
    renderer.domElement.addEventListener("pointerdown", pointerDown); renderer.domElement.addEventListener("pointermove", pointerMove); renderer.domElement.addEventListener("pointerup", pointerUp); renderer.domElement.addEventListener("pointercancel", pointerUp); renderer.domElement.addEventListener("wheel", wheel, { passive: false });

    const ease = (object: THREE.Object3D | undefined, x: number, z: number, speed = .12) => { if (!object) return; object.rotation.x = THREE.MathUtils.lerp(object.rotation.x, x, speed); object.rotation.z = THREE.MathUtils.lerp(object.rotation.z, z, speed); };
    const animate = () => {
      if (disposed) return; frame = requestAnimationFrame(animate); if (hidden) return;
      const t = clock.getElapsedTime(), mode = viewRef.current;
      const desiredPosition = new THREE.Vector3(), desiredTarget = new THREE.Vector3(); let desiredFov = BASE_FOV;
      if (mode === "first") {
        const dir = new THREE.Vector3(Math.sin(lookYaw) * Math.cos(lookPitch), Math.sin(lookPitch), Math.cos(lookYaw) * Math.cos(lookPitch)).applyAxisAngle(new THREE.Vector3(0, 1, 0), PLAYER_SEAT.rotY);
        desiredPosition.copy(eye); desiredTarget.copy(eye).addScaledVector(dir, 2); desiredFov = fpFov;
      } else if (mode === "third") {
        desiredTarget.copy(orbitCenter);
        desiredPosition.set(orbitCenter.x + Math.sin(orbitAngle) * orbitRadius, orbitCenter.y + .3 + orbitElevation * orbitRadius * .55, orbitCenter.z + Math.cos(orbitAngle) * orbitRadius);
      } else { desiredPosition.copy(presets[mode].position); desiredTarget.copy(presets[mode].target); }
      const speed = mode === "first" || mode === "third" ? .09 : .04;
      camera.position.lerp(desiredPosition, speed); lookTarget.lerp(desiredTarget, mode === "first" && camera.position.distanceTo(eye) < .3 ? .35 : .12); camera.lookAt(lookTarget);
      if (Math.abs(camera.fov - desiredFov) > .05) { camera.fov = THREE.MathUtils.lerp(camera.fov, desiredFov, .12); camera.updateProjectionMatrix(); }
      renderer.domElement.style.cursor = interactive() ? (dragging ? "grabbing" : "grab") : "default";
      // 1인칭에서는 내 머리만 숨겨, 내려다보면 필기하는 내 팔과 몸이 보입니다.
      if (playerHead) playerHead.visible = camera.position.distanceTo(eye) > .75;

      const doorEase = 1 - Math.pow(1 - Math.min(1, t / 2.15), 3); const leftDoor = cabin.getObjectByName("door-left"), rightDoor = cabin.getObjectByName("door-right"); if (leftDoor && rightDoor) { leftDoor.rotation.y = doorEase * 1.18; rightDoor.rotation.y = -doorEase * 1.18; }
      const snow = cabin.getObjectByName("snow") as THREE.Points | undefined; if (snow) { snow.position.y = -(t * .28) % 7; }
      const fire = cabin.getObjectByName("fire"); if (fire) fire.scale.y = .85 + Math.sin(t * 9) * .16;

      rigs.forEach((r, i) => {
        const pose: Pose = r.pose ?? phaseRef.current;
        r.root.position.y = r.baseY + Math.sin(t * 2 + i) * .006;
        if (r.tail) r.tail.rotation.y = Math.sin(t * 4 + i) * .32;
        const blink = (t + i * .7) % 4 < .12 ? .12 : 1; r.eyes.forEach((e) => { e.scale.y = blink; });
        if (pose === "focus") { // 책상 위 노트에 필기
          ease(r.left, -1.15 + Math.sin(t * 11 + i) * .05, -.1 + Math.sin(t * 5.5 + i) * .06); ease(r.right, -1.1, .12);
          ease(r.head, .2 + Math.sin(t * 1.3 + i) * .04, Math.sin(t * .7 + i) * .05, .06);
        } else if (pose === "break") { // 만세 기지개
          ease(r.left, 0, -2.6 + Math.sin(t * 2) * .12, .08); ease(r.right, 0, 2.6 - Math.sin(t * 2) * .12, .08); ease(r.head, -.15, Math.sin(t * 2) * .1, .06);
        } else if (pose === "stand") { // 사서: 서서 살짝 갸웃
          ease(r.left, 0, -.2); ease(r.right, 0, .2); ease(r.head, 0, Math.sin(t * .8) * .08, .05);
        } else { // 대기: 책상에 손을 올리고 두리번
          ease(r.left, -1.1, -.1); ease(r.right, -1.1, .1); ease(r.head, .05, Math.sin(t * .9) * .08, .05);
        }
      });
      const nextLayout = JSON.stringify(layoutRef.current); if (nextLayout !== previousLayout) { scene.remove(decor); disposeObject(decor); decor = buildDeskDecor(layoutRef.current); scene.add(decor); previousLayout = nextLayout; }
      renderer.render(scene, camera);
    }; animate();
    const resize = () => { if (!mount.clientWidth || !mount.clientHeight) return; camera.aspect = mount.clientWidth / mount.clientHeight; camera.updateProjectionMatrix(); renderer.setSize(mount.clientWidth, mount.clientHeight); }; const observer = new ResizeObserver(resize); observer.observe(mount);
    const visibility = () => { hidden = document.hidden; if (!hidden) clock.getDelta(); }; document.addEventListener("visibilitychange", visibility);
    return () => { disposed = true; cancelAnimationFrame(frame); observer.disconnect(); document.removeEventListener("visibilitychange", visibility); renderer.domElement.removeEventListener("pointerdown", pointerDown); renderer.domElement.removeEventListener("pointermove", pointerMove); renderer.domElement.removeEventListener("pointerup", pointerUp); renderer.domElement.removeEventListener("pointercancel", pointerUp); renderer.domElement.removeEventListener("wheel", wheel); disposeObject(scene); renderer.renderLists.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); };
  }, [characterId]);
  return <div ref={mountRef} className="absolute inset-0" aria-label="눈 내리는 산장 도서관 3D 장면" />;
}
