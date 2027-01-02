import { View } from "react-native";

import { LEVELS, SPECIAL_XP, stats } from "@/core/index.ts";
import { toNextLevel } from "@/features/learn/words.ts";
import { LiveTimer } from "@/features/LiveTimer";
import { useAppState } from "@/store/store";
import { space } from "@/theme";
import { Bar, Figure, Group, Header, Icon, Row, Screen, Tag, Txt } from "@/ui";

const EARN: { title: string; note: string; xp: string }[] = [
  { title: "Make a drink", note: "Follow the steps to the end. The first time you make each drink adds 30.", xp: "+20 XP" },
  { title: "Rate it", note: "Say what was off and the app tells you what to change. Each extra person who rates adds 5, and a 5 star cup adds 10.", xp: "+10 XP" },
  { title: "Make today's special", note: "One drink a day, picked from what you can make. It is at the top of Make.", xp: `+${SPECIAL_XP} XP` },
  { title: "Read a lesson", note: "Open a lesson and tap Got it.", xp: "+5 XP" },
  { title: "Take a quiz", note: "For each right answer. Every topic has 3 questions and your best score counts, so try again any time.", xp: "+15 XP" },
];

export default function HowXpWorks() {
  const s = stats(useAppState());
  return (
    <Screen sheet bg="surface" header={<Header title="How XP works" backIcon="x" />} contentStyle={{ gap: space.xl }}>
      <LiveTimer sheet />
      <View style={{ gap: space.md }}>
        <View accessible accessibilityLabel={`${s.xp} XP. ${s.level}. ${toNextLevel(s)}`}>
          <Figure max={84}>{String(s.xp)}</Figure>
          <Txt type="strong">{`XP, ${s.level}`}</Txt>
          <Txt color="muted">{toNextLevel(s)}</Txt>
        </View>
        <Bar progress={s.to ? (s.xp - s.from) / (s.to - s.from) : 1} />
      </View>
      <Group title="What earns XP">
        {EARN.map((e) => <Row key={e.title} title={e.title} note={e.note} align="top" trailing={<Tag>{e.xp}</Tag>} />)}
      </Group>
      <Group title="Levels">
        {LEVELS.map(([min, name], i) => {
          const here = i === s.li;
          return (
            <View key={name} accessible accessibilityLabel={`Level ${i + 1}, ${name}, ${min} XP${here ? ", you are here" : i < s.li ? ", reached" : ""}`}>
              <Row
                title={name} value={`${min} XP`} status={here && <Txt type="smallStrong" color="accent">You are here</Txt>}
                lead={i < s.li ? <Icon name="check" color="ok" /> : <Txt type="section" heading={false} color={here ? "accent" : "muted"}>{String(i + 1)}</Txt>}
              />
            </View>
          );
        })}
      </Group>
    </Screen>
  );
}
