import { useEffect, useState } from "react";

const KEY = "jonah-type";
export const TYPE_MIN = -2;
export const TYPE_MAX = 4;

const listeners = new Set<() => void>();
let step = 0;

export function readTypeStep() {
  if (typeof localStorage === "undefined") return 0;
  const raw = Number(localStorage.getItem(KEY));
  if (!Number.isFinite(raw)) return 0;
  return Math.min(TYPE_MAX, Math.max(TYPE_MIN, Math.round(raw)));
}

export function applyTypeStep(next: number) {
  step = Math.min(TYPE_MAX, Math.max(TYPE_MIN, next));
  if (typeof document !== "undefined") {
    document.documentElement.style.fontSize = `${100 + step * 12.5}%`;
  }
  try {
    localStorage.setItem(KEY, String(step));
  } catch {
    /* private mode */
  }
  for (const listener of listeners) listener();
}

export function useTypeStep() {
  const [value, setValue] = useState(0);
  useEffect(() => {
    applyTypeStep(readTypeStep());
    const pull = () => setValue(step);
    pull();
    listeners.add(pull);
    return () => {
      listeners.delete(pull);
    };
  }, []);
  return value;
}
