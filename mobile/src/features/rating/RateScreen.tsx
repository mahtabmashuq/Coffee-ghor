import { useEffect, useRef } from "react";
import { Platform, View } from "react-native";

import { plural, recipeById, whenText, type LogEntry } from "@/core/index.ts";
import { goBack } from "@/lib/nav";
import { ArtWords, HeroArt, useArtHeight } from "@/look";
import { corner, space, usePalette } from "@/theme";
import { Button, Display, Header, Screen, Txt, useTextScale } from "@/ui";
import type { ScreenScroll } from "@/ui/Screen";
import { RatingBlock, RatingButtons } from "./RatingBlock";
import { useRating } from "./useRating";

/** Rate a drink later, from home or Learn. */
export function RateScreen({ entry }: { entry: LogEntry }) {
  const p = usePalette();
  const recipe = recipeById(entry.d);
  const rating = useRating(entry);
  const { saved, done } = rating.draft;
  const height = useArtHeight(useTextScale() >= 1.5 ? 300 : 260);
  const scroll = useRef<ScreenScroll>(null);
  useEffect(() => { scroll.current?.scrollTo({ y: 0, animated: false }); }, [saved, done.length]);
  return (
    <Screen
      sheet scrollRef={scroll}
      hero={(
        <HeroArt name={`recipe-${recipe.id}`} height={height} foot={0} shade={height * 0.4}>
          {/* The words stand on the dark lower part, whatever the drink. */}
          <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: height * 0.75, backgroundImage: `linear-gradient(to top, ${p.scrim}, ${p.scrim} 40%, transparent)` }} />
          <ArtWords bottom={space.lg}>
            <Display max={38}>{saved ? recipe.name : `Rate your ${recipe.name}`}</Display>
            <Txt color="muted">{`Made ${lowerFirst(whenText(entry.t))} for ${plural(entry.n, "person", "people")}`}</Txt>
          </ArtWords>
          <ArtWords top={space.md}><Header backIcon="x" /></ArtWords>
          {Platform.OS === "android" && <View aria-hidden style={{ position: "absolute", top: space.sm, alignSelf: "center", width: 32, height: 4, ...corner(2), backgroundColor: p.onArt }} />}
        </HeroArt>
      )}
      footer={saved ? <Button label="Done" onPress={() => { if (!rating.justMoved()) goBack(); }} /> : <RatingButtons rating={rating} later={() => goBack()} />}
      contentStyle={{ paddingTop: space.xl }}
    >
      <RatingBlock rating={rating} recipe={recipe} sheet />
    </Screen>
  );
}
/** "today" and "yesterday" inside a sentence. A date keeps its capital. */
const lowerFirst = (s: string) => (/^(Today|Yesterday)$/.test(s) ? s.toLowerCase() : `on ${s}`);
