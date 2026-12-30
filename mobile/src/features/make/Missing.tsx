import { router } from "expo-router";
import { View } from "react-native";

import { INGREDIENTS, TOOLS, missing, setPantry, type PantryId, type Recipe, type State } from "@/core/index.ts";
import { act } from "@/store/store";
import { space } from "@/theme";
import { Button, Notice } from "@/ui";

const LABEL = Object.fromEntries(Object.entries({ ...INGREDIENTS, ...TOOLS }).map(([id, [, label]]) => [id, label])) as Record<PantryId, string>;
/** What you would call it, for a button. */
const SHORT: Partial<Record<PantryId, string>> = { beans: "coffee beans", cocoa: "cocoa", butterscotch: "butterscotch sauce", cookies: "chocolate cookies", blender: "a blender" };
const and = (all: string[]): string => (all.length < 2 ? all.join("") : `${all.slice(0, -1).join(", ")} and ${all.at(-1)}`);

/** What the drink still needs. Most of the time it is in the house and only not ticked, so it can be ticked here. */
export function Missing({ S, recipe }: { S: State; recipe: Recipe }) {
  const lacks = missing(S, recipe);
  if (!lacks.length) return null;
  const fixes = (Object.keys(LABEL) as PantryId[]).filter((id) => !S.inv[id] && missing(setPantry(S, id, true), recipe).length < lacks.length);
  return (
    <Notice kind="bad" title="You can't make this yet" text={`It needs ${and(lacks)}.`}>
      <View style={{ gap: space.sm, alignItems: "flex-start" }}>
        {fixes.map((id) => <Button key={id} kind="soft" icon="check" haptic="select" label={`I have ${SHORT[id] ?? LABEL[id].toLowerCase()}`} onPress={() => act((s) => setPantry(s, id, true))} />)}
        <Button kind="quiet" haptic="none" label="Open Pantry" onPress={() => router.dismissTo("/pantry")} />
      </View>
    </Notice>
  );
}
