import { View } from "react-native";

import { CATS, catProgress, type Category, type State } from "@/core/index.ts";
import { openPage } from "@/lib/nav";
import { space } from "@/theme";
import { Group, Icon, Press, Txt, iconName } from "@/ui";
import { bestScore, lessonsDone } from "./words.ts";

export function Topics({ S }: { S: State }) {
  return (
    <Group title="Lessons" note="Each topic ends with a quiz of 3 questions.">
      {CATS.map((c) => <Topic key={c.id} S={S} c={c} />)}
    </Group>
  );
}

function Topic({ S, c }: { S: State; c: Category }) {
  const { done, total } = catProgress(S, c);
  const best = bestScore(S, c.id), all = done === total;
  const where = all
    ? "All done, full marks"
    : `${lessonsDone(S, c)} of ${c.lessons.length} lessons, ${best === undefined ? "quiz not taken yet" : `quiz ${best} of ${c.quiz.length}`}`;
  return (
    <Press
      onPress={() => openPage({ pathname: "/learn/[cat]", params: { cat: c.id } })}
      feedback="row" haptic="none" accessibilityLabel={`${c.name}. ${c.sub}. ${where}`}
      style={{ minHeight: 56, flexDirection: "row", alignItems: "center", gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.md }}
    >
      <Icon name={iconName(c.icon)} />
      <View style={{ flex: 1, gap: space.hair }}>
        <Txt type="strong">{c.name}</Txt>
        <Txt type="small" color="muted">{c.sub}</Txt>
        <View style={{ flexDirection: "row", alignItems: "center", gap: space.xs, paddingTop: space.hair, marginLeft: all ? -space.hair : 0 }}>
          {all && <Icon name="check" size={18} color="ok" />}
          <View style={{ flexShrink: 1 }}><Txt type="smallStrong" color={all ? "ok" : "ink"} tabular>{where}</Txt></View>
        </View>
      </View>
      <Icon name="next" size={20} color="muted" />
    </Press>
  );
}
