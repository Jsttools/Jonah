import { useEffect, useState } from "react";
import { useA11y } from "@/game/a11y";
import { bindAudioVisibility } from "@/game/audio";
import { useLanguage } from "@/game/i18n";
import { useTypeStep } from "@/game/type-size";
import { StoryBeat } from "@/components/game/beats";
import { EndingScreen } from "@/components/game/EndingScreen";
import { FishScene } from "@/components/game/FishScene";
import { InfoNavProvider } from "@/components/game/info-nav";
import { InfoScreen } from "@/components/game/InfoScreen";
import { LearnScreen } from "@/components/game/LearnScreen";
import { NinevehScene } from "@/components/game/NinevehScene";
import { PlantScene } from "@/components/game/PlantScene";
import { StormScene } from "@/components/game/StormScene";
import { StoryProvider, useStory } from "@/components/game/story-context";
import { TitleScreen } from "@/components/game/TitleScreen";

function Boot() {
  const lang = useLanguage();
  useA11y();
  useTypeStep();
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);
  return null;
}

function Stage() {
  const { story, hydrated } = useStory();

  useEffect(() => bindAudioVisibility(), []);

  if (!hydrated || story.phase === "title") return <TitleScreen />;
  if (story.phase === "storm") return <StormScene />;
  if (story.phase === "fish") return <FishScene />;
  if (story.phase === "nineveh") return <NinevehScene />;
  if (story.phase === "plant") return <PlantScene />;
  if (story.phase === "ending") return <EndingScreen />;
  return <StoryBeat />;
}

function Shell() {
  const { beginGuided } = useStory();
  const [gate, setGate] = useState<"learn" | "play">("learn");
  const [info, setInfo] = useState(false);

  return (
    <InfoNavProvider value={() => setInfo(true)}>
      <Boot />
      {info ? (
        <InfoScreen onBack={() => setInfo(false)} />
      ) : gate === "learn" ? (
        <LearnScreen
          onInfo={() => setInfo(true)}
          onOpen={() => setGate("play")}
          onGuide={() => {
            beginGuided();
            setGate("play");
          }}
        />
      ) : (
        <Stage />
      )}
    </InfoNavProvider>
  );
}

export function Game() {
  return (
    <StoryProvider>
      <Shell />
    </StoryProvider>
  );
}
