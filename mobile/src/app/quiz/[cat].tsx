import { Redirect, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, View } from "react-native";

import { useStill } from "@/lib/access";
import { CATS, finishQuiz, scoreQuiz, type Category } from "@/core/index.ts";
import { Answer } from "@/features/learn/Answer";
import { useDoubleTapGuard } from "@/lib/useDoubleTapGuard";
import { bestScore } from "@/features/learn/words.ts";
import { feel } from "@/lib/feel";
import { goBack } from "@/lib/nav";
import { actRewarded, useAppState } from "@/store/store";
import { space } from "@/theme";
import { Button, ButtonRow, Group, Header, Icon, ProgressSteps, Screen, Tag, Txt } from "@/ui";
import type { ScreenScroll } from "@/ui/Screen";

export default function Quiz() {
  const { cat } = useLocalSearchParams<{ cat: string }>();
  const topic = CATS.find((c) => c.id === cat);
  if (!topic) return <Redirect href="/" />;
  return <Questions key={topic.id} c={topic} />;
}

function Questions({ c }: { c: Category }) {
  const reduced = useStill();
  const scroller = useRef<ScreenScroll>(null);
  const [picks, setPicks] = useState<number[]>([]);
  const [at, setAt] = useState(0);
  const [gained, setGained] = useState(0);
  const total = c.quiz.length;
  const picked = picks.at(at);
  const answered = at < total && picks.length > at;

  // On a small phone or at a large text size the reason lands below the fold.
  useEffect(() => {
    if (!answered) return;
    const id = requestAnimationFrame(() => scroller.current?.scrollToEnd({ animated: !reduced }));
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
      scrollRef={scroller} nativeHeader header={<Header title={`${c.name} quiz`} />} contentStyle={{ gap: space.xl }}
      footer={<Button label={!answered ? "Pick an answer" : last ? "See your score" : "Next question"} iconAfter={answered ? "next" : undefined} disabled={!answered} onPress={next} />}
    >
      <View style={{ gap: space.md }}>
        <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <ProgressSteps total={total} index={at} current={answered ? 1 : 0} hideCount />
        </View>
        <View style={{ gap: space.xs }}>
          <Txt type="smallStrong" color="muted" tabular>{`Question ${at + 1} of ${total}`}</Txt>
          <Txt type="section">{q.q}</Txt>
        </View>
      </View>
      <View accessibilityRole="radiogroup" accessibilityLabel={q.q} style={{ gap: space.sm }}>
        {q.o.map((o, k) => (
          <Answer key={o} text={o} picked={picked === k} onPress={() => pick(k)} state={!answered ? "open" : k === q.a ? "right" : k === picked ? "wrong" : "other"} />
        ))}
      </View>
      {answered && (
        <View style={{ gap: space.xs }}>
          <Txt type="section" heading={false} color={right ? "ok" : "bad"}>{right ? "Correct" : "Not quite"}</Txt>
          <Txt>{q.w}</Txt>
        </View>
      )}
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
      <View style={{ gap: space.sm }}>
        <Txt type="title">{full ? `All ${total} right` : `You got ${score} of ${total} right`}</Txt>
        {!full && <Txt>Read the lessons again, then try once more for full marks.</Txt>}
        <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: space.sm }}>
          <Txt type="strong" tabular>{`Your best: ${best} of ${total}`}</Txt>
          {gained > 0 && <Tag style={{ alignSelf: "center" }}>{`+${gained} XP`}</Tag>}
        </View>
      </View>
      <Group title="Your answers">
        {c.quiz.map((q, i) => {
          const ok = picks[i] === q.a;
          return (
            <View key={q.q} accessible style={{ flexDirection: "row", gap: space.md, padding: space.lg }}>
              <Icon name={ok ? "check" : "x"} color={ok ? "ok" : "bad"} />
              <View style={{ flex: 1, gap: space.hair }}>
                <Txt type="strong">{q.q}</Txt>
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
