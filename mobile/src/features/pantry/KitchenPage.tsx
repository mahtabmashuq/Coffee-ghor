import type { ComponentRef, ReactNode, Ref } from "react";
import { View, useWindowDimensions, type ScrollView } from "react-native";

import { size, space, usePalette } from "@/theme";
import { Screen, useScreenInsets, useTextScale } from "@/ui";
import type { KitchenProps } from "@/scenes";

export type KitchenPageProps = {
  /** Draws the kitchen, edge to edge. */
  scene: (box: Required<KitchenProps>) => ReactNode;
  /** Stands on the wall, under the status bar. */
  top?: ReactNode;
  footer: ReactNode;
  children: ReactNode;
  scrollRef?: Ref<ComponentRef<typeof ScrollView>>;
};

/** The kitchen from the top of the screen, then the words, then the buttons. The kitchen gives up height first. */
export function KitchenPage({ scene, top, footer, children, scrollRef }: KitchenPageProps) {
  const p = usePalette();
  const { width, height } = useWindowDimensions();
  const inset = useScreenInsets();
  const scale = useTextScale();
  const topInset = inset.top + size.touch + space.sm * 2;
  const room = scale >= 1.5 ? 84 : height < 620 ? 110 : Math.min(440, height * 0.29);
  return (
    <View style={{ flex: 1, backgroundColor: p.bg }}>
      <View>
        {scene({ width, height: Math.round(topInset + room), counterHeight: 34, topInset })}
        {top && (
          <View style={{ position: "absolute", top: inset.top + space.sm, left: inset.left, right: inset.right }}>
            <View style={{ width: "100%", maxWidth: size.maxWidth, alignSelf: "center", paddingHorizontal: size.gutter }}>{top}</View>
          </View>
        )}
      </View>
      {/* `sheet` only says that the status bar is already taken care of. */}
      <View style={{ flex: 1 }}><Screen sheet footer={footer} scrollRef={scrollRef} contentStyle={{ gap: space.lg }}>{children}</Screen></View>
    </View>
  );
}
