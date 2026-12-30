import type { Lang } from "@/core/index.ts";
import { setLang } from "@/core/index.ts";
import { act, useAppState } from "@/store/store";
import { Segmented } from "@/ui";

const LANGS = [
  { value: "en", label: "English" },
  { value: "bn", label: "Banglish", accessibilityLabel: "Banglish, Bangla in English letters" },
] as const;

/** Which words the steps use. The rest of the app is always English. `fit` is for the end of a row or a header. */
export function LangSwitch({ label = "Steps in", fit }: { label?: string; fit?: boolean }) {
  const { lang } = useAppState();
  return <Segmented<Lang> label={label} hideLabel={fit} fit={fit} options={LANGS} value={lang} onChange={(to) => act((s) => setLang(s, to))} />;
}
