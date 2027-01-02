import { Modal, Platform, View } from "react-native";

import { useStill } from "@/lib/access";
import { space } from "@/theme";
import { Header, InTabs, Screen, Txt } from "@/ui";
import { FONTS, OFL } from "./licences";

/** Both fonts share one licence, so its text is shown once. */
export function FontLicences({ open, onClose }: { open: boolean; onClose: () => void }) {
  const reduced = useStill();
  return (
    <Modal
      visible={open} onRequestClose={onClose} animationType={reduced ? "fade" : "slide"}
      presentationStyle="pageSheet" statusBarTranslucent navigationBarTranslucent
    >
      {/* This covers the tab bar, so the insets must not count on it. On iPhone it is a card below the status bar. */}
      <InTabs value={false}>
        <Screen sheet={Platform.OS === "ios"} bg={Platform.OS === "ios" ? "surface" : "bg"} header={<Header title="Font licences" backIcon="x" onBack={onClose} />} contentStyle={{ gap: space.xl }}>
          {FONTS.map((f) => (
            <View key={f.name} style={{ gap: space.xs }}>
              <Txt type="title">{f.name}</Txt>
              <Txt>{f.use}</Txt>
              <Txt type="small" color="muted">{f.copyright}</Txt>
            </View>
          ))}
          <View style={{ gap: space.md }}>
            <Txt type="title">SIL Open Font License 1.1</Txt>
            <Txt>Both fonts are free to use under this licence.</Txt>
            {OFL.map((part, i) => (
              <Txt key={i} type={part.heading ? "smallStrong" : "small"} color={part.heading ? "ink" : "muted"} heading={part.heading}>{part.text}</Txt>
            ))}
          </View>
        </Screen>
      </InTabs>
    </Modal>
  );
}
