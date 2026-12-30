import { createContext, useContext, useState, type ComponentRef, type ReactNode, type Ref } from "react";
import { Platform, ScrollView, View, type StyleProp, type ViewStyle } from "react-native";
import { useSafeAreaInsets, type EdgeInsets } from "react-native-safe-area-context";

import { size, space, usePalette } from "@/theme";
import { OnSurface } from "./Surface";

/** Set by (tabs)/_layout so a tab screen knows the bar is there. */
export const InTabs = createContext(false);

/**
 * Safe areas for the screen you are on. Android and the web place tab content above the bar themselves;
 * on iPhone content runs under it and the inset includes the bar.
 */
export function useScreenInsets(sheet = false): EdgeInsets {
  const i = useSafeAreaInsets();
  const inTabs = useContext(InTabs);
  return { ...i, top: sheet ? 0 : i.top, bottom: inTabs && Platform.OS !== "ios" ? 0 : i.bottom };
}

export type ScreenProps = {
  children: ReactNode;
  /** Stays above the scrolling part. Usually <Header>. */
  header?: ReactNode;
  /** A drawing from the very top, edge to edge, that scrolls with the content. Use it without `header`. */
  hero?: ReactNode;
  /** Stays at the bottom, clear of the home indicator. */
  footer?: ReactNode;
  /** False for a screen that lays itself out in the full height. */
  scroll?: boolean;
  /** True on form sheet routes: no status bar gap, room for the grabber. */
  sheet?: boolean;
  bg?: "bg" | "surface" | "wall";
  /** False to let content touch the screen edges. The 640 limit still applies. */
  gutters?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  scrollRef?: Ref<ComponentRef<typeof ScrollView>>;
};

export function Screen({ children, header, hero, footer, scroll = true, sheet, bg = "bg", gutters = true, contentStyle, scrollRef }: ScreenProps) {
  const p = usePalette();
  const inset = useScreenInsets(sheet);
  const [room, setRoom] = useState(0);
  const [tall, setTall] = useState(0);
  const side = gutters ? size.gutter : 0;
  const column: ViewStyle = { width: "100%", maxWidth: size.maxWidth, alignSelf: "center" };
  const edges: ViewStyle = { paddingLeft: inset.left, paddingRight: inset.right };
  const body: StyleProp<ViewStyle> = [column, { paddingHorizontal: side }];
  const under = footer ? space.lg : inset.bottom + space.xl;
  const above = hero ? 0 : header ? space.sm : inset.top + (sheet ? space.xl : space.lg);
  return (
    <OnSurface value={bg === "surface"}>
      {/* Kept as a real view: flattened, an iPhone sheet finds the scroll view and stretches it over the header and footer. */}
      <View collapsable={false} style={{ flex: 1, backgroundColor: p[bg] }}>
        {header && (
          <View style={[edges, { paddingTop: inset.top + (sheet ? space.md : 0) }]}>
            <View style={[column, { paddingHorizontal: size.gutter }]}>{header}</View>
          </View>
        )}
        {scroll ? (
          <ScrollView
            ref={scrollRef} style={{ flex: 1 }} nestedScrollEnabled keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets
            contentContainerStyle={[edges, { flexGrow: 1, paddingTop: above, paddingBottom: under }]}
            onLayout={(e) => setRoom(e.nativeEvent.layout.height)} onContentSizeChange={(_, h) => setTall(h)}
          >
            {hero}
            <View style={[body, { flexGrow: 1 }, contentStyle]}>{children}</View>
          </ScrollView>
        ) : (
          <View style={[edges, { flex: 1, paddingTop: header ? 0 : above, paddingBottom: footer ? 0 : inset.bottom }]}>
            <View style={[body, { flex: 1 }, contentStyle]}>{children}</View>
          </View>
        )}
        {footer && (
          // The line is there only when something scrolls behind the footer.
          <View style={[edges, { paddingTop: space.md, paddingBottom: Math.max(inset.bottom, space.lg), borderTopWidth: 2, borderTopColor: scroll && tall > room + 1 ? p.line : "transparent" }]}>
            <View style={[column, { paddingHorizontal: size.gutter, gap: space.sm }]}>{footer}</View>
          </View>
        )}
      </View>
    </OnSurface>
  );
}
