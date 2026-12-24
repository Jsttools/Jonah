import { createContext, useContext } from "react";

const InfoNavContext = createContext<() => void>(() => {});

export const InfoNavProvider = InfoNavContext.Provider;

export function useOpenInfo() {
  return useContext(InfoNavContext);
}
