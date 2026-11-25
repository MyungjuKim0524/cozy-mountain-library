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
import { useLibraryCycle } from "@/hooks/useLibraryCycle";
import { useNpcInteractions } from "@/hooks/useNpcInteractions";
import { usePlannerTodos } from "@/hooks/usePlannerTodos";
import { useStudyTimer } from "@/hooks/useStudyTimer";
import { useTabLeader } from "@/hooks/useTabLeader";
import type { CharacterId } from "@/lib/storage/schema";
import { getBrowserStorage, readEntry, writeEntry } from "@/lib/storage/store";
import { isWebGLSupported } from "@/lib/three/webgl";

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

  const { isLeader } = useTabLeader();
  const audio = useAsmrAudio();
  const character = useCharacterChoice();
  const study = useStudyTimer();
  const planner = usePlannerTodos();

  const cycle = useLibraryCycle({
    autoStart: false,
    isActiveTab: isLeader,
    onPhaseTransition: () => {
      if (isLeader) {
        audio.playBell();
      }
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
    hasBlockingPopup: Boolean(confirm || settingsOpen),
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

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  useEffect(() => {
    if (!pendingEntry || !sceneReady) return;
    setEntered(true);
    if (pendingEntry === "first" || !cycle.started) {
      cycle.start();
    }
    setPendingEntry(null);
  }, [pendingEntry, sceneReady, cycle]);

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
      phase={entered ? cycle.phase : "idle"}
      characterId={activeCharacterId}
      visitorNpc={entered ? npc.visitorNpc : null}
      visitorMode={entered ? npc.visitorMode : null}
      guideStep={entered ? npc.guideStep : null}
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
  if (!isLeader) {
    bottomLayer = (
      <div
        role="status"
        aria-live="polite"
        className="panel-dark rounded-2xl px-4 py-2.5 text-center text-xs font-medium shadow-xl"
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

  let overlay = undefined;
  if (confirm) {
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
  }

  return (
    <StudyLayout
      scene={backgroundScene}
      cycleTimer={
        <CycleTimer
          phase={cycle.phase}
          remainingSeconds={cycle.remainingSeconds}
          isRunning={cycle.isRunning}
          onPause={cycle.pause}
          onResume={cycle.resume}
          onResetPhase={cycle.resetPhase}
        />
      }
      studyTimer={
        <StudyTimer
          elapsedSeconds={study.elapsedSeconds}
          status={study.status}
          onStart={isLeader ? study.start : () => {}}
          onPause={isLeader ? study.pause : () => {}}
          onResume={isLeader ? study.resume : () => {}}
          onResetRequest={isLeader ? () => setConfirm({ kind: "reset-study" }) : () => {}}
        />
      }
      foldMenu={
        <FoldMenu
          sound={{
            ambientSounds: audio.ambientSounds,
            bellVolume: audio.bellVolume,
            onToggleAmbient: audio.toggleAmbient,
            onAmbientVolumeChange: audio.setAmbientVolume,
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
