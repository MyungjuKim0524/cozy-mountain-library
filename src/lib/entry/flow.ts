/**
 * 입장 흐름 결정(V2-P5-T03, D-038).
 * 입장 연출(3인칭 걸어 들어오기)과 "도서관 사이클을 시작할까요?" 확인 창을 띄울지 정한다.
 */

import type { StudyTimerStatus } from "@/components/ui/types";

export type EntryKind = "first" | "return";

export interface EntryFlowInput {
  /** first = 캐릭터를 고르고 `입장하기`, return = `재입장하기` */
  kind: EntryKind;
  /** 도서관 사이클이 이미 시작됐는지(실행 중이거나 정지 중) */
  cycleStarted: boolean;
  is3dSupported: boolean;
  /** 다중 탭에서 이 탭이 활성 실행 탭인지(D-036) */
  isLeader: boolean;
  /** 움직임 줄이기 설정(`prefers-reduced-motion: reduce`). 켜져 있으면 입장 연출을 하지 않는다(D-038). */
  reducedMotion?: boolean;
}

export interface EntryFlow {
  /** 3인칭에서 출입문으로 걸어 들어오는 연출을 재생할지 */
  walkIn: boolean;
  /** 연출 후(또는 바로) 사이클 시작 확인 창을 띄울지 */
  promptStart: boolean;
  /** 저장된 시점과 관계없이 3인칭으로 보여줄지(저장하지 않음) */
  showThirdPerson: boolean;
}

const NONE: EntryFlow = { walkIn: false, promptStart: false, showThirdPerson: false };

export function decideEntryFlow(input: EntryFlowInput): EntryFlow {
  // 읽기 전용 탭과 이미 사이클이 돌고 있는 재입장은 기존처럼 저장된 시점으로 바로 들어간다.
  if (!input.isLeader || input.cycleStarted) return NONE;

  if (input.kind === "first") {
    // 3D 미지원이거나 움직임 줄이기면 연출 없이 바로 확인 창을 띄운다(`건너뛰기`도 그리지 않음).
    return { walkIn: input.is3dSupported && !input.reducedMotion, promptStart: true, showThirdPerson: true };
  }

  // 사이클 시작 전 재입장: 연출 없이 착석 상태로 확인 창을 다시 띄운다.
  return { walkIn: false, promptStart: true, showThirdPerson: true };
}

/** 확인 창 `네`에서 나의 순공 시간을 어떻게 할지: 정지 상태면 이어서, 실행 중이면 그대로 */
export function studyActionOnConfirm(status: StudyTimerStatus): "start" | "resume" | "none" {
  if (status === "idle") return "start";
  if (status === "paused") return "resume";
  return "none";
}
