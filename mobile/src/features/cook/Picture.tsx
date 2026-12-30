import { Image } from "expo-image";
import { memo, useEffect, useRef, useState, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import type { DrinkId, Step } from "@/core/index.ts";
import { useStill } from "@/lib/access";
import { SceneArt, sceneName, shot, useLook } from "@/look";
import { motion, out } from "@/theme";
import type { RunningTimer } from "@/timer/clock";
import { useTimerProgress } from "./useTimerProgress";

export type Shot = {
  /** One step in one round. A new key dissolves in. */
  id: string;
  step: Pick<Step, "a" | "o" | "timer">;
  drink: DrinkId;
  /** The step's own timer, while it runs or has just ended. */
  timer: RunningTimer | null;
};

/**
 * The picture of the step. The next one dissolves in over it, and each keeps its own time: the pot you leave stays full
 * until it is gone, and the jug that comes is not foamed yet.
 */
export function Picture({ shot: now, width, height }: { shot: Shot; width: number; height: number }) {
  const [layers, setLayers] = useState<Shot[]>([now]);
  if (layers[layers.length - 1].id !== now.id) setLayers([...layers.slice(-1), now]);
  return (
    <View pointerEvents="none" aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width, height, overflow: "hidden" }}>
      {layers.map((l, i) => (
        <Dissolve key={l.id} first={i === 0} shot={l} onIn={() => setLayers((all) => (all[all.length - 1].id === l.id && all.length > 1 ? all.slice(-1) : all))}>
          <Plate shot={l.id === now.id ? now : null} width={width} height={height} />
        </Dissolve>
      ))}
    </View>
  );
}

/** `shot` is null for a step that has been left: it stays as it was. */
const Plate = memo(function Plate({ shot: now, width, height }: { shot: Shot | null; width: number; height: number }) {
  const kept = useRef(now);
  if (now) kept.current = now;
  const { step, drink, timer } = kept.current!;
  const at = useTimerProgress(timer);
  return <SceneArt scene={step.a} options={step.o} drink={drink} progress={step.timer ? at : null} width={width} height={height} foot={0} />;
}, (a, b) => (!b.shot || (a.shot?.id === b.shot.id && a.shot.timer?.endAt === b.shot.timer?.endAt && a.shot.step === b.shot.step)) && a.width === b.width && a.height === b.height);

/** Comes in once its picture has been decoded, so nothing flashes, or after a moment if nobody says so. */
function Dissolve({ first, shot: { step, drink }, onIn, children }: { first: boolean; shot: Shot; onIn: () => void; children: ReactNode }) {
  const look = useLook().id, still = useStill();
  const at = useSharedValue(first ? 1 : 0);
  const done = useRef(onIn);
  useEffect(() => { done.current = onIn; });
  useEffect(() => {
    if (first) return;
    let begun = false, over: ReturnType<typeof setTimeout> | undefined;
    const begin = () => {
      if (begun) return;
      begun = true;
      const ms = still ? 0 : motion.dissolve;
      at.value = ms ? withTiming(1, { duration: ms, easing: out }) : 1;
      over = setTimeout(() => done.current(), ms + 60);
    };
    const { source } = shot(look, sceneName(step.a, step.o, drink));
    if (source === null) begin(); else Image.loadAsync(source).then(begin, begin);
    const late = setTimeout(begin, 300);
    return () => { clearTimeout(late); clearTimeout(over); };
    // Only once, when it arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const show = useAnimatedStyle(() => ({ opacity: at.value }));
  return <Animated.View style={[StyleSheet.absoluteFill, show]}>{children}</Animated.View>;
}
