import type { ReactNode } from "react";

export type StudyLayoutProps = {
  /** 화면 전체를 채우는 3D 도서관(또는 정지 이미지) */
  scene: ReactNode;
  cycleTimer: ReactNode;
  studyTimer: ReactNode;
  foldMenu: ReactNode;
  planner: ReactNode;
  /** 휴식 중 첫 제안 이후에만 전달 */
  letterIcon?: ReactNode;
  /** 편지지 가이드처럼 가운데에 놓이는 레이어 */
  centerLayer?: ReactNode;
  /** NPC 말풍선, 가이드 안내 문구 */
  bottomLayer?: ReactNode;
  /** 확인 UI·모달 */
  overlay?: ReactNode;
};

/**
 * S2~S5 공통 학습 화면.
 * 조작 UI는 위쪽 띠에 모으고, 가운데·아래는 3D와 말풍선에 비워 둔다.
 * 모든 레이어를 문서 흐름 안에 두어 화면 크기와 상관없이 서로 겹치지 않게 한다.
 *
 * 768px 미만: 1줄 [ · | 도서관 사이클 | 메모지+편지 ] / 2줄 [순공 시간+메뉴]
 * 768px 이상: 1줄 [순공 시간+메뉴 | 도서관 사이클 | 메모지+편지 ]
 */
export function StudyLayout({
  scene,
  cycleTimer,
  studyTimer,
  foldMenu,
  planner,
  letterIcon,
  centerLayer,
  bottomLayer,
  overlay,
}: StudyLayoutProps) {
  return (
    <main className="relative h-dvh overflow-hidden bg-inverse-surface">
      {scene}

      <div className="pointer-events-none relative z-10 flex h-full flex-col gap-space-sm overflow-y-auto p-margin-mobile md:gap-space-md md:p-space-md">
        <header className="grid shrink-0 grid-cols-[1fr_auto_1fr] items-start gap-x-space-sm gap-y-space-sm md:gap-x-space-md">
          <div className="col-span-3 row-start-2 flex flex-col items-start gap-2 md:col-span-1 md:col-start-1 md:row-start-1 [&>*]:pointer-events-auto">
            {studyTimer}
            {foldMenu}
          </div>
          <div className="col-start-2 row-start-1 [&>*]:pointer-events-auto">{cycleTimer}</div>
          <div className="col-start-3 row-start-1 flex flex-col items-end gap-2 [&>*]:pointer-events-auto">
            {planner}
            {letterIcon}
          </div>
        </header>

        <div className="flex min-h-0 flex-1 items-center justify-center [&>*]:pointer-events-auto">
          {centerLayer}
        </div>

        <div className="flex shrink-0 justify-center pb-1 [&>*]:pointer-events-auto">{bottomLayer}</div>
      </div>

      {overlay}
    </main>
  );
}
