import type {
  AmbientId,
  CharacterId,
  CyclePhase,
  TodoItem,
} from "@/lib/storage/schema";

export type { CharacterId, CyclePhase };
export type AmbientSoundId = AmbientId;
export type Todo = TodoItem;

export type StudyTimerStatus = "idle" | "running" | "paused";

export type ViewMode = "first-person" | "third-person";

export type AmbientSound = {
  id: AmbientSoundId;
  enabled: boolean;
  /** 0~100 */
  volume: number;
};

export type GuideStep = "stretch" | "neck" | "eyes";

export type GuideStatus = "running" | "done" | "stopped";
