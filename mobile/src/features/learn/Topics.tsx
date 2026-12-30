import { View } from "react-native";

import { CATS, catProgress, plural, type CatId, type Category, type State } from "@/core/index.ts";
import { Crop } from "@/features/pantry/Crop";
import { openPage } from "@/lib/nav";
import type { ArtName } from "@/look/pictures";
import { useLook } from "@/look";
import { space } from "@/theme";
import { Group, Icon, Press, Txt, useTextScale } from "@/ui";
import { Segments } from "./Segments";
import { bestScore, lessonsDone } from "./words.ts";

/** One detail for each topic, from pictures the recipes use too. */
const FACE: Record<CatId, { name: ArtName; focus: [number, number]; zoom: number }> = {
  drinks: { name: "home-cappuccino", focus: [0.5, 0.62], zoom: 1.35 },
  moka: { name: "scene-brew", focus: [0.5, 0.55], zoom: 1.15 },
  beans: { name: "scene-grind", focus: [0.5, 0.6], zoom: 1.3 },
  milk: { name: "scene-froth", focus: [0.5, 0.6], zoom: 1.25 },
  safety: { name: "scene-heat", focus: [0.5, 0.62], zoom: 1.3 },
};

export function Topics({ S }: { S: State }) {
  return (
    <Group title="Lessons" note="Each topic ends with a quiz of 3 questions.">
      {CATS.map((c) => <Topic key={c.id} S={S} c={c} />)}
    </Group>
  );
}

function Topic({ S, c }: { S: State; c: Category }) {
  const { done, total } = catProgress(S, c);
  const large = useTextScale() >= 1.5, arch = useLook().shelf === "arch";
  const best = bestScore(S, c.id), learned = lessonsDone(S, c), all = done === total, begun = learned > 0 || best !== undefined;
  const lessons = plural(c.lessons.length, "lesson", "lessons");
  const where = all ? "All done, full marks" : !begun ? `${lessons} and a quiz` : `${learned} of ${lessons}${best === undefined ? "" : `, quiz ${best} of ${c.quiz.length}`}`;
  return (
    <Press
      onPress={() => openPage({ pathname: "/learn/[cat]", params: { cat: c.id } })}
      feedback="row" haptic="none" accessibilityLabel={`${c.name}. ${c.sub}. ${where}`}
      style={{ flexDirection: "row", alignItems: "center", gap: space.lg, paddingVertical: space.md }}
    >
      {!large && <Crop {...FACE[c.id]} width={arch ? 76 : 88} />}
      <View style={{ flex: 1, gap: space.xs }}>
        <Txt type="section" heading={false}>{c.name}</Txt>
        <Txt type="small" color="muted">{c.sub}</Txt>
        {begun && !all && <View style={{ paddingTop: space.xs }}><Segments parts={[{ done: learned, total: c.lessons.length }, { done: best ?? 0, total: c.quiz.length }]} /></View>}
        <View style={{ flexDirection: "row", alignItems: "center", gap: space.xs }}>
          {all && <Icon name="check" size={18} color="ok" />}
          <Txt type={all ? "smallStrong" : "small"} color={all ? "ok" : "muted"} style={{ flexShrink: 1 }}>{where}</Txt>
        </View>
      </View>
      <Icon name="next" size={20} color="muted" />
    </Press>
  );
}
