import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUp, Cloud, Compass, EyeOff, Heart, Leaf, MessageSquare, Ship, Users, Volume2, VolumeX } from "lucide-react";
import { playTone, unlockAudio } from "@/game/audio";
import type { Phase, Story } from "@/game/types";
import { useOpenInfo } from "@/components/game/info-nav";
import { Label, ReadAloud } from "@/components/game/text";
import { usePhrase } from "@/game/i18n";
import { useStory } from "@/components/game/story-context";

const TRAIL: { label: string; note: string; phases: Phase[] }[] = [
  { label: "Jonah 1", note: "Flight", phases: ["commission", "dock", "storm"] },
  { label: "Jonah 2", note: "Prayer", phases: ["fish"] },
  { label: "Jonah 3", note: "The city", phases: ["shore", "blocked", "road", "nineveh", "spared"] },
  { label: "Jonah 4", note: "The plant", phases: ["plant", "ending"] },
];

function trailIndex(phase: Phase): number {
  const index = TRAIL.findIndex((mark) => mark.phases.includes(phase));
  return index === -1 ? 0 : index;
}

export function Trail({ story }: { story: Story }) {
  const current = trailIndex(story.phase);
  return (
    <div>
      {story.guided && (
        <p className="px-4 pb-1 text-xs font-medium text-gold">
          <Label>As Jonah did</Label>
        </p>
      )}
      <ol className="grid grid-cols-4 gap-1 px-4 pb-3 text-center">
        {TRAIL.map((mark, index) => {
          const skipped = !story.boarded && index === 1 && current > 1;
          const state = skipped ? "skipped" : index === current ? "now" : index < current ? "done" : "ahead";
          const color = state === "now" ? "text-gold" : state === "done" ? "text-sand" : "text-muted/70";
          return (
            <li key={mark.label} className={color} aria-current={state === "now" ? "step" : undefined}>
              <span className={`block text-xs font-medium ${state === "skipped" ? "line-through" : ""}`}>
                <Label>{mark.label}</Label>
              </span>
              <span className={`block text-[11px] leading-tight ${state === "skipped" ? "line-through" : ""}`}>
                <Label>{mark.note}</Label>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

const NarrationContext = createContext<(id: string, text: string) => void>(() => {});

export function Narrate({ text }: { text: string }) {
  const push = useContext(NarrationContext);
  const id = useRef("");
  if (!id.current) id.current = Math.random().toString(36).slice(2);
  useEffect(() => {
    push(id.current, text);
    return () => push(id.current, "");
  }, [push, text]);
  return null;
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
  const parts = useRef(new Map<string, string>());
  const [script, setScript] = useState<string | null>(null);
  const push = useCallback((id: string, text: string) => {
    if (text) parts.current.set(id, text);
    else parts.current.delete(id);
    const next = [...parts.current.values()].join(" ");
    setScript((prev) => (prev === next ? prev : next));
  }, []);
  const page = script === null ? "" : [kicker, title, script].filter(Boolean).join(". ");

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
          <NarrationContext.Provider value={push}>
            {children}
            <ReadAloud text={page} auto />
          </NarrationContext.Provider>
        </div>
      </div>
    </div>
  );
}

export function Prose({ lines }: { lines: string[] }) {
  const text = lines.join(" ");
  return (
    <div className="flex flex-col gap-3">
      <Narrate text={text} />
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
      <Narrate text={`${text} ${cite}`} />
      <blockquote className="font-display text-lg leading-snug text-sand">
        “<Label>{text}</Label>”
      </blockquote>
      <figcaption className="mt-1 text-sm text-muted">{cite}</figcaption>
    </figure>
  );
}

export type Cue = "obey" | "flee" | "mercy" | "anger" | "hide" | "truth" | "help" | "pray" | "shade";

const CUES: Record<Cue, { icon: typeof Compass; mark: string }> = {
  obey: { icon: Compass, mark: "border-gold text-gold" },
  flee: { icon: Ship, mark: "border-sand/50 text-sand" },
  mercy: { icon: Heart, mark: "border-gold text-gold" },
  anger: { icon: Cloud, mark: "border-clay text-clay" },
  hide: { icon: EyeOff, mark: "border-sand/40 text-muted" },
  truth: { icon: MessageSquare, mark: "border-gold text-gold" },
  help: { icon: Users, mark: "border-sand text-foam" },
  pray: { icon: ArrowUp, mark: "border-gold text-gold" },
  shade: { icon: Leaf, mark: "border-sand text-sand" },
};

function CueMark({ cue }: { cue: Cue }) {
  const { icon: Icon, mark } = CUES[cue];
  return (
    <span className={`grid size-11 shrink-0 place-items-center rounded-full border bg-abyss/50 ${mark}`} aria-hidden>
      <Icon className="size-5" />
    </span>
  );
}

export function ChoiceButton({
  label,
  detail,
  tone = "soft",
  onClick,
  account = false,
  locked = false,
  cue,
}: {
  label: string;
  detail: string;
  tone?: "soft" | "storm" | "deep" | "mercy";
  onClick: () => void;
  account?: boolean;
  locked?: boolean;
  cue: Cue;
}) {
  const { story } = useStory();
  useNarrateInButton(account ? `As Jonah did. ${label}. ${detail}` : locked ? `${label}. Not what he did. ${detail}` : `${label}. ${detail}`);
  return (
    <button
      type="button"
      aria-disabled={locked || undefined}
      onClick={() => {
        if (locked) return;
        try {
          unlockAudio();
          playTone(tone, story.muted);
        } catch {
          /* sound is optional */
        }
        onClick();
      }}
      className={`flex w-full items-start gap-3 rounded-card border px-3 py-3 text-left transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
        account
          ? "border-gold bg-deep"
          : locked
            ? "border-sand/20 bg-sea/60 opacity-70"
            : "border-sand/30 bg-sea hover:border-gold"
      }`}
    >
      <CueMark cue={cue} />
      <span className="min-w-0 flex-1">
        {account && (
          <span className="mb-1 block text-xs font-medium tracking-wide text-gold uppercase">
            <Label>As Jonah did</Label>
          </span>
        )}
        <span className="block text-base font-medium text-foam">
          <Label>{label}</Label>
        </span>
        <span className="mt-1 block text-sm leading-snug text-muted">
          <Label>{detail}</Label>
        </span>
        {locked && (
          <span className="mt-1 block text-sm text-gold">
            <Label>Not what he did.</Label>
          </span>
        )}
      </span>
    </button>
  );
}

function useNarrateInButton(text: string) {
  const push = useContext(NarrationContext);
  const id = useRef("");
  if (!id.current) id.current = Math.random().toString(36).slice(2);
  useEffect(() => {
    push(id.current, text);
    return () => push(id.current, "");
  }, [push, text]);
}

export function ChoiceStack({
  tone = "soft",
  choices,
}: {
  tone?: "soft" | "storm" | "deep" | "mercy";
  choices: { label: string; detail: string; account?: boolean; cue: Cue; onClick: () => void }[];
}) {
  const guided = useStory().story.guided;
  const mark = guided && choices.some((choice) => choice.account);
  return (
    <div className="flex flex-col gap-3">
      {choices.map((choice) => (
        <ChoiceButton
          key={choice.label}
          label={choice.label}
          detail={choice.detail}
          tone={tone}
          cue={choice.cue}
          account={Boolean(mark && choice.account)}
          locked={Boolean(mark && !choice.account)}
          onClick={choice.onClick}
        />
      ))}
    </div>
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
      <Narrate text={text} />
      <p className="text-sm font-medium text-gold">
        <Label>What follows</Label>
      </p>
      <p className="mt-2 text-base leading-relaxed text-foam">
        <Label>{text}</Label>
      </p>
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
