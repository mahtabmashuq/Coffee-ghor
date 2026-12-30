import { useState } from "react";
import { View, useWindowDimensions } from "react-native";

import type { SetupView } from "@/core/index.ts";
import { capital, inWords } from "@/lib/words";
import { size, space } from "@/theme";
import { Rolling, Txt, useTextScale } from "@/ui";

/** "5 tbsp (about 28 g)" is a number, its unit, and what else there is to say. */
function parts(value: string): { n: string; unit: string; more: string } {
  const m = /^(\d+) (\S+) ?(.*)$/.exec(value);
  return m ? { n: m[1], unit: m[2], more: m[3].replace(/^\((.*)\)$/, "$1").replace(/^\+ /, "and ") } : { n: value, unit: "", more: "" };
}

/** How many pots it takes, which is the thing nobody expects. */
function pots({ plan: { brews, coffeeTotal } }: SetupView): string {
  if (brews === 1) return `One pot makes the ${coffeeTotal} ml of coffee.`;
  return `${capital(inWords(brews))} pots, one after the other, make the ${coffeeTotal} ml of coffee.`;
}

/** What to take out of the cupboard, in numbers you can read from the other side of the kitchen. */
export function Amounts({ v }: { v: SetupView }) {
  const window = useWindowDimensions(), scale = useTextScale();
  const [width, setWidth] = useState(Math.min(window.width, size.maxWidth) - size.gutter * 2);
  const need = v.need.filter((x) => x.label !== "Moka brews" && x.label !== "Brewed coffee").map((x) => ({ ...x, ...parts(x.value) }));
  const fits = Math.max(1, Math.min(need.length, 5, Math.floor(width / (108 * scale))));
  // Four go two and two, not three and one.
  const across = fits === 3 && need.length === 4 ? 2 : fits;
  return (
    <View style={{ gap: space.lg }}>
      <View accessibilityRole="list" accessibilityLabel="You will need" onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ flexDirection: "row", flexWrap: "wrap", rowGap: space.lg }}>
        {need.map(({ label, value, n, unit, more }) => (
          <View key={label} accessible accessibilityLabel={`${label}, ${value}`} style={{ width: Math.floor(width / across), paddingRight: across > 1 ? space.lg : 0 }}>
            <View style={{ flexDirection: "row", alignItems: "baseline", gap: space.xs }}>
              <Rolling type="amount" heading={false} text={n} value={Number(n) || 0} />
              <Txt type="section" heading={false} color="accent" maxFontSizeMultiplier={1.4}>{unit}</Txt>
            </View>
            <Txt type="small" color="muted">{more ? `${label}, ${more.replaceAll(" ", "\u00a0")}` : label}</Txt>
          </View>
        ))}
      </View>
      {v.plan.brews > 0 && <Txt color="muted">{pots(v)}</Txt>}
    </View>
  );
}
