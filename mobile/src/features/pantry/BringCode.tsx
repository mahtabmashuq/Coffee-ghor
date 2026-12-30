import * as Clipboard from "expo-clipboard";
import { useEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, TextInput, View } from "react-native";

import { goView, hasProgress, plural, restoreProgress, stats } from "@/core/index.ts";
import { feel } from "@/lib/feel";
import { goBack } from "@/lib/nav";
import { useDoubleTapGuard } from "@/lib/useDoubleTapGuard";
import { halfWords } from "@/store/kitchenRules";
import { act, getState, halfMadeNow, useAppState } from "@/store/store";
import { corner, radius, size, space, type, usePalette } from "@/theme";
import { Button, Display, Notice, Txt } from "@/ui";
import { Steps } from "./Steps";
import { checkCode } from "./code";

const NOTHING = { title: "There is nothing to paste yet", text: "Copy the code on the other side first, then come back here." };
const BLOCKED = { title: "The phone didn't let us paste", text: "Hold your finger on the box below and choose Paste." };

/** Takes a code from the web app or another phone. `first` is before setup, when there is nothing here to protect. */
export function BringCode({ first, onDone }: { first: boolean; onDone: () => void }) {
  const S = useAppState(), p = usePalette();
  const [raw, setRaw] = useState("");
  const [trouble, setTrouble] = useState<{ title: string; text: string } | null>(null);
  const [total, setTotal] = useState<number | null>(null);
  const found = useMemo(() => (raw.trim() ? checkCode(raw) : null), [raw]);

  // Each part puts its button where the last one was. Two quick taps must not add a code before it has been read.
  const guard = useDoubleTapGuard(`${!!found?.ok} ${total}`);

  // A bad code is felt once when it arrives, not again with every letter.
  const bad = !!found && !found.ok;
  const wasBad = useRef(false);
  useEffect(() => { if (bad && !wasBad.current) feel.error(); wasBad.current = bad; }, [bad]);
  const says = found?.ok ? holds(found.drinks) : null;
  useEffect(() => { if (says) AccessibilityInfo.announceForAccessibility(says); }, [says]);

  const take = (text: string) => { if (text.trim()) { setTrouble(null); setRaw(text); } else { feel.error(); setTrouble(NOTHING); } };
  const paste = async () => {
    setTrouble(null);
    try {
      take(await Clipboard.getStringAsync());
    } catch { feel.error(); setTrouble(BLOCKED); }
  };
  const bring = () => {
    // Worked out on the newest state, not the one this screen was drawn with.
    const done = restoreProgress(getState(), raw);
    if (!done) return;
    // The code has other amounts, and this page has said that what is part way starts over.
    act(() => goView(done.state, "pick"));
    feel.success();
    const n = stats(done.state).cups;
    AccessibilityInfo.announceForAccessibility("Your progress is here");
    setTotal(n);
    onDone();
  };

  if (total !== null) {
    const s = stats(S);
    return (
      <View style={{ gap: space.xl }}>
        <View style={{ gap: space.sm }}>
          <Display max={48} lines={3}>Your progress is here</Display>
          <Txt>{total ? `${plural(total, "drink", "drinks")} made, and you are at ${s.level}. Recipes now fit the equipment from your code.` : "Recipes now fit the equipment from your code."}</Txt>
        </View>
        <Button label={first ? "Start making coffee" : "Done"} icon="check" onPress={guard(() => goBack())} />
      </View>
    );
  }

  if (found?.ok) {
    const here = stats(S).cups, after = restoreProgress(S, raw);
    const sum = after ? stats(after.state).cups : here, half = halfMadeNow();
    return (
      <View style={{ gap: space.xl }}>
        <View style={{ gap: space.sm }}>
          <Display max={44} lines={3}>{holds(found.drinks)}</Display>
          <Txt color="muted">{`${found.about}. Pantry, equipment and settings are in it too.`}</Txt>
        </View>
        {!first && (hasProgress(S) || here > 0
          ? <Notice kind="warn" title={here ? `You already have ${plural(here, "drink", "drinks")} here` : "You already have progress here"}
              text={`${sum === here ? "All the drinks in this code are here already, so nothing is counted twice." : `They stay. Together that makes ${plural(sum, "drink", "drinks")}.`} **Your pantry, equipment and drink settings are replaced** by the ones in the code.`} />
          : <Notice kind="warn" title="Your settings will change" text="**Your pantry, equipment and drink settings are replaced** by the ones in the code." />)}
        {half.length > 0 && <Notice kind="warn" title="What you are making starts over" text={`The amounts in the code may be different, so this starts again from step 1: **${halfWords(half)}**. Finish it first if the pot is on.`} />}
        <View style={{ gap: space.sm }}>
          <Button label={first ? "Bring it here" : "Add it to this phone"} icon="check" haptic="none" onPress={guard(bring)} />
          <Button kind="quiet" label="Use a different code" onPress={() => { setRaw(""); setTrouble(null); }} />
        </View>
      </View>
    );
  }

  const problem = bad ? found : trouble;
  return (
    <View style={{ gap: space.xl }}>
      <View style={{ gap: space.md }}>
        <Txt type="title" heading>Get your code on the web</Txt>
        <Steps items={[
          "Open Coffee Ghor where you use it now, and go to Pantry.",
          "Near the end, find Copy progress code and tap Copy.",
          "Send it to this phone in one message, then copy it from there.",
        ]} />
        <Txt type="small" color="muted">From another phone: Pantry, Settings, Move your progress, Copy my progress.</Txt>
      </View>
      <View style={{ gap: space.md }}>
        {Clipboard.isPasteButtonAvailable
          // Apple's own button may read the clipboard without asking first. It says only "Paste", in the phone's language, so the words stand over it.
          ? (
            <View style={{ gap: space.sm }}>
              <Txt type="strong">Paste the code</Txt>
              <Clipboard.ClipboardPasteButton
                key={p.primary} acceptedContentTypes={["plain-text"]} displayMode="iconAndLabel" cornerStyle="capsule" backgroundColor={p.primary} foregroundColor={p.onPrimary}
                onPress={(d) => take(d.type === "text" ? d.text : "")} style={{ height: size.button, width: "100%" }}
              />
            </View>
          )
          : <Button label="Paste the code" icon="paste" onPress={() => { void paste(); }} />}
        {problem && <Notice kind="bad" title={problem.title} text={problem.text} />}
        <CodeField value={raw} bad={bad} onChange={(t) => { setTrouble(null); setRaw(t); }} />
      </View>
    </View>
  );
}

const holds = (n: number): string => (n ? `This code holds ${plural(n, "drink", "drinks")}` : "This code holds no drinks yet");

/** For when the paste button can't reach the clipboard. */
function CodeField({ value, bad, onChange }: { value: string; bad: boolean; onChange: (text: string) => void }) {
  const p = usePalette();
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: space.sm }}>
      <Txt type="strong">Or put it in this box</Txt>
      <TextInput
        value={value} onChangeText={onChange} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        accessibilityLabel="Progress code" aria-invalid={bad} placeholder="CG1." placeholderTextColor={p.muted}
        multiline textAlignVertical="top" autoCapitalize="none" autoCorrect={false} autoComplete="off" spellCheck={false}
        maxFontSizeMultiplier={2} selectionColor={p.primary}
        style={[type.body, { height: 104, padding: space.lg, ...corner(radius.group), borderWidth: 2, outlineWidth: 0, borderColor: bad ? p.bad : focused ? p.primary : p.muted, backgroundColor: p.surface, color: p.ink }]}
      />
    </View>
  );
}
