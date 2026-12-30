import { useState, type ReactNode } from "react";
import { View } from "react-native";

import { LiveTimer, useLiveTimer } from "@/features/LiveTimer";
import { useLook } from "@/look";
import { ArtWords, HeroArt, useArtHeight } from "@/look/Art";
import { space } from "@/theme";
import { Display, Screen, useScreenInsets, useTextScale } from "@/ui";

/** How far down the picture cream words can be read, 4.5 to 1, with the shade over it: under this it turns to the colour of the page. */
const READ = 0.56;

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
  const photo = useLook().rows === "photo";
  const top = useScreenInsets().top + space.lg;
  const least = Math.min(280, useArtHeight(236));
  const [tall, setTall] = useState(0);
  // Large words would push a running timer off the glass. Then only the name comes before it.
  const large = useTextScale() >= 1.4, after = !!useLiveTimer() && large;
  const head = (
    <View onLayout={photo ? (e) => setTall(e.nativeEvent.layout.height) : undefined} style={{ gap: space.xs }}>
      <Display max={66}>{title}</Display>
      {!after && words}
    </View>
  );
  const height = Math.max(least, Math.ceil((top + tall) / READ));
  return (
    <Screen
      hero={photo ? <HeroArt name={art} height={height} shade={height}><ArtWords top={top}>{head}</ArtWords></HeroArt> : undefined}
      contentStyle={{ gap: space.xxl, paddingTop: photo ? 0 : space.xl }}
    >
      {!photo && head}
      <LiveTimer />
      {after && <View>{words}</View>}
      {children}
    </Screen>
  );
}
