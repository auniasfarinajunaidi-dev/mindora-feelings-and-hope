import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { FlatList, Pressable, View } from "react-native";

import { Ambient } from "@/components/mindora/Ambient";
import { Pill } from "@/components/mindora/Pill";
import { PressScale } from "@/components/mindora/PressScale";
import { Serif, T } from "@/components/mindora/type";
import { readable } from "@/lib/layout";
import { moodOf } from "@/lib/moods";
import { useTabPadding } from "@/lib/screen";
import { useApp, type Entry } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { hairline, radius, useThemeColors } from "@/lib/theme";

const DAY = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" });
const TIME = new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "2-digit", hour12: true });

function Postcard({ entry }: { entry: Entry }) {
  const c = useThemeColors();
  const mood = moodOf(entry.mood);
  const date = new Date(entry.date);
  return (
    <View
      style={{ borderRadius: radius.card, backgroundColor: c.card, borderWidth: hairline, borderColor: c.border, boxShadow: c.shadow }}
      className="gap-item p-margin"
    >
      <View className="flex-row items-center gap-stack">
        <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: mood.color }} />
        <T className="flex-1 text-[13px] leading-[18px] text-muted-foreground">
          {mood.label} · {TIME.format(date)}
        </T>
      </View>
      <Serif className="text-[22px] leading-[28px]">{DAY.format(date)}</Serif>
      {entry.note ? <T className="text-[17px] leading-[25px]">{entry.note}</T> : null}
      {entry.voiceSeconds ? (
        <View className="flex-row items-center gap-stack">
          <SymbolView {...symbolProps("waveform")} size={16} tintColor={c.mutedForeground} />
          <T className="text-[13px] leading-[18px] text-muted-foreground">
            Voice note · 0:{String(entry.voiceSeconds).padStart(2, "0")}
          </T>
        </View>
      ) : null}
    </View>
  );
}

export default function Journal() {
  const { entries, hasSamples, clearSamples } = useApp();
  const pad = useTabPadding();
  const c = useThemeColors();
  const samples = hasSamples && entries.some((e) => e.sample);

  return (
    <View className="flex-1 bg-background">
      <Ambient />
      <FlatList
        data={entries}
        keyExtractor={(e) => e.id}
        renderItem={({ item }) => <Postcard entry={item} />}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[readable, { paddingTop: pad.top, paddingBottom: pad.bottom + 76, gap: 16 }]}
        contentContainerClassName="px-margin"
        ListHeaderComponent={
          <View className="gap-inline pb-inset pt-group">
            <Serif className="text-[40px] leading-[46px]">Journal</Serif>
            {samples ? (
              <View className="flex-row items-center">
                <T className="flex-1 text-muted-foreground">These are example entries.</T>
                <Pressable accessibilityRole="button" onPress={clearSamples} className="min-h-[44px] justify-center px-stack active:opacity-60">
                  <T className="font-ui-semibold text-sage-ink">Clear examples</T>
                </Pressable>
              </View>
            ) : (
              <T className="text-muted-foreground">A few honest lines a day.</T>
            )}
          </View>
        }
        ListEmptyComponent={
          <View className="items-center gap-inset pt-pause">
            <Serif className="text-center text-[22px] leading-[28px]">Your entries will gather here.</Serif>
            <Pill label="Write the first one" onPress={() => router.push("/journal-new")} />
          </View>
        }
      />
      <PressScale
        accessibilityLabel="New journal entry"
        onPress={() => router.push("/journal-new")}
        style={{ position: "absolute", right: 20, bottom: pad.floatBottom + 8 }}
        className="active:opacity-90"
        innerStyle={{
          width: 60,
          height: 60,
          borderRadius: 30,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: c.primary,
          boxShadow: "0 10px 28px rgba(79,110,87,0.35)",
        }}
      >
        <SymbolView {...symbolProps("plus")} size={26} tintColor={c.primaryForeground} />
      </PressScale>
    </View>
  );
}
