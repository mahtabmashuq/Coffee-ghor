import type { ReactNode } from "react";
import { ActivityIndicator, View, type StyleProp, type ViewStyle } from "react-native";

import { Paint } from "@/look/Paint";
import { corner, radius, size, space, usePalette } from "@/theme";
import { Icon, type ColorToken, type IconName } from "./Icon";
import { Press, type Feel } from "./Press";
import { useControlFill } from "./tone";
import { useTextScale } from "./textScale";
import { Txt } from "./Txt";

export type ButtonKind = "primary" | "soft" | "quiet";
export type ButtonProps = {
  label: string;
  /** A second, smaller line: "10 steps, about 13 min". */
  note?: string;
  onPress: () => void;
  kind?: ButtonKind;
  icon?: IconName;
  /** An icon after the label, for "Next". */
  iconAfter?: IconName;
  /** Working on it: shows a spinner, keeps the label and ignores presses. */
  busy?: boolean;
  disabled?: boolean;
  haptic?: Feel;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  /** For layout only, such as flex: 1 in a row of buttons. */
  style?: StyleProp<ViewStyle>;
};

export function Button({ label, note, onPress, kind = "primary", icon, iconAfter, busy, disabled, haptic, accessibilityLabel, accessibilityHint, style }: ButtonProps) {
  const p = usePalette();
  const soft = p[useControlFill()];
  const scale = useTextScale();
  // Room for the longest word, so a narrow row wraps to a new line before it breaks a word.
  const minWidth = Math.max(...label.split(" ").map((w) => w.length)) * 11 * scale + space.lg * 2 + (icon || iconAfter || busy ? size.icon * Math.min(1.4, scale) + space.sm : 0);
  const off = !!disabled;
  const solid = kind === "primary" && !off;
  const fill = solid ? p.primary : kind === "quiet" ? "transparent" : soft;
  const text: ColorToken = off ? "off" : solid ? "onPrimary" : "ink";
  return (
    <Press
      onPress={onPress} disabled={off || busy} aria-busy={busy} haptic={haptic} feedback={kind === "quiet" ? "dim" : "button"}
      accessibilityLabel={accessibilityLabel ?? (note ? `${label}, ${note}` : label)} accessibilityHint={accessibilityHint}
      style={[{
        minHeight: note ? size.button + space.sm : size.button, minWidth, maxWidth: "100%", ...corner(note ? radius.button + space.xs : radius.button), overflow: "hidden", backgroundColor: fill, flexDirection: "row", alignItems: "center", justifyContent: "center",
        gap: space.sm, paddingHorizontal: space.lg, paddingVertical: space.sm,
      }, style]}
    >
      {solid && <Paint radius={note ? radius.button + space.xs : radius.button} />}
      {busy ? <ActivityIndicator color={p[text]} /> : icon && <Icon name={icon} color={text} />}
      <View style={{ flexShrink: 1 }}>
        <Txt type="button" color={text} align="center">{label}</Txt>
        {note && <Txt type="small" color={text} align="center">{note}</Txt>}
      </View>
      {iconAfter && <Icon name={iconAfter} color={text} />}
    </Press>
  );
}

/** Buttons side by side. Give the main one `style={{ flex: 1 }}`. When the words are too wide they go one under the other. */
export function ButtonRow({ children }: { children: ReactNode }) {
  return <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space.sm }}>{children}</View>;
}

export type IconButtonProps = {
  icon: IconName;
  /** What it does, in words. Read out, never shown. */
  label: string;
  onPress: () => void;
  kind?: ButtonKind;
  disabled?: boolean;
  haptic?: Feel;
  /** The current value in words, for a button that changes one. */
  valueText?: string;
  onLongPress?: () => void;
  onPressOut?: () => void;
  /** As large as a Button: the round one next to a drink's name on Home. */
  big?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** A round button. On a picture, inside <On ground="art">, `soft` is a dark veil with a cream icon. */
export function IconButton({ icon, label, onPress, kind = "quiet", disabled, haptic = "none", valueText, onLongPress, onPressOut, big, style }: IconButtonProps) {
  const p = usePalette();
  const soft = p[useControlFill()];
  const off = !!disabled;
  const solid = kind === "primary" && !off, r = big ? radius.button : radius.touch, side = big ? size.button : size.touch;
  const fill = solid ? p.primary : kind === "quiet" ? "transparent" : soft;
  return (
    <Press
      onPress={onPress} onLongPress={onLongPress} onPressOut={onPressOut} disabled={off} haptic={haptic} feedback={kind === "quiet" ? "dim" : "button"} accessibilityLabel={label} aria-valuetext={valueText}
      style={[{ width: side, height: side, ...corner(r), overflow: "hidden", backgroundColor: fill, alignItems: "center", justifyContent: "center", opacity: off && kind !== "quiet" ? 0.55 : 1 }, style]}
    >
      {solid && <Paint radius={r} />}
      <Icon name={icon} size={big ? 28 : 24} color={off ? "off" : solid ? "onPrimary" : "ink"} />
    </Press>
  );
}
