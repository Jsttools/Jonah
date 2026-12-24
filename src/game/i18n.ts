import { useEffect, useState } from "react";

export const LANGUAGES: ReadonlyArray<readonly [string, string]> = [
  ["en", "English"],
  ["es", "Español"],
  ["fr", "Français"],
  ["pt", "Português"],
  ["de", "Deutsch"],
  ["it", "Italiano"],
  ["nl", "Nederlands"],
  ["pl", "Polski"],
  ["ru", "Русский"],
  ["uk", "Українська"],
  ["ar", "العربية"],
  ["hi", "हिन्दी"],
  ["zh-CN", "中文"],
  ["ja", "日本語"],
  ["ko", "한국어"],
  ["sw", "Kiswahili"],
  ["id", "Bahasa Indonesia"],
];

const KEY = "jonah-lang";
const KEEP = ["Jehovah", "Jonah", "Nineveh", "Tarshish", "Joppa", "Amittai", "Hebrew"];
const listeners = new Set<() => void>();
const memory = new Map<string, string>();
const inflight = new Map<string, Promise<string>>();

export function currentLanguage() {
  if (typeof localStorage === "undefined") return "en";
  return localStorage.getItem(KEY) || "en";
}

export function subscribeLanguage(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function emit() {
  for (const listener of listeners) listener();
}

export function chooseLanguage(code: string) {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(KEY, code);
  if (typeof document !== "undefined") {
    document.documentElement.lang = code;
    document.documentElement.dir = code === "ar" ? "rtl" : "ltr";
  }
  emit();
}

export function useLanguage() {
  const [lang, setLang] = useState("en");
  useEffect(() => {
    setLang(currentLanguage());
    return subscribeLanguage(() => setLang(currentLanguage()));
  }, []);
  return lang;
}

function shield(text: string) {
  const slots: string[] = [];
  const safe = text.replace(new RegExp(KEEP.join("|"), "g"), (name) => {
    const slot = slots.length;
    slots.push(name);
    return `{{${slot}}}`;
  });
  return { safe, slots };
}

function restore(line: string, slots: string[]) {
  return line.replace(/\{\{(\d+)\}\}/g, (_, index: string) => slots[Number(index)] ?? "");
}

/** Sends one English label to Google Translate. Names such as Jehovah are put back afterward. */
export async function translateLine(text: string, lang = currentLanguage()) {
  if (!text || lang === "en") return text;
  const key = `${lang}\n${text}`;
  const known = memory.get(key);
  if (known) return known;
  const pending = inflight.get(key);
  if (pending) return pending;
  const job = (async () => {
    try {
      const stored = sessionStorage.getItem(`tr:${key}`);
      if (stored) {
        memory.set(key, stored);
        return stored;
      }
    } catch {
      /* private mode */
    }
    const { safe, slots } = shield(text);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(lang)}&dt=t&q=${encodeURIComponent(safe)}`;
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) return text;
      const data = (await response.json()) as [[string, string][]];
      const line = restore((data[0] ?? []).map((part) => part[0] ?? "").join(""), slots);
      if (!line) return text;
      memory.set(key, line);
      try {
        sessionStorage.setItem(`tr:${key}`, line);
      } catch {
        /* ignore quota */
      }
      return line;
    } catch {
      return text;
    } finally {
      clearTimeout(timer);
      inflight.delete(key);
    }
  })();
  inflight.set(key, job);
  return job;
}

export function usePhrase(text: string) {
  const lang = useLanguage();
  const [shown, setShown] = useState(text);
  useEffect(() => {
    let stop = false;
    if (lang === "en") {
      setShown(text);
      return;
    }
    void translateLine(text, lang).then((line) => {
      if (!stop) setShown(line);
    });
    return () => {
      stop = true;
    };
  }, [text, lang]);
  return shown;
}
