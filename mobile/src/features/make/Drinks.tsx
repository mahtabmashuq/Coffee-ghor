import { useEffect, useRef, type ComponentRef } from "react";
import { ScrollView, View, useWindowDimensions } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";

import { RECIPES, type Recipe, type State } from "@/core/index.ts";
import { useStill } from "@/lib/access";
import { CupArt, useLook } from "@/look";
import { archOf } from "@/look/Art";
import { clear, motion, out, size, space, usePalette } from "@/theme";
import { StarRow, Txt, useTextScale } from "@/ui";
import { CupLink } from "./CupLink";
import { SHELF_LINE, drinkStatus, statusText, type Status } from "./words";

export type Kind = "hot" | "cold" | "frappes";
const kindOf = (r: Recipe): Kind => (r.frappe ? "frappes" : r.milkMode === "cold" ? "cold" : "hot");

type Item = { r: Recipe; status: Status };
const said = ({ r, status }: Item): string => `${r.name}. ${SHELF_LINE[r.id]}. ${statusText(status)}`;

/** Air above the tallest cup of a kind, in Studio's cut-outs of 120 by 160. The big words above may stand in it. */
const AIR: Record<Kind, number> = { hot: 34, cold: 34, frappes: 12 };

/** More than the cup is wide, for the longer names: "Whipped Coffee", "Cookies & Creme". */
const ROOM: Record<Kind, number> = { hot: 0, cold: space.md, frappes: space.lg };
/** Under the word Frappes there is no need to say it again. The whole name is said, and stands on the recipe. */
const short = (r: Recipe): string => r.name.replace(/ Frappe$/, "");

/** The drinks of one kind, side by side, to swipe through. With large text they are a list, so the words get the width. */
export function Drinks({ S, kind }: { S: State; kind: Kind }) {
  const window = useWindowDimensions(), look = useLook(), still = useStill();
  const large = useTextScale() >= 1.4;
  const strip = useRef<ComponentRef<typeof ScrollView>>(null);
  const first = useRef(true);
  useEffect(() => { first.current = false; }, []);
  // Another kind starts at its first drink.
  useEffect(() => { strip.current?.scrollTo({ x: 0, animated: false }); }, [kind]);
  const items = RECIPES.filter((r) => kindOf(r) === kind).map((r) => ({ r, status: drinkStatus(S, r) }));
  const enter = still || first.current ? undefined : FadeIn.duration(motion.arrive).easing(out);

  if (large) {
    return (
      <Animated.View key={kind} entering={enter} style={{ paddingHorizontal: size.gutter }}>
        {items.map((x) => (
          <CupLink
            key={x.r.id} drink={x.r.id} label={said(x)} feedback="row"
            style={{ flexDirection: "row", alignItems: "center", gap: space.lg, paddingVertical: space.md }}
            cup={<View collapsable={false} style={{ alignSelf: "flex-start" }}><CupArt drink={x.r.id} width={window.width < 360 ? 72 : 92} faded={!x.status.ready} /></View>}
          >
            {(cup) => (
              <>
                {cup}
                <View style={{ flex: 1, gap: space.xs }}>
                  <Txt type="strong">{x.r.name}</Txt>
                  <Txt type="small" color="muted">{SHELF_LINE[x.r.id]}</Txt>
                  <Words status={x.status} />
                </View>
              </>
            )}
          </CupLink>
        ))}
      </Animated.View>
    );
  }

  const arch = look.shelf === "arch";
  // A tablet has the room, so its cups are larger. Five fit a phone's width and a half: the next one always shows at the edge.
  const cup = (arch ? 112 : 120) * (window.width > 500 ? 1.25 : 1), cell = cup + (arch ? ROOM[kind] : Math.max(space.hair, ROOM[kind]));
  // The strip runs to both edges of the glass, and its first cup stands in line with the words.
  const reach = Math.min(0, (size.maxWidth - window.width) / 2);
  return (
    <ScrollView
      ref={strip} horizontal showsHorizontalScrollIndicator={false} decelerationRate="fast" snapToInterval={arch ? cell + space.md : cell} snapToAlignment="start"
      style={{ flexGrow: 0, marginHorizontal: reach, marginTop: arch ? space.xs : -AIR[kind] }} contentContainerStyle={{ paddingHorizontal: size.gutter - reach }}
    >
      <Animated.View key={kind} entering={enter} style={{ flexDirection: "row", alignItems: arch ? "flex-end" : "flex-start", gap: arch ? space.md : 0 }}>
        {items.map((x) => (
          <CupLink
            key={x.r.id} drink={x.r.id} label={said(x)} style={{ width: cell }}
            cup={<View collapsable={false} style={arch ? { width: cup, ...archOf(cup), overflow: "hidden" } : { width: cup, alignSelf: "center" }}><CupArt drink={x.r.id} width={cup} faded={!x.status.ready} /></View>}
          >
            {(picture) => arch ? (
              <>
                <View style={{ paddingBottom: space.sm }}>
                  <Txt type="strong">{short(x.r)}</Txt>
                  <Words status={x.status} />
                </View>
                {picture}
                <Light mark={x.status.mark} wide={cup} />
              </>
            ) : (
              <>
                {picture}
                <Light mark={x.status.mark} wide={cup} />
                <View style={{ paddingTop: space.xs, paddingHorizontal: space.hair }}>
                  <Txt type="strong" align="center">{short(x.r)}</Txt>
                  <Words status={x.status} center />
                </View>
              </>
            )}
          </CupLink>
        ))}
      </Animated.View>
    </ScrollView>
  );
}

/** The state of a drink, in words, with a star for the ones that got five. */
function Words({ status, center }: { status: Status; center?: boolean }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: center ? "center" : "flex-start", gap: space.xs }}>
      {status.mark === "five" && status.ready && <One />}
      <Txt type="small" color="muted" align={center ? "center" : "left"} style={{ flexShrink: 1 }}>{status.words}</Txt>
    </View>
  );
}
const One = () => <View style={{ width: 16, overflow: "hidden" }}><View style={{ width: 120 }}><StarRow value={1} size={16} spoken={false} /></View></View>;

/** A line of light at the foot of a cup you have made, bright when someone gave it five stars. The words next to it say the same. */
function Light({ mark, wide }: { mark: Status["mark"]; wide: number }) {
  const p = usePalette(), arch = useLook().shelf === "arch";
  const colour = mark === "five" ? p.barHigh : p.accent;
  const paint = mark === "new" ? undefined : `linear-gradient(to right, ${clear(colour)}, ${colour} ${arch ? 12 : 30}%, ${colour} ${arch ? 88 : 70}%, ${clear(colour)})`;
  return <View aria-hidden pointerEvents="none" style={{ alignSelf: arch ? "flex-start" : "center", width: arch ? wide : wide * 0.72, height: 3, marginTop: arch ? space.xs : -space.md, backgroundImage: paint }} />;
}
