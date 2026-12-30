import { Redirect, useLocalSearchParams } from "expo-router";

import { DoneScreen } from "@/features/cook/DoneScreen";
import { useAppState } from "@/store/store";

export default function Done() {
  const { t } = useLocalSearchParams<{ t: string }>();
  const entry = useAppState().log.find((x) => x.t === Number(t));
  if (!entry) return <Redirect href="/" />;
  return <DoneScreen key={entry.t} entry={entry} />;
}
