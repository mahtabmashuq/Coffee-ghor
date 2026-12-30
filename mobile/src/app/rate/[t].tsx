import { Redirect, useLocalSearchParams } from "expo-router";

import { RateScreen } from "@/features/rating/RateScreen";
import { useAppState } from "@/store/store";

export default function Rate() {
  const { t } = useLocalSearchParams<{ t: string }>();
  const entry = useAppState().log.find((x) => x.t === Number(t));
  if (!entry) return <Redirect href="/" />;
  return <RateScreen key={entry.t} entry={entry} />;
}
