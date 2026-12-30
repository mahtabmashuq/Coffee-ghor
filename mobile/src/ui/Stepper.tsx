import { useEffect, useRef } from "react";
import { View } from "react-native";

import { feel } from "@/lib/feel";
import { space } from "@/theme";
import { IconButton } from "./Button";
import { Txt } from "./Txt";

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

/** A number with a minus and a plus. Hold either one to keep going. */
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
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: space.xs }}>
      {button(-1)}
      <View accessible accessibilityLabel={`${label}: ${format(value)}`} accessibilityLiveRegion="polite" style={{ minWidth: 44, flexShrink: 1 }}>
        <Txt type="section" heading={false} tabular align="center">{format(value)}</Txt>
      </View>
      {button(1)}
    </View>
  );
}
