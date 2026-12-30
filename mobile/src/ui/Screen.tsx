import { useIsFocused } from "expo-router";
import { HeaderHeightContext } from "expo-router/react-navigation";
import { StatusBar } from "expo-status-bar";
import { createContext, useContext, useEffect, useImperativeHandle, useRef, useState, type ComponentRef, type ReactNode, type Ref } from "react";
import { Platform, ScrollView, View, type ScrollViewProps, type StyleProp, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets, type EdgeInsets } from "react-native-safe-area-context";

import { FootArt } from "@/look/Backdrop";
import { Grain } from "@/look/Grain";
import { corner, size, space, usePalette } from "@/theme";
import { NATIVE_BAR } from "./nativeHeader";
import { On, OnSurface } from "./tone";

const ios = Platform.OS === "ios";

/** Set by (tabs)/_layout so a tab screen knows the bar is there. */
export const InTabs = createContext(false);

/** The browser preview draws the iPhone's floating bar, so content runs under it there too. */
export const WEB_BAR = 62, WEB_BAR_GAP = 20;
const web = Platform.OS === "web";

/**
 * Safe areas for the screen you are on. Android places tab content above the bar itself;
 * on iPhone content runs under it and the inset includes the bar.
 */
export function useScreenInsets(sheet = false): EdgeInsets {
  const i = useSafeAreaInsets();
  const inTabs = useContext(InTabs);
  return { ...i, top: sheet ? 0 : i.top, bottom: inTabs && !ios ? (web ? WEB_BAR + WEB_BAR_GAP + space.md : 0) : i.bottom };
}

/** How a page moves its Screen. y = 0 is the top of the page, right under whatever is above it, on every platform. */
export type ScreenScroll = Pick<ComponentRef<typeof ScrollView>, "scrollTo" | "scrollToEnd">;

export type ScreenProps = {
  children: ReactNode;
  /** Stays above the scrolling part. Usually <Header>. */
  header?: ReactNode;
  /** The route has a bar from useNativeHeader(). On iPhone the page runs under that bar and `header` is not drawn. Elsewhere it changes nothing. */
  nativeHeader?: boolean;
  /**
   * A picture from the very top, edge to edge, that scrolls with the content: <HeroArt>. With it `header` floats over the picture and stays,
   * the clock turns cream, and once the picture has gone the clock gets a strip of page behind it. Do not set `nativeHeader` as well.
   */
  hero?: ReactNode;
  /** Stays at the bottom, clear of the home indicator, on the look's own foot: a warm sweep in Studio, dark in Ember. */
  footer?: ReactNode;
  /** False for a screen that lays itself out in the full height. */
  scroll?: boolean;
  /** True on form sheet routes: no status bar gap, room for the grabber. */
  sheet?: boolean;
  /** surface: a sheet. */
  bg?: "bg" | "surface";
  /** False to let content touch the screen edges. The 640 limit still applies. */
  gutters?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  scrollRef?: Ref<ScreenScroll>;
  /** For something that answers to how far the page has moved, such as a strip behind a button that floats over `hero`. */
  onScroll?: ScrollViewProps["onScroll"];
};

const BOUNCE = 400;

export function Screen({ children, header, nativeHeader, hero, footer, scroll = true, sheet, bg = "bg", gutters = true, contentStyle, scrollRef, onScroll }: ScreenProps) {
  const p = usePalette();
  const inset = useScreenInsets(sheet);
  const native = NATIVE_BAR && !!nativeHeader;
  /** The part of the page that lies under the bar while it rests at the top. */
  const bar = (useContext(HeaderHeightContext) ?? 0) * (native ? 1 : 0);
  const [room, setRoom] = useState(0);
  const [foot, setFoot] = useState(0);
  // How far the picture reaches, and whether the clock is still on it.
  const [seen, setSeen] = useState(0), [past, setPast] = useState(false);
  const focused = useIsFocused();
  const side = gutters ? size.gutter : 0;
  const column: ViewStyle = { width: "100%", maxWidth: size.maxWidth, alignSelf: "center" };
  // An iPhone looks for the scroll view of a tab in the first view at every level, to go to the top on a second tap. So there the grain lies in the page.
  const inTabs = useContext(InTabs), grainInside = ios && inTabs && scroll && (!header || !!hero) && bg === "bg" && !native;
  const edges: ViewStyle = { paddingLeft: inset.left, paddingRight: inset.right };
  const body: StyleProp<ViewStyle> = [column, { paddingHorizontal: side }];
  // Under a native bar the system adds the top of the screen, the home indicator, the tab bar and anything standing on it.
  const top = native ? null : header, over = native ? 0 : inset.top, below = native ? 0 : inset.bottom;
  const under = footer ? space.xxxl : below + space.xl;
  const above = hero ? 0 : native || header ? space.sm : over + (sheet ? space.xl : space.lg);
  // iPhone draws the grabber itself. A sheet without a header is not a sheet: KitchenPage only borrows the insets.
  const grabber = sheet && !!header && Platform.OS === "android";

  const list = useRef<ComponentRef<typeof ScrollView>>(null);
  const end = footer ? 0 : inset.bottom;
  useImperativeHandle(scrollRef, () => {
    if (!native) return list.current!;
    // React Native counts from the glass, not from under the bar, and it knows nothing of what the system added. So the page does the sum.
    // The height is asked for on the spot: a lesson that has just opened has made the page taller.
    const go = (y: number, animated?: boolean) => list.current?.getInnerViewRef()?.measure((_x, _y, _w, height) => {
      list.current?.scrollTo({ y: Math.max(-bar, Math.min(y - bar, height + end - room)), animated });
    });
    return {
      scrollTo: (to) => { if (typeof to === "object") go(to.y ?? 0, to.animated); else go(to ?? 0); },
      scrollToEnd: (o) => go(Infinity, o?.animated),
    };
  }, [native, bar, end, room]);

  const strip = useSharedValue(0);
  useEffect(() => { strip.value = withTiming(past ? 1 : 0, { duration: 160 }); }, [past, strip]);
  const cover = useAnimatedStyle(() => ({ opacity: strip.value }));
  const scrolled: ScrollViewProps["onScroll"] = hero ? (e) => { setPast(seen > 0 && e.nativeEvent.contentOffset.y > seen - inset.top - space.xl); onScroll?.(e); } : onScroll;

  return (
    <OnSurface value={bg === "surface"}>
      {hero && focused && <StatusBar style={past ? "auto" : "light"} animated />}
      {/* Kept as a real view: flattened, an iPhone sheet finds the scroll view and stretches it over the header and footer. */}
      <View collapsable={false} style={{ flex: 1, backgroundColor: p[bg] }}>
        {bg === "bg" && !native && !grainInside && <Grain />}
        {/* With a native bar nothing may come before the scroll view: the large title and a second tap on the tab both look for it here. */}
        {top && !hero && (
          <View style={[edges, { paddingTop: over + (sheet && !grabber ? space.md : 0) }]}>
            {grabber && <View aria-hidden style={{ alignSelf: "center", width: 32, height: 4, marginTop: space.md, marginBottom: space.xs, ...corner(2), backgroundColor: p.rimOff }} />}
            <View style={[column, { paddingHorizontal: size.gutter }]}>{top}</View>
          </View>
        )}
        {scroll ? (
          <ScrollView
            ref={list} style={{ flex: 1 }} nestedScrollEnabled keyboardShouldPersistTaps="handled" keyboardDismissMode={ios ? "interactive" : "none"}
            contentInsetAdjustmentBehavior={native ? "automatic" : undefined}
            // The top of the page is above zero under a bar, and without this React Native stops at zero.
            scrollToOverflowEnabled={native || undefined}
            // A page under a sheet hears the sheet's keyboard too. With a bar it would answer by jumping, and no such page has a text box.
            automaticallyAdjustKeyboardInsets={!native}
            // Filling the height would make a short page under a bar scroll for nothing, by the height of the bar.
            contentContainerStyle={[edges, { flexGrow: native ? 0 : 1, paddingTop: above, paddingBottom: under }]}
            onLayout={(e) => setRoom(e.nativeEvent.layout.height)}
            onScroll={scrolled} scrollEventThrottle={scrolled ? 16 : undefined}
          >
            {/* Past both ends too, for when the page bounces. */}
            {grainInside && <Grain style={{ top: -BOUNCE, bottom: -BOUNCE }} />}
            {hero && <View style={{ marginLeft: -inset.left, marginRight: -inset.right }} onLayout={(e) => setSeen(e.nativeEvent.layout.height)}>{hero}</View>}
            <View style={[body, { flexGrow: 1 }, contentStyle]}>{children}</View>
          </ScrollView>
        ) : (
          <View style={[edges, { flex: 1, paddingTop: native ? bar + space.sm : header ? 0 : above, paddingBottom: footer ? 0 : inset.bottom }]}>
            <View style={[body, { flex: 1 }, contentStyle]}>{children}</View>
          </View>
        )}
        {hero && (
          <>
            <Animated.View pointerEvents="none" style={[{ position: "absolute", left: 0, right: 0, top: 0, height: inset.top, backgroundColor: p.bg }, cover]} />
            {top && (
              <View pointerEvents="box-none" style={[edges, { position: "absolute", left: 0, right: 0, top: inset.top }]}>
                <View pointerEvents="box-none" style={[column, { paddingHorizontal: size.gutter }]}><On ground="art">{top}</On></View>
              </View>
            )}
          </>
        )}
        {footer && (
          <View onLayout={(e) => setFoot(e.nativeEvent.layout.height)} style={[edges, { paddingTop: space.md, paddingBottom: Math.max(inset.bottom, space.lg) + space.xs }]}>
            {/* It reaches up over the end of the page, so what scrolls goes under it softly. */}
            {bg === "bg" && <FootArt height={Math.max(150, foot + 44)} />}
            <View style={[column, { paddingHorizontal: size.gutter, gap: space.sm }]}><On ground={bg === "bg" ? "foot" : "surface"}>{footer}</On></View>
          </View>
        )}
      </View>
    </OnSurface>
  );
}
