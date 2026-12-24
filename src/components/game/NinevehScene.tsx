import { useState } from "react";
import { Label } from "@/components/game/text";
import { useStory } from "@/components/game/story-context";
import {
  ChoiceStack,
  Consequence,
  ContinueButton,
  HeardMeter,
  Prose,
  Quote,
  SceneFrame,
} from "@/components/game/ui";

const PARTS = ["Forty days more", "Nineveh", "will be overthrown"] as const;

const STOPS = [
  {
    title: "The gate market",
    who: "A merchant stops stacking jars.",
    lines: [
      "Nineveh is a walk of three days. You have come one day’s journey in, and the market is already loud.",
      "Speak the proclamation in the order Jehovah gave it. Then decide what your voice adds.",
    ],
  },
  {
    title: "A street of houses",
    who: "A mother waits in a doorway, a child beside her.",
    lines: [
      "Word runs ahead of your sandals. She asks you to say it so the child can hear the point, not a rumor.",
    ],
  },
  {
    title: "Where the great ones pass",
    who: "A royal official slows his step.",
    lines: [
      "Whatever you say here will be carried toward the throne. The king is not in front of you. The message can still reach him.",
    ],
  },
];

const SHUFFLE = [
  [1, 0, 2],
  [2, 0, 1],
  [0, 2, 1],
];

function spokenSoFar(progress: number): string {
  if (progress <= 0) return "The proclamation, still unspoken.";
  if (progress === 1) return "Forty days more…";
  if (progress === 2) return "Forty days more, Nineveh…";
  return "Only forty days more, and Nineveh will be overthrown.";
}

function heardOf(step: number, withheld: boolean): number {
  const delivered = Math.max(0, Math.min(3, step) - (withheld ? 1 : 0));
  return Math.round((delivered / 3) * 100);
}

export function NinevehScene() {
  const { story, choose, advance, commit } = useStory();
  const index = Math.min(story.step, 2);
  const stop = STOPS[index] ?? STOPS[0];
  const [progress, setProgress] = useState(0);
  const [shake, setShake] = useState(0);

  if (story.step >= 3) {
    return (
      <SceneFrame kicker="Jonah 3:4" title="The word is loose in the city" image="/art/nineveh.jpg">
        <HeardMeter value={heardOf(3, story.withheld)} />
        <Quote text="Only forty days more, and Nineveh will be overthrown." cite="Jonah 3:4" />
        <Prose
          lines={[
            story.withheld
              ? "Once, you left the forty days out. The other streets still carried the proclamation intact. A warning you edit is not the one you were sent to speak."
              : "You walked a day’s journey through a city of three days’ walk, and each time the words were the ones Jehovah is speaking.",
            "What your voice added — concern or contempt — traveled with them. The proclamation itself did not change. It is moving toward the king now.",
          ]}
        />
        <ContinueButton
          label="The word reaches the throne"
          tone="mercy"
          onClick={() => commit(() => ({}), { phase: "spared", step: 0 })}
        />
      </SceneFrame>
    );
  }

  const order = SHUFFLE[index] ?? [0, 1, 2];

  const tap = (partIndex: number) => {
    if (partIndex === progress) {
      setProgress(progress + 1);
      return;
    }
    setShake((n) => n + 1);
  };

  const speakConcern = () =>
    choose(
      (current) => ({ compassion: current.compassion + 1 }),
      "They ask you to say it again, slower, so someone else can hear. The words were Jehovah’s. The concern in your voice was yours.",
      { phase: "nineveh", step: story.step + 1 },
    );

  const speakContempt = () =>
    choose(
      (current) => ({ contempt: current.contempt + 1 }),
      "They hear the overthrow. They do not hear any reason you would want them to live. Even so, the proclamation is the one Jehovah is speaking. Fear starts to look different from mockery.",
      { phase: "nineveh", step: story.step + 1 },
    );

  const withhold = () =>
    choose(
      () => ({ withheld: true }),
      "You talk about patience and never say the forty days. She goes back to her stall. A warning you edit is no longer the proclamation you were sent to speak.",
      { phase: "nineveh", step: story.step + 1 },
    );

  const goNext = () => {
    setProgress(0);
    setShake(0);
    advance();
  };

  return (
    <SceneFrame kicker={`Nineveh · stop ${index + 1} of 3`} title={stop.title} image="/art/nineveh.jpg">
      <HeardMeter value={heardOf(story.step, story.withheld)} />
      <p className="text-sm text-sand">
        <Label>{stop.who}</Label>
      </p>
      <Prose lines={stop.lines} />
      {story.awaiting ? (
        <>
          <Consequence text={story.consequence} />
          <ContinueButton label="Walk on" tone="mercy" onClick={goNext} />
        </>
      ) : (
        <>
          <p className="font-display text-lg leading-snug text-sand" aria-live="polite">
            <Label>{spokenSoFar(progress)}</Label>
          </p>
          {progress < 3 ? (
            story.guided ? (
              <>
                <Quote text="Only forty days more, and Nineveh will be overthrown." cite="Jonah 3:4" />
                <ChoiceStack
                  tone="mercy"
                  choices={[
                    {
                      label: "Speak it as he did",
                      detail: "Forty days more, and Nineveh will be overthrown.",
                      account: true,
                      onClick: () => setProgress(3),
                    },
                    ...(index === 0 && !story.withheld
                      ? [
                          {
                            label: "Leave the forty days out",
                            detail: "Say only that God is patient, and keep the judgment in your pocket.",
                            onClick: withhold,
                          },
                        ]
                      : []),
                  ]}
                />
              </>
            ) : (
            <>
              <div key={shake} className={`flex flex-col gap-3 ${shake > 0 ? "miss-shake" : ""}`}>
                {order.map((partIndex) => {
                  const used = partIndex < progress;
                  return (
                    <button
                      key={PARTS[partIndex]}
                      type="button"
                      disabled={used}
                      onClick={() => tap(partIndex)}
                      className="min-h-12 rounded-card border border-sand/30 bg-sea px-4 py-3 text-left text-base font-medium text-foam disabled:opacity-40"
                    >
                      <Label>{PARTS[partIndex]}</Label>
                    </button>
                  );
                })}
              </div>
              <p className="text-sm text-muted">
                <Label>Tap the warning in order. A wrong word does not count.</Label>
              </p>
              {index === 0 && !story.withheld && progress === 0 && (
                <ChoiceStack
                  tone="mercy"
                  choices={[
                    {
                      label: "Leave the forty days out",
                      detail: "Say only that God is patient, and keep the judgment in your pocket.",
                      onClick: withhold,
                    },
                  ]}
                />
              )}
            </>
            )
          ) : (
            <div className="flex flex-col gap-3">
              <Quote text="Only forty days more, and Nineveh will be overthrown." cite="Jonah 3:4" />
              <ChoiceStack
                tone="mercy"
                choices={[
                  {
                    label: "Give them a reason to turn",
                    detail: "Turn back from the violence in your hands.",
                    onClick: speakConcern,
                  },
                  {
                    label: "Stop there, and nothing kind",
                    detail: "You do not tell them mercy is even possible.",
                    account: true,
                    onClick: speakContempt,
                  },
                ]}
              />
            </div>
          )}
        </>
      )}
    </SceneFrame>
  );
}
