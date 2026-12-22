import { SymbolView } from "expo-symbols";
import { Pressable, View } from "react-native";

import { tick } from "@/lib/haptics";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

import { T } from "./type";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"] as const;

/** Four dots and a number pad; calls `onComplete` when the fourth digit lands. */
export function PinPad({ value, onChange, onComplete }: { value: string; onChange: (v: string) => void; onComplete: (v: string) => void }) {
  const c = useThemeColors();
  const press = (key: string) => {
    tick();
    if (key === "del") return onChange(value.slice(0, -1));
    if (value.length >= 4) return;
    const next = value + key;
    onChange(next);
    if (next.length === 4) onComplete(next);
  };
  return (
    <View className="items-center gap-group">
      <View className="flex-row gap-inset" accessibilityLabel={`${value.length} of 4 digits entered`}>
        {[0, 1, 2, 3].map((i) => (
          <View key={i} className={cn("h-[14px] w-[14px] rounded-full", i < value.length ? "bg-primary" : "bg-foreground/[0.12]")} />
        ))}
      </View>
      <View className="w-[264px] flex-row flex-wrap justify-between gap-y-item">
        {KEYS.map((key, i) =>
          key === "" ? (
            <View key={i} className="h-[64px] w-[72px]" />
          ) : (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityLabel={key === "del" ? "Delete" : key}
              onPress={() => press(key)}
              className="h-[64px] w-[72px] items-center justify-center rounded-full active:bg-foreground/[0.08]"
            >
              {key === "del" ? (
                <SymbolView {...symbolProps("chevron.left")} size={22} tintColor={c.mutedForeground} />
              ) : (
                <T className="font-ui-medium text-[28px] leading-[34px]">{key}</T>
              )}
            </Pressable>
          ),
        )}
      </View>
    </View>
  );
}
