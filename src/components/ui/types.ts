import type {
  CharacterId,
  MusicId,
  CyclePhase,
  TodoItem,
} from "@/lib/storage/schema";

export type { CharacterId, CyclePhase };
export type MusicTrackId = MusicId;
export type Todo = TodoItem;

export type StudyTimerStatus = "idle" | "running" | "paused";

export type ViewMode = "first-person" | "third-person";

export type GuideStep = "stretch" | "neck" | "eyes";

export type GuideStatus = "running" | "done" | "stopped";
