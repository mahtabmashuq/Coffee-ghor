import { Wordmark } from "@/brand/Wordmark";
import { TabStack } from "@/ui/TabStack";

export default function MakeStack() {
  return <TabStack title="" left={() => [{ type: "custom", element: <Wordmark size={24} heading />, hidesSharedBackground: true }]} />;
}
