import { Link } from "expo-router";
import type { ReactElement, ReactNode } from "react";
import type { ViewStyle } from "react-native";

import type { DrinkId } from "@/core/index.ts";
import { useStill } from "@/lib/access";
import { CUP_ZOOM, mayMove, openPage } from "@/lib/nav";
import { Press, type Feedback } from "@/ui";

/** Whether the cup grows into its recipe: iPhone only, and not with Reduce Motion. */
export const useZoom = (): boolean => !useStill() && CUP_ZOOM;

type Props = {
  drink: DrinkId;
  label: string;
  feedback?: Feedback;
  /** One flat object: the link hands it on, and it cannot merge a list. */
  style?: ViewStyle;
  /** The cup, one view that holds nothing else. It is handed back inside the part that zooms. */
  cup: ReactElement;
  children: (cup: ReactNode) => ReactNode;
};

/** A drink you can open. On iPhones with iOS 18 the cup itself grows into the recipe; older ones slide, as Android and the browser do. */
export function CupLink({ drink, label, feedback = "give", style, cup, children }: Props) {
  const zoom = useZoom();
  if (!zoom) return <Press onPress={() => openPage(`/drink/${drink}`)} feedback={feedback} haptic="none" accessibilityLabel={label} style={style}>{children(cup)}</Press>;
  return (
    <Link href={`/drink/${drink}`} push asChild role="button" onPress={(e) => { if (!mayMove()) e.preventDefault(); }}>
      <Press feedback={feedback} haptic="none" accessibilityLabel={label} style={style}>{children(<Link.AppleZoom>{cup}</Link.AppleZoom>)}</Press>
    </Link>
  );
}

/** What the cup grows into: the picture at the top of the recipe. One child. */
export function CupTarget({ children }: { children: ReactElement }) {
  return useZoom() ? <Link.AppleZoomTarget>{children}</Link.AppleZoomTarget> : children;
}
