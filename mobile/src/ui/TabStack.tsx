import { Slot, Stack } from "expo-router";

import { usePalette } from "@/theme";
import { NATIVE_BAR, useNativeHeader } from "./nativeHeader";

type Options = ReturnType<ReturnType<typeof useNativeHeader>>;
export type TabStackProps = { title: string; large?: boolean; left?: Options["unstable_headerLeftItems"] };

/** One tab's own stack, so that its bar at the top belongs to it. Without a native bar it adds nothing at all. */
export function TabStack({ title, large, left }: TabStackProps) {
  const p = usePalette();
  const bar = useNativeHeader();
  if (!NATIVE_BAR) return <Slot />;
  return (
    <Stack screenOptions={{ contentStyle: { backgroundColor: p.bg } }}>
      <Stack.Screen name="index" options={{ ...bar(title, { large }), unstable_headerLeftItems: left }} />
    </Stack>
  );
}
