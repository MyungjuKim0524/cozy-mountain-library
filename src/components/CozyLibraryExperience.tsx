"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import type { CameraView } from "@/components/three/LibraryCanvas";
import { BubbleGuide } from "@/components/ui/BubbleGuide";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { CONFIRM_COPY, OFFER_ACCEPT, OFFER_DECLINE, OFFER_LINE } from "@/components/ui/copy";
import { CycleSettingsModal } from "@/components/ui/CycleSettingsModal";
import { CycleTimer } from "@/components/ui/CycleTimer";
import { EntryScreen } from "@/components/ui/EntryScreen";
import { FoldMenu } from "@/components/ui/FoldMenu";
import { LetterConfirmPopup } from "@/components/ui/LetterConfirmPopup";
import { LetterGuide } from "@/components/ui/LetterGuide";
import { LetterIcon } from "@/components/ui/LetterIcon";
import { LibraryScenePlaceholder } from "@/components/ui/LibraryScenePlaceholder";
import { NpcBubble } from "@/components/ui/NpcBubble";
import { PlannerMemo } from "@/components/ui/PlannerMemo";
import { StudyLayout } from "@/components/ui/StudyLayout";
import { StudyTimer } from "@/components/ui/StudyTimer";
import type { ViewMode } from "@/components/ui/types";
import { useAsmrAudio } from "@/hooks/useAsmrAudio";
import { useCharacterChoice } from "@/hooks/useCharacterChoice";
import { useReentryFreeze } from "@/hooks/useReentryFreeze";
import { useLibraryCycle } from "@/hooks/useLibraryCycle";
import { useNpcInteractions } from "@/hooks/useNpcInteractions";
import { usePlannerTodos } from "@/hooks/usePlannerTodos";
import { useStudyTimer } from "@/hooks/useStudyTimer";
import { useTabLeader } from "@/hooks/useTabLeader";
import { decideEntryFlow, shouldPromptStudyStart, studyActionOnConfirm } from "@/lib/entry/flow";
import type { CharacterId, MusicId } from "@/lib/storage/schema";
import { getBrowserStorage, readEntry, writeEntry } from "@/lib/storage/store";
import { isWebGLSupported } from "@/lib/three/webgl";

/**
 * 배경 음악 음원(D-068). 하나만 골라 반복 재생하고, 고를 때만 파일을 받는다.
 * 세 곡 모두 Google 생성형 AI(제미나이)로 만든 가사 없는 연주곡이다(D-059, D-069). 파일에 C2PA 출처 정보와 SynthID 워터마크가 들어 있다.
 */
const MUSIC_SOURCES: Record<MusicId, string> = {
  lofi: "/audio/lofi-autumn-in-the-corner-booth.mp3",
  jazz: "/audio/jazz-snow-on-the-cafe-glass.mp3",
  acoustic: "/audio/acoustic-before-the-light-returns.mp3",
};
/** 집중·휴식 종료 종소리: 제미나이로 만든 음원 "Playground Clockwork"의 앞 10초(D-061). */
const BELL_SOURCE = "/audio/bell-playground-clockwork-10s.mp3";

const LibraryCanvas = dynamic(() => import("@/components/three/LibraryCanvas"), {
  ssr: false,
});

type ConfirmState =
  | { kind: "add-todo"; text: string }
  | { kind: "delete-todo"; id: string; text: string }
  | { kind: "reset-study" }
  | { kind: "change-character" }
  | null;

const FALLBACK_CHARACTER: CharacterId = "beige-dog";

export default function CozyLibraryExperience() {
  const [is3dSupported, setIs3dSupported] = useState(true);
  const [sceneReady, setSceneReady] = useState(false);
  const [entered, setEntered] = useState(false);
  const [changingCharacter, setChangingCharacter] = useState(false);
  const [pendingEntry, setPendingEntry] = useState<"first" | "return" | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("first-person");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmState>(null);
  /** 3인칭 입장 연출 재생 중(V2-P5-T02) */
  const [walkingIn, setWalkingIn] = useState(false);
  /** "도서관 사이클을 시작할까요?" 확인 창(V2-P5-T03, D-038) */
  const [startPrompt, setStartPrompt] = useState(false);
  /** 집중이 시작됐는데 순공 타이머가 꺼져 있을 때 "순공 타이머도 켤까요?" 확인 창(D-066) */
  const [studyPrompt, setStudyPrompt] = useState(false);
  /** 재입장 때 정지된 사이클을 "도서관 사이클을 켤까요?"로 묻는 창(D-070) */
  const [resumePrompt, setResumePrompt] = useState(false);

  // 창을 닫았다 다시 열면 두 타이머를 마지막 활동 시각에 멈춘다. 타이머·탭 훅보다 먼저 둔다(D-070).
  useReentryFreeze();
  const { isLeader } = useTabLeader();
  const audio = useAsmrAudio({ musicSources: MUSIC_SOURCES, bellSource: BELL_SOURCE });
  const character = useCharacterChoice();
  const study = useStudyTimer();
  const planner = usePlannerTodos();

  const cycle = useLibraryCycle({
    autoStart: false,
    isActiveTab: isLeader,
    onPhaseTransition: (nextPhase, { bell }) => {
      if (!isLeader) return 0;
      // 순공 확인은 종소리와 관계없이, 늦게 알아챈 집중 전환에도 묻는다(D-066, V2-P9-T15).
      if (shouldPromptStudyStart({ isLeader, phase: nextPhase, studyStatus: study.status })) {
        setStudyPrompt(true);
      }
      // 실시간 전환에서만 종소리를 울리고, 울린 길이만큼 다음 단계 시작을 미룬다(D-066).
      return bell ? audio.playBell() : 0;
    },
  });

  const activeCharacterId: CharacterId =
    character.savedCharacterId ?? character.selectedCharacterId ?? FALLBACK_CHARACTER;

  const breakId =
    cycle.phase === "break" && cycle.phaseAnchorAt !== null
      ? String(cycle.phaseAnchorAt)
      : null;

  const npc = useNpcInteractions({
    entered,
    phase: cycle.phase,
    isCycleRunning: cycle.isRunning,
    characterId: activeCharacterId,
    breakId,
    breakRemainingSeconds: cycle.remainingSeconds,
    hasBlockingPopup: Boolean(confirm || settingsOpen || startPrompt || resumePrompt || studyPrompt || walkingIn),
    isActiveTab: isLeader,
  });

  useEffect(() => {
    const supported = isWebGLSupported();
    setIs3dSupported(supported);
    if (!supported) {
      setSceneReady(true);
    }
    setViewMode(readEntry(getBrowserStorage("local"), "view"));
  }, []);

  const handleViewModeChange = useCallback(
    (next: ViewMode) => {
      setViewMode(next);
      if (isLeader) {
        writeEntry(getBrowserStorage("local"), "view", next);
      }
    },
    [isLeader],
  );

  // 사용자가 순공 타이머를 직접 켜면 확인 창은 더 필요 없다.
  useEffect(() => {
    if (study.status === "running") setStudyPrompt(false);
  }, [study.status]);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  useEffect(() => {
    if (!pendingEntry || !sceneReady) return;
    const flow = decideEntryFlow({
      kind: pendingEntry,
      cycleStarted: cycle.started,
      cyclePaused: cycle.started && !cycle.isRunning,
      is3dSupported,
      isLeader,
      // 입장 시점(클라이언트)에 읽는다. 이 효과는 서버 렌더링 중에는 실행되지 않는다.
      reducedMotion: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false,
    });
    setEntered(true);
    // 입장 때 3인칭으로 보여주는 것은 사용자의 시점 선택이 아니므로 저장하지 않는다(D-038).
    if (flow.showThirdPerson) setViewMode("third-person");
    setWalkingIn(flow.walkIn);
    setStartPrompt(flow.promptStart && !flow.walkIn);
    setResumePrompt(flow.promptResume);
    // 사이클이 돌고 있는 재입장(다른 탭이 열려 있던 경우 등)은 바로 환경음을 이어서 재생한다.
    if (cycle.isRunning && isLeader) audio.startAmbient();
    setPendingEntry(null);
  }, [pendingEntry, sceneReady, cycle, is3dSupported, isLeader, audio]);

  /** 입장 연출이 끝나거나 `건너뛰기`를 누르면 착석 후 시작 확인 창을 띄운다. */
  const handleEntranceDone = useCallback(() => {
    setWalkingIn(false);
    setStartPrompt(true);
  }, []);

  /** 도서관 사이클 시작: 집중부터 실행, 1인칭 전환, 저장된 설정대로 환경음 재생(D-038) */
  const startCycleSession = useCallback(
    (withStudy: boolean) => {
      if (!isLeader) return;
      cycle.start();
      audio.startAmbient();
      handleViewModeChange("first-person");
      if (withStudy) {
        const action = studyActionOnConfirm(study.status);
        if (action === "start") study.start();
        else if (action === "resume") study.resume();
      }
    },
    [audio, cycle, handleViewModeChange, isLeader, study],
  );

  /** 사이클 시작 전 대기 상태에서 순공 타이머를 시작하면 1인칭으로 전환한다(D-038). */
  const switchToDeskIfWaiting = useCallback(() => {
    if (!cycle.started) handleViewModeChange("first-person");
  }, [cycle.started, handleViewModeChange]);

  const handleEnter = useCallback(() => {
    if (!character.selectedCharacterId) return;
    if (isLeader) {
      audio.initialize();
      character.confirmEntry(character.selectedCharacterId);
    }
    setPendingEntry("first");
  }, [audio, character, isLeader]);

  const handleReenter = useCallback(() => {
    if (isLeader) {
      audio.initialize();
    }
    setPendingEntry("return");
  }, [audio, isLeader]);

  const cameraView: CameraView = viewMode === "first-person" ? "first" : "third";

  const backgroundScene = is3dSupported ? (
    <LibraryCanvas
      view={cameraView}
      phase={entered && cycle.started ? cycle.phase : "idle"}
      characterId={activeCharacterId}
      visitorNpc={entered ? npc.visitorNpc : null}
      visitorMode={entered ? npc.visitorMode : null}
      guideStep={entered ? npc.guideStep : null}
      stretchFocus={entered && npc.visitorMode === "guide"}
      entering={entered && walkingIn}
      onEntranceDone={handleEntranceDone}
      onReady={handleSceneReady}
    />
  ) : (
    <LibraryScenePlaceholder variant="still" />
  );

  if (!entered || changingCharacter) {
    const entryMode = changingCharacter
      ? "change"
      : pendingEntry !== null && !sceneReady
        ? "loading"
        : character.hasSavedCharacter
          ? "return"
          : "first";

    return (
      <EntryScreen
        mode={entryMode}
        selectedCharacterId={character.selectedCharacterId}
        is3dSupported={is3dSupported}
        scene={backgroundScene}
        onSelectCharacter={character.setSelectedCharacterId}
        onEnter={() => {
          if (changingCharacter) {
            if (!character.selectedCharacterId) return;
            if (isLeader) {
              character.confirmEntry(character.selectedCharacterId);
            }
            setChangingCharacter(false);
            return;
          }
          handleEnter();
        }}
        onReenter={handleReenter}
        onCancelChange={
          changingCharacter
            ? () => {
                character.setSelectedCharacterId(character.savedCharacterId);
                setChangingCharacter(false);
              }
            : undefined
        }
      />
    );
  }

  let centerLayer = undefined;
  if (npc.activeGuide?.mode === "letter") {
    centerLayer = (
      <LetterGuide
        npcName={npc.activeGuide.npcName}
        step={npc.activeGuide.step}
        status={npc.activeGuide.status}
        remainingSeconds={npc.activeGuide.remainingSeconds}
        onStop={npc.stopGuide}
      />
    );
  }

  let bottomLayer = undefined;
  if (walkingIn) {
    bottomLayer = (
      <button
        type="button"
        onClick={handleEntranceDone}
        className="layer-glass relative rounded-full px-4 py-2 text-xs font-semibold text-on-surface before:absolute before:inset-x-0 before:-inset-y-1.5 before:content-['']"
      >
        건너뛰기
      </button>
    );
  } else if (!isLeader) {
    bottomLayer = (
      <div
        role="status"
        aria-live="polite"
        className="layer-glass rounded-md px-4 py-2.5 text-center text-xs font-medium text-on-surface"
      >
        다른 탭에서 실행 중입니다. 이 탭은 읽기 전용 상태로 표시됩니다.
      </div>
    );
  } else if (npc.offerNpcName) {
    bottomLayer = (
      <NpcBubble
        npcName={npc.offerNpcName}
        lines={[OFFER_LINE]}
        actions={[
          { label: OFFER_ACCEPT, onClick: npc.acceptOffer, primary: true },
          { label: OFFER_DECLINE, onClick: npc.declineOffer },
        ]}
      />
    );
  } else if (npc.declinedBubble) {
    bottomLayer = (
      <NpcBubble npcName={npc.declinedBubble.npcName} lines={[npc.declinedBubble.line]} />
    );
  } else if (npc.activeGuide?.mode === "bubble") {
    bottomLayer = (
      <BubbleGuide
        npcName={npc.activeGuide.npcName}
        step={npc.activeGuide.step}
        status={npc.activeGuide.status}
        remainingSeconds={npc.activeGuide.remainingSeconds}
        onStop={npc.stopGuide}
      />
    );
  } else if (npc.activeCheer) {
    bottomLayer = (
      <NpcBubble
        npcName={npc.activeCheer.npcName}
        lines={[npc.activeCheer.line]}
        onDismiss={npc.dismissCheer}
      />
    );
  }

  /** 재입장 사이클 확인 뒤 순공 타이머가 꺼져 있으면 순공도 켤지 묻는다(D-070). */
  const closeResumePrompt = (resume: boolean) => {
    setResumePrompt(false);
    if (resume && isLeader) {
      cycle.resume();
      audio.startAmbient();
    }
    if (isLeader && study.status !== "running") setStudyPrompt(true);
  };

  let overlay = undefined;
  if (resumePrompt) {
    overlay = (
      <ConfirmDialog
        message={CONFIRM_COPY.resumeCycle.message}
        confirmLabel={CONFIRM_COPY.resumeCycle.confirmLabel}
        cancelLabel={CONFIRM_COPY.resumeCycle.cancelLabel}
        onConfirm={() => closeResumePrompt(true)}
        onCancel={() => closeResumePrompt(false)}
      />
    );
  } else if (startPrompt) {
    overlay = (
      <ConfirmDialog
        message={CONFIRM_COPY.startCycle.message}
        confirmLabel={CONFIRM_COPY.startCycle.confirmLabel}
        cancelLabel={CONFIRM_COPY.startCycle.cancelLabel}
        onConfirm={() => {
          setStartPrompt(false);
          startCycleSession(true);
        }}
        onCancel={() => setStartPrompt(false)}
      />
    );
  } else if (confirm) {
    const copy =
      confirm.kind === "add-todo"
        ? CONFIRM_COPY.addTodo
        : confirm.kind === "delete-todo"
          ? CONFIRM_COPY.deleteTodo
          : confirm.kind === "change-character"
            ? CONFIRM_COPY.changeCharacter
            : CONFIRM_COPY.resetStudy;

    overlay = (
      <ConfirmDialog
        message={copy.message}
        detail={"text" in confirm ? confirm.text : undefined}
        confirmLabel={copy.confirmLabel}
        confirmTone={
          confirm.kind === "delete-todo" || confirm.kind === "reset-study" ? "danger" : "primary"
        }
        onConfirm={() => {
          if (confirm.kind === "add-todo") planner.addTodo(confirm.text);
          else if (confirm.kind === "delete-todo") planner.removeTodo(confirm.id);
          else if (confirm.kind === "change-character") {
            character.setSelectedCharacterId(activeCharacterId);
            setChangingCharacter(true);
          } else study.reset();
          setConfirm(null);
        }}
        onCancel={() => setConfirm(null)}
      />
    );
  } else if (npc.letterConfirmNpcName) {
    overlay = (
      <LetterConfirmPopup
        npcName={npc.letterConfirmNpcName}
        onAccept={() => npc.confirmLetter(true)}
        onDecline={() => npc.confirmLetter(false)}
      />
    );
  } else if (settingsOpen) {
    overlay = (
      <CycleSettingsModal
        focusMinutes={cycle.focusMinutes}
        breakMinutes={cycle.breakMinutes}
        onSave={(values) => {
          cycle.updateSettings(values);
          setSettingsOpen(false);
        }}
        onClose={() => setSettingsOpen(false)}
      />
    );
  } else if (studyPrompt) {
    overlay = (
      <ConfirmDialog
        message={CONFIRM_COPY.startStudy.message}
        confirmLabel={CONFIRM_COPY.startStudy.confirmLabel}
        cancelLabel={CONFIRM_COPY.startStudy.cancelLabel}
        onConfirm={() => {
          setStudyPrompt(false);
          const action = studyActionOnConfirm(study.status);
          if (action === "start") study.start();
          else if (action === "resume") study.resume();
        }}
        onCancel={() => setStudyPrompt(false)}
      />
    );
  }

  return (
    <StudyLayout
      scene={backgroundScene}
      cycleTimer={
        <CycleTimer
          phase={cycle.phase}
          remainingSeconds={cycle.remainingSeconds}
          isRunning={cycle.isRunning}
          started={cycle.started}
          onStart={() => {
            startCycleSession(false);
            if (shouldPromptStudyStart({ isLeader, phase: "focus", studyStatus: study.status })) {
              setStudyPrompt(true);
            }
          }}
          onPause={cycle.pause}
          onResume={cycle.resume}
          onResetPhase={cycle.resetPhase}
        />
      }
      studyTimer={
        <StudyTimer
          elapsedSeconds={study.elapsedSeconds}
          status={study.status}
          onStart={
            isLeader
              ? () => {
                  study.start();
                  switchToDeskIfWaiting();
                }
              : () => {}
          }
          onPause={isLeader ? study.pause : () => {}}
          onResume={
            isLeader
              ? () => {
                  study.resume();
                  switchToDeskIfWaiting();
                }
              : () => {}
          }
          onResetRequest={isLeader ? () => setConfirm({ kind: "reset-study" }) : () => {}}
        />
      }
      foldMenu={
        <FoldMenu
          sound={{
            rain: audio.rain,
            music: audio.music,
            musicOptions: audio.musicOptions,
            bellVolume: audio.bellVolume,
            onToggleRain: audio.toggleRain,
            onRainVolumeChange: audio.setRainVolume,
            onSelectMusic: audio.selectMusic,
            onMusicVolumeChange: audio.setMusicVolume,
            onBellVolumeChange: audio.setBellVolume,
          }}
          view={{ value: viewMode, onChange: handleViewModeChange }}
          onOpenCycleSettings={() => setSettingsOpen(true)}
          onChangeCharacter={
            isLeader ? () => setConfirm({ kind: "change-character" }) : undefined
          }
        />
      }
      planner={
        <PlannerMemo
          dateLabel={planner.dateLabel}
          todos={planner.todos}
          draft={planner.draft}
          onDraftChange={planner.setDraft}
          onAddRequest={(text) => setConfirm({ kind: "add-todo", text })}
          onToggleTodo={planner.toggleTodo}
          onDeleteRequest={(id) => {
            const target = planner.todos.find((item) => item.id === id);
            if (target) setConfirm({ kind: "delete-todo", id, text: target.text });
          }}
        />
      }
      letterIcon={npc.showLetterIcon ? <LetterIcon onClick={npc.clickLetterIcon} /> : undefined}
      centerLayer={centerLayer}
      bottomLayer={bottomLayer}
      overlay={overlay}
    />
  );
}
