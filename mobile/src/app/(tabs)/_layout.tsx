import { NativeTabs } from "expo-router/native-tabs";
export default function Tabs() {
  return (
    <NativeTabs>
      <NativeTabs.Trigger name="index"><NativeTabs.Trigger.Label>Make</NativeTabs.Trigger.Label><NativeTabs.Trigger.Icon sf="cup.and.saucer.fill" md="coffee" /></NativeTabs.Trigger>
      <NativeTabs.Trigger name="pantry"><NativeTabs.Trigger.Label>Pantry</NativeTabs.Trigger.Label><NativeTabs.Trigger.Icon sf="cabinet.fill" md="kitchen" /></NativeTabs.Trigger>
      <NativeTabs.Trigger name="learn"><NativeTabs.Trigger.Label>Learn</NativeTabs.Trigger.Label><NativeTabs.Trigger.Icon sf="graduationcap.fill" md="school" /></NativeTabs.Trigger>
    </NativeTabs>
  );
}
