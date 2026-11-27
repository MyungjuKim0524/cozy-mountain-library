import { describe, expect, it } from "vitest";
import { decideEntryFlow, studyActionOnConfirm } from "../flow";

const base = { kind: "first" as const, cycleStarted: false, is3dSupported: true, isLeader: true };

describe("decideEntryFlow", () => {
  it("최초 입장은 3인칭 입장 연출 후 확인 창을 띄운다", () => {
    expect(decideEntryFlow(base)).toEqual({ walkIn: true, promptStart: true, showThirdPerson: true });
  });

  it("움직임 줄이기면 연출 없이(건너뛰기 없이) 바로 확인 창을 띄운다", () => {
    expect(decideEntryFlow({ ...base, reducedMotion: true })).toEqual({ walkIn: false, promptStart: true, showThirdPerson: true });
  });

  it("움직임 줄이기가 꺼져 있으면 기존처럼 연출한다", () => {
    expect(decideEntryFlow({ ...base, reducedMotion: false })).toMatchObject({ walkIn: true });
  });

  it("움직임 줄이기와 3D 미지원이 겹쳐도 연출 없이 확인 창을 띄운다", () => {
    expect(decideEntryFlow({ ...base, reducedMotion: true, is3dSupported: false })).toEqual({ walkIn: false, promptStart: true, showThirdPerson: true });
  });

  it("움직임 줄이기 재입장(사이클 시작 전)도 연출 없이 확인 창을 띄운다", () => {
    expect(decideEntryFlow({ ...base, kind: "return", reducedMotion: true })).toEqual({ walkIn: false, promptStart: true, showThirdPerson: true });
  });

  it("3D 미지원이면 연출 없이 확인 창만 띄운다", () => {
    expect(decideEntryFlow({ ...base, is3dSupported: false })).toMatchObject({
      walkIn: false,
      promptStart: true,
    });
  });

  it("사이클 시작 전 재입장은 연출 없이 착석 상태로 확인 창을 띄운다", () => {
    expect(decideEntryFlow({ ...base, kind: "return" })).toEqual({
      walkIn: false,
      promptStart: true,
      showThirdPerson: true,
    });
  });

  it("사이클이 이미 시작된 재입장은 연출·확인 없이 저장된 시점으로 들어간다", () => {
    expect(decideEntryFlow({ ...base, kind: "return", cycleStarted: true })).toEqual({
      walkIn: false,
      promptStart: false,
      showThirdPerson: false,
    });
  });

  it("최초 입장이라도 사이클이 이미 돌고 있으면 확인하지 않는다", () => {
    expect(decideEntryFlow({ ...base, cycleStarted: true }).promptStart).toBe(false);
  });

  it("읽기 전용 탭은 연출과 확인 창을 띄우지 않는다", () => {
    expect(decideEntryFlow({ ...base, isLeader: false })).toEqual({
      walkIn: false,
      promptStart: false,
      showThirdPerson: false,
    });
  });
});

describe("studyActionOnConfirm", () => {
  it("정지 전(00:00:00)이면 시작, 정지 중이면 이어서, 실행 중이면 그대로", () => {
    expect(studyActionOnConfirm("idle")).toBe("start");
    expect(studyActionOnConfirm("paused")).toBe("resume");
    expect(studyActionOnConfirm("running")).toBe("none");
  });
});
