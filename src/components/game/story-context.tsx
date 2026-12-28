import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { fresh, sanitize, type Dest, type Story } from "@/game/types";

const KEY = "jonah-big-fish-v1";

type Patch = (story: Story) => Partial<Story>;

type StoryApi = {
  story: Story;
  hydrated: boolean;
  hasSave: boolean;
  begin: () => void;
  beginGuided: () => void;
  resume: () => void;
  restart: () => void;
  toggleMute: () => void;
  choose: (patch: Patch, consequence: string, next: Dest) => void;
  commit: (patch: Patch, next: Dest) => void;
  advance: () => void;
};

const StoryContext = createContext<StoryApi | null>(null);

function settle(story: Story): Story {
  if (!story.awaiting || story.pendingPhase === "title") return { ...story, awaiting: false };
  return {
    ...story,
    awaiting: false,
    phase: story.pendingPhase,
    step: story.pendingStep,
  };
}

function readSave(): Story | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const story = settle(sanitize(JSON.parse(raw)));
    if (story.phase === "title") return null;
    return story;
  } catch {
    return null;
  }
}

export function StoryProvider({ children }: { children: ReactNode }) {
  const [story, setStory] = useState<Story>(() => fresh());
  const [snapshot, setSnapshot] = useState<Story | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setSnapshot(readSave());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated || story.phase === "title") return;
    localStorage.setItem(KEY, JSON.stringify(story));
  }, [story, hydrated]);

  const api = useMemo<StoryApi>(() => {
    return {
      story,
      hydrated,
      hasSave: snapshot !== null,
      begin: () => {
        setSnapshot(null);
        setStory((current) => ({ ...fresh(current.muted), phase: "commission" }));
      },
      beginGuided: () => {
        setSnapshot(null);
        setStory((current) => ({ ...fresh(current.muted), phase: "commission", guided: true }));
      },
      resume: () => {
        if (!snapshot) return;
        setStory(snapshot);
      },
      restart: () => {
        setSnapshot(null);
        localStorage.removeItem(KEY);
        setStory((current) => fresh(current.muted));
      },
      toggleMute: () => setStory((current) => ({ ...current, muted: !current.muted })),
      choose: (patch, consequence, next) =>
        setStory((current) => ({
          ...current,
          ...patch(current),
          awaiting: false,
          consequence,
          phase: next.phase,
          step: next.step,
          pendingPhase: next.phase,
          pendingStep: next.step,
        })),
      commit: (patch, next) =>
        setStory((current) => ({
          ...current,
          ...patch(current),
          awaiting: false,
          consequence: "",
          phase: next.phase,
          step: next.step,
          pendingPhase: next.phase,
          pendingStep: next.step,
        })),
      advance: () =>
        setStory((current) => ({
          ...current,
          phase: current.pendingPhase,
          step: current.pendingStep,
          awaiting: false,
          consequence: "",
        })),
    };
  }, [story, hydrated, snapshot]);

  return <StoryContext.Provider value={api}>{children}</StoryContext.Provider>;
}

export function useStory(): StoryApi {
  const api = useContext(StoryContext);
  if (!api) throw new Error("StoryProvider missing");
  return api;
}
