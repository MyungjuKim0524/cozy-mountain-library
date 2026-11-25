"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DEFAULTS, type StudyState } from "@/lib/storage/schema";
import { getBrowserStorage, readEntry, writeEntry } from "@/lib/storage/store";
import { evaluateStudy, pauseStudy, resetStudy, startStudy } from "@/lib/timers/study";

export function useStudyTimer() {
  const [studyState, setStudyState] = useState<StudyState>(() => DEFAULTS.study());
  const [now, setNow] = useState<number>(() => Date.now());
  const stateRef = useRef<StudyState>(studyState);
  stateRef.current = studyState;

  const commit = useCallback((next: StudyState) => {
    stateRef.current = next;
    setStudyState(next);
    setNow(Date.now());
    writeEntry(getBrowserStorage("local"), "study", next);
  }, []);

  useEffect(() => {
    const stored = readEntry(getBrowserStorage("local"), "study");
    stateRef.current = stored;
    setStudyState(stored);
    setNow(Date.now());
  }, []);

  useEffect(() => {
    if (!studyState.running || studyState.anchorAt === null) {
      return;
    }

    const tick = () => setNow(Date.now());
    const id = window.setInterval(tick, 250);
    const onVisibility = () => {
      if (document.visibilityState === "visible") tick();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [studyState.running, studyState.anchorAt]);

  const evaluated = evaluateStudy(studyState, now);

  const start = useCallback(() => {
    commit(startStudy(stateRef.current, Date.now()));
  }, [commit]);

  const pause = useCallback(() => {
    commit(pauseStudy(stateRef.current, Date.now()));
  }, [commit]);

  const resume = useCallback(() => {
    commit(startStudy(stateRef.current, Date.now()));
  }, [commit]);

  const reset = useCallback(() => {
    commit(resetStudy());
  }, [commit]);

  return {
    elapsedSeconds: evaluated.elapsedSeconds,
    status: evaluated.status,
    start,
    pause,
    resume,
    reset,
  };
}
