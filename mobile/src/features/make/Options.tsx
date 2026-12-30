import { useRef, useState, type ComponentRef } from "react";
import { View } from "react-native";
import Animated, { FadeIn, LinearTransition } from "react-native-reanimated";

import { ROASTS, SOURCE_LBL, STRENGTH_LBL, SWEET_LBL, setOption, setPeople, type OptionValue, type SetupView, type State } from "@/core/index.ts";
import { PitcherPicker, pitcherNote } from "@/features/pantry/Equipment";
import { useStill } from "@/lib/access";
import { capital } from "@/lib/words";
import { motion, out, space } from "@/theme";
import { Row, Segmented, Stepper, Txt, useTextScale } from "@/ui";

const from = <K extends string>(labels: Record<K, string>) => (Object.keys(labels) as K[]).map((value) => ({ value, label: labels[value] }));
const STRENGTHS = from(STRENGTH_LBL), SUGAR = from(SWEET_LBL), SOURCES = from(SOURCE_LBL);
const ROAST = (Object.keys(ROASTS) as (keyof typeof ROASTS)[]).map((value) => ({ value, label: ROASTS[value].lbl }));

type Has = SetupView["options"];
type Props = { S: State; options: Has; change: (next: (s: State) => State) => void };

const roastWords = (S: State) => (S.roast === "unknown" ? "roast not sure" : `${ROASTS[S.roast].lbl.toLowerCase()} roast`);
const sugarWords = (S: State) => (S.sweet === "none" ? "no sugar" : `${SWEET_LBL[S.sweet].toLowerCase()} sugar`);
const restWords = (S: State, has: Has) => [has.roast && roastWords(S), has.sweet && sugarWords(S), has.source && S.source !== "auto" && SOURCE_LBL[S.source].toLowerCase()].filter(Boolean);
/** "For 2, normal strength, medium roast, normal sugar" */
export const chosenWords = (S: State, has: Has): string => [`For ${S.people}`, has.strength && `${STRENGTH_LBL[S.strength].toLowerCase()} strength`, ...restWords(S, has)].filter(Boolean).join(", ");

/** How many people, and how strong: what changes from one day to the next. */
export function MainOptions({ S, options, change }: Props) {
  const large = useTextScale() >= 1.5;
  return (
    <View style={{ gap: space.md }}>
      <View style={{ flexDirection: large ? "column" : "row", alignItems: large ? "flex-start" : "center", justifyContent: "space-between", gap: space.sm }}>
        <Txt type="section" heading={false}>People</Txt>
        <Stepper label="People" value={S.people} min={1} max={20} lessLabel="Fewer people" moreLabel="More people" onChange={(n) => change((s) => setPeople(s, n))} />
      </View>
      {options.strength && <Segmented label="Strength" hideLabel={!large} options={STRENGTHS} value={S.strength} onChange={(value) => change((s) => setOption(s, "strength", value))} />}
    </View>
  );
}

/** What stays the same for weeks: the bag of beans, the sugar, the jug. One line says it, and opens it. */
export function MoreOptions({ S, options, change, froths, tip, onOpen }: Props & { froths: boolean; tip?: string; /** Where its row is on the glass, in points from the top. */ onOpen: (y: number) => void }) {
  const [open, setOpen] = useState(false);
  const still = useStill(), row = useRef<ComponentRef<typeof View>>(null);
  // They open at the foot of the page, under the button: without a move nothing would seem to happen. Once each time, when they have their size.
  const fresh = useRef(false);
  const press = () => { fresh.current = !open; setOpen(!open); };
  const placed = () => {
    if (!fresh.current) return;
    fresh.current = false;
    row.current?.measureInWindow((_x, y) => onOpen(y));
  };
  const set = <K extends keyof OptionValue>(key: K) => (value: OptionValue[K]) => change((s) => setOption(s, key, value));
  const words = restWords(S, options);
  if (!words.length && !froths) return null;
  return (
    <Animated.View layout={still ? undefined : LinearTransition.duration(motion.change).easing(out)}>
      <View ref={row} collapsable={false}><Row title={capital(words.join(", ")) || "Milk pitcher"} chevron="down" expanded={open} onPress={press} accessibilityHint={open ? "Closes the choices" : "Opens the choices"} /></View>
      {open && (
        <Animated.View onLayout={placed} entering={still ? undefined : FadeIn.duration(motion.change)} style={{ gap: space.xl, paddingTop: space.sm, paddingBottom: space.md }}>
          {options.roast && (
            <View style={{ gap: space.sm }}>
              <Segmented label="Bean roast" options={ROAST} value={S.roast} onChange={set("roast")} />
              {tip && <Txt type="small" color="muted">{tip}</Txt>}
            </View>
          )}
          {options.sweet && <Segmented label="Sugar" options={SUGAR} value={S.sweet} onChange={set("sweet")} />}
          {options.source && <Segmented label="Which coffee" options={SOURCES} value={S.source} onChange={set("source")} />}
          {froths && (
            <View style={{ gap: space.sm }}>
              <PitcherPicker />
              <Txt type="small" color="muted">{`${pitcherNote(S.pitcher)} No pitcher? Keep 350 ml and use a tall mug.`}</Txt>
            </View>
          )}
        </Animated.View>
      )}
    </Animated.View>
  );
}
