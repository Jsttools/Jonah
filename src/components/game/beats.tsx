import type { Dest, Story } from "@/game/types";
import { humbleCount, bitterCount } from "@/game/types";
import { useStory } from "@/components/game/story-context";
import { ChoiceStack, Consequence, ContinueButton, Prose, Quote, SceneFrame } from "@/components/game/ui";

type Choice = {
  label: string;
  detail: string;
  consequence: string;
  account?: boolean;
  patch: (story: Story) => Partial<Story>;
  next: Dest;
};

type Beat = {
  kicker: string;
  title: string;
  image: string;
  lines: (story: Story) => string[];
  quote?: { text: string; cite: string };
  choices: (story: Story) => Choice[];
};

const none = () => ({});

const BEATS: Record<string, Beat> = {
  commission: {
    kicker: "Jonah 1:1, 2",
    title: "The word of Jehovah",
    image: "/art/commission.jpg",
    lines: () => [
      "You are Jonah, son of Amittai. The word of Jehovah comes to you — not a suggestion, an assignment.",
      "Nineveh is the great city of Assyria, violent and far to the east. Tarshish is a ship in the other direction.",
    ],
    quote: {
      text: "Get up, go to Nineveh the great city, and proclaim against her that their badness has come up before me.",
      cite: "Jonah 1:2",
    },
    choices: () => [
      {
        label: "Get up and go east",
        detail: "Nineveh is the assignment, not a debate.",
        consequence:
          "You turn your face toward the great city. The word does not get softer because you agreed. It simply has a messenger.",
        patch: () => ({ obeyedFirst: true }),
        next: { phase: "road", step: 0 },
      },
      {
        label: "Run toward Tarshish",
        detail: "A ship west is as far from this assignment as you know how to go.",
        account: true,
        consequence:
          "You get up — but not to go. Tarshish is the other direction, away from the face of Jehovah.",
        patch: none,
        next: { phase: "dock", step: 0 },
      },
    ],
  },
  dock: {
    kicker: "Jonah 1:3",
    title: "Down at Joppa",
    image: "/art/joppa.jpg",
    lines: () => [
      "You go down to Joppa and find a ship going to Tarshish. The fare is in your hand.",
      "West leaves the assignment behind you. East is still open. Nobody on this quay can force the choice.",
    ],
    choices: () => [
      {
        label: "Pay the fare and go aboard",
        detail: "Down into the ship, away from Jehovah.",
        account: true,
        consequence:
          "You pay the fare and board. The coast falls behind. The assignment does not.",
        patch: () => ({ boarded: true }),
        next: { phase: "storm", step: 0 },
      },
      {
        label: "Do not pay. Turn back",
        detail: "The ship can sail without you.",
        consequence:
          "The coins stay in your hand. You point yourself east before the sea ever learns your name.",
        patch: () => ({ turnedAtDock: true }),
        next: { phase: "road", step: 0 },
      },
    ],
  },
  road: {
    kicker: "The road east",
    title: "A month of walking",
    image: "/art/road.jpg",
    lines: (story) =>
      story.turnedAtDock
        ? [
            "The ship leaves for Tarshish without you. Your fare never buys that flight.",
            "Nineveh is still many days to the east, and the people there are known for cruelty. Jehovah’s word is the same one you almost ran from.",
          ]
        : [
            "Nineveh lies hundreds of miles east. The journey will take about a month on foot, and the Assyrians are known for violence.",
            "None of that rewrites the word that came to you.",
          ],
    choices: () => [
      {
        label: "Carry the warning with a steady heart",
        detail: "Not because the city feels safe. Because the assignment is real.",
        consequence:
          "You walk. You are done negotiating with a word Jehovah has already spoken.",
        patch: none,
        next: { phase: "nineveh", step: 0 },
      },
      {
        label: "Drag your feet",
        detail: "Hope the assignment cools if you arrive late.",
        consequence:
          "You walk, but slowly, rehearsing reasons he might change his mind before you arrive. The road does not agree. The city gets closer anyway.",
        patch: () => ({ draggedFeet: true }),
        next: { phase: "nineveh", step: 0 },
      },
    ],
  },
  shore: {
    kicker: "Jonah 2:10; 3:1, 2",
    title: "Dry land",
    image: "/art/shore.jpg",
    lines: (story) => {
      const turned = humbleCount(story) >= bitterCount(story);
      return [
        "Jehovah commands the fish, and it vomits you onto the dry land. You do not even have to swim.",
        turned
          ? "The prayer from the inward parts is still in your mouth. Salvation belongs to Jehovah."
          : "You are alive. The prayer in the deep was thin, but the fish still obeyed. Mercy did not wait for a perfect prayer.",
        "Then the word of Jehovah occurs to you a second time.",
      ];
    },
    quote: {
      text: "Get up, go to Nineveh the great city, and proclaim to her the proclamation that I am speaking to you.",
      cite: "Jonah 3:2",
    },
    choices: () => [
      {
        label: "This time I will go",
        detail: "The beach is behind you. The proclamation is not yours to redesign.",
        account: true,
        consequence:
          "You get up and go to Nineveh in accord with the word of Jehovah. The second time, you listen.",
        patch: none,
        next: { phase: "nineveh", step: 0 },
      },
      {
        label: "I will try to run again",
        detail: "As if three days in the fish were a story you could step out of.",
        consequence: "You set your face toward the coast again.",
        patch: none,
        next: { phase: "blocked", step: 0 },
      },
    ],
  },
  blocked: {
    kicker: "The assignment stands",
    title: "No road west",
    image: "/art/shore.jpg",
    lines: () => [
      "Your strength fails toward Tarshish. Every path you try bends back east.",
      "The sailors, the storm, and the fish already paid part of the cost of the first flight. The assignment has not moved.",
    ],
    choices: () => [
      {
        label: "Then I will go — though I am not glad",
        detail: "Gladness was never the thing he asked for.",
        consequence:
          "You go. The proclamation is still the proclamation. Your mood does not get a vote.",
        patch: () => ({ triedFleeAgain: true }),
        next: { phase: "nineveh", step: 0 },
      },
    ],
  },
  spared: {
    kicker: "Jonah 3:5–10",
    title: "The city turns back",
    image: "/art/nineveh.jpg",
    lines: (story) => [
      "The men of Nineveh put faith in God. They proclaim a fast and put on sackcloth, from the greatest of them to the least.",
      "The word reaches the king. He rises from his throne, lays aside his official garment, covers himself with sackcloth, and sits in the ashes. No person and no animal is to taste food. They are to call out to God and turn back, each one from his bad way and from the violence in their hands.",
      story.contempt > story.compassion
        ? "They do not turn because your voice was kind. They turn because the proclamation was true. Jehovah sees their works. He feels regret over the calamity, and he does not bring it."
        : "Jehovah sees their works, that they have turned back from their bad way. He feels regret over the calamity he had spoken of, and he does not bring it.",
    ],
    choices: (story) => {
      const ran = story.boarded || story.turnedAtDock || story.triedFleeAgain;
      return [
        {
          label: "Let them live. That was inside the warning",
          detail: "A warning he sends is already an offer of mercy.",
          consequence:
            "You let the city’s sackcloth be good news. Forty days were never a dare you hoped they would lose.",
          patch: () => ({ gladForMercy: true }),
          next: { phase: "plant", step: 0 },
        },
        ran
          ? {
              label: "This is why I ran",
              detail: "You knew he was compassionate and merciful, slow to anger and abundant in loyal love.",
              account: true,
              consequence:
                "You say it to Jehovah outright. You fled because you suspected he would feel regret over the calamity. You wanted the warning more than the mercy.",
              patch: () => ({ gladForMercy: false }),
              next: { phase: "plant", step: 0 },
            }
          : {
              label: "I still wish the city would fall",
              detail: "You did the preaching. You do not share the pity.",
              consequence:
                "The assignment is finished, and you are not glad. His mercy feels, to you, like a complication.",
              patch: () => ({ gladForMercy: false }),
              next: { phase: "plant", step: 0 },
            },
      ];
    },
  },
};

export function StoryBeat() {
  const { story, choose, advance } = useStory();
  const beat = BEATS[story.phase];
  if (!beat) return null;
  const choices = beat.choices(story);

  return (
    <SceneFrame kicker={beat.kicker} title={beat.title} image={beat.image}>
      <Prose lines={beat.lines(story)} />
      {beat.quote && <Quote text={beat.quote.text} cite={beat.quote.cite} />}
      {story.awaiting ? (
        <>
          <Consequence text={story.consequence} />
          <ContinueButton label="Continue" onClick={advance} />
        </>
      ) : (
        <ChoiceStack
          choices={choices.map((choice) => ({
            label: choice.label,
            detail: choice.detail,
            account: choice.account,
            onClick: () => choose(choice.patch, choice.consequence, choice.next),
          }))}
        />
      )}
    </SceneFrame>
  );
}
