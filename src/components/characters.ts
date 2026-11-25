import type { CharacterId } from "@/lib/storage/schema";

/** 캐릭터 선택 UI 목록. 표시 이름은 D-017, 내부 ID는 그대로 둔다. `position`은 `study-friends.png` 스프라이트 위치다. */
export const characters: readonly { id: CharacterId; name: string; position: string }[] = [
  { id: "beige-dog", name: "라떼", position: "12% 12%" }, { id: "dark-cat", name: "쿠키", position: "50% 12%" },
  { id: "beanie-wolf", name: "후추", position: "88% 12%" }, { id: "cream-dog", name: "바닐라", position: "12% 88%" },
  { id: "white-fox", name: "딸기", position: "50% 88%" }, { id: "cheese-cat", name: "망고", position: "88% 88%" },
];
