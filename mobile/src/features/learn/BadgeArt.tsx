import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { BADGE_ART } from "@/brand/badgeArt.ts";
import type { BadgeId } from "@/core/index.ts";
import { useCut } from "@/features/pantry/Crop";
import { useLook } from "@/look";
import { shot, type ArtName } from "@/look/pictures";
import { usePalette } from "@/theme";

export type BadgeArtProps = {
  id: BadgeId;
  /** True: the thing itself, photographed. False: an empty place with its outline drawn in it. */
  earned: boolean;
  /** Its width. A look with doorways makes it higher than wide. */
  size?: number;
  /** Names the badge for screen readers. Leave it out when its name is printed next to it. */
  label?: string;
};

/** One of the eleven. A photograph is something you have, a drawing is something you could have: no colour needed to tell. */
export function BadgeArt({ id, earned, size: width = 112, label }: BadgeArtProps) {
  const p = usePalette(), look = useLook().id;
  const { height, shape } = useCut(width);
  const picture = earned ? shot(look, `badge-${id}` as ArtName).source : null;
  const shapes = BADGE_ART[id].filter((s) => !s.facet || picture === null && earned), side = width * 0.66;
  return (
    <View
      accessible={!!label} accessibilityRole={label ? "image" : undefined} accessibilityLabel={label} aria-hidden={label ? undefined : true} pointerEvents="none"
      style={{ width, height, overflow: "hidden", backgroundColor: earned ? p.soft : undefined, ...shape }}
    >
      {picture !== null ? <Image source={picture} contentFit="cover" transition={0} accessible={false} style={StyleSheet.absoluteFill} /> : (
        <Svg width={side} height={side} viewBox="0 0 64 64" style={{ position: "absolute", left: (width - side) / 2, bottom: (height - side) * (height > width ? 0.38 : 0.5) }}>
          {/* A look without pictures of its own yet still shows an earned one in full colour. */}
          {shapes.map((s, i) => (earned
            ? <Path key={i} d={s.d} fill={s.fill ? p[s.fill] : "none"} stroke={s.line ? p[s.line] : undefined} strokeWidth={s.width} strokeLinecap="round" />
            : <Path key={i} d={s.d} fill={s.fill ? p.bg : "none"} stroke={p.rimOff} strokeWidth={(64 / side) * 1.6} strokeLinecap="round" strokeLinejoin="round" />))}
        </Svg>
      )}
      {!earned && <View style={[StyleSheet.absoluteFill, shape, { borderWidth: 1.5, borderColor: p.hair }]} />}
    </View>
  );
}
