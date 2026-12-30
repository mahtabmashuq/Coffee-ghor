import { Text, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
export default function Screen() {
  const v = useSharedValue(0);
  v.value = withRepeat(withTiming(1), -1, true);
  const st = useAnimatedStyle(() => ({ opacity: v.value }));
  return <View style={{ flex: 1, paddingTop: 80 }}><Text>pantry</Text><Animated.Text style={st}>anim</Animated.Text></View>;
}
