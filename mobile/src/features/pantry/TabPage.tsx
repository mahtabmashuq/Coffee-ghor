import { useState, type ReactNode } from "react";
import { useWindowDimensions, View } from "react-native";

import { LiveTimer, useLiveTimer } from "@/features/LiveTimer";
import { useLook } from "@/look";
import { ArtWords, HeroArt, useArtHeight } from "@/look/Art";
import { cover, shot } from "@/look/pictures";
import { size, space } from "@/theme";
import { Display, Screen, useScreenInsets, useTextScale } from "@/ui";

/** How far down the picture cream words can be read, 4.5 to 1, with the shade over it: under this it turns to the colour of the page. */
const READ = 0.56;
/** Where the first thing in a picture begins, from 0 to 1, when words cannot be read over it. The milk is white, so the words of Pantry stand beside it. */
const THING: Partial<Record<Props["art"], number>> = { pantry: 0.435 };
/** The least there is for the things beside the words. */
const BESIDE = 108;
/** Enough for the longest line of the words, "You can make 3 of 14 drinks", so that a wider phone shows more of the things. */
const WORDS = 246;

/** The beans of Learn lie low in their picture, under the words. On a wide page it is drawn this large and shown from its foot, or they would be in the part that turns into the page. */
const LOW = { height: 330, scale: 1.4, focus: [0.5, 0.9] as [number, number], sides: 0.1 };

type Props = {
  title: string;
  /** The picture at the top, in the looks that open a page with one. */
  art: "pantry" | "learn";
  /** One or two quiet lines under the title. */
  words: ReactNode;
  children: ReactNode;
};

/** A tab that is not Home: its name as large as it goes, on a picture where the look has photographs and on the bare page where it has light. */
export function TabPage({ title, art, words, children }: Props) {
  const look = useLook(), photo = look.rows === "photo", { width } = useWindowDimensions();
  const top = useScreenInsets().top + space.lg;
  const least = Math.min(280, useArtHeight(236));
  const [tall, setTall] = useState(0);
  // Large words would push a running timer off the glass. Then only the name comes before it.
  const scale = useTextScale(), large = scale >= 1.4, after = !!useLiveTimer() && large;
  // On a phone the words have a column of their own and the picture moves to the right of it. Large words need the whole width, so they get the shade.
  const thing = photo && width <= 500 ? THING[art] : undefined, column = thing && !large ? Math.min(WORDS * scale, width - size.gutter - BESIDE) : undefined;
  const head = (
    <View onLayout={photo ? (e) => setTall(e.nativeEvent.layout.height) : undefined} style={{ gap: space.xs, maxWidth: column }}>
      <Display max={66}>{title}</Display>
      {!after && words}
    </View>
  );
  const low = photo && art === "learn" && width > 500 && !large ? LOW : undefined;
  const height = Math.max(low?.height ?? least, Math.ceil((top + tall) / READ));
  const now = cover(width, height, shot(look.id, art));
  const left = thing && column ? Math.max(now.left, size.gutter + column + space.xs - thing * now.width) : undefined;
  return (
    <Screen
      hero={photo ? <HeroArt name={art} height={height} left={left} scale={low?.scale} focus={low?.focus} sides={low?.sides} shade={height} hold={thing && large ? top + tall : 0}><ArtWords top={top}>{head}</ArtWords></HeroArt> : undefined}
      contentStyle={{ gap: space.xxl, paddingTop: photo ? 0 : space.xl }}
    >
      {!photo && head}
      <LiveTimer />
      {after && <View>{words}</View>}
      {children}
    </Screen>
  );
}
