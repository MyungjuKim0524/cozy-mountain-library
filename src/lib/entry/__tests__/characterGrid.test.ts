import { describe, expect, it } from "vitest";
import { isGridArrowKey, nextGridIndex } from "../characterGrid";

// 캐릭터 6종, 3열: [0 1 2] / [3 4 5]
describe("nextGridIndex", () => {
  it("좌우는 한 칸씩 움직이고 끝에서 반대쪽으로 돈다", () => {
    expect(nextGridIndex(1, "ArrowRight", 6, 3)).toBe(2);
    expect(nextGridIndex(5, "ArrowRight", 6, 3)).toBe(0);
    expect(nextGridIndex(0, "ArrowLeft", 6, 3)).toBe(5);
  });

  it("위아래는 같은 열의 다른 줄로 움직인다", () => {
    expect(nextGridIndex(1, "ArrowDown", 6, 3)).toBe(4);
    expect(nextGridIndex(4, "ArrowUp", 6, 3)).toBe(1);
    expect(nextGridIndex(5, "ArrowDown", 6, 3)).toBe(2);
    expect(nextGridIndex(0, "ArrowUp", 6, 3)).toBe(3);
  });

  it("마지막 줄이 덜 찼으면 칸이 있는 줄로 건너뛴다", () => {
    // 5개, 3열: [0 1 2] / [3 4]
    expect(nextGridIndex(2, "ArrowDown", 5, 3)).toBe(2);
    expect(nextGridIndex(1, "ArrowDown", 5, 3)).toBe(4);
  });

  it("아무것도 고르지 않았으면 첫 캐릭터를 고른다", () => {
    expect(nextGridIndex(-1, "ArrowDown", 6, 3)).toBe(0);
    expect(nextGridIndex(-1, "ArrowLeft", 6, 3)).toBe(0);
  });

  it("화살표 키만 이동 키로 본다", () => {
    expect(isGridArrowKey("ArrowUp")).toBe(true);
    expect(isGridArrowKey("Tab")).toBe(false);
  });
});
