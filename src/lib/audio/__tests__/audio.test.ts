import { describe, expect, it } from "vitest";
import { DEFAULTS } from "@/lib/storage/schema";
import {
  resolveTrackSource,
  setAmbientTrackVolume,
  setBellVolumeState,
  toggleAmbientTrack,
  toAmbientList,
} from "../asmr";
import {
  BELL_DURATION_SECONDS,
  clampVolumePercent,
  shouldPlayTransitionBell,
} from "../bell";

describe("종소리 재생 규칙 (V2-P2-T03)", () => {
  it("종소리 길이는 3~4초 범위(3.4초)이고 음량을 0~100으로 제한한다", () => {
    expect(BELL_DURATION_SECONDS).toBeGreaterThanOrEqual(3);
    expect(BELL_DURATION_SECONDS).toBeLessThanOrEqual(4);
    expect(clampVolumePercent(-10)).toBe(0);
    expect(clampVolumePercent(150)).toBe(100);
    expect(clampVolumePercent(50.4)).toBe(50);
  });

  it("단계 전환 1회에 1회만 울리고, 복구 시나 오래 지난 전환은 소급 재생하지 않는다", () => {
    const anchor = 1_000_000;

    // 실시간 전환
    expect(
      shouldPlayTransitionBell({
        lastPlayedAnchorAt: null,
        currentAnchorAt: anchor,
        now: anchor + 200,
        isRecovery: false,
      }),
    ).toBe(true);

    // 같은 anchorAt 중복 호출 차단
    expect(
      shouldPlayTransitionBell({
        lastPlayedAnchorAt: anchor,
        currentAnchorAt: anchor,
        now: anchor + 400,
        isRecovery: false,
      }),
    ).toBe(false);

    // 마운트 복구 시 차단
    expect(
      shouldPlayTransitionBell({
        lastPlayedAnchorAt: null,
        currentAnchorAt: anchor,
        now: anchor + 200,
        isRecovery: true,
      }),
    ).toBe(false);

    // 자리를 비운 사이 오래전에 지난 단계는 소급 재생하지 않음
    expect(
      shouldPlayTransitionBell({
        lastPlayedAnchorAt: null,
        currentAnchorAt: anchor,
        now: anchor + 60_000,
        isRecovery: false,
      }),
    ).toBe(false);
  });
});

describe("ASMR 믹서 상태 및 음원 폴백 (V2-P2-T05)", () => {
  it("첫 상태는 장작만 켜짐(30%), 나머지 꺼짐, 종소리 50%다", () => {
    const sound = DEFAULTS.sound();
    expect(sound.ambient.fire).toEqual({ enabled: true, volume: 30 });
    expect(sound.ambient.rain).toEqual({ enabled: false, volume: 30 });
    expect(sound.ambient.pencil).toEqual({ enabled: false, volume: 30 });
    expect(sound.ambient.lofi).toEqual({ enabled: false, volume: 30 });
    expect(sound.bellVolume).toBe(50);
  });

  it("4종 각각의 켜기/끄기와 음량, 종소리 음량을 독립 조절한다", () => {
    let sound = DEFAULTS.sound();
    sound = toggleAmbientTrack(sound, "rain", true);
    sound = setAmbientTrackVolume(sound, "rain", 75);
    sound = setBellVolumeState(sound, 80);

    const list = toAmbientList(sound);
    expect(list.find((t) => t.id === "rain")).toEqual({
      id: "rain",
      enabled: true,
      volume: 75,
    });
    expect(list.find((t) => t.id === "fire")).toEqual({
      id: "fire",
      enabled: true,
      volume: 30,
    });
    expect(sound.bellVolume).toBe(80);
  });

  it("음원 파일 경로가 있으면 반환하고 없으면 null(합성음 폴백)을 반환한다", () => {
    expect(resolveTrackSource("fire", { fire: "/audio/fire.mp3" })).toBe("/audio/fire.mp3");
    expect(resolveTrackSource("rain", { fire: "/audio/fire.mp3" })).toBeNull();
    expect(resolveTrackSource("lofi", { lofi: "   " })).toBeNull();
  });
});
