"use client";

import { useCallback, useEffect, useState } from "react";
import type { CharacterId } from "@/lib/storage/schema";
import { getBrowserStorage, readEntry, writeEntry } from "@/lib/storage/store";

export function useCharacterChoice() {
  const [hydrated, setHydrated] = useState(false);
  const [savedCharacterId, setSavedCharacterId] = useState<CharacterId | null>(null);
  const [selectedCharacterId, setSelectedCharacterId] = useState<CharacterId | null>(null);

  useEffect(() => {
    const stored = readEntry(getBrowserStorage("local"), "character");
    setSavedCharacterId(stored);
    setSelectedCharacterId(stored);
    setHydrated(true);
  }, []);

  const confirmEntry = useCallback((id: CharacterId) => {
    writeEntry(getBrowserStorage("local"), "character", id);
    setSavedCharacterId(id);
    setSelectedCharacterId(id);
  }, []);

  return {
    hydrated,
    hasSavedCharacter: savedCharacterId !== null,
    savedCharacterId,
    selectedCharacterId,
    setSelectedCharacterId,
    confirmEntry,
  };
}
