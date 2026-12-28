import { bitterCount, humbleCount, type Story } from "@/game/types";

export type EndingId = "willing" | "fare-unpaid" | "late-mercy" | "long-way" | "withered-shade";

export type Ending = {
  id: EndingId;
  title: string;
  lesson: string;
  paragraphs: string[];
  path: { moment: string; what: string }[];
};

export function resolveEnding(story: Story): EndingId {
  if (story.plantAnswer !== "taught") return "withered-shade";
  if (story.boarded) {
    const costly =
      story.slept ||
      !story.confessedEarly ||
      bitterCount(story) > humbleCount(story) ||
      story.contempt > story.compassion ||
      story.triedFleeAgain ||
      story.withheld;
    return costly ? "long-way" : "late-mercy";
  }
  if (story.turnedAtDock && story.contempt <= story.compassion && !story.draggedFeet) {
    return "fare-unpaid";
  }
  if (story.draggedFeet || story.contempt > story.compassion || story.withheld) return "long-way";
  return "willing";
}

function callLine(story: Story): string {
  if (story.boarded) return "You paid the fare at Joppa and ran toward Tarshish.";
  if (story.turnedAtDock) return "You reached the dock, and you did not pay the fare.";
  if (story.obeyedFirst) return "You got up and faced Nineveh the first time.";
  return "You took the road east.";
}

function seaLine(story: Story): string {
  if (!story.boarded) return "The sea never had to carry you. The storm was not sent.";
  const parts: string[] = [];
  if (story.slept) parts.push("You slept in the hold while they fought the wind.");
  else if (story.helpedSailors) parts.push("You threw cargo and bailed with the crew. The wind did not care.");
  else parts.push("You stayed on deck, and the sea still came over the side. Managing it was never going to calm it.");
  if (story.confessedEarly) parts.push("When the lot fell on you, you told them you feared Jehovah.");
  else parts.push("The lot found you, and you still tried to say as little as you could.");
  parts.push(
    story.volunteeredSea
      ? "You asked them to throw you into the sea."
      : "You asked them to row for shore. The sea would not allow it.",
  );
  return parts.join(" ");
}

function deepLine(story: Story): string {
  if (!story.boarded) return "There was no fish, because there was no flight into the deep.";
  const humble = humbleCount(story);
  const bitter = bitterCount(story);
  if (humble > bitter) return `Three days and three nights. ${humble} of your prayers turned back to Jehovah.`;
  if (bitter > humble) return "You lived in the fish, and most of the prayer still argued.";
  return "The prayer in the fish was divided — half return, half refusal.";
}

function cityLine(story: Story): string {
  const bits: string[] = [];
  if (story.compassion > 0) bits.push(`concern ${story.compassion}`);
  if (story.contempt > 0) bits.push(`contempt ${story.contempt}`);
  const tone = bits.length ? bits.join(", ") : "you still had to speak";
  const held = story.withheld ? " Once, you tried to leave the forty days out." : "";
  return `Nineveh heard the proclamation (${tone}).${held}`;
}

function plantLine(story: Story): string {
  if (story.plantAnswer === "taught") {
    return story.gladForMercy
      ? "You were glad the city lived, and the plant taught you why Jehovah was gladder."
      : "You came angry. The withered plant still turned you toward his pity.";
  }
  return "You kept the anger. The city stood anyway.";
}

function paragraphs(story: Story, id: EndingId): string[] {
  if (id === "willing") {
    return [
      "You got up the first time. Nineveh heard the warning while your feet and your heart were still aimed the same way.",
      "The king left his throne for sackcloth. Jehovah felt regret over the calamity and did not bring it. You did not begrudge them that mercy.",
      "Nothing was wasted on a storm, a fare, or three nights in the deep. The assignment was heavy. Obedience made it lighter — for you, and for everyone who never had to bail your flight.",
    ];
  }
  if (id === "fare-unpaid") {
    return [
      "Tarshish had a ship, and you had the fare. You turned around before either one could take you.",
      "That is not the same as never feeling the pull. It is better. The sea stayed calm. No sailor lost cargo for a prophet who would not speak. Nineveh still heard, and still turned back.",
      "The cheapest place to obey is the moment before you run.",
    ];
  }
  if (id === "late-mercy") {
    return [
      "You ran. Jehovah hurled a wind, the crew cried out to their gods, and the lot found you. Then a great fish — appointed, not accidental — kept you three days and three nights.",
      "From the inward parts you prayed, and this time the prayer agreed with him. Salvation belongs to Jehovah. On the shore the word came a second time, and you went.",
      "Nineveh’s sackcloth and your prayer in the dark are the same kind of mercy: he receives people who turn back late. He can use an imperfect man who finally listens.",
    ];
  }
  if (id === "long-way") {
    if (!story.boarded) {
      return [
        "You walked east, so the sailors never paid for a voyage you only considered. That part was kindness.",
        story.draggedFeet
          ? "On the road you dragged your feet, hoping the assignment would cool before you arrived."
          : "You reached the city with the warning still intact.",
        story.withheld
          ? "Once in Nineveh you tried to pocket the forty days. A warning you edit is no longer the proclamation he is speaking."
          : "The proclamation was spoken.",
        story.contempt > story.compassion
          ? "More than once you sounded as if you wanted the overthrow. The people turned back anyway. At the plant, you let his question in."
          : "At the bottle-gourd, you let his question in. Feet can obey before a heart is glad. He waited for the heart too.",
      ];
    }
    const cost: string[] = [];
    if (story.slept) cost.push("you slept while the crew fought a storm that had your name on it");
    if (!story.confessedEarly) cost.push("you tried to keep silent after the lot had already fallen on you");
    if (story.triedFleeAgain) cost.push("even the shore was not enough to stop you trying to run a second time");
    if (bitterCount(story) > humbleCount(story)) cost.push("the prayer in the fish stayed mostly bitter");
    if (story.contempt > story.compassion) cost.push("Nineveh heard the overthrow in a voice that did not want them spared");
    if (story.withheld) cost.push("you once tried to leave the forty days unsaid");
    const costLine =
      cost.length > 0
        ? `The long way charged a price: ${cost.join("; ")}.`
        : "The long way still cost three days in the deep.";
    return [
      "Running did not cancel the assignment. It raised the cost.",
      costLine,
      "Even so, the fish gave you back to dry land, the proclamation was spoken, and Nineveh turned from the violence in their hands. Jehovah felt regret over the calamity. Then the plant asked whether you would feel sorry for people the way you felt sorry for shade.",
      "You answered yes at last. Mercy was real. So was the bill the flight ran up — for you, and for people near you.",
    ];
  }
  if (!story.boarded) {
    return [
      "You carried the warning. That much the feet did. When Jehovah did not overthrow the city, you would not share his pity.",
      "A bottle-gourd that grew in a night mattered more to you than a great city — more than one hundred and twenty thousand people who did not know their right hand from their left, and their animals.",
      "Obedience of the feet is not the same as a merciful heart. The city is standing. His question is still open.",
    ];
  }
  return [
    "Nineveh is still standing. The king in ashes, the animals in sackcloth, the crowd who did not know right from wrong — Jehovah felt sorry for them. You felt sorry for a plant.",
    "He used you anyway. An imperfect man who finally went still carried a true warning, and the people turned back. His mercy did not need your approval to be mercy.",
    "The shade withered in a day. The question he asked you did not.",
  ];
}

const TITLES: Record<EndingId, string> = {
  willing: "A willing messenger",
  "fare-unpaid": "The fare not paid",
  "late-mercy": "Mercy for a late return",
  "long-way": "The long way back",
  "withered-shade": "The shade that withered",
};

const LESSONS: Record<EndingId, string> = {
  willing: "It is better to obey Jehovah the first time. A steady heart lets mercy arrive without dragging other people through your flight.",
  "fare-unpaid":
    "The moment before you run is the cheapest place to obey. Jehovah did not need a storm to get his message into the city.",
  "late-mercy":
    "Jehovah is merciful even to those who repent late — a prophet in the deep, and a violent city in sackcloth. He can use imperfect people who finally listen.",
  "long-way":
    "It is better to obey the first time. When you do turn back, he can still use you. The mercy is real. So is the cost of running — to you, and to people nearby.",
  "withered-shade":
    "Jehovah can finish an assignment through someone who finally goes, and still invite that person to see people as he does. His mercy does not require a bitter heart to accompany it.",
};

export function endingFor(story: Story): Ending {
  const id = resolveEnding(story);
  return {
    id,
    title: TITLES[id],
    lesson: LESSONS[id],
    paragraphs: paragraphs(story, id),
    path: [
      { moment: "The call", what: callLine(story) },
      { moment: "The sea", what: seaLine(story) },
      { moment: "The deep", what: deepLine(story) },
      { moment: "The city", what: cityLine(story) },
      { moment: "The plant", what: plantLine(story) },
    ],
  };
}
