import { useEffect, useRef, useState, type ComponentRef } from "react";
import { Keyboard, Platform, type ScrollView } from "react-native";

import { BringCode } from "@/features/pantry/BringCode";
import { SendCode } from "@/features/pantry/SendCode";
import { getState } from "@/store/store";
import { space } from "@/theme";
import { Header, Screen, Segmented } from "@/ui";

export default function Transfer() {
  // Remembered from when the sheet opened: bringing a code in also finishes setup.
  const [first] = useState(() => !getState().setupDone);
  const [way, setWay] = useState<"send" | "bring">("send");
  const [done, setDone] = useState(false);
  // Android doesn't lift a sheet clear of the keyboard, and the code box is the last thing on the page.
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [keyboard, setKeyboard] = useState(0);
  useEffect(() => {
    if (Platform.OS !== "android") return;
    const up = Keyboard.addListener("keyboardDidShow", (e) => setKeyboard(e.endCoordinates.height));
    const down = Keyboard.addListener("keyboardDidHide", () => setKeyboard(0));
    return () => { up.remove(); down.remove(); };
  }, []);
  useEffect(() => {
    if (!keyboard) return;
    const id = requestAnimationFrame(() => scroll.current?.scrollToEnd());
    return () => cancelAnimationFrame(id);
  }, [keyboard]);
  return (
    <Screen sheet bg="surface" header={<Header title={first ? "Bring your progress" : "Move your progress"} backIcon="x" />} scrollRef={scroll} contentStyle={{ gap: space.xl, paddingBottom: keyboard }}>
      {!first && !done && (
        <Segmented
          label="What do you want to do?" hideLabel value={way} onChange={setWay}
          options={[{ value: "send", label: "Copy from here" }, { value: "bring", label: "Paste here" }]}
        />
      )}
      {first || way === "bring" ? <BringCode first={first} onDone={() => setDone(true)} /> : <SendCode />}
    </Screen>
  );
}
