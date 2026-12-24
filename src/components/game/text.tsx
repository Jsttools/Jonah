import { useEffect } from "react";
import { speak, stopSpeak, useA11y } from "@/game/a11y";
import { useLanguage, usePhrase } from "@/game/i18n";

export function Label({ children }: { children: string }) {
  return <>{usePhrase(children)}</>;
}

export function ReadAloud({ text, auto = false }: { text: string; auto?: boolean }) {
  const on = useA11y().read;
  const lang = useLanguage();
  const shown = usePhrase(text);
  useEffect(() => {
    if (!on || !auto || !shown) return;
    speak(shown, lang);
    return () => stopSpeak();
  }, [on, auto, shown, lang]);
  if (!on || !text) return null;
  return (
    <button
      type="button"
      className="min-h-11 self-start rounded-card border border-sand/40 px-4 py-2 text-base font-medium text-foam"
      onClick={() => speak(shown, lang)}
    >
      <Label>Read this page</Label>
    </button>
  );
}
