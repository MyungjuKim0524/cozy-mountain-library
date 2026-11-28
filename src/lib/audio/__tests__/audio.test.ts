import { describe, expect, it } from "vitest";
import { DEFAULTS } from "@/lib/storage/schema";
import {
  resolveMusicSource,
  selectMusicTrack,
  setBellVolumeState,
  setMusicVolume,
  setRainEnabled,
  setRainVolume,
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

describe("소리 패널 상태 (D-068: 빗소리 + 배경 음악 하나 고르기)", () => {
  it("첫 상태는 빗소리 꺼짐(음량 30%), 배경 음악 끄기(음량 30%), 종소리 50%다(D-072)", () => {
    expect(DEFAULTS.sound()).toEqual({
      rain: { enabled: false, volume: 30 },
      music: { track: null, volume: 30 },
      bellVolume: 50,
    });
  });

  it("빗소리·배경 음악·종소리 음량을 서로 독립으로 조절하고, 빗소리는 음악 위에 겹쳐 켠다", () => {
    let sound = DEFAULTS.sound();
    sound = selectMusicTrack(sound, "lofi");
    sound = setMusicVolume(sound, 75);
    sound = setRainEnabled(sound, true);
    sound = setRainVolume(sound, 140);
    sound = setBellVolumeState(sound, 80);
    expect(sound).toEqual({
      rain: { enabled: true, volume: 100 },
      music: { track: "lofi", volume: 75 },
      bellVolume: 80,
    });
    sound = setRainEnabled(sound, false);
    expect(sound.rain.enabled).toBe(false);
    expect(sound.music.track).toBe("lofi");
  });

  it("배경 음악은 하나만 고르고, 다른 곡을 고르면 바뀐다. 끄기(null)나 없는 곡은 끄기다", () => {
    const on = selectMusicTrack(DEFAULTS.sound(), "lofi");
    expect(selectMusicTrack(on, "jazz").music.track).toBe("jazz");
    expect(selectMusicTrack(on, "acoustic").music.track).toBe("acoustic");
    expect(selectMusicTrack(on, null).music.track).toBeNull();
    expect(selectMusicTrack(on, "kpop" as never).music.track).toBeNull();
  });

  it("음원 파일 경로가 있으면 반환하고 비어 있으면 null이다", () => {
    expect(resolveMusicSource("lofi", { lofi: "/audio/lofi.mp3" })).toBe("/audio/lofi.mp3");
    expect(resolveMusicSource("lofi", { lofi: "   " })).toBeNull();
    expect(resolveMusicSource("lofi", {})).toBeNull();
  });
});
