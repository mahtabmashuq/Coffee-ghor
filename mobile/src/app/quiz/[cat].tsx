import { Redirect, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Platform, useWindowDimensions, View } from "react-native";

import { useStill } from "@/lib/access";
import { CATS, finishQuiz, scoreQuiz, type Category } from "@/core/index.ts";
import { Answer } from "@/features/learn/Answer";
import { Enter } from "@/features/learn/Enter";
import { useDoubleTapGuard } from "@/lib/useDoubleTapGuard";
import { bestScore } from "@/features/learn/words.ts";
import { feel } from "@/lib/feel";
import { goBack } from "@/lib/nav";
import { actRewarded, useAppState } from "@/store/store";
import { size, space } from "@/theme";
import { Bar, Button, ButtonRow, Display, Group, Header, Icon, ProgressSteps, Screen, Tag, Txt, useScreenInsets, useTextScale } from "@/ui";
import type { ScreenScroll } from "@/ui/Screen";

export default function Quiz() {
  const { cat } = useLocalSearchParams<{ cat: string }>();
  const topic = CATS.find((c) => c.id === cat);
  if (!topic) return <Redirect href="/" />;
  return <Questions key={topic.id} c={topic} />;
}

function Questions({ c }: { c: Category }) {
  const reduced = useStill(), large = useTextScale() >= 1.5;
  // With a native bar the page is only as high as what is on it, so there the room for the answers to stand low is worked out: the screen without the bar and the buttons.
  const window = useWindowDimensions(), inset = useScreenInsets();
  const least = Platform.OS === "ios" ? window.height - inset.top - inset.bottom - 200 : undefined;
  const scroller = useRef<ScreenScroll>(null);
  const [picks, setPicks] = useState<number[]>([]);
  const [at, setAt] = useState(0);
  const [gained, setGained] = useState(0);
  const total = c.quiz.length;
  const picked = picks.at(at);
  const answered = at < total && picks.length > at;

  // The reason comes in under the question. When you had scrolled down to the last answer, it is above you.
  useEffect(() => {
    if (!answered) return;
    const id = requestAnimationFrame(() => scroller.current?.scrollTo({ y: 0, animated: !reduced }));
    return () => cancelAnimationFrame(id);
  }, [answered, reduced]);

  if (at >= total) {
    return <Result c={c} picks={picks} gained={gained} again={() => { setPicks([]); setAt(0); setGained(0); }} />;
  }

  const q = c.quiz[at], right = picked === q.a, last = at === total - 1;
  const pick = (k: number) => {
    if (answered) return;
    setPicks([...picks, k]);
    const ok = k === q.a;
    if (ok) feel.success(); else feel.warn();
    AccessibilityInfo.announceForAccessibility(ok ? `Correct. ${q.w}` : `Not quite. The answer is: ${q.o[q.a]}. ${q.w}`);
  };
  const next = () => {
    if (last) {
      const score = scoreQuiz(c, picks);
      setGained(actRewarded((s) => finishQuiz(s, c.id, score)).reward.gained);
      if (score === total) feel.success();
    }
    setAt(at + 1);
    scroller.current?.scrollTo({ y: 0, animated: false });
  };

  return (
    <Screen
      scrollRef={scroller} nativeHeader header={<Header title={`${c.name} quiz`} />} contentStyle={{ gap: space.xl, minHeight: large ? undefined : least }}
      footer={answered
        ? <Button label={last ? "See your score" : "Next question"} iconAfter="next" onPress={next} />
        // Not a button that does nothing: a line that says what comes first, in the same place.
        : <View style={{ minHeight: size.button, alignItems: "center", justifyContent: "center" }}><Txt type="step" align="center">Pick an answer</Txt></View>}
    >
      <Enter id={at} way={1} style={{ gap: space.md }}>
        <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <ProgressSteps total={total} index={at} current={answered ? 1 : 0} hideCount />
        </View>
        <Txt color="muted">{`Question ${at + 1} of ${total}`}</Txt>
        <Display max={38} min={28} lines={5}>{q.q}</Display>
        {answered && (
          <Enter id="why" way={0} first style={{ gap: space.xs, paddingTop: space.xs }}>
            <Txt type="section" heading={false} color={right ? "ok" : "bad"}>{right ? "Correct" : "Not quite"}</Txt>
            <Txt>{q.w}</Txt>
          </Enter>
        )}
      </Enter>
      {/* The answers stand low, near the thumb. Large words need the room themselves. */}
      {!large && <View style={{ flexGrow: 1 }} />}
      <Enter id={at} way={1}>
        <View accessibilityRole="radiogroup" accessibilityLabel={q.q} style={{ gap: space.sm }}>
          {q.o.map((o, k) => (
            <Answer key={o} text={o} picked={picked === k} onPress={() => pick(k)} state={!answered ? "open" : k === q.a ? "right" : k === picked ? "wrong" : "other"} />
          ))}
        </View>
      </Enter>
    </Screen>
  );
}

function Result({ c, picks, gained, again }: { c: Category; picks: number[]; gained: number; again: () => void }) {
  const guard = useDoubleTapGuard();
  const total = c.quiz.length, score = scoreQuiz(c, picks), full = score === total;
  const best = bestScore(useAppState(), c.id) ?? score;
  const leave = () => goBack({ pathname: "/learn/[cat]", params: { cat: c.id } });
  const back = <Button key="back" kind={full ? "primary" : "soft"} label="Back to lessons" onPress={guard(leave)} style={{ flexGrow: 1, maxWidth: "100%" }} />;
  const retry = <Button key="again" kind={full ? "soft" : "primary"} label="Try again" icon="refresh" onPress={guard(again)} style={{ flexGrow: 1, maxWidth: "100%" }} />;
  return (
    <Screen nativeHeader header={<Header title={`${c.name} quiz`} onBack={leave} />} contentStyle={{ gap: space.xl }} footer={<ButtonRow>{full ? [retry, back] : [back, retry]}</ButtonRow>}>
      <View style={{ paddingTop: space.lg, paddingBottom: space.md, gap: space.sm }}>
        <Display max={96} label={full ? `All ${total} right` : `You got ${score} of ${total} right`}>{`${score} of ${total}`}</Display>
        <Bar progress={score / total} height={8} style={{ marginBottom: space.sm }} />
        <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: space.md }}>
          <Txt type="step">{full ? "Full marks." : "Read the lessons again, then try once more for full marks."}</Txt>
          {gained > 0 && <Tag>{`+${gained} XP`}</Tag>}
        </View>
        {best > score && <Txt color="muted">{`Your best: ${best} of ${total}`}</Txt>}
      </View>
      <Group title="Your answers">
        {c.quiz.map((q, i) => {
          const ok = picks[i] === q.a;
          return (
            <View key={q.q} accessible style={{ flexDirection: "row", gap: space.md, paddingVertical: space.lg }}>
              <Icon name={ok ? "check" : "x"} color={ok ? "ok" : "bad"} />
              <View style={{ flex: 1, gap: space.hair }}>
                <Txt type="row">{q.q}</Txt>
                <Txt type="smallStrong" color={ok ? "ok" : "bad"}>{ok ? `Right: ${q.o[q.a]}` : `You said: ${q.o[picks[i]]}`}</Txt>
                {!ok && <Txt type="small">{`Answer: ${q.o[q.a]}`}</Txt>}
              </View>
            </View>
          );
        })}
      </Group>
    </Screen>
  );
}
