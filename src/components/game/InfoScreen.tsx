import { ArrowLeft } from "lucide-react";
import { toggleA11y, useA11y, type A11y } from "@/game/a11y";
import { LANGUAGES, chooseLanguage, useLanguage, usePhrase } from "@/game/i18n";
import { TYPE_MAX, TYPE_MIN, applyTypeStep, useTypeStep } from "@/game/type-size";
import { Label } from "@/components/game/text";

export function InfoScreen({ onBack }: { onBack: () => void }) {
  const lang = useLanguage();
  const back = usePhrase("Back");
  const a11y = useA11y();
  const typeStep = useTypeStep();

  return (
    <div className="h-dvh overflow-y-auto bg-abyss text-foam">
      <header className="sticky top-0 z-10 flex items-center gap-2 bg-abyss/90 px-3 py-2 backdrop-blur">
        <button
          type="button"
          onClick={onBack}
          aria-label={back}
          className="grid size-11 place-items-center rounded-full border border-sand/30 text-sand"
        >
          <ArrowLeft className="size-5" aria-hidden />
        </button>
        <h1 className="font-display text-xl text-foam">
          <Label>Info/Language</Label>
        </h1>
      </header>
      <div className="mx-auto flex w-full max-w-lg flex-col gap-4 px-4 pt-2 pb-10">
        <label className="flex flex-col gap-2">
          <span className="text-sm tracking-wide text-gold uppercase">
            <Label>Language</Label>
          </span>
          <select
            className="lang-select"
            value={lang}
            aria-label="Language"
            onChange={(event) => chooseLanguage(event.target.value)}
          >
            {LANGUAGES.map(([code, name]) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <p className="text-sm leading-relaxed text-muted">
          <Label>Google Translate is used for the words of this app. Jehovah’s name is left as Jehovah.</Label>
        </p>

        <div className="flex items-center justify-between gap-3">
          <p className="font-medium text-foam">
            <Label>Text size</Label>
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              className="type-btn"
              aria-label="Smaller text"
              disabled={typeStep <= TYPE_MIN}
              onClick={() => applyTypeStep(typeStep - 1)}
            >
              -A
            </button>
            <button
              type="button"
              className="type-btn"
              aria-label="Larger text"
              disabled={typeStep >= TYPE_MAX}
              onClick={() => applyTypeStep(typeStep + 1)}
            >
              +A
            </button>
          </div>
        </div>

        <h2 className="font-display text-2xl text-foam">
          <Label>Accessibility</Label>
        </h2>
        <A11yRow label="High contrast" on={a11y.contrast} setting="contrast" />
        <A11yRow label="Bigger targets" on={a11y.targets} setting="targets" />
        <A11yRow label="Don’t use color alone" note="Add a check" on={a11y.checks} setting="checks" />
        <A11yRow label="Read each page" note="Speaks the page you are on" on={a11y.read} setting="read" />

        <h2 className="font-display text-2xl text-foam">
          <Label>How to play</Label>
        </h2>
        <p className="leading-relaxed">
          <Label>Open the account to choose. As Jonah did follows the book in order, and his choices are marked.</Label>
        </p>
        <p className="leading-relaxed">
          <Label>On the ship, throw cargo and bail — the storm still belongs to Jehovah.</Label>
        </p>
        <p className="leading-relaxed">
          <Label>Inside the great fish, pray through three days and three nights.</Label>
        </p>
        <p className="leading-relaxed">
          <Label>In Nineveh, speak the warning in order, then answer the question about the plant.</Label>
        </p>

        <h2 className="font-display text-2xl text-foam">
          <Label>For more information</Label>
        </h2>
        <a
          className="font-medium text-sand underline decoration-gold underline-offset-4"
          href="https://wol.jw.org/en/wol/b/r1/lp-e/nwtsty/32/1"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Label>Read Jonah 1–4</Label>
        </a>
        <p className="text-sm leading-relaxed text-muted">
          <Label>— not an official publication of Jehovah’s Witnesses.</Label>
        </p>
        <p className="text-sm leading-relaxed text-muted">
          <Label>The account follows the book of Jonah. Information source jw.org and wol.jw.org.</Label>
        </p>
      </div>
    </div>
  );
}

function A11yRow({
  label,
  note,
  on,
  setting,
}: {
  label: string;
  note?: string;
  on: boolean;
  setting: keyof A11y;
}) {
  return (
    <button
      type="button"
      className="a11y-row"
      role="switch"
      aria-checked={on}
      onClick={() => toggleA11y(setting)}
    >
      <span className="min-w-0 text-left">
        <span className="block font-medium">
          <Label>{label}</Label>
        </span>
        {note ? (
          <span className="block text-sm text-muted">
            <Label>{note}</Label>
          </span>
        ) : null}
      </span>
      <span className={on ? "a11y-pill on" : "a11y-pill"}>
        <Label>{on ? "On" : "Off"}</Label>
      </span>
    </button>
  );
}
