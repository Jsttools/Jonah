import { useEffect, useRef, useState } from "react";
import type { PrayerLine } from "@/game/types";
import { Label } from "@/components/game/text";
import { useStory } from "@/components/game/story-context";
import {
  ChoiceStack,
  Consequence,
  ContinueButton,
  HopeMeter,
  Prose,
  Quote,
  SceneFrame,
} from "@/components/game/ui";

const DAYS: {
  title: string;
  lines: string[];
  humble: { label: string; detail: string; consequence: string };
  bitter: { label: string; detail: string; consequence: string };
}[] = [
  {
    title: "The first darkness",
    lines: [
      "Water closed over you. Weeds wrapped your head. The fish is not a tomb Jehovah forgot about.",
      "Hope falls while you stay silent. Pray before the dark gets the last word. Three days and three nights begin now.",
    ],
    humble: {
      label: "Call out from the distress",
      detail: "Out of the belly of Sheol, ask him to hear.",
      consequence:
        "The words are small in all that dark. They are still a prayer, not an excuse. Something in you turns back toward him.",
    },
    bitter: {
      label: "This is not fair",
      detail: "You only wanted to get away. Say that, and wait.",
      consequence:
        "The dark does not argue. It also does not become a shelter while you use it to defend the flight.",
    },
  },
  {
    title: "When the soul faints",
    lines: [
      "A second stretch of night. The ribs creak. You can remember Jehovah, or you can rehearse Nineveh’s violence and call it a reason.",
    ],
    humble: {
      label: "Remember Jehovah",
      detail: "Let the prayer go toward his holy temple.",
      consequence:
        "You remember who made the sea that took you, and who appointed the fish that did not. The prayer finds its direction.",
    },
    bitter: {
      label: "If I live, I still will not warn them",
      detail: "Keep the vow unmade. Nineveh does not deserve a prophet.",
      consequence:
        "You bargain with the dark. The fish keeps swimming. You are already refusing a word he has not even spoken the second time.",
    },
  },
  {
    title: "What you will pay",
    lines: [
      "The third night. Dry land is not yours to schedule. What you do with your voice still is.",
    ],
    humble: {
      label: "Salvation belongs to Jehovah",
      detail: "With thanksgiving you will pay what you vowed.",
      consequence:
        "You stop offering terms. The one who can save you is the one who sent you. The prayer finally agrees with him.",
    },
    bitter: {
      label: "Put me ashore. I will decide later",
      detail: "Ask for the beach and keep the vow in your pocket.",
      consequence:
        "You ask for rescue and reserve the right to run. The fish was never waiting on a better bargain.",
    },
  },
];

function Lamps({ days }: { days: PrayerLine[] }) {
  return (
    <div className="flex gap-3" aria-label="Three days and three nights">
      {[0, 1, 2].map((index) => {
        const day = days[index];
        const lit = day !== undefined;
        return (
          <div key={index} className="flex flex-1 flex-col gap-1">
            <span
              className={`h-2 rounded-full ${lit ? (day === "humble" ? "bg-gold lamp-live" : "bg-clay") : "bg-sea"}`}
            />
            <span className="text-xs text-muted">
              <Label>{`Day ${index + 1}`}</Label>
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function FishScene() {
  const { story, choose, advance, commit } = useStory();
  const dayIndex = story.step;
  const hopeRef = useRef(72);
  const [hope, setHope] = useState(72);

  useEffect(() => {
    if (story.awaiting || dayIndex >= 3) return;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      hopeRef.current = Math.max(0, hopeRef.current - 2.4 * dt);
      acc += dt;
      if (acc > 0.1) {
        acc = 0;
        setHope(hopeRef.current);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [story.awaiting, dayIndex]);

  if (dayIndex >= 3) {
    const humble = story.prayerDays.filter((day) => day === "humble").length;
    return (
      <SceneFrame kicker="Jonah 2:9, 10" title="He commands the fish" image="/art/fish.jpg">
        <Lamps days={story.prayerDays} />
        <HopeMeter value={hope} />
        <Prose
          lines={
            humble >= 2
              ? [
                  "With the voice of thanksgiving you have vowed to pay what you owe. Salvation belongs to Jehovah.",
                  "He commands the fish. The deep opens onto dry land.",
                ]
              : [
                  "The prayer was thin, and he commands the fish anyway. Mercy is not a wage you bargained into shape.",
                  "It vomits you toward the light. The assignment is still alive, because you are.",
                ]
          }
        />
        <Quote text="Salvation belongs to Jehovah." cite="Jonah 2:9" />
        <ContinueButton
          label="Onto the dry land"
          tone="deep"
          onClick={() => commit(() => ({}), { phase: "shore", step: 0 })}
        />
      </SceneFrame>
    );
  }

  const day = DAYS[dayIndex] ?? DAYS[0];

  const pick = (line: PrayerLine) => {
    const spoken = line === "humble" ? day.humble : day.bitter;
    hopeRef.current =
      line === "humble" ? Math.min(100, hopeRef.current + 34) : Math.max(8, hopeRef.current - 12);
    setHope(hopeRef.current);
    choose(
      (current) => ({ prayerDays: [...current.prayerDays, line].slice(0, 3) }),
      spoken.consequence,
      { phase: "fish", step: dayIndex + 1 },
    );
  };

  return (
    <SceneFrame kicker={`Inside the fish · day ${dayIndex + 1} of 3`} title={day.title} image="/art/fish.jpg">
      <Lamps days={story.prayerDays} />
      <HopeMeter value={hope} />
      <Prose lines={day.lines} />
      {story.awaiting ? (
        <>
          <Consequence text={story.consequence} />
          <ContinueButton label={dayIndex === 2 ? "The third night ends" : "Another night"} tone="deep" onClick={advance} />
        </>
      ) : (
        <ChoiceStack
          tone="deep"
          choices={[
            {
              label: day.humble.label,
              detail: day.humble.detail,
              cue: "pray",
              account: true,
              onClick: () => pick("humble"),
            },
            {
              label: day.bitter.label,
              detail: day.bitter.detail,
              cue: "anger",
              onClick: () => pick("bitter"),
            },
          ]}
        />
      )}
    </SceneFrame>
  );
}
