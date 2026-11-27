/**
 * 입장 화면 캐릭터 격자(3열)의 화살표 키 이동.
 * 좌우는 한 칸씩, 위아래는 같은 열의 이전·다음 줄로 움직인다. 끝에 닿으면 반대쪽으로 돌아간다.
 * 아직 아무것도 고르지 않았으면(-1) 어느 화살표든 첫 캐릭터를 고른다.
 */
export type GridArrowKey = "ArrowLeft" | "ArrowRight" | "ArrowUp" | "ArrowDown";

export function isGridArrowKey(key: string): key is GridArrowKey {
  return key === "ArrowLeft" || key === "ArrowRight" || key === "ArrowUp" || key === "ArrowDown";
}

export function nextGridIndex(current: number, key: GridArrowKey, count: number, columns: number): number {
  if (count <= 0) return -1;
  if (current < 0 || current >= count) return 0;

  if (key === "ArrowLeft" || key === "ArrowRight") {
    const delta = key === "ArrowRight" ? 1 : -1;
    return (current + delta + count) % count;
  }

  const rows = Math.ceil(count / columns);
  const column = current % columns;
  const delta = key === "ArrowDown" ? 1 : -1;
  let row = Math.floor(current / columns);
  // 마지막 줄이 덜 찬 경우 그 열에 칸이 있는 줄이 나올 때까지 넘긴다.
  for (let step = 0; step < rows; step++) {
    row = (row + delta + rows) % rows;
    const index = row * columns + column;
    if (index < count) return index;
  }
  return current;
}
