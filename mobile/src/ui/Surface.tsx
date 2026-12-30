import { createContext, useContext } from "react";

import type { ColorToken } from "./Icon";

/**
 * What a control is standing on. Soft controls take `soft` on enamel and enamel on the wall,
 * so they stay visible in both places without an outline. Group, Plate and <Screen bg="surface"> set it.
 */
const Ctx = createContext(false);
export const OnSurface = Ctx.Provider;
export const useControlFill = (): ColorToken => (useContext(Ctx) ? "soft" : "surface");
export const useNoticeFill = (): ColorToken => (useContext(Ctx) ? "bg" : "surface");
/** A disabled control sinks back towards what it stands on. */
export const useOffFill = (): ColorToken => (useContext(Ctx) ? "bg" : "soft");
