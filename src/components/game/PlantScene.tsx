import { useStory } from "@/components/game/story-context";
import { ChoiceStack, Consequence, ContinueButton, Prose, Quote, SceneFrame } from "@/components/game/ui";

const PLANT_QUOTE =
  "You felt sorry for the bottle-gourd plant, which you did not toil upon or make get big, which proved to be a mere growth of a night and perished as a mere growth of a night. Ought I not to feel sorry for Nineveh the great city, in which there exist more than one hundred and twenty thousand men who do not at all know the difference between their right hand and their left, besides many domestic animals?";

export function PlantScene() {
  const { story, choose, advance, commit } = useStory();
  const withered = story.step >= 2;

  if (story.step <= 0) {
    return (
      <SceneFrame kicker="Jonah 4:5" title="East of the city" image="/art/plant.jpg">
        <Prose
          lines={
            story.gladForMercy
              ? [
                  "You go out of the city and make a shelter, and you sit in its shade to see what will happen. You are not cheering for ruin. You are still watching.",
                  "The lesson is not finished. Mercy has happened. What you do with it is still open.",
                ]
              : [
                  "This is highly displeasing to you, and you are hot with anger. You make a shelter east of the city and sit in its shade, waiting to see what will happen to Nineveh.",
                  "Jehovah asks: “Is it right for you to be so angry?”",
                ]
          }
        />
        {story.awaiting ? (
          <>
            <Consequence text={story.consequence} />
            <ContinueButton label="Night comes" onClick={advance} />
          </>
        ) : (
          <ChoiceStack
            choices={[
              {
                label: "Stay and watch",
                detail: "The forty days are not yours to hurry.",
                cue: "obey",
                account: true,
                onClick: () =>
                  choose(
                    () => ({}),
                    "You stay. A prophet can finish the route and still not understand the God who sent him.",
                    { phase: "plant", step: 1 },
                  ),
              },
            ]}
          />
        )}
      </SceneFrame>
    );
  }

  if (story.step === 1) {
    return (
      <SceneFrame kicker="Jonah 4:6" title="The bottle-gourd" image="/art/plant.jpg">
        <Prose
          lines={[
            "Jehovah God provides a bottle-gourd plant to grow up over you, shade for your head, to deliver you from your misery.",
            story.gladForMercy
              ? "You are grateful for it. A plant is easier to love than a city that frightened you."
              : "You rejoice greatly over the plant — more openly than you rejoiced over a spared city.",
          ]}
        />
        {story.awaiting ? (
          <>
            <Consequence text={story.consequence} />
            <ContinueButton label="Dawn" onClick={advance} />
          </>
        ) : (
          <ChoiceStack
            choices={[
              {
                label: "Rest in the shade",
                detail: "It grew in a night. You did not toil for it.",
                cue: "shade",
                account: true,
                onClick: () =>
                  choose(
                    () => ({}),
                    "The shade is a gift. You did not plant it, and you are glad of it anyway.",
                    { phase: "plant", step: 2 },
                  ),
              },
            ]}
          />
        )}
      </SceneFrame>
    );
  }

  if (story.step === 2) {
    return (
      <SceneFrame
        kicker="Jonah 4:7, 8"
        title="A worm, and the east wind"
        image="/art/plant.jpg"
        imageClass="withered-plate"
      >
        <Prose
          lines={[
            "At dawn the true God sends a worm. It strikes the bottle-gourd, and the plant withers.",
            "When the sun shines, God sends a scorching east wind. The sun beats on your head until you grow faint. You ask that you might die. It is better, you say, to die than to live.",
          ]}
        />
        {story.awaiting ? (
          <>
            <Consequence text={story.consequence} />
            <ContinueButton label="He asks about the plant" onClick={advance} />
          </>
        ) : (
          <ChoiceStack
            choices={[
              {
                label: "The shade is gone",
                detail: "You grieve a plant that lived a single night.",
                cue: "anger",
                account: true,
                onClick: () =>
                  choose(
                    () => ({}),
                    "What you feel for the plant is sharp, immediate, and entirely about your own comfort.",
                    { phase: "plant", step: 3 },
                  ),
              },
            ]}
          />
        )}
      </SceneFrame>
    );
  }

  if (story.step === 3) {
    return (
      <SceneFrame
        kicker="Jonah 4:9–11"
        title="Should I not feel sorry?"
        image="/art/plant.jpg"
        imageClass={withered ? "withered-plate" : undefined}
      >
        <Prose lines={["God asks: “Is it right for you to be so angry over the bottle-gourd plant?”"]} />
        <Quote text={PLANT_QUOTE} cite="Jonah 4:10, 11" />
        {story.awaiting ? (
          <>
            <Consequence text={story.consequence} />
            <ContinueButton label="Hear it once more" tone="mercy" onClick={advance} />
          </>
        ) : (
          <ChoiceStack
            tone="mercy"
            choices={[
              {
                label: "No. A plant is not a city",
                detail: "You did not make the gourd grow. He feels sorry for the people.",
                cue: "mercy",
                onClick: () =>
                  choose(
                    () => ({ plantAnswer: "taught" }),
                    "The anger loosens. More than one hundred and twenty thousand people, and their animals, outweigh a night’s shade.",
                    { phase: "plant", step: 4 },
                  ),
              },
              {
                label: "I have a right to be angry, even to death",
                detail: "That is what Jonah answers.",
                cue: "anger",
                account: true,
                onClick: () =>
                  choose(
                    () => ({ plantAnswer: "still-angry" }),
                    "You keep the heat. He has already said what the plant was for. He asks you anyway, a second time, in the quiet after the wind.",
                    { phase: "plant", step: 4 },
                  ),
              },
            ]}
          />
        )}
      </SceneFrame>
    );
  }

  if (story.step === 4 && story.plantAnswer === "still-angry" && !story.awaiting) {
    return (
      <SceneFrame
        kicker="Jonah 4:11"
        title="The question stays open"
        image="/art/plant.jpg"
        imageClass="withered-plate"
      >
        <Prose
          lines={
            story.guided
              ? [
                  "Jonah has said he is angry enough to die. The book does not record another reply.",
                  "Jehovah’s question is left standing over Nineveh — people who do not know their right hand from their left, and their animals.",
                ]
              : [
                  "Nineveh is still standing while you argue with a dead plant. Children who do not know their right hand from their left are breathing because he felt sorry.",
                  "You may finish this still angry. Or you may let his pity teach you.",
                ]
          }
        />
        {story.guided ? (
          <ChoiceStack
            tone="mercy"
            choices={[
              {
                label: "The question is left open",
                detail: "The book ends here.",
                cue: "hide",
                account: true,
                onClick: () =>
                  choose(
                    () => ({ plantAnswer: "still-angry" }),
                    "You will not share the pity. The city remains, and his question remains with it.",
                    { phase: "plant", step: 5 },
                  ),
              },
            ]}
          />
        ) : (
          <ChoiceStack
            tone="mercy"
            choices={[
              {
                label: "Teach me to see them as you do",
                detail: "The shade was never the point.",
                cue: "mercy",
                onClick: () =>
                  choose(
                    () => ({ plantAnswer: "taught" }),
                    "You let the lesson land late — the way Nineveh’s repentance was late, the way your own obedience may have been. He receives it.",
                    { phase: "plant", step: 5 },
                  ),
              },
              {
                label: "I still wish the city had fallen",
                detail: "Keep the anger. Leave his question unanswered.",
                cue: "anger",
                onClick: () =>
                  choose(
                    () => ({ plantAnswer: "still-angry" }),
                    "You will not share the pity. The city remains, with or without your blessing.",
                    { phase: "plant", step: 5 },
                  ),
              },
            ]}
          />
        )}
      </SceneFrame>
    );
  }

  return (
    <SceneFrame kicker="Jonah 4:11" title="People outweigh a plant" image="/art/plant.jpg" imageClass="withered-plate">
      {story.awaiting ? (
        <>
          <Consequence text={story.consequence} />
          <ContinueButton
            label="See how your account ends"
            tone="mercy"
            onClick={() => commit(() => ({}), { phase: "ending", step: 0 })}
          />
        </>
      ) : (
        <>
          <Prose
            lines={
              story.plantAnswer === "still-angry"
                ? [
                    "You will not share the pity. Nineveh stands anyway — people who do not know their right hand from their left, and their animals.",
                    "His question does not close just because you refuse it.",
                  ]
                : [
                    "You felt sorry for a bottle-gourd you did not work for, which grew in a night and died in a night.",
                    "He feels sorry for Nineveh. The assignment was never only a threat. It was mercy, wearing a warning.",
                  ]
            }
          />
          <ContinueButton
            label="See how your account ends"
            tone="mercy"
            onClick={() => commit(() => ({}), { phase: "ending", step: 0 })}
          />
        </>
      )}
    </SceneFrame>
  );
}
