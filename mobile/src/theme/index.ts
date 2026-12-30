import { useAccess } from "@/lib/access";
import { useLook } from "@/look/state";
import type { Palette } from "./tokens";

export * from "./measure";
export * from "./motion";
export * from "./shape";
export * from "./tokens";

/** The colours of the look on screen, and stronger ones when the phone asks for more contrast. */
export function usePalette(): Palette {
  const look = useLook();
  return useAccess().contrast ? look.strong : look.palette;
}
