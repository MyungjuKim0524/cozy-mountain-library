import { characters } from "@/components/characters";
import { CYCLE_LIMITS, TODO_MAX_LENGTH } from "@/lib/storage/schema";
import type { GuideStep, MusicTrackId } from "./types";

export const SERVICE_NAME = "Cozy Mountain Library";

export const CHARACTERS = characters;

export { CYCLE_LIMITS, TODO_MAX_LENGTH };

/** 소리 패널(D-068): 빗소리 하나 + 배경 음악 하나 고르기 + 종소리 */
export const RAIN_LABEL = "빗소리";
export const MUSIC_LABEL = "배경 음악";
export const MUSIC_OFF_LABEL = "끄기";
export const MUSIC_LABELS: Record<MusicTrackId, string> = {
  lofi: "로파이",
  jazz: "재즈",
  acoustic: "어쿠스틱",
};

export const BELL_LABEL = "종소리";

export const LOADING_TEXT = "도서관 불을 켜는 중…";

export const NO_3D_NOTICE =
  "이 기기에서는 3D 도서관을 볼 수 없어서 친구들의 움직임은 보이지 않아요. 타이머와 플래너는 그대로 쓸 수 있어요.";

export const PLANNER_EMPTY_TEXT = "오늘의 할 일을 추가해보세요!";

export const CONFIRM_COPY = {
  addTodo: { message: "이 할 일을 추가할까요?", confirmLabel: "추가" },
  deleteTodo: { message: "이 할 일을 삭제할까요?", confirmLabel: "삭제" },
  resetStudy: {
    message: "나의 순공 시간을 00:00:00으로 되돌릴까요?",
    confirmLabel: "초기화",
  },
  startCycle: {
    message: "도서관 사이클을 시작할까요?",
    confirmLabel: "네",
    cancelLabel: "아니요",
  },
  resumeCycle: {
    message: "도서관 사이클을 켤까요?",
    confirmLabel: "네",
    cancelLabel: "아니요",
  },
  startStudy: {
    message: "순공 타이머는 아직 꺼져 있어요. 같이 켤까요?",
    confirmLabel: "켜기",
    cancelLabel: "괜찮아요",
  },
  changeCharacter: {
    message: "캐릭터를 변경할까요? 현재 타이머와 할 일은 그대로 유지돼요.",
    confirmLabel: "변경하기",
  },
  cancelLabel: "취소",
} as const;

export const OFFER_LINE = "아 - 뻐근하다. 내가 스트레칭 하는 법 알려줄까?";
export const OFFER_ACCEPT = "응, 알려줘";
export const OFFER_DECLINE = "괜찮아";
export const OFFER_DECLINED_LINE = "오케이. 그럼 푹 쉬어!";

export const LETTER_ICON_LABEL = "NPC와 1분 스트레칭 하기";
export const letterConfirmMessage = (npcName: string) =>
  `${npcName}가 스트레칭 하는 법을 쪽지로 남겨줬어요, 확인해보시겠어요?`;
export const LETTER_CONFIRM_YES = "네";
export const LETTER_CONFIRM_NO = "괜찮아요";

export const GUIDE_TOTAL_SECONDS = 60;
/** 각 동작 시간(초)은 `src/lib/npc/guide.ts`의 GUIDE_STEP_SECONDS(20초)와 같아야 한다(테스트로 확인). */
export const GUIDE_STEPS: ReadonlyArray<{
  id: GuideStep;
  action: string;
  line: string;
  seconds: number;
}> = [
  { id: "stretch", action: "기지개", line: "두 팔 위로 쭉! 숨은 천천히. 좋아!", seconds: 20 },
  {
    id: "neck",
    action: "고개 좌우로 기울이기",
    line: "이번엔 목. 왼쪽, 오른쪽. 천천히 - 어깨 힘 빼고!",
    seconds: 20,
  },
  {
    id: "eyes",
    action: "창밖 보며 천천히 눈 깜빡이기",
    line: "화면 말고 창밖. 먼 데 보면서 눈 깜빡 - 깜빡!",
    seconds: 20,
  },
];
/** 편지지 동작 뒤에 붙는 시간 표기, 예: `(20s)` */
export const guideStepDuration = (seconds: number) => `(${seconds}s)`;
export const GUIDE_DONE_LINE = "끝! 잘했어. 남은 휴식도 푹 쉬어!";
export const GUIDE_STOPPED_LINE = "오케이, 여기까지! 쉬다 와.";
export const GUIDE_STOP_LABEL = "그만하기";
export const LETTER_GREETING = "휴식 시간이네! 이대로 따라 해 봐.";
