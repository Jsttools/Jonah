import { Label, ReadAloud } from "@/components/game/text";
import { useStory } from "@/components/game/story-context";
import { TYPE_MAX, TYPE_MIN, applyTypeStep, useTypeStep } from "@/game/type-size";

export function LearnScreen({
  onInfo,
  onOpen,
  onGuide,
}: {
  onInfo: () => void;
  onOpen: () => void;
  onGuide: () => void;
}) {
  const { hydrated, hasSave, resume } = useStory();
  const typeStep = useTypeStep();

  return (
    <div className="h-dvh overflow-y-auto bg-abyss text-foam">
      <div className="mx-auto flex min-h-full w-full max-w-lg flex-col px-4 pt-4 pb-8">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-sand">
              <Label>Text</Label>
            </span>
            <button
              type="button"
              className="type-btn"
              aria-label="Smaller text"
              disabled={typeStep <= TYPE_MIN}
              onClick={() => applyTypeStep(typeStep - 1)}
            >
              -A
            </button>
            <button
              type="button"
              className="type-btn"
              aria-label="Larger text"
              disabled={typeStep >= TYPE_MAX}
              onClick={() => applyTypeStep(typeStep + 1)}
            >
              +A
            </button>
          </div>
          <button
            type="button"
            onClick={onInfo}
            className="min-h-11 rounded-full border border-sand/40 px-4 text-sm font-medium text-sand"
          >
            <Label>Info/Language</Label>
          </button>
        </div>
        <div className="relative mt-3 h-52 overflow-hidden rounded-card bg-sea">
          <img src="/art/title.jpg" alt="" className="size-full object-cover object-center" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-abyss via-transparent to-transparent" />
        </div>
        <p className="mt-4 text-sm text-sand">Book of Jonah</p>
        <h1 className="font-display text-4xl leading-tight text-foam">
          <Label>Learn from Jonah</Label>
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          <Label>
            A short account of a prophet who ran, and of a city that turned back. Jehovah’s mercy is wider than the flight.
          </Label>
        </p>
        <ReadAloud
          auto
          text="Learn from Jonah. A short account of a prophet who ran, and of a city that turned back. Jehovah’s mercy is wider than the flight. Open the account, and you choose. As Jonah did follows the book in order, with his choices marked."
        />
        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            disabled={!hydrated}
            onClick={onOpen}
            className="min-h-12 rounded-card bg-gold px-4 py-3 text-base font-medium text-ink disabled:opacity-60"
          >
            <Label>Open the account</Label>
          </button>
          <button
            type="button"
            disabled={!hydrated}
            onClick={onGuide}
            className="min-h-12 rounded-card border border-gold/70 px-4 py-3 text-base font-medium text-foam disabled:opacity-60"
          >
            <Label>As Jonah did</Label>
          </button>
          <p className="-mt-1 text-sm leading-relaxed text-muted">
            <Label>Follow the book in order. His choices stay marked. The others stay visible.</Label>
          </p>
          {hydrated && hasSave && (
            <button
              type="button"
              onClick={() => {
                resume();
                onOpen();
              }}
              className="min-h-12 rounded-card border border-sand/40 px-4 py-3 text-base font-medium text-foam"
            >
              <Label>Continue where you left off</Label>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
