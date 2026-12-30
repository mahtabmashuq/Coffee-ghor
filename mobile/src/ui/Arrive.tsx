import { useEffect, useRef, type ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";

import { Slide } from "./Slide";

export type ArriveProps = {
  children: ReactNode;
  /** What is shown: a step, a question, a person. A new id brings the new content in. */
  id: string | number;
  /** Where it comes from. 1: the right, for going on. -1: the left, for going back. 0: from just below, for something that appears under what is already there. */
  way?: 1 | 0 | -1;
  /** Also moves the first time it is shown. For something that appears because of what was just pressed. */
  first?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Changes what is on a page without changing the page. With Reduce Motion it is simply there. */
export function Arrive({ children, id, way = 1, first = false, style }: ArriveProps) {
  const shown = useRef(first);
  useEffect(() => { shown.current = true; }, []);
  const moves = shown.current;
  return <Slide key={id} x={moves ? way * 28 : 0} y={moves && !way ? 12 : 0} style={style}>{children}</Slide>;
}
