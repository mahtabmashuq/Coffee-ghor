import { useEffect, useRef } from "react";

/**
 * A button that takes another's place would catch the second half of a double tap, and skip what just happened.
 * Pass what changes when the new button arrives; wrap the button's action.
 */
export function useDoubleTapGuard(key?: unknown): (go: () => void) => () => void {
  const since = useRef(0);
  useEffect(() => { since.current = Date.now(); }, [key]);
  return (go) => () => { if (Date.now() - since.current > 400) go(); };
}
