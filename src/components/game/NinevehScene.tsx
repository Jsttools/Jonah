import { Crown, MessageSquare, PawPrint, Users } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Label } from "@/components/game/text";
import { useStory } from "@/components/game/story-context";
import {
  ChoiceStack,
  Consequence,
  ContinueButton,
  HeardMeter,
  Narrate,
  Prose,
  Quote,
  SceneFrame,
} from "@/components/game/ui";

const PARTS = ["Forty days more", "Nineveh", "will be overthrown"] as const;

const STOPS = [
  {
    title: "The gate market",
    who: "A merchant stops stacking jars.",
    aside: "He turns aside. A wrong word is not the proclamation.",
    carries: "He stops. He takes the warning on, into the market.",
    lines: [
      "Nineveh is a walk of three days. You have come one day’s journey in, and the market is already loud.",
      "Speak the proclamation in the order Jehovah gave it. Then decide what your voice adds.",
    ],
  },
  {
    title: "A street of houses",
    who: "A mother waits in a doorway, a child beside her.",
    aside: "She turns the child aside. That was not the warning.",
    carries: "She stops. She repeats it so the child hears the point.",
    lines: [
      "Word runs ahead of your sandals. She asks you to say it so the child can hear the point, not a rumor.",
    ],
  },
  {
    title: "Where the great ones pass",
    who: "A royal official slows his step.",
    aside: "He walks on. A scrambled warning will not reach the throne.",
    carries: "He stops. He carries it toward the king.",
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
  const { story, choose, commit } = useStory();
  const index = Math.min(story.step, 2);
  const stop = STOPS[index] ?? STOPS[0];
  const [progress, setProgress] = useState(0);
  const [shake, setShake] = useState(0);
  const [pose, setPose] = useState<"wait" | "aside" | "carry">("wait");
  const asideTimer = useRef(0);

  useEffect(() => {
    setProgress(0);
    setShake(0);
    setPose("wait");
  }, [story.step]);

  useEffect(() => {
    return () => window.clearTimeout(asideTimer.current);
  }, []);

  if (story.step >= 3) {
    return (
      <SceneFrame kicker="Jonah 3:4" title="The word is loose in the city" image="/art/nineveh.jpg">
        {story.consequence ? <Consequence text={story.consequence} /> : null}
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

  const turnAside = () => {
    setPose("aside");
    window.clearTimeout(asideTimer.current);
    asideTimer.current = window.setTimeout(() => {
      setPose((current) => (current === "aside" ? "wait" : current));
    }, 900);
  };

  const tap = (partIndex: number) => {
    if (partIndex === progress) {
      const next = progress + 1;
      setProgress(next);
      if (next >= 3) {
        window.clearTimeout(asideTimer.current);
        setPose("carry");
      } else {
        setPose("wait");
      }
      return;
    }
    setShake((n) => n + 1);
    turnAside();
  };

  const nextStop = () =>
    story.step >= 2 ? { phase: "spared" as const, step: 0 } : { phase: "nineveh" as const, step: story.step + 1 };

  const speakConcern = () =>
    choose(
      (current) => ({ compassion: current.compassion + 1 }),
      "They ask you to say it again, slower, so someone else can hear. The words were Jehovah’s. The concern in your voice was yours.",
      nextStop(),
    );

  const speakContempt = () =>
    choose(
      (current) => ({ contempt: current.contempt + 1 }),
      "They hear the overthrow. They do not hear any reason you would want them to live. Even so, the proclamation is the one Jehovah is speaking. Fear starts to look different from mockery.",
      nextStop(),
    );

  const withhold = () =>
    choose(
      () => ({ withheld: true }),
      "You talk about patience and never say the forty days. She goes back to her stall. A warning you edit is no longer the proclamation you were sent to speak.",
      nextStop(),
    );

  const speakAsHeDid = () => {
    window.clearTimeout(asideTimer.current);
    setProgress(3);
    setPose("carry");
  };

  return (
    <SceneFrame kicker={`Nineveh · stop ${index + 1} of 3`} title={stop.title} image="/art/nineveh.jpg">
      {story.consequence ? <Consequence text={story.consequence} /> : null}
      <HeardMeter value={heardOf(story.step, story.withheld)} />
      <div
        className={`listener flex items-center gap-3 rounded-card border px-3 py-3 ${
          pose === "aside"
            ? "listener-aside border-sand/20 bg-sea/50"
            : pose === "carry"
              ? "border-gold bg-deep"
              : "border-sand/30 bg-sea"
        }`}
      >
        <span
          className={`grid size-11 shrink-0 place-items-center rounded-full border ${
            pose === "carry" ? "border-gold text-gold" : "border-sand/40 text-sand"
          }`}
          aria-hidden
        >
          <Users className="size-5" />
        </span>
        <p className="text-sm leading-snug text-foam">
          <Label>{pose === "aside" ? stop.aside : pose === "carry" ? stop.carries : stop.who}</Label>
        </p>
      </div>
      <Prose lines={stop.lines} />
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
                  cue: "truth",
                  account: true,
                  onClick: speakAsHeDid,
                },
                ...(index === 0 && !story.withheld
                  ? [
                      {
                        label: "Leave the forty days out",
                        detail: "Say only that God is patient, and keep the judgment in your pocket.",
                        cue: "hide" as const,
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
                    className="flex min-h-12 items-center gap-3 rounded-card border border-sand/30 bg-sea px-3 py-3 text-left text-base font-medium text-foam disabled:opacity-40"
                  >
                    <span className="grid size-11 shrink-0 place-items-center rounded-full border border-gold text-gold" aria-hidden>
                      <MessageSquare className="size-5" />
                    </span>
                    <Label>{PARTS[partIndex]}</Label>
                  </button>
                );
              })}
            </div>
            <p className="text-sm text-muted">
              <Label>Tap the warning in order. A wrong word makes them turn aside.</Label>
            </p>
            {index === 0 && !story.withheld && progress === 0 && (
              <ChoiceStack
                tone="mercy"
                choices={[
                  {
                    label: "Leave the forty days out",
                    detail: "Say only that God is patient, and keep the judgment in your pocket.",
                    cue: "hide",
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
                cue: "mercy",
                onClick: speakConcern,
              },
              {
                label: "Stop there, and nothing kind",
                detail: "You do not tell them mercy is even possible.",
                cue: "anger",
                account: true,
                onClick: speakContempt,
              },
            ]}
          />
        </div>
      )}
    </SceneFrame>
  );
}

const SIGNS = [
  {
    icon: Users,
    title: "The people",
    text: "They put faith in God, proclaim a fast, and put on sackcloth, from the greatest of them to the least.",
  },
  {
    icon: Crown,
    title: "The king",
    text: "He rises from his throne, lays aside his official garment, covers himself with sackcloth, and sits in the ashes.",
  },
  {
    icon: PawPrint,
    title: "The animals",
    text: "No person and no animal tastes food. They call out to God and turn back from the violence in their hands.",
  },
];

export function CityTurns() {
  const { story, choose } = useStory();
  const ran = story.boarded || story.turnedAtDock || story.triedFleeAgain;
  const mercy =
    story.contempt > story.compassion
      ? "They do not turn because your voice was kind. They turn because the proclamation was true. Jehovah sees their works. He feels regret over the calamity, and he does not bring it."
      : "Jehovah sees their works, that they have turned back from their bad way. He feels regret over the calamity he had spoken of, and he does not bring it.";

  return (
    <SceneFrame kicker="Jonah 3:5–10" title="The city turns back" image="/art/nineveh.jpg">
      {story.consequence ? <Consequence text={story.consequence} /> : null}
      <Narrate text={SIGNS.map((sign) => `${sign.title}. ${sign.text}`).join(" ")} />
      <ul className="flex flex-col gap-3">
        {SIGNS.map((sign) => (
          <li key={sign.title} className="flex items-start gap-3 rounded-card border border-sand/25 bg-deep px-3 py-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-full border border-gold text-gold" aria-hidden>
              <sign.icon className="size-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-medium text-gold">
                <Label>{sign.title}</Label>
              </span>
              <span className="mt-1 block text-sm leading-relaxed text-foam">
                <Label>{sign.text}</Label>
              </span>
            </span>
          </li>
        ))}
      </ul>
      <Prose lines={[mercy]} />
      <ChoiceStack
          tone="mercy"
          choices={[
            {
              label: "Let them live. That was inside the warning",
              detail: "A warning he sends is already an offer of mercy.",
              cue: "mercy",
              onClick: () =>
                choose(
                  () => ({ gladForMercy: true }),
                  "You let the city’s sackcloth be good news. Forty days were never a dare you hoped they would lose.",
                  { phase: "plant", step: 0 },
                ),
            },
            ran
              ? {
                  label: "This is why I ran",
                  detail: "You knew he was compassionate and merciful, slow to anger and abundant in loyal love.",
                  cue: "anger",
                  account: true,
                  onClick: () =>
                    choose(
                      () => ({ gladForMercy: false }),
                      "You say it to Jehovah outright. You fled because you suspected he would feel regret over the calamity. You wanted the warning more than the mercy.",
                      { phase: "plant", step: 0 },
                    ),
                }
              : {
                  label: "I still wish the city would fall",
                  detail: "You did the preaching. You do not share the pity.",
                  cue: "anger",
                  onClick: () =>
                    choose(
                      () => ({ gladForMercy: false }),
                      "The assignment is finished, and you are not glad. His mercy feels, to you, like a complication.",
                      { phase: "plant", step: 0 },
                    ),
                },
          ]}
        />
    </SceneFrame>
  );
}
