import { useEffect, useRef } from "react";
import { Platform, View, type ViewProps } from "react-native";

import { feel } from "@/lib/feel";
import { space, type as types } from "@/theme";
import { IconButton } from "./Button";
import { sink } from "./Display";
import { Rolling } from "./Rolling";
import { useTextScale } from "./textScale";

export type StepperProps = {
  /** What is being counted: "People". Read out with the value. */
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  /** The value in words, such as "300 ml". Defaults to the number. */
  format?: (value: number) => string;
  /** Read out for the two buttons: "Fewer people", "More people". */
  lessLabel?: string;
  moreLabel?: string;
};

const IOS = Platform.OS === "ios";

/**
 * A number with a minus and a plus. Hold either one to keep going.
 * VoiceOver gets one control that swipes up and down, as Apple's stepper row does. TalkBack, switches and keyboards get the two buttons.
 */
export function Stepper({ label, value, min, max, step = 1, onChange, format = String, lessLabel = `Less, ${label}`, moreLabel = `More, ${label}` }: StepperProps) {
  const now = useRef(value);
  useEffect(() => { now.current = value; }, [value]);
  const hold = useRef<ReturnType<typeof setInterval> | null>(null);
  const release = () => { if (hold.current) clearInterval(hold.current); hold.current = null; };
  useEffect(() => release, []);

  const by = (d: number) => {
    const next = Math.min(max, Math.max(min, now.current + d * step));
    if (next === now.current) return release();
    now.current = next;
    feel.select();
    onChange(next);
  };
  const button = (d: 1 | -1) => (
    <IconButton
      kind="soft" haptic="none" icon={d < 0 ? "minus" : "plus"} label={d < 0 ? lessLabel : moreLabel} valueText={format(value)}
      disabled={d < 0 ? value <= min : value >= max}
      onPress={() => by(d)} onLongPress={() => { release(); hold.current = setInterval(() => by(d), 110); }} onPressOut={release}
    />
  );
  // In the middle of the two buttons on an iPhone too.
  const type = format === String ? "amount" : "section", big = Math.min(1.3, useTextScale()), { fontSize, lineHeight } = types[type];
  const said: ViewProps = IOS
    ? {
      accessible: true, accessibilityRole: "adjustable", accessibilityLabel: label, accessibilityValue: { min, max, now: value, text: format(value) },
      accessibilityActions: [{ name: "increment" }, { name: "decrement" }], onAccessibilityAction: (e) => by(e.nativeEvent.actionName === "increment" ? 1 : -1),
    }
    : { accessible: true, accessibilityLabel: `${label}: ${format(value)}`, accessibilityLiveRegion: "polite" };
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: space.xs }}>
      <View accessibilityElementsHidden={IOS}>{button(-1)}</View>
      <View {...said} style={{ minWidth: 60, flexShrink: 1 }}>
        <View style={{ transform: [{ translateY: sink(fontSize * big, lineHeight * big) }] }}>
          <Rolling type={type} heading={false} maxFontSizeMultiplier={1.3} text={format(value)} value={value} />
        </View>
      </View>
      <View accessibilityElementsHidden={IOS}>{button(1)}</View>
    </View>
  );
}
