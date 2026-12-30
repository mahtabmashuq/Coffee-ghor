import { useEffect, useRef, type ComponentRef } from "react";
import { View, type ScrollView } from "react-native";

import { plural, recipeById, whenText, type LogEntry } from "@/core/index.ts";
import { Cup } from "@/drinks";
import { goBack } from "@/lib/nav";
import { useAppState } from "@/store/store";
import { corner, radius, space, usePalette } from "@/theme";
import { Button, Header, Screen, Txt } from "@/ui";
import { RatingBlock, RatingButtons } from "./RatingBlock";
import { rimOf } from "./rim";
import { useRating } from "./useRating";

/** Rate a drink later, from home or Learn. */
export function RateScreen({ entry }: { entry: LogEntry }) {
  const p = usePalette();
  const S = useAppState();
  const recipe = recipeById(entry.d);
  const rating = useRating(entry);
  const { saved, done } = rating.draft;
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  useEffect(() => { scroll.current?.scrollTo({ y: 0, animated: false }); }, [saved, done.length]);
  return (
    <Screen
      sheet scrollRef={scroll}
      header={<Header title={saved ? recipe.name : `Rate your ${recipe.name}`} backIcon="x" />}
      footer={saved ? <Button label="Done" onPress={() => { if (!rating.justMoved()) goBack(); }} /> : <RatingButtons rating={rating} later={() => goBack()} />}
      contentStyle={{ gap: space.xl }}
    >
      <View style={{ gap: space.sm }}>
        {/* The mug as it stands on the shelf: its rim turns gold when someone gives it five stars. */}
        <View style={{ ...corner(radius.group), overflow: "hidden", backgroundColor: p.wall, alignItems: "center", paddingTop: space.md }}>
          <Cup recipe={recipe} rim={rimOf(S, entry.d)} size={104} />
          <View style={{ alignSelf: "stretch", height: 14, backgroundColor: p.counter }}><View style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 5, backgroundColor: p.counterEdge }} /></View>
        </View>
        <Txt color="muted">{`Made ${lowerFirst(whenText(entry.t))} for ${plural(entry.n, "person", "people")}`}</Txt>
      </View>
      <RatingBlock rating={rating} recipe={recipe} />
    </Screen>
  );
}
/** "today" and "yesterday" inside a sentence. A date keeps its capital. */
const lowerFirst = (s: string) => (/^(Today|Yesterday)$/.test(s) ? s.toLowerCase() : `on ${s}`);
