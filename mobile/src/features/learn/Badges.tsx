import { useState } from "react";
import { View } from "react-native";

import { BADGES, type BadgeId } from "@/core/index.ts";
import { space } from "@/theme";
import { Group, Hairline, Txt, useTextScale } from "@/ui";
import { useLook } from "@/look";
import { BadgeArt } from "./BadgeArt";

type Info = (typeof BADGES)[number];

/** What you have, large, then what is still to earn. `fresh`: earned since Learn was last opened. */
export function Badges({ got, fresh }: { got: BadgeId[]; fresh: BadgeId[] }) {
  const mine = BADGES.filter((b) => got.includes(b.id)), rest = BADGES.filter((b) => !got.includes(b.id));
  // The newest first: that is what you came to see.
  mine.sort((a, b) => +fresh.includes(b.id) - +fresh.includes(a.id));
  return (
    <View style={{ gap: space.xl }}>
      <Group title="Badges" note={!mine.length ? "None yet. Here is what you can earn." : rest.length ? `${mine.length} of ${BADGES.length} earned` : `All ${BADGES.length} earned`}>
        {mine.length > 0 && <Earned badges={mine} fresh={fresh} />}
      </Group>
      {rest.length > 0 && (
        <View style={{ gap: space.sm }}>
          {mine.length > 0 && <Txt type="section" heading>Still to earn</Txt>}
          <ToEarn badges={rest} />
        </View>
      )}
    </View>
  );
}

function Earned({ badges, fresh }: { badges: Info[]; fresh: BadgeId[] }) {
  const scale = useTextScale();
  const [width, setWidth] = useState(0);
  const columns = Math.min(5, Math.max(1, Math.floor((width + space.md) / (96 * scale + space.md))));
  const cell = Math.floor((width - space.md * (columns - 1)) / columns), beside = columns === 1;
  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ flexDirection: "row", flexWrap: "wrap", columnGap: space.md, rowGap: space.xl, paddingTop: space.sm }}>
      {width > 0 && badges.map((b) => {
        const isNew = fresh.includes(b.id);
        return (
          <View key={b.id} accessible accessibilityLabel={`${b.name}. ${b.desc}. ${isNew ? "New" : "Earned"}`} style={{ width: cell, flexDirection: beside ? "row" : "column", alignItems: beside ? "center" : "stretch", gap: beside ? space.lg : space.sm }}>
            <BadgeArt id={b.id} earned size={beside ? Math.min(112, cell * 0.4) : cell} />
            <View style={{ flex: beside ? 1 : undefined }}>
              {isNew && <Txt type="smallStrong" color="accent">New</Txt>}
              <Txt type="strong">{b.name}</Txt>
              <Txt type="small" color="muted">{b.desc}</Txt>
            </View>
          </View>
        );
      })}
    </View>
  );
}

function ToEarn({ badges }: { badges: Info[] }) {
  const large = useTextScale() >= 1.5, look = useLook();
  const [width, setWidth] = useState(0);
  const two = width >= 560 && !large;
  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ flexDirection: two ? "row" : "column", flexWrap: two ? "wrap" : "nowrap", columnGap: space.xl }}>
      {badges.map((b, i) => (
        <View key={b.id} style={two ? { width: (width - space.xl) / 2 } : undefined}>
          {i >= (two ? 2 : 1) && look.rows === "photo" && <Hairline />}
          <View accessible accessibilityLabel={`${b.name}. ${b.desc}. Not yet`} style={{ flexDirection: "row", alignItems: "center", gap: space.lg, paddingVertical: space.sm }}>
            {!large && <BadgeArt id={b.id} earned={false} size={look.shelf === "arch" ? 56 : 64} />}
            <View style={{ flex: 1, gap: space.hair }}>
              <Txt type="row">{b.name}</Txt>
              <Txt type="small" color="muted">{b.desc}</Txt>
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}
