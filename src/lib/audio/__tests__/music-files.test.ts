import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MUSIC_IDS } from "@/lib/storage/schema";

// 배경 음악 파일(D-069): 곡 목록의 모든 곡은 public/audio에 실제 파일이 있어야 한다.
const SOURCE = fs.readFileSync(path.resolve(__dirname, "../../../components/CozyLibraryExperience.tsx"), "utf8");

describe("배경 음악 음원 파일", () => {
  it.each(MUSIC_IDS)("%s 곡의 음원 경로가 있고 파일이 존재하며 5MB 미만이다", (id) => {
    const match = SOURCE.match(new RegExp(`${id}: "(/audio/[^"]+\.mp3)"`));
    expect(match).not.toBeNull();
    const file = path.resolve(__dirname, "../../../../public", match![1].slice(1));
    expect(fs.existsSync(file)).toBe(true);
    expect(fs.statSync(file).size).toBeLessThan(5 * 1024 * 1024);
  });
});
