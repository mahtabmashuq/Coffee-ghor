import { useEffect } from "react";
import { Platform, Switch, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";

import { useStill } from "@/lib/access";
import { corner, radius, spring, usePalette } from "@/theme";
import { Icon } from "./Icon";

const W = 52, H = 32, KNOB = 24, GAP = 4;

type Props = { on: boolean; onChange: (on: boolean) => void; disabled?: boolean };

/** The switch in <Row onToggle>, which is one switch for a screen reader. iPhone gets its own, with its own haptic. */
export function ToggleMark(props: Props) {
  const p = usePalette();
  // Only the "on" colour is ours. The system's own off track and thumb are right by day and night.
  if (Platform.OS === "ios") return <Switch value={props.on} onValueChange={props.onChange} disabled={props.disabled} trackColor={{ true: p.primary }} />;
  return <Drawn {...props} />;
}

/** Android and web: touches fall through to the row. */
function Drawn({ on, disabled }: Props) {
  const p = usePalette();
  const still = useStill();
  const at = useSharedValue(on ? 1 : 0);
  useEffect(() => { at.value = still ? +on : withSpring(+on, spring.move); }, [on, still, at]);
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: at.value * (W - KNOB - GAP * 2) }] }));
  return (
    <View aria-hidden style={{ width: W, height: H, ...corner(radius.switch), padding: GAP, backgroundColor: on ? p.primary : p.rimOff, opacity: disabled ? 0.5 : 1 }}>
      <Animated.View style={[{ width: KNOB, height: KNOB, ...corner(radius.knob), alignItems: "center", justifyContent: "center", backgroundColor: on ? p.onPrimary : p.enamel }, knob]}>
        {on && <Icon name="check" fixed size={18} color="primary" />}
      </Animated.View>
    </View>
  );
}
