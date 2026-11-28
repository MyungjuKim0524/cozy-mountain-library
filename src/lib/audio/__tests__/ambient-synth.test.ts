import { describe, expect, it } from "vitest";
import { fillPinkNoise } from "../ambientSynth";
import { MUSIC_IDS, STORAGE_PREFIX } from "@/lib/storage/schema";
import { readEntry, type StorageLike } from "@/lib/storage/store";

// 소리 패널 구조(D-068): 빗소리 하나 + 배경 음악 하나 고르기 + 종소리
function seeded(seed = 1) {
  let x = seed;
  return () => ((x = (x * 16807) % 2147483647) / 2147483647);
}
const rms = (a: Float32Array) => Math.sqrt(a.reduce((s, v) => s + v * v, 0) / a.length);

describe("빗소리 잡음 생성", () => {
  it("분홍 잡음은 -1~1 안에 있고 비어 있지 않다", () => {
    const a = fillPinkNoise(new Float32Array(44100), seeded(3));
    expect(Math.max(...a)).toBeLessThanOrEqual(1);
    expect(Math.min(...a)).toBeGreaterThanOrEqual(-1);
    expect(rms(a)).toBeGreaterThan(0.05);
  });
});

describe("소리 설정 읽기와 이전 설정 옮기기 (D-068)", () => {
  const storage = (sound: unknown): StorageLike => {
    const data = new Map([[`${STORAGE_PREFIX}:sound`, JSON.stringify(sound)]]);
    return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, String(v)), removeItem: (k) => void data.delete(k) };
  };

  it("배경 음악 곡 목록은 음원 파일이 있는 곡만 둔다(로파이·재즈·어쿠스틱, D-069)", () => {
    expect([...MUSIC_IDS]).toEqual(["lofi", "jazz", "acoustic"]);
  });

  it("저장된 곡 이름(재즈·어쿠스틱)을 그대로 읽는다", () => {
    for (const track of ["jazz", "acoustic"] as const) {
      const saved = { rain: { enabled: true, volume: 30 }, music: { track, volume: 45 }, bellVolume: 50 };
      expect(readEntry(storage(saved), "sound").music).toEqual({ track, volume: 45 });
    }
  });

  it("이전 환경음 4종 구조에서 빗소리와 로파이 설정만 옮겨 읽는다", () => {
    const old = { ambient: { wind: { enabled: true, volume: 70 }, rain: { enabled: true, volume: 40 }, stream: { enabled: true, volume: 20 }, lofi: { enabled: true, volume: 55 } }, bellVolume: 60 };
    expect(readEntry(storage(old), "sound")).toEqual({
      rain: { enabled: true, volume: 40 },
      music: { track: "lofi", volume: 55 },
      bellVolume: 60,
    });
  });

  it("이전 구조에서 로파이가 꺼져 있었으면 배경 음악은 끄기다", () => {
    const old = { ambient: { fire: { enabled: true, volume: 30 }, rain: { enabled: false, volume: 30 }, pencil: { enabled: false, volume: 30 }, lofi: { enabled: false, volume: 25 } }, bellVolume: 50 };
    expect(readEntry(storage(old), "sound").music).toEqual({ track: null, volume: 25 });
  });

  it("지금 없는 곡 이름이 저장돼 있으면 설정은 살리고 배경 음악만 끄기로 읽는다", () => {
    const saved = { rain: { enabled: false, volume: 10 }, music: { track: "christmas", volume: 70 }, bellVolume: 40 };
    expect(readEntry(storage(saved), "sound")).toEqual({ rain: { enabled: false, volume: 10 }, music: { track: null, volume: 70 }, bellVolume: 40 });
  });

  it("값이 깨져 있으면 기본값을 쓴다", () => {
    const broken = { rain: { enabled: "yes", volume: 10 }, music: { track: null, volume: 30 }, bellVolume: 50 };
    expect(readEntry(storage(broken), "sound")).toEqual({ rain: { enabled: false, volume: 30 }, music: { track: null, volume: 30 }, bellVolume: 50 });
  });
});
