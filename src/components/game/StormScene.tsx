import { useEffect, useRef, useState } from "react";
import type { Dest, Story } from "@/game/types";
import { playTone, startRumble, stopRumble, unlockAudio } from "@/game/audio";
import { Label } from "@/components/game/text";
import { useStory } from "@/components/game/story-context";
import {
  ChoiceStack,
  Consequence,
  Prose,
  Quote,
  SceneFrame,
  SeaMeter,
  type Cue,
} from "@/components/game/ui";

type StormChoice = {
  label: string;
  detail: string;
  consequence: string;
  account?: boolean;
  cue: Cue;
  patch: (story: Story) => Partial<Story>;
  next: Dest;
};

const CRATES = [
  { id: "bow", label: "Throw the bow cargo", left: "10%", top: "16%" },
  { id: "mid", label: "Throw the midship bale", left: "58%", top: "12%" },
  { id: "stern", label: "Throw the stern crate", left: "28%", top: "42%" },
  { id: "rail", label: "Throw the rail bundle", left: "68%", top: "38%" },
];

function StormAsJonah() {
  const { story, choose } = useStory();
  return (
    <SceneFrame kicker="Jonah 1:4, 5" title="He goes down and sleeps" image="/art/storm.jpg" frameClass="sea-heel">
      {story.consequence ? <Consequence text={story.consequence} /> : null}
      <SeaMeter value={72} />
      <Prose
        lines={[
          "Jehovah hurls a strong wind. The mariners are afraid and throw the articles of the ship into the sea.",
          "Jonah does not help them. He goes down into the innermost part of the ship, lies down, and falls asleep.",
        ]}
      />
      <ChoiceStack
        tone="storm"
        choices={[
          {
            label: "Sleep below",
            detail: "The crew fights a storm that has his name on it.",
            cue: "hide",
            account: true,
            onClick: () =>
              choose(
                () => ({ helpedSailors: false, slept: true }),
                "You lie down in the inner part of the ship and fall asleep, while men who do not know your God fight a storm that has your name on it.",
                { phase: "storm", step: 1 },
              ),
          },
          {
            label: "Stay on deck and bail",
            detail: "Throw cargo with the mariners.",
            cue: "help",
            onClick: () =>
              choose(
                () => ({ helpedSailors: true, slept: false }),
                "You throw weight over the side and bail. The wind does not care. It was hurled because of you.",
                { phase: "storm", step: 1 },
              ),
          },
        ]}
      />
    </SceneFrame>
  );
}

function StormManage() {
  const { story, choose } = useStory();
  const [water, setWater] = useState(36);
  const [left, setLeft] = useState(CRATES.map((crate) => crate.id));
  const [bails, setBails] = useState(0);
  const waterRef = useRef(36);
  const leftRef = useRef(left.length);
  const bailsRef = useRef(0);
  const locked = useRef(false);
  const alive = useRef(true);
  const finishRef = useRef<(slept: boolean) => void>(() => {});

  finishRef.current = (slept: boolean) => {
    if (locked.current || !alive.current) return;
    locked.current = true;
    const helped = !slept && (bailsRef.current >= 2 || leftRef.current === 0);
    const consequence = slept
      ? "You lie down in the inner part of the ship and fall asleep, while men who do not know your God fight a storm that has your name on it."
      : helped
        ? "You throw weight over the side and bail until your hands split. The hull rides higher. The wind does not care. It was hurled because of you."
        : "The sea comes over the deck before the cargo is gone. Throwing and bailing were never going to calm a wind Jehovah hurled.";
    try {
      playTone("storm", story.muted);
    } catch {
      /* sound is optional */
    }
    choose(() => ({ helpedSailors: helped, slept }), consequence, { phase: "storm", step: 1 });
  };

  const finish = (slept: boolean) => finishRef.current(slept);

  useEffect(() => {
    unlockAudio();
    startRumble(story.muted);
    return () => stopRumble();
  }, [story.muted]);

  useEffect(() => {
    alive.current = true;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let elapsed = 0;
    const loop = (now: number) => {
      if (!alive.current) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed += dt;
      const rise = 1.5 + elapsed * 0.16;
      waterRef.current = Math.min(100, waterRef.current + rise * dt);
      acc += dt;
      if (acc > 0.08) {
        acc = 0;
        setWater(waterRef.current);
      }
      if (waterRef.current >= 100) {
        finishRef.current(false);
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      alive.current = false;
      cancelAnimationFrame(raf);
    };
  }, []);

  const dropWater = (amount: number) => {
    unlockAudio();
    waterRef.current = Math.max(8, waterRef.current - amount);
    setWater(waterRef.current);
    try {
      playTone("storm", story.muted);
    } catch {
      /* sound is optional */
    }
  };

  const throwCrate = (id: string) => {
    if (locked.current) return;
    setLeft((current) => {
      const next = current.filter((item) => item !== id);
      leftRef.current = next.length;
      return next;
    });
    dropWater(16);
  };

  const bail = () => {
    if (locked.current) return;
    bailsRef.current += 1;
    setBails(bailsRef.current);
    dropWater(13);
  };

  const ready = left.length === 0;
  const heel = water > 75 ? "sea-heel sea-heel-hard" : "sea-heel";

  return (
    <SceneFrame
      kicker="Jonah 1:4, 5"
      title="Keep the ship above water"
      image="/art/storm.jpg"
      frameClass={heel}
      imageOverlay={
        <>
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 bg-sea/75"
            style={{ height: `${Math.min(78, water * 0.7)}%` }}
          />
          {CRATES.filter((crate) => left.includes(crate.id)).map((crate) => (
            <button
              key={crate.id}
              type="button"
              aria-label={crate.label}
              onClick={() => throwCrate(crate.id)}
              className="absolute min-h-11 rounded-card border border-sand bg-sand/90 px-2 py-1 text-xs font-medium text-ink"
              style={{ left: crate.left, top: crate.top }}
            >
              <Label>Cargo</Label>
            </button>
          ))}
        </>
      }
    >
      {story.consequence ? <Consequence text={story.consequence} /> : null}
      <SeaMeter value={Math.round(water)} />
      <Prose
        lines={[
          "Jehovah hurls a strong wind. The mariners throw the articles of the ship into the sea. You can help them — or hide.",
          "Cargo lightens the hull. Bailing buys a breath. Neither one is a way to cancel the assignment.",
        ]}
      />
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={bail}
          className="min-h-12 rounded-card bg-clay px-3 py-3 text-base font-medium text-foam"
        >
          <Label>Bail the hold</Label>
        </button>
        <button
          type="button"
          onClick={() => finish(true)}
          className="min-h-12 rounded-card border border-sand/40 px-3 py-3 text-base font-medium text-foam"
        >
          <Label>Sleep below</Label>
        </button>
      </div>
      <p className="text-sm text-muted">
        <Label>Cargo still aboard</Label>: {left.length}. <Label>Times you bailed</Label>: {bails}.
      </p>
      {ready && (
        <button
          type="button"
          onClick={() => finish(false)}
          className="min-h-12 w-full rounded-card bg-gold px-4 py-3 text-base font-medium text-ink"
        >
          <Label>The wind is still rising — face the captain</Label>
        </button>
      )}
    </SceneFrame>
  );
}

function StormLot() {
  const { story, choose } = useStory();
  const [cast, setCast] = useState<"ready" | "falling" | "fallen">("ready");

  useEffect(() => {
    if (cast !== "falling") return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = window.setTimeout(() => setCast("fallen"), reduce ? 0 : 700);
    return () => window.clearTimeout(id);
  }, [cast]);

  const lots = [
    { name: "A mariner", hit: false },
    { name: "The captain", hit: false },
    { name: "Jonah", hit: true },
  ];

  return (
    <SceneFrame kicker="Jonah 1:6, 7" title="Cast the lots" image="/art/storm.jpg" frameClass="sea-heel">
      {story.consequence ? <Consequence text={story.consequence} /> : null}
      <SeaMeter value={82} />
      <Prose
        lines={
          story.slept
            ? [
                "The ship captain finds you in the hold. “Why are you sleeping? Get up, call out to your god! Perhaps the true God will show his concern for us, and we will not perish.”",
                "Then they say to one another: come, let us cast lots, so that we may know on whose account this calamity has come.",
              ]
            : [
                "The captain has you by the arm. “Call out to your god. Perhaps we will not perish.”",
                "Then they say: come, let us cast lots, so that we may know on whose account this calamity has come.",
              ]
        }
      />
      <div className="grid grid-cols-3 gap-2" aria-live="polite">
        {lots.map((lot) => {
          const fallen = cast === "fallen";
          const show = fallen ? lot.name : "A lot";
          const mark = fallen && lot.hit;
          return (
            <div
              key={lot.name}
              className={`${cast !== "ready" ? "lot-fall" : ""} grid min-h-16 place-items-center rounded-card border px-2 py-3 text-center text-sm font-medium ${
                mark ? "border-gold bg-gold text-ink" : "border-sand/30 bg-sea text-sand"
              } ${fallen && !lot.hit ? "opacity-40" : ""}`}
            >
              <Label>{show}</Label>
            </div>
          );
        })}
      </div>
      {cast === "ready" ? (
        <button
          type="button"
          onClick={() => {
            unlockAudio();
            playTone("storm", story.muted);
            setCast("falling");
          }}
          className="min-h-12 w-full rounded-card bg-gold px-4 py-3 text-base font-medium text-ink"
        >
          <Label>Cast the lots</Label>
        </button>
      ) : null}
      {cast === "falling" ? (
        <p className="text-sm text-sand">
          <Label>The lots are falling.</Label>
        </p>
      ) : null}
      {cast === "fallen" ? (
        <>
          <p className="text-base text-foam">
            <Label>The lot falls on you.</Label>
          </p>
          <ChoiceStack
            tone="storm"
            choices={[
              {
                label: "“I am a Hebrew”",
                detail: "You fear Jehovah, the God of the heavens, who made the sea and the dry land.",
                cue: "truth",
                account: true,
                onClick: () =>
                  choose(
                    () => ({ confessedLate: true, confessedEarly: true }),
                    "The men become even more afraid. They have learned you are running from the assignment of the God who made this sea.",
                    { phase: "storm", step: 3 },
                  ),
              },
              {
                label: "Say as little as you can",
                detail: "The lot already knows. Your silence will not uncast it.",
                cue: "hide",
                onClick: () =>
                  choose(
                    () => ({ confessedLate: true }),
                    "The sea grows more stormy around a silence. Hiding runs out of room. You tell them at last: you are a Hebrew, running from Jehovah.",
                    { phase: "storm", step: 3 },
                  ),
              },
            ]}
          />
        </>
      ) : null}
    </SceneFrame>
  );
}

function stepBody(story: Story): {
  title: string;
  kicker: string;
  lines: string[];
  quote?: { text: string; cite: string };
  meter: number;
  calm: boolean;
  choices: StormChoice[];
} {
  if (story.step === 2) {
    return {
      kicker: "Jonah 1:7–10",
      title: "The lot falls on you",
      meter: 88,
      calm: false,
      lines: [
        "They cast lots to find who is to blame. The lot falls on you.",
        "“What is your work, and where do you come from? What is your country, and from what people are you?”",
      ],
      choices: [
        {
          label: "“I am a Hebrew”",
          detail: "You fear Jehovah, the God of the heavens, who made the sea and the dry land.",
          cue: "truth",
          account: true,
          consequence:
            "The men become even more afraid. They have learned you are running from the assignment of the God who made this sea.",
          patch: () => ({ confessedLate: true, confessedEarly: true }),
          next: { phase: "storm", step: 3 },
        },
        {
          label: "Say as little as you can",
          detail: "The lot already knows. Your silence will not uncast it.",
          cue: "hide",
          consequence:
            "The sea grows more stormy around a silence. Hiding runs out of room. You tell them at last: you are a Hebrew, running from Jehovah.",
          patch: () => ({ confessedLate: true }),
          next: { phase: "storm", step: 3 },
        },
      ],
    };
  }
  if (story.step === 3) {
    return {
      kicker: "Jonah 1:11, 12",
      title: "What should we do to you?",
      meter: 94,
      calm: false,
      quote: {
        text: "I am a Hebrew, and I fear Jehovah the God of the heavens, the One who made the sea and the dry land.",
        cite: "Jonah 1:9",
      },
      lines: [
        "The sea is growing more and more stormy. They ask what they should do to you so it will calm down for them.",
      ],
      choices: [
        {
          label: "Throw me into the sea",
          detail: "The storm is because of you. Say so.",
          cue: "obey",
          account: true,
          consequence:
            "You tell them to lift you up and throw you in. They do not want your blood. They row hard for land anyway — and they cannot. The sea rises around their mercy.",
          patch: () => ({ volunteeredSea: true }),
          next: { phase: "storm", step: 4 },
        },
        {
          label: "Row for shore. Do not throw me",
          detail: "Make them spend their strength on your escape.",
          cue: "flee",
          consequence:
            "They seize the oars for you. Dry land will not take a man who is still running. The sea grows more and more stormy around the ship.",
          patch: () => ({ volunteeredSea: false }),
          next: { phase: "storm", step: 4 },
        },
      ],
    };
  }
  if (story.step === 4) {
    return {
      kicker: "Jonah 1:13–16",
      title: "They call on Jehovah",
      meter: 18,
      calm: true,
      lines: [
        "They call out to Jehovah: do not let us perish because of this man, and do not hold us responsible for innocent blood.",
        "Then they lift you up and throw you into the sea. The raging ceases.",
        "On the deck, men who had each called on his own god are struck with great fear of Jehovah. They offer a sacrifice to him and make vows. Mercy reached them — after a cost your flight made them pay.",
      ],
      choices: [
        {
          label: "The deep takes you",
          detail: "The sea is still. You are not on the ship anymore.",
          cue: "obey",
          account: true,
          consequence:
            "Jehovah appoints a great fish to swallow you. This is not an ending. It is three days and three nights, and the assignment is not over.",
          patch: () => ({}),
          next: { phase: "storm", step: 5 },
        },
      ],
    };
  }
  return {
    kicker: "Jonah 1:17",
    title: "A great fish",
    meter: 8,
    calm: true,
    lines: [
      "The deep closes over you, and then it does not. A great fish, appointed by Jehovah, swallows you.",
      "You come to be in its inward parts. Ahead of you are three days and three nights — long enough to pray, or long enough to keep arguing.",
    ],
    choices: [
      {
        label: "Into the inward parts",
        detail: "The fish is a shelter, and it is not a pardon from Nineveh.",
        cue: "pray",
        account: true,
        consequence: "Darkness. Ribs. A voice you can still use.",
        patch: () => ({}),
        next: { phase: "fish", step: 0 },
      },
    ],
  };
}

export function StormScene() {
  const { story, choose } = useStory();

  if (story.step === 0) return story.guided ? <StormAsJonah /> : <StormManage />;
  if (story.step === 1) return <StormLot />;

  const step = stepBody(story);
  const heel = step.calm ? "" : step.meter > 80 ? "sea-heel sea-heel-hard" : "sea-heel";

  return (
    <SceneFrame
      kicker={step.kicker}
      title={step.title}
      image={story.step >= 5 ? "/art/fish.jpg" : "/art/storm.jpg"}
      frameClass={story.step >= 5 ? "" : heel}
    >
      {story.consequence ? <Consequence text={story.consequence} /> : null}
      <SeaMeter value={step.meter} calm={step.calm} />
      <Prose lines={step.lines} />
      {step.quote && <Quote text={step.quote.text} cite={step.quote.cite} />}
      <ChoiceStack
        tone="storm"
        choices={step.choices.map((choice) => ({
          label: choice.label,
          detail: choice.detail,
          account: choice.account,
          cue: choice.cue,
          onClick: () => choose(choice.patch, choice.consequence, choice.next),
        }))}
      />
    </SceneFrame>
  );
}
