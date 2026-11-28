"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { GuideStep } from "@/components/ui/types";
import {
  createNpcScheduler,
  stepNpcScheduler,
  transitionSchedulerPhase,
  WAYPOINT_POSITIONS,
} from "@/lib/npc/scheduler";
import type { CharacterId, CyclePhase } from "@/lib/storage/schema";
import { clampCameraAngles, DEFAULT_CAMERA_ANGLES, headingToward, responsiveVerticalFov, STRETCH_CAMERA, STRETCH_SPOT, stretchCameraTarget } from "@/lib/three/camera";
import { THREE_LIGHTING, THREE_PALETTE } from "@/lib/three/palette";
import {
  doorOpenAmount,
  ENTRANCE_PATH,
  ENTRANCE_SIT_SECONDS,
  ENTRANCE_WALK_SPEED,
  pathLength,
  samplePath,
} from "@/lib/three/entrance";
import {
  buildAnimal,
  buildCabin,
  buildDeskDecor,
  CHARACTER_SCALE,
  disposeObject,
  NPC_SEATS,
  npcIdsFor,
  PLAYER_SEAT,
  SEATED_Y,
  seatPoint,
  type Seat,
} from "./builders";

/** first = 1인칭(책상, 기본), third = 3인칭(CCTV 높은 위치 도서관 전경) */
export type CameraView = "first" | "third";
type Pose = "idle" | "focus" | "break";

interface Props {
  view: CameraView;
  phase: "idle" | CyclePhase;
  characterId: CharacterId;
  /** 현재 사용자 앞에 방문 중인 NPC */
  visitorNpc?: CharacterId | null;
  visitorMode?: "offer" | "guide" | "cheer" | null;
  guideStep?: GuideStep | null;
  /** 1분 스트레칭 중이면 true. 카메라가 근접 시점으로 바뀌고 끝나면 원래 시점으로 돌아간다(D-071). */
  stretchFocus?: boolean;
  /** true가 되면 내 캐릭터가 출입문에서 걸어 들어와 착석한다. 도중에 false가 되면 바로 착석(V2-P5-T02). */
  entering?: boolean;
  /** 입장 연출이 착석까지 끝나면 1회 호출 */
  onEntranceDone?: () => void;
  onReady?: () => void;
}

const ENTRANCE_TOTAL_DISTANCE = pathLength(ENTRANCE_PATH);
const ENTRANCE_WALK_SECONDS = ENTRANCE_TOTAL_DISTANCE / ENTRANCE_WALK_SPEED;
/** 출입문이 안쪽으로 열리는 최대 각도 */
const DOOR_OPEN_ANGLE = 1.25;

const BASE_FOV = 50;
const THIRD_PERSON_POS = new THREE.Vector3(0, 6.2, 8.8);
const THIRD_PERSON_TARGET = new THREE.Vector3(0, 1.0, -1.2);

function sitDown(animal: THREE.Object3D, seat: Seat) {
  animal.scale.setScalar(CHARACTER_SCALE);
  animal.position.set(seat.x, SEATED_Y, seat.z);
  animal.rotation.y = seat.rotY;
  ["leg-left", "leg-right"].forEach((name) => {
    const leg = animal.getObjectByName(name);
    if (leg) leg.rotation.x = -Math.PI / 2;
  });
}

/** 각도를 가장 짧은 방향으로 보간한다(±π 경계에서 한 바퀴 도는 것 방지). */
function lerpAngle(from: number, to: number, alpha: number) {
  const diff = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  return from + diff * alpha;
}

function setSeatedLegs(animal: THREE.Object3D, seated: boolean) {
  ["leg-left", "leg-right"].forEach((name) => {
    const leg = animal.getObjectByName(name);
    if (leg) leg.rotation.x = seated ? -Math.PI / 2 : 0;
  });
}

export default function LibraryCanvas({
  view,
  phase,
  characterId,
  visitorNpc = null,
  visitorMode = null,
  guideStep = null,
  stretchFocus = false,
  entering = false,
  onEntranceDone,
  onReady,
}: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef(view);
  const phaseRef = useRef(phase);
  const visitorNpcRef = useRef(visitorNpc);
  const visitorModeRef = useRef(visitorMode);
  const guideStepRef = useRef(guideStep);
  const stretchFocusRef = useRef(stretchFocus);
  const onReadyRef = useRef(onReady);
  const enteringRef = useRef(entering);
  const onEntranceDoneRef = useRef(onEntranceDone);

  useEffect(() => {
    viewRef.current = view;
  }, [view]);
  useEffect(() => {
    enteringRef.current = entering;
  }, [entering]);
  useEffect(() => {
    onEntranceDoneRef.current = onEntranceDone;
  }, [onEntranceDone]);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  useEffect(() => {
    visitorNpcRef.current = visitorNpc;
  }, [visitorNpc]);
  useEffect(() => {
    visitorModeRef.current = visitorMode;
  }, [visitorMode]);
  useEffect(() => {
    guideStepRef.current = guideStep;
  }, [guideStep]);
  useEffect(() => {
    stretchFocusRef.current = stretchFocus;
  }, [stretchFocus]);
  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const scene = new THREE.Scene();
    // 해 질 녘 따뜻한 단층 산장 배경·안개 (V2-P2-T07, DESIGN.md 7.9)
    scene.background = new THREE.Color(THREE_PALETTE.sceneBg);
    scene.fog = new THREE.FogExp2(THREE_PALETTE.sceneBg, 0.013);

    const initialAspect = Math.max(1, mount.clientWidth) / Math.max(1, mount.clientHeight);
    const camera = new THREE.PerspectiveCamera(
      responsiveVerticalFov(initialAspect, BASE_FOV),
      initialAspect,
      0.05,
      100,
    );

    const eye = seatPoint(
      PLAYER_SEAT,
      0,
      SEATED_Y + 1.7 * CHARACTER_SCALE,
      0.1 * CHARACTER_SCALE,
    );
    camera.position.copy(eye);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    const isMobile = mount.clientWidth < 768;
    renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.25 : 1.75));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = THREE_LIGHTING.exposure.third;
    mount.appendChild(renderer.domElement);

    // 해 질 녘 따뜻한 실내·노을 조명(밝기는 THREE_LIGHTING)
    scene.add(new THREE.HemisphereLight(THREE_PALETTE.hemiSky, THREE_PALETTE.hemiGround, THREE_LIGHTING.hemisphere));
    const key = new THREE.DirectionalLight(THREE_PALETTE.keyLight, THREE_LIGHTING.key);
    key.position.set(4, 8, 5);
    key.castShadow = true;
    key.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
    Object.assign(key.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 });
    key.shadow.bias = -0.0005;
    scene.add(key);

    const cabin = buildCabin();
    scene.add(cabin);

    const npcIds = npcIdsFor(characterId);
    const npcs = npcIds.map((id, i) => {
      const animal = buildAnimal(id);
      sitDown(animal, NPC_SEATS[i]);
      scene.add(animal);
      return animal;
    });

    const player = buildAnimal(characterId);
    sitDown(player, PLAYER_SEAT);
    scene.add(player);
    const playerHead = player.getObjectByName("head-group");

    const rig = (root: THREE.Object3D, id: CharacterId, seat: Seat, baseY: number) => {
      const eyes: THREE.Object3D[] = [];
      root.traverse((object) => {
        if (object.name === "eye") eyes.push(object);
      });
      return {
        id,
        root,
        seat,
        baseY,
        left: root.getObjectByName("arm-left"),
        right: root.getObjectByName("arm-right"),
        tail: root.getObjectByName("tail"),
        head: root.getObjectByName("head-group"),
        eyes,
      };
    };

    const npcRigs = npcs.map((npc, i) => rig(npc, npcIds[i], NPC_SEATS[i], SEATED_Y));
    const playerRig = rig(player, characterId, PLAYER_SEAT, SEATED_Y);
    scene.add(buildDeskDecor());

    const leftDoor = cabin.getObjectByName("door-left");
    const rightDoor = cabin.getObjectByName("door-right");
    const setDoors = (amount: number) => {
      if (leftDoor) leftDoor.rotation.y = amount * DOOR_OPEN_ANGLE;
      if (rightDoor) rightDoor.rotation.y = -amount * DOOR_OPEN_ANGLE;
    };

    // ── 입장 연출 상태 (V2-P5-T02) ──
    let entranceStart: number | null = null;
    let entranceDoneSignaled = false;
    let playerAway = false;

    /** 입장 연출 중이면 내 캐릭터를 움직이고 true를 돌려준다. */
    const updateEntrance = (t: number): boolean => {
      if (!enteringRef.current) {
        entranceStart = null;
        if (playerAway) {
          // 건너뛰기 등으로 연출이 중간에 끝나면 즉시 착석
          sitDown(player, PLAYER_SEAT);
          setDoors(0);
          playerAway = false;
        }
        return false;
      }

      if (entranceStart === null) {
        entranceStart = t;
        entranceDoneSignaled = false;
      }

      if (reducedMotion) {
        if (!entranceDoneSignaled) {
          sitDown(player, PLAYER_SEAT);
          setDoors(0);
          entranceDoneSignaled = true;
          onEntranceDoneRef.current?.();
        }
        return false;
      }

      const elapsed = t - entranceStart;
      setDoors(doorOpenAmount(elapsed));

      if (elapsed < ENTRANCE_WALK_SECONDS) {
        playerAway = true;
        const sample = samplePath(ENTRANCE_PATH, elapsed * ENTRANCE_WALK_SPEED);
        player.position.set(sample.x, 0.34 + Math.abs(Math.sin(t * 7)) * 0.04, sample.z);
        player.rotation.y = lerpAngle(player.rotation.y, sample.heading, 0.2);
        const swing = Math.sin(t * 7) * 0.5;
        const legLeft = player.getObjectByName("leg-left");
        const legRight = player.getObjectByName("leg-right");
        if (legLeft) legLeft.rotation.x = swing;
        if (legRight) legRight.rotation.x = -swing;
        ease(playerRig.left, -swing * 0.7, -0.1, 0.2);
        ease(playerRig.right, swing * 0.7, 0.1, 0.2);
        ease(playerRig.head, 0.05, 0, 0.08);
        return true;
      }

      // 의자 뒤에서 자리로 들어가며 앉기
      const end = ENTRANCE_PATH[ENTRANCE_PATH.length - 1];
      const s = Math.min(1, (elapsed - ENTRANCE_WALK_SECONDS) / ENTRANCE_SIT_SECONDS);
      player.position.x = THREE.MathUtils.lerp(end.x, PLAYER_SEAT.x, s);
      player.position.z = THREE.MathUtils.lerp(end.z, PLAYER_SEAT.z, s);
      player.position.y = THREE.MathUtils.lerp(0.34, SEATED_Y, s);
      player.rotation.y = lerpAngle(player.rotation.y, PLAYER_SEAT.rotY, 0.25);
      setSeatedLegs(player, s > 0.5);
      ease(playerRig.left, -1.1, -0.1, 0.15);
      ease(playerRig.right, -1.1, 0.1, 0.15);

      if (s >= 1 && !entranceDoneSignaled) {
        sitDown(player, PLAYER_SEAT);
        playerAway = false;
        entranceDoneSignaled = true;
        onEntranceDoneRef.current?.();
      }
      return s < 1;
    };

    let scheduler = createNpcScheduler(
      npcRigs.length,
      phaseRef.current === "break" ? "break" : "focus",
      Date.now(),
    );

    let disposed = false;
    let frame = 0;
    let hidden = document.hidden;
    let readySignaled = false;
    const clock = new THREE.Clock();

    // ── 카메라 조작 (1인칭·3인칭 드래그 회전만 허용, 확대·축소 없음 D-025·D-036) ──
    let fpYaw = DEFAULT_CAMERA_ANGLES.first.yaw;
    let fpPitch = DEFAULT_CAMERA_ANGLES.first.pitch;
    let tpYaw = DEFAULT_CAMERA_ANGLES.third.yaw;
    let tpPitch = DEFAULT_CAMERA_ANGLES.third.pitch;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    const lookTarget = new THREE.Vector3(0, 1.1, -3.5);

    renderer.domElement.style.touchAction = "none";

    const pointerDown = (event: PointerEvent) => {
      dragging = true;
      lastX = event.clientX;
      lastY = event.clientY;
      renderer.domElement.setPointerCapture(event.pointerId);
    };
    const pointerMove = (event: PointerEvent) => {
      if (!dragging) return;
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      lastX = event.clientX;
      lastY = event.clientY;
      if (viewRef.current === "first") {
        const next = clampCameraAngles("first", fpYaw - dx * 0.004, fpPitch - dy * 0.003);
        fpYaw = next.yaw;
        fpPitch = next.pitch;
      } else {
        const next = clampCameraAngles("third", tpYaw - dx * 0.004, tpPitch - dy * 0.003);
        tpYaw = next.yaw;
        tpPitch = next.pitch;
      }
    };
    const pointerUp = (event: PointerEvent) => {
      dragging = false;
      if (renderer.domElement.hasPointerCapture(event.pointerId)) {
        renderer.domElement.releasePointerCapture(event.pointerId);
      }
    };
    const preventWheel = (event: WheelEvent) => {
      event.preventDefault();
    };

    renderer.domElement.addEventListener("pointerdown", pointerDown);
    renderer.domElement.addEventListener("pointermove", pointerMove);
    renderer.domElement.addEventListener("pointerup", pointerUp);
    renderer.domElement.addEventListener("pointercancel", pointerUp);
    renderer.domElement.addEventListener("wheel", preventWheel, { passive: false });

    const ease = (object: THREE.Object3D | undefined, x: number, z: number, speed = 0.12) => {
      if (!object) return;
      object.rotation.x = THREE.MathUtils.lerp(object.rotation.x, x, speed);
      object.rotation.z = THREE.MathUtils.lerp(object.rotation.z, z, speed);
    };

    const applyGuideAction = (r: typeof playerRig, step: GuideStep | null, t: number) => {
      if (step === "stretch") {
        ease(r.left, 0, -2.55 + Math.sin(t * 2) * 0.12, 0.1);
        ease(r.right, 0, 2.55 - Math.sin(t * 2) * 0.12, 0.1);
        ease(r.head, -0.12, Math.sin(t * 2) * 0.06, 0.08);
      } else if (step === "neck") {
        ease(r.left, -0.2, -0.1, 0.1);
        ease(r.right, -0.2, 0.1, 0.1);
        ease(r.head, 0.05, Math.sin(t * 1.6) * 0.32, 0.08);
      } else if (step === "eyes") {
        ease(r.left, -0.3, -0.1, 0.1);
        ease(r.right, -0.3, 0.1, 0.1);
        ease(r.head, -0.08, -0.25, 0.08);
        const slowBlink = t % 2.4 < 0.35 ? 0.1 : 1;
        r.eyes.forEach((e) => {
          e.scale.y = slowBlink;
        });
      }
    };

    const animate = () => {
      if (disposed) return;
      frame = requestAnimationFrame(animate);
      if (hidden) return;

      const t = clock.getElapsedTime();
      const nowMs = Date.now();
      const mode = viewRef.current;

      // 카메라
      const desiredPosition = new THREE.Vector3();
      const desiredTarget = new THREE.Vector3();
      const stretching = stretchFocusRef.current;
      if (stretching) {
        // 1분 스트레칭: 나와 안내 NPC를 앞쪽 위에서 비춘다(D-071).
        const { position } = STRETCH_CAMERA;
        const target = stretchCameraTarget(camera.aspect);
        desiredPosition.set(position.x, position.y, position.z);
        desiredTarget.set(target.x, target.y, target.z);
      } else if (mode === "first") {
        const dir = new THREE.Vector3(
          Math.sin(fpYaw) * Math.cos(fpPitch),
          Math.sin(fpPitch),
          Math.cos(fpYaw) * Math.cos(fpPitch),
        ).applyAxisAngle(new THREE.Vector3(0, 1, 0), PLAYER_SEAT.rotY);
        desiredPosition.copy(eye);
        desiredTarget.copy(eye).addScaledVector(dir, 2);
      } else {
        const baseDir = THIRD_PERSON_TARGET.clone().sub(THIRD_PERSON_POS).normalize();
        const dir = new THREE.Vector3(
          Math.sin(tpYaw) * Math.cos(tpPitch),
          Math.sin(tpPitch),
          -Math.cos(tpYaw) * Math.cos(tpPitch),
        );
        dir.lerp(baseDir, 0.15).normalize();
        desiredPosition.copy(THIRD_PERSON_POS);
        desiredTarget.copy(THIRD_PERSON_POS).addScaledVector(dir, 8);
      }

      if (enteringRef.current && entranceStart === null && !reducedMotion) {
        // 입장 연출 첫 프레임: 카메라를 3인칭 위치로 바로 옮겨 문에서 들어오는 장면부터 보이게 한다.
        camera.position.copy(desiredPosition);
        lookTarget.copy(desiredTarget);
      } else {
        camera.position.lerp(desiredPosition, 0.1);
        lookTarget.lerp(desiredTarget, 0.18);
      }
      camera.lookAt(lookTarget);
      renderer.domElement.style.cursor = dragging ? "grabbing" : "grab";

      if (playerHead) {
        playerHead.visible = camera.position.distanceTo(eye) > 0.75;
      }


      // NPC 스케줄러 동기화
      const targetSchedulerPhase: CyclePhase = phaseRef.current === "break" ? "break" : "focus";
      if (scheduler.phase !== targetSchedulerPhase) {
        scheduler = transitionSchedulerPhase(scheduler, targetSchedulerPhase, nowMs);
      }
      scheduler = stepNpcScheduler(scheduler, nowMs, { reducedMotion });

      const vNpc = visitorNpcRef.current;
      const vMode = visitorModeRef.current;
      const gStep = guideStepRef.current;

      // NPC 애니메이션
      npcRigs.forEach((r, i) => {
        const isVisitor = vNpc === r.id && vMode !== null;
        const slot = scheduler.slots[i];

        if (r.tail) r.tail.rotation.y = Math.sin(t * 4 + i) * 0.32;
        const blink = (t + i * 0.7) % 4 < 0.12 ? 0.12 : 1;
        r.eyes.forEach((e) => {
          e.scale.y = blink;
        });

        if (isVisitor) {
          // 스트레칭은 내 책상 옆 통로에서 카메라를 보며 하고, 제안·응원은 내 자리 뒤로 온다(D-071).
          const gp = vMode === "guide" ? STRETCH_SPOT : WAYPOINT_POSITIONS.guide;
          r.root.position.x = THREE.MathUtils.lerp(r.root.position.x, gp.x, 0.06);
          r.root.position.z = THREE.MathUtils.lerp(r.root.position.z, gp.z, 0.06);
          const dist = Math.hypot(gp.x - r.root.position.x, gp.z - r.root.position.z);
          setSeatedLegs(r.root, false);
          r.root.position.y = dist > 0.15 ? 0.34 + Math.abs(Math.sin(t * 7)) * 0.04 : 0.34;
          const facing = vMode === "guide" && dist <= 0.15
            ? headingToward(r.root.position, STRETCH_CAMERA.position)
            : dist > 0.15
              ? headingToward(r.root.position, gp)
              : Math.PI;
          r.root.rotation.y = THREE.MathUtils.lerp(r.root.rotation.y, facing, 0.08);

          if (vMode === "guide" && gStep) {
            applyGuideAction(r, gStep, t);
          } else {
            // 제안·응원: 손 흔들기 / 고개 기울이기
            ease(r.right, -0.3, 2.2 + Math.sin(t * 6) * 0.35, 0.12);
            ease(r.left, -0.2, -0.1, 0.1);
            ease(r.head, 0.04, Math.sin(t * 2) * 0.14, 0.08);
          }
          return;
        }

        // 일반 스케줄 동작
        const isWalking =
          slot.activity === "walking-to-target" ||
          slot.activity === "at-target" ||
          slot.activity === "returning-to-seat";

        if (isWalking && slot.target !== "seat") {
          const dest = WAYPOINT_POSITIONS[slot.target];
          r.root.position.x = THREE.MathUtils.lerp(r.root.position.x, dest.x, 0.04);
          r.root.position.z = THREE.MathUtils.lerp(r.root.position.z, dest.z, 0.04);
          const dist = Math.hypot(dest.x - r.root.position.x, dest.z - r.root.position.z);
          setSeatedLegs(r.root, false);
          r.root.position.y = dist > 0.15 ? 0.34 + Math.abs(Math.sin(t * 6)) * 0.035 : 0.34;
          if (dist > 0.1) {
            r.root.rotation.y = Math.atan2(dest.x - r.root.position.x, dest.z - r.root.position.z);
          }
          ease(r.left, Math.sin(t * 6) * 0.35, -0.1, 0.1);
          ease(r.right, -Math.sin(t * 6) * 0.35, 0.1, 0.1);
          ease(r.head, 0.05, 0, 0.08);
        } else {
          r.root.position.x = THREE.MathUtils.lerp(r.root.position.x, r.seat.x, 0.06);
          r.root.position.z = THREE.MathUtils.lerp(r.root.position.z, r.seat.z, 0.06);
          const dist = Math.hypot(r.seat.x - r.root.position.x, r.seat.z - r.root.position.z);

          if (dist > 0.15) {
            setSeatedLegs(r.root, false);
            r.root.position.y = 0.34 + Math.abs(Math.sin(t * 6)) * 0.035;
            r.root.rotation.y = Math.atan2(r.seat.x - r.root.position.x, r.seat.z - r.root.position.z);
            ease(r.left, Math.sin(t * 6) * 0.35, -0.1, 0.1);
            ease(r.right, -Math.sin(t * 6) * 0.35, 0.1, 0.1);
          } else {
            setSeatedLegs(r.root, true);
            r.root.position.y = r.baseY + Math.sin(t * 2 + i) * 0.006;
            r.root.rotation.y = THREE.MathUtils.lerp(r.root.rotation.y, r.seat.rotY, 0.1);
            if (slot.activity === "study") {
              ease(r.left, -1.15 + Math.sin(t * 11 + i) * 0.05, -0.1 + Math.sin(t * 5.5 + i) * 0.06);
              ease(r.right, -1.1, 0.12);
              ease(r.head, 0.2 + Math.sin(t * 1.3 + i) * 0.04, Math.sin(t * 0.7 + i) * 0.05, 0.06);
            } else {
              ease(r.left, 0, -2.55 + Math.sin(t * 2) * 0.12, 0.08);
              ease(r.right, 0, 2.55 - Math.sin(t * 2) * 0.12, 0.08);
              ease(r.head, -0.15, Math.sin(t * 2) * 0.1, 0.06);
            }
          }
        }
      });

      // 내 캐릭터 애니메이션
      if (playerRig.tail) playerRig.tail.rotation.y = Math.sin(t * 4) * 0.3;
      const pBlink = t % 4 < 0.12 ? 0.12 : 1;
      playerRig.eyes.forEach((e) => {
        e.scale.y = pBlink;
      });

      const playerEntering = updateEntrance(t);
      if (!playerEntering) {
        playerRig.root.position.y = playerRig.baseY + Math.sin(t * 2) * 0.005;
      }

      if (playerEntering) {
        // 입장 연출 중: 걷기·착석 동작은 updateEntrance가 처리
      } else if (vMode === "guide" && gStep) {
        applyGuideAction(playerRig, gStep, t);
      } else if (vMode === "cheer" || vMode === "offer") {
        // 다가온 NPC를 바라봄
        ease(playerRig.left, -0.6, -0.1, 0.08);
        ease(playerRig.right, -0.6, 0.1, 0.08);
        ease(playerRig.head, -0.05, 0, 0.08);
      } else {
        const pose: Pose = phaseRef.current;
        if (pose === "focus") {
          ease(playerRig.left, -1.15 + Math.sin(t * 11) * 0.05, -0.1 + Math.sin(t * 5.5) * 0.06);
          ease(playerRig.right, -1.1, 0.12);
          ease(playerRig.head, 0.2 + Math.sin(t * 1.3) * 0.04, Math.sin(t * 0.7) * 0.05, 0.06);
        } else if (pose === "break") {
          ease(playerRig.left, -0.5, -0.1, 0.08);
          ease(playerRig.right, -0.5, 0.1, 0.08);
          ease(playerRig.head, 0.02, Math.sin(t * 1.1) * 0.08, 0.05);
        } else {
          ease(playerRig.left, -1.1, -0.1);
          ease(playerRig.right, -1.1, 0.1);
          ease(playerRig.head, 0.05, Math.sin(t * 0.9) * 0.08, 0.05);
        }
      }

      // 시점별 노출: 시점을 바꿀 때 카메라 이동과 함께 부드럽게 바뀐다.
      const targetExposure = mode === "first" && !stretching ? THREE_LIGHTING.exposure.first : THREE_LIGHTING.exposure.third;
      renderer.toneMappingExposure += (targetExposure - renderer.toneMappingExposure) * 0.1;

      renderer.render(scene, camera);

      if (!readySignaled) {
        readySignaled = true;
        onReadyRef.current?.();
      }
    };

    animate();

    const resize = () => {
      if (!mount.clientWidth || !mount.clientHeight) return;
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.fov = responsiveVerticalFov(camera.aspect, BASE_FOV);
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(mount);
    const visibility = () => {
      hidden = document.hidden;
      if (!hidden) clock.getDelta();
    };
    document.addEventListener("visibilitychange", visibility);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      renderer.domElement.removeEventListener("pointerdown", pointerDown);
      renderer.domElement.removeEventListener("pointermove", pointerMove);
      renderer.domElement.removeEventListener("pointerup", pointerUp);
      renderer.domElement.removeEventListener("pointercancel", pointerUp);
      renderer.domElement.removeEventListener("wheel", preventWheel);
      disposeObject(scene);
      renderer.renderLists.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [characterId]);

  return <div ref={mountRef} className="absolute inset-0" aria-label="해 질 녘 산장 도서관 3D 장면" />;
}
