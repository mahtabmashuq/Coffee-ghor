import { Image } from "expo-image";
import type { ReactNode } from "react";
import { View } from "react-native";

import type { DrinkId } from "@/core/index.ts";
import { useLook } from "@/look";
import { archOf, CupArt } from "@/look/Art";
import { shot, type ArtName } from "@/look/pictures";
import { corner, radius, usePalette } from "@/theme";

/** How a small picture is cut: a square photograph, or a doorway where the look has those. */
export function useCut(width: number): { height: number; shape: ReturnType<typeof corner> | ReturnType<typeof archOf> } {
  const arch = useLook().shelf === "arch";
  return { height: arch ? Math.round(width * 1.3) : width, shape: arch ? archOf(width) : corner(Math.min(radius.group, width * 0.24)) };
}

type Props = {
  name: ArtName;
  width: number;
  /** The point of the picture to look at, 0 to 1, and how close. */
  focus?: [x: number, y: number];
  zoom?: number;
  children?: ReactNode;
};

/** A detail of a large picture, small, beside the words it belongs to. Never read out: the words say it. */
export function Crop({ name, width: w, focus, zoom = 1, children }: Props) {
  const p = usePalette(), look = useLook(), { height: h, shape } = useCut(w);
  const s = shot(look.id, name), [fx, fy] = focus ?? s.focus;
  const scale = Math.max(w / s.w, h / s.h) * zoom, all = { width: s.w * scale, height: s.h * scale };
  const at = (box: number, full: number, f: number) => Math.min(0, Math.max(box - full, box / 2 - f * full));
  return (
    <View aria-hidden pointerEvents="none" style={{ width: w, height: h, overflow: "hidden", backgroundColor: p.soft, ...shape }}>
      {s.source !== null && <Image source={s.source} contentFit="fill" transition={0} accessible={false} style={{ position: "absolute", left: at(w, all.width, fx), top: at(h, all.height, fy), ...all }} />}
      {children}
    </View>
  );
}

/** A drink beside its name in a list. A cut-out cup needs something to stand on; one in an arch has its own light. */
export function CupTile({ drink, width: w }: { drink: DrinkId; width: number }) {
  const arch = useLook().shelf === "arch";
  if (arch) return <CupArt drink={drink} width={w} />;
  const cup = w * 0.72;
  return (
    <Crop name="size-table" width={w} focus={[0.3, 1]} zoom={1.25}>
      <View style={{ position: "absolute", bottom: w * 0.02, left: (w - cup) / 2 }}><CupArt drink={drink} width={cup} /></View>
    </Crop>
  );
}
