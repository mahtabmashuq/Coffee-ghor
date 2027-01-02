import { useEffect } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { plural, type Recipe } from "@/core/index.ts";
import { useStill } from "@/lib/access";
import { ArtWords, cover, finishName, HeroArt, shot, useArtHeight, useLook } from "@/look";
import { out, space, usePalette } from "@/theme";
import { Display, Header, Txt, useScreenInsets, useTextScale } from "@/ui";

/** A row with a new badge, and the space above it. */
const BADGE = 72;

/**
 * How the finish looks on this screen: whether the words are in the cup, and how high the picture is. With a new badge it makes room for it,
 * or the stars would go under the button, and "Rate it later" would be all there is to press.
 */
export function useFinish(recipe: Recipe, badge: boolean): { inside: boolean; height: number } {
  const look = useLook(), window = useWindowDimensions(), scale = useTextScale();
  const within = useArtHeight(470), over = useArtHeight(352);
  // A low window has no room for words in the cup, and large words would not stay in it.
  // The words in the cup are dark, so they need pale foam under them. On black coffee or ice they stand under the picture.
  const pale = shot(look.id, finishName(recipe.id)).source === shot(look.id, "finish-foam").source;
  const inside = pale && look.finish === "inside" && window.height >= 640 && scale < 1.5;
  const less = badge ? BADGE : 0;
  return { inside, height: inside ? within - less : Math.min(over, Math.round(window.height * (scale >= 1.5 || window.height < 640 ? 0.36 : 0.46))) - less };
}

/** The drink from above. It leans back into place while the light comes up on it. `fresh`: it has just been made. */
export function FinishArt({ recipe, people, fresh, badge, onClose }: { recipe: Recipe; people: number; fresh: boolean; badge: boolean; onClose: () => void }) {
  const p = usePalette(), look = useLook(), still = useStill(), window = useWindowDimensions(), inset = useScreenInsets();
  const { inside, height } = useFinish(recipe, badge), name = finishName(recipe.id);
  const at = useSharedValue(still || !fresh ? 1 : 0);
  useEffect(() => { at.value = still ? 1 : withTiming(1, { duration: 1100, easing: out }); }, [still, at]);
  const settle = useAnimatedStyle(() => ({ transform: [{ scale: 1.07 - 0.07 * at.value }] }));
  const shade = useAnimatedStyle(() => ({ opacity: 0.8 * (1 - at.value) }));
  const words = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, at.value * 2 - 0.7)) }));
  // On a tablet, or a phone on its side, a picture this low would not reach the edges. It is drawn taller, and the cup is brought to the middle.
  const s = shot(look.id, name), full = Math.max(height, Math.ceil((window.width * s.h) / s.w / (window.width > 500 ? 1.4 : 1)));
  const c = cover(window.width, full, s), cup = c.top + s.focus[1] * c.height, up = Math.min(full - height, Math.max(0, cup - height / 2)), middle = cup - up;
  const wide = Math.min(320, c.width * 0.8);
  return (
    <View style={{ height, overflow: "hidden" }}>
      <Animated.View style={[{ marginTop: -up }, settle]}><HeroArt name={name} height={full} foot={0} /></Animated.View>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: p.bg }, shade]} />
      {/* The page comes up over the foot here, outside the part that moves, so it never shows an edge. */}
      <HeroFoot />
      {inside && (
        <Animated.View style={[{ position: "absolute", left: 0, right: 0, top: middle - 200, height: 400, alignItems: "center", justifyContent: "center" }, words]}>
          <View style={{ width: wide, alignItems: "center" }}>
            <Txt type="title" heading={false} color="onPrimary" aria-hidden accessibilityElementsHidden importantForAccessibility="no" maxFontSizeMultiplier={1.3}>Enjoy your</Txt>
            <Display max={54} align="center" color="onPrimary" label={`Enjoy your ${recipe.name}`}>{recipe.name}</Display>
            <Txt type="strong" color="onPrimary" align="center" maxFontSizeMultiplier={1.3} style={{ paddingTop: space.xs }}>{`Made for ${plural(people, "person", "people")}`}</Txt>
          </View>
        </Animated.View>
      )}
      {/* It goes up with the picture, so it never lies over the words that scroll under it. */}
      <ArtWords top={inset.top}><Header onBack={onClose} backIcon="x" backLabel="Close" /></ArtWords>
    </View>
  );
}

function HeroFoot() {
  const p = usePalette();
  return <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, bottom: -1, height: 91, backgroundImage: `linear-gradient(to top, ${p.bg}, ${p.bg}b8 30%, ${p.bg}00)` }} />;
}
