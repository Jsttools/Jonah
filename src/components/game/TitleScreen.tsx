import { BookOpen, Compass, Heart } from "lucide-react";
import { playTone, unlockAudio } from "@/game/audio";
import { useOpenInfo } from "@/components/game/info-nav";
import { Label, ReadAloud } from "@/components/game/text";
import { useStory } from "@/components/game/story-context";

const LESSONS = [
  {
    icon: Compass,
    title: "Obey the first time",
    text: "Running does not cancel an assignment. It raises the cost.",
  },
  {
    icon: Heart,
    title: "Mercy for a late return",
    text: "Jehovah receives people who turn back — a prophet, and a city.",
  },
  {
    icon: BookOpen,
    title: "Imperfect, and still sent",
    text: "He can use someone who finally listens.",
  },
];

export function TitleScreen() {
  const { hydrated, hasSave, begin, resume, story } = useStory();
  const openInfo = useOpenInfo();

  const start = (which: "begin" | "resume") => {
    try {
      unlockAudio();
      playTone("mercy", story.muted);
    } catch {
      /* sound is optional */
    }
    if (which === "begin") begin();
    else resume();
  };

  return (
    <div className="h-dvh overflow-y-auto bg-abyss text-foam">
      <div className="mx-auto flex min-h-full w-full max-w-lg flex-col px-4 pt-4 pb-8">
        <div className="mb-3 flex justify-end">
          <button
            type="button"
            onClick={openInfo}
            className="min-h-11 rounded-full border border-sand/40 px-4 text-sm font-medium text-sand"
          >
            <Label>Info/Language</Label>
          </button>
        </div>
        <div className="relative h-72 overflow-hidden rounded-card bg-sea sm:h-80">
          <img src="/art/title.jpg" alt="" className="size-full object-cover object-center" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-abyss via-abyss/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 px-4 pb-4">
            <p className="text-sm text-sand">
              <Label>Book of Jonah</Label>
            </p>
            <h1 className="font-display text-4xl leading-tight text-foam">
              <Label>Jonah and the Big Fish</Label>
            </h1>
          </div>
        </div>
        <p className="mt-4 text-base leading-relaxed text-foam">
          <Label>
            You are Jonah. Jehovah sends you to warn Nineveh. You decide whether to go — and what it costs if you run.
          </Label>
        </p>
        <ul className="mt-4 flex flex-col gap-3">
          {LESSONS.map((lesson) => (
            <li key={lesson.title} className="flex gap-3 rounded-card border border-sand/25 bg-deep px-3 py-3">
              <lesson.icon className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden="true" />
              <div>
                <p className="font-medium text-sand">
                  <Label>{lesson.title}</Label>
                </p>
                <p className="text-sm leading-relaxed text-muted">
                  <Label>{lesson.text}</Label>
                </p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm leading-relaxed text-muted">
          <Label>Choices change the cost, to you and sometimes to people near you. They do not rewrite Jehovah’s message.</Label>
        </p>
        <ReadAloud
          auto
          text="You are Jonah. Jehovah sends you to warn Nineveh. You decide whether to go, and what it costs if you run. Obey the first time. Running does not cancel an assignment. It raises the cost. Mercy for a late return. Jehovah receives people who turn back, a prophet and a city. Imperfect, and still sent. He can use someone who finally listens."
        />
        <div className="mt-5 flex flex-col gap-3">
          <button
            type="button"
            disabled={!hydrated}
            onClick={() => start("begin")}
            className="min-h-12 rounded-card bg-gold px-4 py-3 text-base font-medium text-ink disabled:opacity-60"
          >
            <Label>Begin the account</Label>
          </button>
          {hydrated && hasSave && (
            <button
              type="button"
              onClick={() => start("resume")}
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
