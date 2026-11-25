import { ActionButton } from "./ActionButton";
import { GUIDE_DONE_LINE, GUIDE_STEPS, GUIDE_STOP_LABEL, GUIDE_STOPPED_LINE } from "./copy";
import { GuideProgress } from "./GuideProgress";
import { NpcBubble } from "./NpcBubble";
import type { GuideStatus, GuideStep } from "./types";

export type BubbleGuideProps = {
  npcName: string;
  step: GuideStep;
  status: GuideStatus;
  remainingSeconds: number;
  onStop: () => void;
};

export function BubbleGuide({ npcName, step, status, remainingSeconds, onStop }: BubbleGuideProps) {
  if (status === "done") return <NpcBubble npcName={npcName} lines={[GUIDE_DONE_LINE]} />;
  if (status === "stopped") return <NpcBubble npcName={npcName} lines={[GUIDE_STOPPED_LINE]} />;

  const current = GUIDE_STEPS.find((item) => item.id === step) ?? GUIDE_STEPS[0];

  return (
    <NpcBubble
      npcName={npcName}
      lines={[current.line]}
      footer={
        <div className="mt-3 flex items-end gap-3 text-left">
          <GuideProgress remainingSeconds={remainingSeconds} />
          <ActionButton tone="ghost-paper" onClick={onStop}>
            {GUIDE_STOP_LABEL}
          </ActionButton>
        </div>
      }
    />
  );
}
