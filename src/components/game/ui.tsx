import { useState, type ReactNode } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { playTone, unlockAudio } from "@/game/audio";
import type { Phase, Story } from "@/game/types";
import { useOpenInfo } from "@/components/game/info-nav";
import { Label, ReadAloud } from "@/components/game/text";
import { usePhrase } from "@/game/i18n";
import { useStory } from "@/components/game/story-context";

const TRAIL: { label: string; phases: Phase[] }[] = [
  { label: "Call", phases: ["commission", "dock", "road"] },
  { label: "Sea", phases: ["storm"] },
  { label: "Deep", phases: ["fish", "shore", "blocked"] },
  { label: "City", phases: ["nineveh", "spared"] },
  { label: "Plant", phases: ["plant", "ending"] },
];

function trailIndex(phase: Phase): number {
  const index = TRAIL.findIndex((mark) => mark.phases.includes(phase));
  return index === -1 ? 0 : index;
}

export function Trail({ story }: { story: Story }) {
  const current = trailIndex(story.phase);
  return (
    <ol className="flex items-center gap-2 px-4 pb-3 text-xs">
      {TRAIL.map((mark, index) => {
        const skipped = !story.boarded && (index === 1 || index === 2) && current > 2;
        const state = skipped ? "skipped" : index === current ? "now" : index < current ? "done" : "ahead";
        const color =
          state === "now" ? "text-gold" : state === "done" ? "text-sand" : "text-muted/70";
        return (
          <li key={mark.label} className="flex items-center gap-2">
            {index > 0 && <span className="text-muted/40" aria-hidden="true">·</span>}
            <span className={`${color} ${state === "skipped" ? "line-through" : ""}`}>
              <Label>{mark.label}</Label>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function SceneFrame({
  kicker,
  title,
  image,
  imageClass,
  frameClass,
  imageOverlay,
  children,
}: {
  kicker: string;
  title: string;
  image: string;
  imageClass?: string;
  frameClass?: string;
  imageOverlay?: ReactNode;
  children: ReactNode;
}) {
  const { story, toggleMute, restart } = useStory();
  const openInfo = useOpenInfo();
  const [broken, setBroken] = useState(false);
  const [arm, setArm] = useState(false);
  const shownTitle = usePhrase(title);
  const startOver = usePhrase(arm ? "Really start over?" : "Start over");
  const sound = usePhrase(story.muted ? "Unmute" : "Mute");

  return (
    <div className="h-dvh bg-abyss text-foam">
      <div className="mx-auto flex h-full w-full max-w-lg flex-col">
        <header className="flex items-center justify-between gap-3 px-4 pt-3">
          <p className="font-display text-sm text-sand">{kicker}</p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (arm) restart();
                else setArm(true);
              }}
              className="min-h-11 px-2 text-sm text-muted"
            >
              {startOver}
            </button>
            <button
              type="button"
              onClick={openInfo}
              className="min-h-11 px-2 text-sm text-sand"
            >
              <Label>Info</Label>
            </button>
            <button
              type="button"
              aria-label={sound}
              aria-pressed={story.muted}
              onClick={() => {
                unlockAudio();
                toggleMute();
              }}
              className="grid size-11 place-items-center rounded-full border border-sand/30 text-sand"
            >
              {story.muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
            </button>
          </div>
        </header>
        <Trail story={story} />
        <div className={`relative mx-4 h-64 shrink-0 overflow-hidden rounded-card bg-sea sm:h-72 ${frameClass ?? ""}`}>
          {!broken && (
            <img
              src={image}
              alt=""
              className={`size-full object-cover object-center ${imageClass ?? ""}`}
              onError={() => setBroken(true)}
            />
          )}
          {imageOverlay}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-abyss via-transparent to-transparent" />
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pt-4 pb-6">
          <h1 className="font-display text-3xl leading-tight text-foam">{shownTitle}</h1>
          {children}
        </div>
      </div>
    </div>
  );
}

export function Prose({ lines }: { lines: string[] }) {
  return (
    <div className="flex flex-col gap-3">
      {lines.map((line) => (
        <p key={line} className="text-base leading-relaxed text-foam">
          <Label>{line}</Label>
        </p>
      ))}
    </div>
  );
}

export function Quote({ text, cite }: { text: string; cite: string }) {
  return (
    <figure className="border-l-2 border-gold pl-4">
      <blockquote className="font-display text-lg leading-snug text-sand">
        “<Label>{text}</Label>”
      </blockquote>
      <figcaption className="mt-1 text-sm text-muted">{cite}</figcaption>
    </figure>
  );
}

export function ChoiceButton({
  label,
  detail,
  tone = "soft",
  onClick,
}: {
  label: string;
  detail: string;
  tone?: "soft" | "storm" | "deep" | "mercy";
  onClick: () => void;
}) {
  const { story } = useStory();
  return (
    <button
      type="button"
      onClick={() => {
        try {
          unlockAudio();
          playTone(tone, story.muted);
        } catch {
          /* sound is optional */
        }
        onClick();
      }}
      className="w-full rounded-card border border-sand/30 bg-sea px-4 py-3 text-left transition-colors duration-200 hover:border-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
    >
      <span className="block text-base font-medium text-foam">
        <Label>{label}</Label>
      </span>
      <span className="mt-1 block text-sm leading-snug text-muted">
        <Label>{detail}</Label>
      </span>
    </button>
  );
}

export function ContinueButton({
  label,
  onClick,
  tone = "soft",
}: {
  label: string;
  onClick: () => void;
  tone?: "soft" | "storm" | "deep" | "mercy";
}) {
  const { story } = useStory();
  return (
    <button
      type="button"
      onClick={() => {
        try {
          unlockAudio();
          playTone(tone, story.muted);
        } catch {
          /* sound is optional */
        }
        onClick();
      }}
      className="min-h-12 w-full rounded-card bg-gold px-4 py-3 text-base font-medium text-ink transition-colors duration-200 hover:bg-sand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
    >
      <Label>{label}</Label>
    </button>
  );
}

export function Consequence({ text }: { text: string }) {
  return (
    <div className="rounded-card border border-gold/50 bg-deep px-4 py-4" aria-live="polite">
      <p className="text-sm font-medium text-gold">
        <Label>What follows</Label>
      </p>
      <p className="mt-2 text-base leading-relaxed text-foam">
        <Label>{text}</Label>
      </p>
      <ReadAloud text={text} />
    </div>
  );
}

export function SeaMeter({ value, calm }: { value: number; calm?: boolean }) {
  const name = usePhrase(calm ? "The sea is still" : "The sea");
  const state = usePhrase(calm ? "Calm" : value > 80 ? "About to wreck the ship" : "Rising");
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between text-sm text-muted">
        <span>{name}</span>
        <span>{state}</span>
      </div>
      <div
        className="h-2 overflow-hidden rounded-full bg-deep"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        aria-label="Storm"
      >
        <div
          className={`h-full ${calm ? "bg-sand" : "bg-clay"} transition-all duration-500`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

export function HopeMeter({ value }: { value: number }) {
  const low = value < 28;
  const name = usePhrase("Hope inside the fish");
  const note = usePhrase(
    low
      ? "The dark closes in. You cannot drown — Jehovah appointed this fish — but your voice still has to turn toward him."
      : "The night presses. Prayer is how you hold on.",
  );
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between text-sm text-muted">
        <span>{name}</span>
        <span className="tabular-nums">{Math.round(value)}</span>
      </div>
      <div
        className="h-2 overflow-hidden rounded-full bg-deep"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value)}
        aria-label="Hope"
      >
        <div
          className={`h-full ${low ? "bg-clay" : "bg-gold"} transition-all duration-150`}
          style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        />
      </div>
      <p className="mt-2 text-sm leading-snug text-muted">{note}</p>
    </div>
  );
}

export function HeardMeter({ value }: { value: number }) {
  const name = usePhrase("Nineveh has heard");
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between text-sm text-muted">
        <span>{name}</span>
        <span className="tabular-nums">{Math.round(value)}%</span>
      </div>
      <div
        className="h-2 overflow-hidden rounded-full bg-deep"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value)}
        aria-label="How much of the city has heard the warning"
      >
        <div className="h-full bg-gold transition-all duration-500" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}
