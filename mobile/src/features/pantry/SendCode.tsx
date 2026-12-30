import * as Clipboard from "expo-clipboard";
import { useEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, Platform, Share, View } from "react-native";

import { plural } from "@/core/index.ts";
import { feel } from "@/lib/feel";
import { useAppState } from "@/store/store";
import { space } from "@/theme";
import { Button, Display, Notice, Txt } from "@/ui";
import { Steps } from "./Steps";
import { mine } from "./code";

const canShare = Platform.OS !== "web" || (typeof navigator !== "undefined" && "share" in navigator);

/** Copies or shares everything on this phone as one code. */
export function SendCode() {
  const S = useAppState();
  const { code, drinks, about } = useMemo(() => mine(S), [S]);
  const [result, setResult] = useState<"copied" | "failed" | null>(null);
  const again = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (again.current) clearTimeout(again.current); }, []);

  const copy = async () => {
    if (again.current) clearTimeout(again.current);
    const ok = await Clipboard.setStringAsync(code).catch(() => false);
    setResult(ok ? "copied" : "failed");
    if (!ok) return feel.error();
    feel.success();
    AccessibilityInfo.announceForAccessibility("Progress copied");
    again.current = setTimeout(() => setResult(null), 6000);
  };
  // Closing the share sheet is not an error, and it reports its own problems.
  const share = () => { void Share.share({ message: code }).catch(() => {}); };

  return (
    <View style={{ gap: space.xl }}>
      <View style={{ gap: space.sm }}>
        <Display max={44} lines={3}>{drinks ? `${plural(drinks, "drink", "drinks")} to take with you` : "No drinks made yet"}</Display>
        <Txt color="muted">{drinks ? `${about}. Your ratings, lessons, badges, pantry and settings come too, all in one code.` : "The code will hold your pantry, equipment and settings."}</Txt>
      </View>
      <View style={{ gap: space.sm }}>
        <Button label={result === "copied" ? "Copied" : "Copy my progress"} icon={result === "copied" ? "check" : "copy"} haptic="none" onPress={() => { void copy(); }} />
        {canShare && <Button kind="soft" label="Share the code" icon="share" onPress={share} />}
        {result === "failed" && <Notice kind="bad" title="It couldn't be copied" text={canShare ? "Nothing is lost. Try once more, or share the code instead." : "Nothing is lost. Try once more."} />}
      </View>
      <View style={{ gap: space.md }}>
        <Txt type="title" heading>Then put it on the web</Txt>
        <Steps items={[
          "Send yourself the code in one message. It is long, and all of it is needed.",
          "Open Coffee Ghor on the web and go to Pantry.",
          "Near the end, find Paste progress code and tap Paste.",
        ]} />
        <Txt type="small" color="muted">On another phone: Pantry, Settings, Move your progress, Paste here.</Txt>
      </View>
    </View>
  );
}
