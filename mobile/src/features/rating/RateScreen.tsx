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
  // Large words do not fit on the picture under the close button, so they stand on the page and the picture is only a strip.
  const large = useTextScale() >= 1.4, height = useArtHeight(large ? 120 : 260);
  const scroll = useRef<ScreenScroll>(null);
  useEffect(() => { scroll.current?.scrollTo({ y: 0, animated: false }); }, [saved, done.length]);
  const words = (
    <View>
      <Display max={38}>{saved ? recipe.name : `Rate your ${recipe.name}`}</Display>
      <Txt color="muted">{`Made ${lowerFirst(whenText(entry.t))} for ${plural(entry.n, "person", "people")}`}</Txt>
    </View>
  );
  return (
    <Screen
      sheet scrollRef={scroll}
      hero={(
        <HeroArt name={`recipe-${recipe.id}`} height={height} foot={0} shade={large ? 0 : height * 0.4}>
          {/* The words stand on the dark lower part, whatever the drink. */}
          {!large && <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: height * 0.75, backgroundImage: `linear-gradient(to top, ${p.scrim}, ${p.scrim} 40%, transparent)` }} />}
          {!large && <ArtWords bottom={space.lg}>{words}</ArtWords>}
          <ArtWords top={space.md}><Header backIcon="x" /></ArtWords>
          {Platform.OS === "android" && <View aria-hidden style={{ position: "absolute", top: space.sm, alignSelf: "center", width: 32, height: 4, ...corner(2), backgroundColor: p.onArt }} />}
        </HeroArt>
      )}
      footer={saved ? <Button label="Done" onPress={() => { if (!rating.justMoved()) goBack(); }} /> : <RatingButtons rating={rating} later={() => goBack()} />}
      contentStyle={{ paddingTop: large ? space.lg : space.xl, gap: space.lg }}
    >
      {large && words}
      <RatingBlock rating={rating} recipe={recipe} sheet />
    </Screen>
  );
}
/** "today" and "yesterday" inside a sentence. A date keeps its capital. */
const lowerFirst = (s: string) => (/^(Today|Yesterday)$/.test(s) ? s.toLowerCase() : `on ${s}`);
