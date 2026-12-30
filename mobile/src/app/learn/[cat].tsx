import { Redirect, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState, type ComponentRef } from "react";
import { View } from "react-native";
import Animated from "react-native-reanimated";

import { useStill } from "@/lib/access";
import { CATS, learnLesson, type Category } from "@/core/index.ts";
import { LiveTimer } from "@/features/LiveTimer";
import { LessonItem, makeRoom } from "@/features/learn/LessonItem";
import { Segments } from "@/features/learn/Segments";
import { bestScore, lessonsDone } from "@/features/learn/words.ts";
import { openPage } from "@/lib/nav";
import { useLook } from "@/look";
import { actRewarded, getState, useAppState } from "@/store/store";
import { space } from "@/theme";
import { Button, Display, Hairline, Header, Screen, Txt } from "@/ui";
import type { ScreenScroll } from "@/ui/Screen";

export default function Lessons() {
  const { cat, lesson } = useLocalSearchParams<{ cat: string; lesson?: string }>();
  const topic = CATS.find((c) => c.id === cat);
  if (!topic) return <Redirect href="/" />;
  return <Topic key={topic.id} c={topic} first={topic.lessons.find((l) => l.id === lesson)?.id ?? null} />;
}

/** `first`: a lesson to arrive at, already open. */
function Topic({ c, first }: { c: Category; first: string | null }) {
  const S = useAppState();
  const reduced = useStill(), lines = useLook().rows === "photo";
  const [open, setOpen] = useState<string[]>(first ? [first] : []);
  // The lesson to bring to the top once it is laid out. The first one is there already.
  const [goal, setGoal] = useState(first === c.lessons[0].id ? null : first);
  const scroller = useRef<ScreenScroll>(null), page = useRef<ComponentRef<typeof View>>(null), items = useRef<Record<string, ComponentRef<typeof View> | null>>({});

  useEffect(() => {
    if (!goal) return;
    const id = requestAnimationFrame(() => {
      const item = items.current[goal];
      if (item && page.current) item.measureLayout(page.current, (_x, y) => scroller.current?.scrollTo({ y, animated: !reduced }), () => {});
      setGoal(null);
    });
    return () => cancelAnimationFrame(id);
  }, [goal, reduced]);

  const quiz = () => openPage({ pathname: "/quiz/[cat]", params: { cat: c.id } });
  const learn = (id: string) => { if (!getState().learned[id]) actRewarded((s) => learnLesson(s, id)); };
  const done = lessonsDone(S, c), best = bestScore(S, c.id), total = c.quiz.length;

  return (
    <Screen scrollRef={scroller} nativeHeader header={<Header title={c.name} />}>
      <View ref={page} collapsable={false} style={{ gap: space.xxl }}>
        <LiveTimer />
        <View style={{ gap: space.lg, paddingTop: space.sm }}>
          <Display max={48} min={36} lines={3}>{c.sub}</Display>
          <View style={{ gap: space.sm }}>
            <Segments height={8} parts={[{ done, total: c.lessons.length }, { done: best ?? 0, total }]} />
            <Txt color="muted">{`${done === c.lessons.length ? `All ${done} lessons learned` : `${done} of ${c.lessons.length} lessons learned`}${best === undefined ? "" : `, quiz ${best} of ${total}`}`}</Txt>
          </View>
        </View>
        <View>
          {c.lessons.map((l, i) => {
            const next = c.lessons[i + 1];
            return (
              <Animated.View key={l.id} layout={reduced ? undefined : makeRoom}>
                {i > 0 && lines && <Hairline />}
                <LessonItem
                  ref={(v) => { items.current[l.id] = v; }} lesson={l} learned={!!S.learned[l.id]} open={open.includes(l.id)}
                  onToggle={() => setOpen((o) => (o.includes(l.id) ? o.filter((x) => x !== l.id) : [...o, l.id]))}
                  onLearned={() => learn(l.id)}
                  after={next
                    ? { label: "Next lesson", go: () => { setOpen((o) => [...o.filter((x) => x !== l.id && x !== next.id), next.id]); setGoal(next.id); } }
                    : { label: "Take the quiz", go: quiz }}
                />
              </Animated.View>
            );
          })}
        </View>
        <Animated.View layout={reduced ? undefined : makeRoom} style={{ gap: space.lg }}>
          <View style={{ gap: space.xs }}>
            <Txt type="title" heading>{best === undefined ? "Then the quiz" : `Your best: ${best} of ${total}`}</Txt>
            <Txt color="muted">{best === total
              ? "Full marks. Take it again any time, just for practice."
              : `${total} questions, 15 XP for each right answer. Your best score counts, so try as often as you like.`}</Txt>
          </View>
          <Button
            kind={done === c.lessons.length && best !== total ? "primary" : "soft"} label={best === undefined ? "Start the quiz" : best === total ? "Take it again" : "Try again"}
            icon={best === undefined ? "play" : "refresh"} onPress={quiz} accessibilityLabel={best === undefined ? undefined : "Take the quiz again"}
          />
        </Animated.View>
      </View>
    </Screen>
  );
}
