import { Children, isValidElement, useEffect, useState, type ComponentRef, type ReactNode, type Ref } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";

import type { PantryId } from "@/core/index.ts";
import { useAccess, useStill } from "@/lib/access";
import { hasThing, ThingArt } from "@/look/Art";
import { Band } from "@/look/Backdrop";
import { useLook } from "@/look/state";
import { hairline, size, space, spring, usePalette } from "@/theme";
import { Icon, type IconName } from "./Icon";
import { Press, type Feel } from "./Press";
import { ToggleMark } from "./Toggle";
import { useTextScale } from "./textScale";
import { Txt } from "./Txt";

export type GroupProps = {
  title?: string;
  /** One line under the title. */
  note?: string;
  children: ReactNode;
};

/** The line between two rows, starting where the words of the lower one start. */
export function Hairline({ inset = 0 }: { inset?: number }) {
  const p = usePalette();
  return <View style={{ height: hairline, marginLeft: inset, backgroundColor: p.hair }} />;
}

/** Large text needs the whole width, so what leads a row goes. */
const LARGE = 1.5;

/**
 * Rows that belong together, straight on the page: no box. Studio draws a thin line between them.
 * In Ember a list of switches is lit from the side, and a row that is off is in the dark.
 */
export function Group({ title, note, children }: GroupProps) {
  const lit = useLook().rows === "light", plain = useAccess().contrast;
  const rows = Children.toArray(children);
  const [slots, setSlots] = useState<Record<number, { y: number; h: number }>>({});
  const [height, setHeight] = useState(0);
  const state = rows.map((row) => (isValidElement<{ onToggle?: unknown; on?: boolean }>(row) && row.props.onToggle ? !!row.props.on : null));
  const band = lit && !plain && state.some((on) => on !== null);
  return (
    <View style={{ gap: space.sm }}>
      {title && (
        <View style={{ paddingBottom: space.xs, zIndex: 1 /* the light band below reaches up behind these words */ }}>
          <Txt type="title" heading>{title}</Txt>
          {note && <Txt type="small" color="muted">{note}</Txt>}
        </View>
      )}
      <View onLayout={band ? (e) => setHeight(e.nativeEvent.layout.height) : undefined}>
        {band && <View pointerEvents="none" style={[StyleSheet.absoluteFill, { right: -size.gutter }]}><Band height={height} slots={rows.map((_, i) => slots[i] && { ...slots[i], on: !!state[i] })} /></View>}
        {rows.map((row, i) => (
          <View
            key={isValidElement(row) && row.key != null ? row.key : i}
            onLayout={band ? (e) => { const { y, height: h } = e.nativeEvent.layout; setSlots((s) => (s[i]?.y === y && s[i].h === h ? s : { ...s, [i]: { y, h } })); } : undefined}
          >
            {i > 0 && !lit && <Hairline />}
            {row}
          </View>
        ))}
      </View>
    </View>
  );
}

/** Room for something in a Group that is not a Row, such as a Segmented. */
export function GroupItem({ children }: { children: ReactNode }) {
  return <View style={{ paddingVertical: space.md, gap: space.md }}>{children}</View>;
}

export type RowProps = {
  title: string;
  icon?: IconName;
  /** An ingredient or a tool: its small photograph leads the row in the looks that have them. */
  thing?: PantryId;
  /** Instead of an icon, in the same 24 wide column: a tick, a level number. Like the icon, it goes at large text. */
  lead?: ReactNode;
  note?: string;
  /** A line under the note: how far a topic has got, "You are here". */
  status?: ReactNode;
  /** Short text on the right: "300 ml". */
  value?: string;
  /** Anything else on the right: a Stepper, a Tag. Leave `onPress` off if it can be pressed itself. */
  trailing?: ReactNode;
  /** Where the icon and the right side sit when the words are tall. */
  align?: "center" | "top";
  /** Makes the whole row a button. */
  onPress?: () => void;
  /** With onPress. next: opens a page, the default. down: opens in place, and turns with `expanded`. false: no arrow. */
  chevron?: "next" | "down" | false;
  expanded?: boolean;
  /** Makes the whole row a switch. */
  on?: boolean;
  onToggle?: (on: boolean) => void;
  /** A row that opens something is silent. Set it for one that changes a value. */
  haptic?: Feel;
  disabled?: boolean;
  /** Said instead of title, note and value. A `status` is not said unless it is in here. */
  accessibilityLabel?: string;
  accessibilityHint?: string;
  ref?: Ref<ComponentRef<typeof View>>;
};

export function Row({ title, icon, thing, lead, note, status, value, trailing, align = "center", onPress, chevron = "next", expanded, on = false, onToggle, haptic = onToggle ? "select" : "none", disabled, accessibilityLabel, accessibilityHint, ref }: RowProps) {
  const scale = useTextScale();
  const look = useLook();
  const [width, setWidth] = useState(0);
  const [sideWidth, setSideWidth] = useState(0);
  // Ember's rows have light where Studio's have a photograph, so there a pantry row needs no icon either.
  const pantry = !!thing && (look.rows === "light" || hasThing(look.id, thing)), photo = pantry && look.rows === "photo";
  const arrow = !!onPress && !onToggle && chevron;
  // Large text or a narrow phone: the right side drops under the words instead of squeezing them.
  const left = width - sideWidth - space.md - (photo ? size.photo + space.md : icon || lead ? 36 : 0) - (arrow ? 32 : 0);
  const stack = !!(value || trailing) && (scale >= LARGE || (width > 0 && sideWidth > 0 && left < 110 * scale));
  // Very large words need the whole width: the icon goes, and on the narrowest phones the switch moves under the words.
  const large = scale >= LARGE, under = large && width > 0 && width < 310;
  const ink = disabled ? "off" : onToggle && !on ? "muted" : "ink";
  const side = (value || trailing) && (
    <View onLayout={(e) => setSideWidth(e.nativeEvent.layout.width)} style={{ flexShrink: 0, maxWidth: stack ? "100%" : trailing ? undefined : "55%", flexDirection: "row", alignItems: "center", gap: space.sm }}>
      {value && <Txt color={disabled ? "off" : "muted"} tabular align={stack ? "left" : "right"} style={{ flexShrink: 1 }}>{value}</Txt>}
      {trailing}
    </View>
  );
  const mark = onToggle && <ToggleMark on={on} onChange={onToggle} disabled={disabled} />;
  const inside = (
    <>
      {!large && (photo ? <ThingArt id={thing!} size={size.photo} off={!on} /> : pantry ? null : lead ? <View style={{ minWidth: size.icon, alignItems: "center" }}>{lead}</View> : icon && <Icon name={icon} color={ink} />)}
      <View style={{ flex: 1, gap: space.hair }}>
        <Txt type="row" color={ink}>{title}</Txt>
        {note && <Txt type="small" color={disabled ? "off" : "muted"}>{note}</Txt>}
        {status && <View style={{ paddingTop: space.hair }}>{status}</View>}
        {stack && <View style={{ paddingTop: space.xs, alignItems: "flex-start" }}>{side}</View>}
        {under && mark && <View style={{ paddingTop: space.xs, alignItems: "flex-start" }}>{mark}</View>}
      </View>
      {!stack && side}
      {!under && mark}
      {arrow === "down" ? <Turning open={!!expanded} /> : arrow && <Icon name="next" size={20} color="muted" />}
    </>
  );
  const style = { minHeight: size.row, flexDirection: "row", alignItems: align === "top" ? "flex-start" : "center", gap: space.md, paddingVertical: photo ? space.sm : space.md } as const;
  if (!onPress && !onToggle) return <View ref={ref} style={style} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>{inside}</View>;
  return (
    <Press
      ref={ref} feedback="row" haptic={haptic} disabled={disabled} style={style} onLayout={(e) => setWidth(e.nativeEvent.layout.width)} onPress={onToggle ? () => onToggle(!on) : onPress}
      accessibilityRole={onToggle ? "switch" : "button"} aria-checked={onToggle ? on : undefined} aria-expanded={expanded}
      accessibilityLabel={accessibilityLabel ?? [title, note, value].filter(Boolean).join(", ")} accessibilityHint={accessibilityHint}
    >
      {inside}
    </Press>
  );
}

/** Points along the row when closed and down when open. */
function Turning({ open }: { open: boolean }) {
  const still = useStill();
  const to = open ? 90 : 0;
  const turn = useSharedValue(to);
  useEffect(() => { turn.value = still ? to : withSpring(to, spring.move); }, [to, still, turn]);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value}deg` }] }));
  return <Animated.View style={style}><Icon name="next" size={20} color="muted" /></Animated.View>;
}
