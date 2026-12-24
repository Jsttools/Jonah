import { useEffect, useState } from "react";

const KEY = "jonah-a11y";

export type A11y = {
  contrast: boolean;
  targets: boolean;
  checks: boolean;
  read: boolean;
};

const EMPTY: A11y = { contrast: false, targets: false, checks: false, read: false };
const listeners = new Set<() => void>();

export function currentA11y(): A11y {
  if (typeof localStorage === "undefined") return EMPTY;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<A11y>;
    return {
      contrast: Boolean(parsed.contrast),
      targets: Boolean(parsed.targets),
      checks: Boolean(parsed.checks),
      read: Boolean(parsed.read),
    };
  } catch {
    return EMPTY;
  }
}

export function applyA11y(prefs: A11y) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.toggle("a11y-contrast", prefs.contrast);
  root.classList.toggle("a11y-targets", prefs.targets);
  root.classList.toggle("a11y-checks", prefs.checks);
}

function emit() {
  for (const listener of listeners) listener();
}

export function setA11y(next: A11y) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* private mode */
  }
  applyA11y(next);
  emit();
}

export function toggleA11y(key: keyof A11y) {
  const current = currentA11y();
  setA11y({ ...current, [key]: !current[key] });
}

export function useA11y() {
  const [prefs, setPrefs] = useState<A11y>(EMPTY);
  useEffect(() => {
    applyA11y(currentA11y());
    const pull = () => setPrefs(currentA11y());
    pull();
    listeners.add(pull);
    return () => {
      listeners.delete(pull);
    };
  }, []);
  return prefs;
}

export function speak(text: string, lang: string) {
  if (typeof window === "undefined" || !window.speechSynthesis || !text) return;
  window.speechSynthesis.cancel();
  const line = new SpeechSynthesisUtterance(text);
  line.lang = lang || "en";
  line.rate = 0.92;
  window.speechSynthesis.speak(line);
}

export function stopSpeak() {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
}
