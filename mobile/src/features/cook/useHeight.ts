import { useLayoutEffect, useRef, useState, type ComponentRef } from "react";
import type { View } from "react-native";

/** The height of a view, read before the frame is drawn, so a new step never shows in the old step's layout. */
export function useHeight() {
  const ref = useRef<ComponentRef<typeof View>>(null);
  const [height, setHeight] = useState(0);
  const read = () => {
    const now = ref.current?.getBoundingClientRect().height ?? 0;
    setHeight((h) => (Math.abs(h - now) < 0.5 ? h : now));
  };
  useLayoutEffect(read);
  return { height, props: { ref, onLayout: read, collapsable: false } as const };
}
