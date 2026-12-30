import { Redirect } from "expo-router";

/** An old or mistyped link opens home. */
export default function NotFound() {
  return <Redirect href="/" />;
}
