import { useState } from "react";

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
  return (
    <Screen sheet header={<Header title={first ? "Bring your progress" : "Move your progress"} backIcon="x" />} contentStyle={{ gap: space.xl }}>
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
