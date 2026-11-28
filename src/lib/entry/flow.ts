/**
 * 입장 흐름 결정(V2-P5-T03, D-038).
 * 입장 연출(3인칭 걸어 들어오기)과 "도서관 사이클을 시작할까요?" 확인 창을 띄울지 정한다.
 */

import type { StudyTimerStatus } from "@/components/ui/types";
import type { CyclePhase } from "@/lib/storage/schema";

export type EntryKind = "first" | "return";

export interface EntryFlowInput {
  /** first = 캐릭터를 고르고 `입장하기`, return = `재입장하기` */
  kind: EntryKind;
  /** 도서관 사이클이 이미 시작됐는지(실행 중이거나 정지 중) */
  cycleStarted: boolean;
  /** 시작된 사이클이 정지 상태인지. 창을 닫았다 열면 정지 상태로 돌아온다(D-070). */
  cyclePaused?: boolean;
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
  /** 정지된 사이클을 "도서관 사이클을 켤까요?"로 다시 켤지 물을지(D-070) */
  promptResume: boolean;
  /** 저장된 시점과 관계없이 3인칭으로 보여줄지(저장하지 않음) */
  showThirdPerson: boolean;
}

const NONE: EntryFlow = { walkIn: false, promptStart: false, promptResume: false, showThirdPerson: false };

export function decideEntryFlow(input: EntryFlowInput): EntryFlow {
  // 읽기 전용 탭은 묻지 않고 저장된 시점으로 바로 들어간다.
  if (!input.isLeader) return NONE;
  // 이미 시작한 사이클: 저장된 시점으로 들어가고, 정지 중이면 다시 켤지 묻는다(D-070).
  if (input.cycleStarted) return { ...NONE, promptResume: Boolean(input.cyclePaused) };

  if (input.kind === "first") {
    // 3D 미지원이거나 움직임 줄이기면 연출 없이 바로 확인 창을 띄운다(`건너뛰기`도 그리지 않음).
    return { walkIn: input.is3dSupported && !input.reducedMotion, promptStart: true, promptResume: false, showThirdPerson: true };
  }

  // 사이클 시작 전 재입장: 연출 없이 착석 상태로 확인 창을 다시 띄운다.
  return { walkIn: false, promptStart: true, promptResume: false, showThirdPerson: true };
}

/** 확인 창 `네`에서 나의 순공 시간을 어떻게 할지: 정지 상태면 이어서, 실행 중이면 그대로 */
export function studyActionOnConfirm(status: StudyTimerStatus): "start" | "resume" | "none" {
  if (status === "idle") return "start";
  if (status === "paused") return "resume";
  return "none";
}

/**
 * 도서관 사이클의 집중이 시작될 때(`시작` 버튼 또는 휴식 → 집중 전환) 순공 타이머가 꺼져 있으면
 * "순공 타이머도 켤까요?" 확인 창을 띄운다(D-066). 읽기 전용 탭과 휴식 시작에서는 묻지 않는다.
 */
export function shouldPromptStudyStart(input: {
  isLeader: boolean;
  phase: CyclePhase;
  studyStatus: StudyTimerStatus;
}): boolean {
  return input.isLeader && input.phase === "focus" && input.studyStatus !== "running";
}
