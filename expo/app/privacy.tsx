import { ScrollView, View } from "react-native";

import { Serif, T } from "@/components/mindora/type";
import { readable } from "@/lib/layout";

const POINTS = [
  ["What stays on this phone", "Your mood check-ins, journal entries, micro steps and gratitude jar are saved only on this device. They are not sent to us."],
  ["What is never saved", "Anything you write in Vent Space disappears the moment you let it go. It is not stored anywhere."],
  ["What your account holds", "If you sign up, we keep your email address, your name and your profile choices (avatar colour and appearance) so they follow you between devices."],
  ["Deleting your account", "You can delete your account from Settings at any time. That removes your email, name and profile for good."],
];

export default function Privacy() {
  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" className="bg-background" contentContainerStyle={readable} contentContainerClassName="gap-group px-margin pb-pause pt-inset">
      <Serif className="text-[34px] leading-[41px]">Your mind is your own.</Serif>
      {POINTS.map(([title, body]) => (
        <View key={title} className="gap-inline">
          <T className="font-ui-semibold text-[17px] leading-[24px]">{title}</T>
          <T className="text-[17px] leading-[25px] text-muted-foreground">{body}</T>
        </View>
      ))}
    </ScrollView>
  );
}
