import { endingFor } from "@/game/endings";
import { useStory } from "@/components/game/story-context";
import { Label } from "@/components/game/text";
import { ContinueButton, Narrate, SceneFrame } from "@/components/game/ui";

export function EndingScreen() {
  const { story, restart } = useStory();
  const ending = endingFor(story);

  return (
    <SceneFrame kicker="The account closes" title={ending.title} image="/art/commission.jpg">
      <Narrate
        text={[...ending.paragraphs, ending.lesson, ...ending.path.map((row) => `${row.moment}. ${row.what}`)].join(" ")}
      />
      <div className="flex flex-col gap-3">
        {ending.paragraphs.map((line) => (
          <p key={line} className="text-base leading-relaxed text-foam">
            <Label>{line}</Label>
          </p>
        ))}
      </div>
      <aside className="rounded-card border border-gold/50 bg-deep px-4 py-4">
        <p className="text-sm font-medium text-gold">
          <Label>What this shows</Label>
        </p>
        <p className="mt-2 text-base leading-relaxed text-foam">
          <Label>{ending.lesson}</Label>
        </p>
      </aside>
      <div className="flex flex-col gap-3">
        <h2 className="font-display text-xl text-sand">
          <Label>The way you walked</Label>
        </h2>
        <dl className="flex flex-col gap-3">
          {ending.path.map((row) => (
            <div key={row.moment} className="border-t border-sand/20 pt-3">
              <dt className="text-sm text-gold">
                <Label>{row.moment}</Label>
              </dt>
              <dd className="mt-1 text-sm leading-relaxed text-foam">
                <Label>{row.what}</Label>
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="text-sm leading-relaxed text-muted">
        <Label>Drawn from the book of Jonah.</Label>{" "}
        <a
          className="text-sand underline decoration-gold underline-offset-4"
          href="https://wol.jw.org/en/wol/b/r1/lp-e/nwtsty/32/1"
        >
          <Label>Read Jonah 1–4</Label>
        </a>{" "}
        <Label>in the New World Translation.</Label>
      </p>
      <ContinueButton label="Begin the account again" tone="mercy" onClick={restart} />
    </SceneFrame>
  );
}
