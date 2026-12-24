export const PHASES = [
  "title",
  "commission",
  "dock",
  "road",
  "storm",
  "fish",
  "shore",
  "blocked",
  "nineveh",
  "spared",
  "plant",
  "ending",
] as const;

export type Phase = (typeof PHASES)[number];

export type PrayerLine = "humble" | "bitter";

export type PlantAnswer = "taught" | "still-angry" | null;

export type Dest = { phase: Phase; step: number };

export type Story = {
  phase: Phase;
  step: number;
  awaiting: boolean;
  consequence: string;
  pendingPhase: Phase;
  pendingStep: number;
  obeyedFirst: boolean;
  turnedAtDock: boolean;
  boarded: boolean;
  helpedSailors: boolean;
  slept: boolean;
  confessedEarly: boolean;
  confessedLate: boolean;
  volunteeredSea: boolean;
  prayerDays: PrayerLine[];
  triedFleeAgain: boolean;
  draggedFeet: boolean;
  compassion: number;
  contempt: number;
  withheld: boolean;
  gladForMercy: boolean;
  plantAnswer: PlantAnswer;
  muted: boolean;
  guided: boolean;
};

export function fresh(muted = false): Story {
  return {
    phase: "title",
    step: 0,
    awaiting: false,
    consequence: "",
    pendingPhase: "title",
    pendingStep: 0,
    obeyedFirst: false,
    turnedAtDock: false,
    boarded: false,
    helpedSailors: false,
    slept: false,
    confessedEarly: false,
    confessedLate: false,
    volunteeredSea: false,
    prayerDays: [],
    triedFleeAgain: false,
    draggedFeet: false,
    compassion: 0,
    contempt: 0,
    withheld: false,
    gladForMercy: false,
    plantAnswer: null,
    muted,
    guided: false,
  };
}

function isPhase(value: unknown): value is Phase {
  return typeof value === "string" && (PHASES as readonly string[]).includes(value);
}

function flag(value: unknown): boolean {
  return value === true;
}

function count(value: unknown, max: number): number {
  const n = typeof value === "number" ? value : 0;
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(max, Math.round(n)));
}

export function sanitize(raw: unknown, mutedFallback = false): Story {
  const base = fresh(mutedFallback);
  if (!raw || typeof raw !== "object") return base;
  const o = raw as Record<string, unknown>;
  const prayerDays = Array.isArray(o.prayerDays)
    ? o.prayerDays
        .filter((day): day is PrayerLine => day === "humble" || day === "bitter")
        .slice(0, 3)
    : [];
  const plantAnswer: PlantAnswer =
    o.plantAnswer === "taught" || o.plantAnswer === "still-angry" ? o.plantAnswer : null;
  return {
    ...base,
    phase: isPhase(o.phase) ? o.phase : "title",
    step: count(o.step, 12),
    awaiting: flag(o.awaiting),
    consequence: typeof o.consequence === "string" ? o.consequence.slice(0, 800) : "",
    pendingPhase: isPhase(o.pendingPhase) ? o.pendingPhase : "title",
    pendingStep: count(o.pendingStep, 12),
    obeyedFirst: flag(o.obeyedFirst),
    turnedAtDock: flag(o.turnedAtDock),
    boarded: flag(o.boarded),
    helpedSailors: flag(o.helpedSailors),
    slept: flag(o.slept),
    confessedEarly: flag(o.confessedEarly),
    confessedLate: flag(o.confessedLate),
    volunteeredSea: flag(o.volunteeredSea),
    prayerDays,
    triedFleeAgain: flag(o.triedFleeAgain),
    draggedFeet: flag(o.draggedFeet),
    compassion: count(o.compassion, 3),
    contempt: count(o.contempt, 3),
    withheld: flag(o.withheld),
    gladForMercy: flag(o.gladForMercy),
    plantAnswer,
    muted: o.muted === undefined ? mutedFallback : flag(o.muted),
    guided: flag(o.guided),
  };
}

export function humbleCount(story: Story): number {
  return story.prayerDays.filter((day) => day === "humble").length;
}

export function bitterCount(story: Story): number {
  return story.prayerDays.filter((day) => day === "bitter").length;
}
