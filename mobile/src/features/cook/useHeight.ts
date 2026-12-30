import { useLayoutEffect, useRef, useState, type ComponentRef } from "react";
import type { View } from "react-native";

/** The height of a view, read before the frame is drawn, so a new step never shows in the old step's layout. */
export function useHeight() {
  const ref = useRef<ComponentRef<typeof View>>(null);
  const [height, setHeight] = useState(0);
  /** What it is at this moment, for a layout effect: `height` is still the one before. */
  const now = () => ref.current?.getBoundingClientRect().height ?? 0;
  const read = () => {
    const h = now();
    setHeight((was) => (Math.abs(was - h) < 0.5 ? was : h));
  };
  useLayoutEffect(read);
  return { height, now, props: { ref, onLayout: read, collapsable: false } as const };
}
