import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { AppState } from "react-native";

/** The time, read again whenever you come back, so an app left open overnight shows today's special. */
export function useNow(): number {
  const [now, setNow] = useState(() => Date.now());
  useFocusEffect(useCallback(() => {
    setNow(Date.now());
    const sub = AppState.addEventListener("change", (s) => { if (s === "active") setNow(Date.now()); });
    return () => sub.remove();
  }, []));
  return now;
}
