import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { characters } from "@/components/characters";
import { ALL_CHARACTER_IDS, buildAnimal, buildDeskDecor, NPC_SEATS, npcIdsFor } from "@/components/three/builders";

describe("장면 등장 캐릭터 (D-011)", () => {
  it.each(ALL_CHARACTER_IDS)("내가 %s이면 나 1명 + 서로 다른 NPC 5명이고 아무도 중복되지 않는다", (player) => {
    const npcs = npcIdsFor(player);
    expect(npcs).toHaveLength(5);
    expect(npcs).not.toContain(player);
    const cast = [player, ...npcs];
    expect(new Set(cast).size).toBe(6);
    expect(cast.filter((id) => id === "white-fox")).toHaveLength(1);
  });

  it("NPC 좌석은 5개다", () => {
    expect(NPC_SEATS).toHaveLength(5);
  });

  it("buildAnimal은 사서 전용 인자·이름을 갖지 않는다", () => {
    expect(buildAnimal.length).toBe(1);
    expect(buildAnimal("white-fox").name).toBe("animal-white-fox");
  });
});

describe("책상 고정 장식 (D-012)", () => {
  it("기본 초록 스탠드만 있고 장착 소품은 없다", () => {
    const decor = buildDeskDecor();
    const meshes: THREE.Mesh[] = [];
    decor.traverse((object) => { if (object instanceof THREE.Mesh) meshes.push(object); });
    expect(meshes.map((m) => m.name).sort()).toEqual(["lamp-base", "lamp-pole", "lamp-shade"]);
    expect((meshes.find((m) => m.name === "lamp-base")!.material as THREE.MeshStandardMaterial).color.getHex()).toBe(0x245b43);
    expect(decor.children.filter((child) => child instanceof THREE.PointLight)).toHaveLength(1);
  });
});

describe("캐릭터 표시 이름 (D-017)", () => {
  it("새 이름 6개를 내부 ID 순서대로 표시한다", () => {
    expect(characters.map((c) => [c.id, c.name])).toEqual([
      ["beige-dog", "라떼"], ["dark-cat", "쿠키"], ["beanie-wolf", "후추"],
      ["cream-dog", "바닐라"], ["white-fox", "딸기"], ["cheese-cat", "망고"],
    ]);
  });
});
