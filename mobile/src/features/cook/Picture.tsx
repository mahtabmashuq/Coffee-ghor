import { memo, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import type { DrinkId, Step } from "@/core/index.ts";
import { useStill } from "@/lib/access";
import { SceneArt } from "@/look";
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
        <Dissolve key={l.id} first={i === 0} onIn={() => setLayers((all) => (all[all.length - 1].id === l.id && all.length > 1 ? all.slice(-1) : all))}>
          {(ready) => <Plate shot={l.id === now.id ? now : null} width={width} height={height} onReady={ready} />}
        </Dissolve>
      ))}
    </View>
  );
}

/** `shot` is null for a step that has been left: it stays as it was. */
const Plate = memo(function Plate({ shot: now, width, height, onReady }: { shot: Shot | null; width: number; height: number; onReady: () => void }) {
  const kept = useRef(now);
  if (now) kept.current = now;
  const { step, drink, timer } = kept.current!;
  const at = useTimerProgress(timer);
  return <SceneArt scene={step.a} options={step.o} drink={drink} progress={step.timer ? at : null} width={width} height={height} foot={0} onReady={onReady} />;
}, (a, b) => (!b.shot || (a.shot?.id === b.shot.id && a.shot.timer?.endAt === b.shot.timer?.endAt && a.shot.step === b.shot.step)) && a.width === b.width && a.height === b.height);

/** Comes in once its picture can be drawn, so nothing flashes, or after a moment if nobody says so. The next step's picture is ready before Next is pressed. */
function Dissolve({ first, onIn, children }: { first: boolean; onIn: () => void; children: (ready: () => void) => ReactNode }) {
  const still = useStill();
  const at = useSharedValue(first ? 1 : 0);
  const done = useRef(onIn);
  useEffect(() => { done.current = onIn; });
  const begun = useRef(first), over = useRef<ReturnType<typeof setTimeout>>(undefined);
  const begin = useCallback(() => {
    if (begun.current) return;
    begun.current = true;
    const ms = still ? 0 : motion.dissolve;
    at.value = ms ? withTiming(1, { duration: ms, easing: out }) : 1;
    over.current = setTimeout(() => done.current(), ms + 60);
  }, [at, still]);
  const latest = useRef(begin);
  useEffect(() => { latest.current = begin; });
  useEffect(() => {
    const late = setTimeout(() => latest.current(), 300);
    return () => { clearTimeout(late); clearTimeout(over.current); };
  }, []);
  const show = useAnimatedStyle(() => ({ opacity: at.value }));
  return <Animated.View style={[StyleSheet.absoluteFill, show]}>{children(begin)}</Animated.View>;
}
