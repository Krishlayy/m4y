"use client";

import React, { createContext, useContext, useRef, useState, useCallback } from "react";

export type SceneMode = "all" | "ai" | "web" | "ads";
export type AtmosphereMood = "studio" | "solar" | "arctic";
export type ProofState = "before" | "after";

export interface ThreeWorldMutableState {
  mode: SceneMode;
  mood: AtmosphereMood;
  exploded: boolean;
  orbitInspect: boolean;
  highlightedService: number | null;
  proofState: ProofState;
  burst: number;
}

interface ThreeWorldContextValue {
  stateRef: React.MutableRefObject<ThreeWorldMutableState>;
  mode: SceneMode;
  setMode: (mode: SceneMode) => void;
  mood: AtmosphereMood;
  setMood: (mood: AtmosphereMood) => void;
  exploded: boolean;
  toggleExplode: () => void;
  orbitInspect: boolean;
  setOrbitInspect: (enabled: boolean) => void;
  highlightedService: number | null;
  setHighlightedService: (idx: number | null) => void;
  proofState: ProofState;
  setProofState: (state: ProofState) => void;
  activeZone: number;
  setActiveZone: (zone: number) => void;
  scrollToZone: (zoneIndex: number) => void;
}

const ThreeWorldContext = createContext<ThreeWorldContextValue | null>(null);

const ZONE_IDS = ["hero", "services", "how-it-works", "proof", "founders"];

export function ThreeWorldProvider({ children }: { children: React.ReactNode }) {
  const stateRef = useRef<ThreeWorldMutableState>({
    mode: "all",
    mood: "studio",
    exploded: false,
    orbitInspect: false,
    highlightedService: null,
    proofState: "after",
    burst: 0,
  });

  const [mode, setModeState] = useState<SceneMode>("all");
  const [mood, setMoodState] = useState<AtmosphereMood>("studio");
  const [exploded, setExplodedState] = useState(false);
  const [orbitInspect, setOrbitInspectState] = useState(false);
  const [highlightedService, setHighlightedServiceState] = useState<number | null>(null);
  const [proofState, setProofStateState] = useState<ProofState>("after");
  const [activeZone, setActiveZone] = useState(0);

  const setMode = useCallback((next: SceneMode) => {
    stateRef.current.mode = next;
    stateRef.current.burst = 1.0;
    setModeState(next);
  }, []);

  const setMood = useCallback((next: AtmosphereMood) => {
    stateRef.current.mood = next;
    stateRef.current.burst = 0.75;
    setMoodState(next);
  }, []);

  const toggleExplode = useCallback(() => {
    const next = !stateRef.current.exploded;
    stateRef.current.exploded = next;
    stateRef.current.burst = 1.0;
    setExplodedState(next);
  }, []);

  const setOrbitInspect = useCallback((enabled: boolean) => {
    stateRef.current.orbitInspect = enabled;
    setOrbitInspectState(enabled);
  }, []);

  const setHighlightedService = useCallback((idx: number | null) => {
    stateRef.current.highlightedService = idx;
    setHighlightedServiceState(idx);
  }, []);

  const setProofState = useCallback((next: ProofState) => {
    stateRef.current.proofState = next;
    stateRef.current.burst = 1.0;
    setProofStateState(next);
  }, []);

  const scrollToZone = useCallback((zoneIndex: number) => {
    const id = ZONE_IDS[zoneIndex];
    if (!id) return;
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  return (
    <ThreeWorldContext.Provider
      value={{
        stateRef,
        mode,
        setMode,
        mood,
        setMood,
        exploded,
        toggleExplode,
        orbitInspect,
        setOrbitInspect,
        highlightedService,
        setHighlightedService,
        proofState,
        setProofState,
        activeZone,
        setActiveZone,
        scrollToZone,
      }}
    >
      {children}
    </ThreeWorldContext.Provider>
  );
}

export function useThreeWorld() {
  const ctx = useContext(ThreeWorldContext);
  if (!ctx) {
    throw new Error("useThreeWorld must be used inside ThreeWorldProvider");
  }
  return ctx;
}
