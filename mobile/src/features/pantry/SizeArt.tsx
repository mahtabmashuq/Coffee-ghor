import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";

import type { MokaSize } from "@/core/index.ts";
import { useStill } from "@/lib/access";
import { useLook } from "@/look";
import { HeroArt } from "@/look/Art";
import { cover, shot, type ArtName } from "@/look/pictures";
import { corner, ease, radius } from "@/theme";

/** Real pots, about 13 cm to 30 cm high, as a share of the largest. */
const POT: Record<MokaSize, number> = { 1: 0.44, 2: 0.52, 3: 0.58, 4: 0.64, 6: 0.75, 9: 0.87, 12: 1 };

/** Everything was photographed by one camera on one table of 390 by 300 points, and cut out in pieces of 234 by 281 around the middle of it. */
const PIECE = { w: 234, h: 280.8 }, FLOOR = 235;
const PIVOT = `${Math.round(((FLOOR - 150 + PIECE.h / 2) / PIECE.h) * 100)}%`;

/** `k`: its size, 1 for as large as it was photographed. It grows from the table up. */
function Piece({ name, x, k, frame }: { name: ArtName; x: number; k: number; frame: ReturnType<typeof cover> }) {
  const still = useStill(), { source } = shot(useLook().id, name);
  const at = useSharedValue(k);
  useEffect(() => { at.value = still ? k : ease(k); }, [k, still, at]);
  const grow = useAnimatedStyle(() => ({ transform: [{ scale: at.value }] }));
  if (source === null) return null;
  const f = frame.scale;
  return (
    <Animated.View style={[{ position: "absolute", left: frame.left + (195 + x - PIECE.w / 2) * f, top: frame.top + (150 - PIECE.h / 2) * f, width: PIECE.w * f, height: PIECE.h * f, transformOrigin: ["50%", PIVOT, 0] }, grow]}>
      <Image source={source} contentFit="fill" transition={0} accessible={false} style={{ width: "100%", height: "100%" }} />
    </Animated.View>
  );
}

/** What you own next to an espresso cup, which is always the same, so the size can be seen. The words beside it say the number. */
function Table({ name, k, height = 230, edge = false }: { name: ArtName; k: number; height?: number; edge?: boolean }) {
  const look = useLook().id;
  const [w, setW] = useState(0);
  const frame = cover(w, height, { ...shot(look, "size-table"), focus: [0.5, 0.56] });
  return (
    <View aria-hidden pointerEvents="none" onLayout={(e) => setW(e.nativeEvent.layout.width)} style={[{ height }, !edge && { ...corner(radius.group), overflow: "hidden" }]}>
      {w > 0 && (
        <HeroArt name="size-table" width={w} height={height} foot={edge ? undefined : 0} focus={[0.5, 0.56]}>
          <Piece name={name} x={-44} k={k} frame={frame} />
          <Piece name="size-cup" x={96} k={1} frame={frame} />
        </HeroArt>
      )}
    </View>
  );
}

export type SizeArtProps = { height?: number; /** Edge to edge with a soft foot, for the top of a page. */ edge?: boolean };
export const PotSizeArt = ({ size, ...rest }: SizeArtProps & { size: MokaSize }) => <Table name="size-pot" k={POT[size]} {...rest} />;
/** Volume grows with the cube of the height. An odd size from an old save stays inside the picture. */
export const JugSizeArt = ({ ml, ...rest }: SizeArtProps & { ml: number }) => <Table name="size-jug" k={Math.min(1, Math.max(0.6, Math.cbrt(ml / 1000)))} {...rest} />;
