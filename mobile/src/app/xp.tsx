import { View } from "react-native";

import { LEVELS, SPECIAL_XP, stats } from "@/core/index.ts";
import { toNextLevel } from "@/features/learn/words.ts";
import { useAppState } from "@/store/store";
import { space } from "@/theme";
import { Group, Header, Icon, Row, Screen, Tag, Txt, useTextScale, type IconName } from "@/ui";

const EARN: { icon: IconName; title: string; note: string; xp: string }[] = [
  { icon: "cup", title: "Make a drink", note: "Follow the steps to the end. The first time you make each drink adds 30.", xp: "+20 XP" },
  { icon: "star", title: "Rate it", note: "Say what was off and the app tells you what to change. Each extra person who rates adds 5, and a 5 star cup adds 10.", xp: "+10 XP" },
  { icon: "spark", title: "Make Today's Special", note: "One drink a day, picked from what you can make. It is on the Make page.", xp: `+${SPECIAL_XP} XP` },
  { icon: "book", title: "Read a lesson", note: "Open a lesson and tap Got it.", xp: "+5 XP" },
  { icon: "learn", title: "Take a quiz", note: "For each right answer. Every topic has 3 questions and your best score counts, so try again any time.", xp: "+15 XP" },
];

export default function HowXpWorks() {
  const s = stats(useAppState());
  // Large text: the XP goes under the name, so no word is cut in two.
  const stack = useTextScale() >= 1.5;
  return (
    <Screen sheet header={<Header title="How XP works" backIcon="x" />} contentStyle={{ gap: space.xl }}>
      <Group title="What earns XP">
        {EARN.map((e) => <Row key={e.title} icon={e.icon} title={e.title} note={e.note} trailing={<Tag>{e.xp}</Tag>} />)}
      </Group>
      <Group title="Levels" note={`You have ${s.xp} XP. ${toNextLevel(s)}.`}>
        {LEVELS.map(([min, name], i) => (
          <View
            key={name} accessible accessibilityLabel={`Level ${i + 1}, ${name}, ${min} XP${i === s.li ? ", you are here" : i < s.li ? ", reached" : ""}`}
            style={{ minHeight: 56, flexDirection: "row", alignItems: "center", gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.md }}
          >
            <View style={{ width: 34, alignItems: "center" }}>
              {i < s.li ? <Icon name="check" color="ok" /> : <Txt type="section" heading={false} color={i === s.li ? "primary" : "muted"}>{i + 1}</Txt>}
            </View>
            <View style={{ flex: 1 }}>
              <Txt type="strong">{name}</Txt>
              {stack && <Txt type="small" color="muted" tabular>{`${min} XP`}</Txt>}
              {i === s.li && <Txt type="smallStrong" color="primary">You are here</Txt>}
            </View>
            {!stack && <Txt color="muted" tabular>{`${min} XP`}</Txt>}
          </View>
        ))}
      </Group>
    </Screen>
  );
}
