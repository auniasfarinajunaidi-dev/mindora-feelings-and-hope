import { SymbolView } from "expo-symbols";
import { Linking, Pressable, ScrollView, View } from "react-native";

import { Serif, T } from "@/components/mindora/type";
import { symbolProps } from "@/lib/symbols";
import { hairline, useThemeColors } from "@/lib/theme";

const LINES = [
  { name: "Talian HEAL", detail: "Ministry of Health helpline", number: "15555", dial: "15555" },
  { name: "Befrienders KL", detail: "Someone to listen, any hour", number: "03-7627 2929", dial: "0376272929" },
];

export default function Sos() {
  const c = useThemeColors();
  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerClassName="gap-group px-margin pb-pause pt-inset" className="bg-background">
      <View className="gap-stack">
        <Serif>Breathe. Help is one call away.</Serif>
        <T className="text-muted-foreground">If you are in immediate danger, call 999.</T>
      </View>
      <View>
        {LINES.map((line, i) => (
          <Pressable
            key={line.dial}
            accessibilityRole="button"
            accessibilityLabel={`Call ${line.name}, ${line.number}`}
            onPress={() => Linking.openURL(`tel:${line.dial}`).catch(() => {})}
            className="min-h-[72px] flex-row items-center gap-inset active:opacity-60"
            style={i > 0 ? { borderTopWidth: hairline, borderTopColor: c.border } : undefined}
          >
            <View className="flex-1">
              <T className="font-ui-semibold text-[17px] leading-[24px]">{line.name}</T>
              <T className="text-muted-foreground">{line.detail}</T>
            </View>
            <T className="font-ui-semibold text-[17px] leading-[24px] text-sage-ink">{line.number}</T>
            <View className="h-[44px] w-[44px] items-center justify-center rounded-full bg-primary">
              <SymbolView {...symbolProps("phone.fill")} size={20} tintColor={c.primaryForeground} />
            </View>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}
