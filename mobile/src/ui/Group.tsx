import { Children, isValidElement, useState, type ReactNode } from "react";
import { View } from "react-native";

import { radius, space, usePalette } from "@/theme";
import { Icon, type IconName } from "./Icon";
import { Press } from "./Press";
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

/** Rows that belong together, with a line between them. Never put one inside another. */
export function Group({ title, note, children }: GroupProps) {
  const p = usePalette();
  const rows = Children.toArray(children);
  return (
    <View style={{ gap: space.sm }}>
      {title && (
        <View>
          <Txt type="section">{title}</Txt>
          {note && <Txt type="small" color="muted">{note}</Txt>}
        </View>
      )}
      <OnSurface value>
        <View style={{ backgroundColor: p.surface, borderRadius: radius.group, overflow: "hidden" }}>
          {rows.map((row, i) => (
            <View key={isValidElement(row) && row.key != null ? row.key : i}>
              {i > 0 && <View style={{ height: 2, marginHorizontal: space.lg, backgroundColor: p.line }} />}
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
  note?: string;
  /** Short text on the right: "300 ml". */
  value?: string;
  /** Anything else on the right: a Stepper, a Tag. Leave `onPress` off if it can be pressed itself. */
  trailing?: ReactNode;
  /** Makes the whole row a button with an arrow. */
  onPress?: () => void;
  /** Makes the whole row a switch. */
  on?: boolean;
  onToggle?: (on: boolean) => void;
  disabled?: boolean;
  /** Said instead of title, note and value. */
  accessibilityLabel?: string;
  accessibilityHint?: string;
};

export function Row({ title, icon, note, value, trailing, onPress, on = false, onToggle, disabled, accessibilityLabel, accessibilityHint }: RowProps) {
  const scale = useTextScale();
  const [width, setWidth] = useState(0);
  const [sideWidth, setSideWidth] = useState(0);
  // Large text or a narrow phone: the right side drops under the words instead of squeezing them.
  const left = width - sideWidth - space.lg * 2 - space.md - (icon ? 36 : 0) - (onPress ? 32 : 0);
  const stack = !!(value || trailing) && (scale >= 1.5 || (width > 0 && sideWidth > 0 && left < 110 * scale));
  // Very large words need the whole width: the icon goes, and on the narrowest phones the switch moves under the words.
  const large = scale >= 1.5, under = large && width > 0 && width < 310;
  const side = (value || trailing) && (
    <View onLayout={(e) => setSideWidth(e.nativeEvent.layout.width)} style={{ flexShrink: 0, maxWidth: stack ? "100%" : trailing ? undefined : "55%", flexDirection: "row", alignItems: "center", gap: space.sm }}>
      {value && <Txt color="muted" tabular align={stack ? "left" : "right"} style={{ flexShrink: 1 }}>{value}</Txt>}
      {trailing}
    </View>
  );
  const inside = (
    <>
      {icon && !large && <Icon name={icon} color={disabled ? "muted" : "ink"} />}
      <View style={{ flex: 1, gap: 2 }}>
        <Txt type="strong" color={disabled ? "muted" : "ink"}>{title}</Txt>
        {note && <Txt type="small" color="muted">{note}</Txt>}
        {stack && <View style={{ paddingTop: space.xs, alignItems: "flex-start" }}>{side}</View>}
        {onToggle && under && <View style={{ paddingTop: space.xs }}><ToggleMark on={on} /></View>}
      </View>
      {!stack && side}
      {onToggle && !under && <ToggleMark on={on} />}
      {onPress && !onToggle && <Icon name="next" size={20} color="muted" />}
    </>
  );
  const style = { minHeight: 56, flexDirection: "row", alignItems: "center", gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.md } as const;
  if (!onPress && !onToggle) return <View style={style} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>{inside}</View>;
  return (
    <Press
      haptic="select" disabled={disabled} style={style} onLayout={(e) => setWidth(e.nativeEvent.layout.width)} onPress={onToggle ? () => onToggle(!on) : onPress}
      accessibilityRole={onToggle ? "switch" : "button"} aria-checked={onToggle ? on : undefined}
      accessibilityLabel={accessibilityLabel ?? [title, note, value].filter(Boolean).join(", ")} accessibilityHint={accessibilityHint}
    >
      {inside}
    </Press>
  );
}
