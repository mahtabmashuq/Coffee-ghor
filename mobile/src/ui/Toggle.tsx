import { useEffect } from "react";
import { Platform, StyleSheet, Switch, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";

import { useStill } from "@/lib/access";
import { useLook } from "@/look/state";
import { corner, spring, usePalette } from "@/theme";

/** Studio's is long and flat with a wide thumb, Ember's is a round lamp in a track. */
const FORM = { photo: { w: 62, h: 30, knobW: 36, knobH: 26, pad: 2 }, light: { w: 56, h: 32, knobW: 26, knobH: 26, pad: 3 } };

type Props = { on: boolean; onChange: (on: boolean) => void; disabled?: boolean };

/** The switch in <Row onToggle>, which is one switch for a screen reader. iPhone gets its own, with its own haptic. React Native pins that one to the top of its row, so it is told not to. */
export function ToggleMark(props: Props) {
  const p = usePalette();
  if (Platform.OS === "ios") return <Switch value={props.on} onValueChange={props.onChange} disabled={props.disabled} trackColor={{ true: p.accent, false: p.offFill }} ios_backgroundColor={p.offFill} style={{ alignSelf: "auto" }} />;
  return <Drawn {...props} />;
}

/** Android and web: touches fall through to the row. */
function Drawn({ on, disabled }: Props) {
  const p = usePalette(), f = FORM[useLook().rows];
  const still = useStill();
  const at = useSharedValue(on ? 1 : 0);
  useEffect(() => { at.value = still ? +on : withSpring(+on, spring.move); }, [on, still, at]);
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: at.value * (f.w - f.knobW - f.pad * 2) }] }), [f]);
  const lit = useAnimatedStyle(() => ({ opacity: at.value }));
  const pill = corner(f.h / 2);
  return (
    <View aria-hidden style={{ width: f.w, height: f.h, ...pill, padding: f.pad, justifyContent: "center", backgroundColor: p.offFill, opacity: disabled ? 0.5 : 1 }}>
      {/* A switch that is off still needs an edge the eye can find. */}
      <View style={[StyleSheet.absoluteFill, pill, { borderWidth: 1, borderColor: p.rimOff }]} />
      <Animated.View style={[StyleSheet.absoluteFill, pill, { backgroundColor: p.accent, backgroundImage: `linear-gradient(to bottom, ${p.reward}, ${p.accent} 60%, ${p.primary === p.accent ? p.primaryTop : p.accent})` }, lit]} />
      <Animated.View style={[{ width: f.knobW, height: f.knobH, ...corner(f.knobH / 2), backgroundColor: on ? p.onKnob : p.offKnob, borderWidth: on ? 0 : 1, borderColor: p.rimOff, boxShadow: on ? `0 1px 3px ${p.lift}` : undefined }, knob]} />
    </View>
  );
}
