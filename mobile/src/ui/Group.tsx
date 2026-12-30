import { Children, isValidElement, useEffect, useState, type ComponentRef, type ReactNode, type Ref } from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";

import { useAccess, useStill } from "@/lib/access";
import { corner, hairline, radius, size, space, spring, usePalette } from "@/theme";
import { Icon, type IconName } from "./Icon";
import { Press, type Feel } from "./Press";
import { OnSurface } from "./Surface";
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
export function Hairline({ inset = space.lg }: { inset?: number }) {
  const p = usePalette();
  return <View style={{ height: hairline, marginLeft: inset, marginRight: space.lg, backgroundColor: p.hair }} />;
}

/** Large text needs the whole width, so what leads a row goes. */
const LARGE = 1.5;

/** Rows that belong together, with a line between them. Never put one inside another. */
export function Group({ title, note, children }: GroupProps) {
  const p = usePalette();
  const { contrast } = useAccess();
  const scale = useTextScale();
  const rows = Children.toArray(children);
  // The line starts where the words of the row under it start, so the icons stand in a clear column.
  const inset = (row: ReactNode) => (isValidElement<{ icon?: unknown; lead?: unknown }>(row) && (row.props.icon || row.props.lead) && scale < LARGE
    ? space.lg + Math.round(size.icon * Math.min(1.4, Math.max(1, scale))) + space.md : space.lg);
  return (
    <View style={{ gap: space.sm }}>
      {title && (
        <View>
          <Txt type="section">{title}</Txt>
          {note && <Txt type="small" color="muted">{note}</Txt>}
        </View>
      )}
      <OnSurface value>
        <View style={{ backgroundColor: p.surface, ...corner(radius.group), overflow: "hidden", ...(contrast && { borderWidth: 1, borderColor: p.muted }) }}>
          {rows.map((row, i) => (
            <View key={isValidElement(row) && row.key != null ? row.key : i}>
              {i > 0 && <Hairline inset={inset(row)} />}
              {row}
            </View>
          ))}
        </View>
      </OnSurface>
    </View>
  );
}

/** Padding for something in a Group that is not a Row, such as a Segmented. */
export function GroupItem({ children }: { children: ReactNode }) {
  return <View style={{ padding: space.lg, gap: space.md }}>{children}</View>;
}

export type RowProps = {
  title: string;
  icon?: IconName;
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

export function Row({ title, icon, lead, note, status, value, trailing, align = "center", onPress, chevron = "next", expanded, on = false, onToggle, haptic = onToggle ? "select" : "none", disabled, accessibilityLabel, accessibilityHint, ref }: RowProps) {
  const scale = useTextScale();
  const [width, setWidth] = useState(0);
  const [sideWidth, setSideWidth] = useState(0);
  const arrow = !!onPress && !onToggle && chevron;
  // Large text or a narrow phone: the right side drops under the words instead of squeezing them.
  const left = width - sideWidth - space.lg * 2 - space.md - (icon || lead ? 36 : 0) - (arrow ? 32 : 0);
  const stack = !!(value || trailing) && (scale >= LARGE || (width > 0 && sideWidth > 0 && left < 110 * scale));
  // Very large words need the whole width: the icon goes, and on the narrowest phones the switch moves under the words.
  const large = scale >= LARGE, under = large && width > 0 && width < 310;
  const ink = disabled ? "off" : "ink";
  const side = (value || trailing) && (
    <View onLayout={(e) => setSideWidth(e.nativeEvent.layout.width)} style={{ flexShrink: 0, maxWidth: stack ? "100%" : trailing ? undefined : "55%", flexDirection: "row", alignItems: "center", gap: space.sm }}>
      {value && <Txt color={disabled ? "off" : "muted"} tabular align={stack ? "left" : "right"} style={{ flexShrink: 1 }}>{value}</Txt>}
      {trailing}
    </View>
  );
  const mark = onToggle && <ToggleMark on={on} onChange={onToggle} disabled={disabled} />;
  const inside = (
    <>
      {!large && (lead ? <View style={{ minWidth: size.icon, alignItems: "center" }}>{lead}</View> : icon && <Icon name={icon} color={ink} />)}
      <View style={{ flex: 1, gap: space.hair }}>
        <Txt type="strong" color={ink}>{title}</Txt>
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
  const style = { minHeight: size.row, flexDirection: "row", alignItems: align === "top" ? "flex-start" : "center", gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.md } as const;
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
