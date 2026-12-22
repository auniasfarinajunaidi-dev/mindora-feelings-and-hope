import { Image } from "expo-image";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, ScrollView, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { Ambient } from "@/components/mindora/Ambient";
import { Glass } from "@/components/mindora/Glass";
import { MoodPicker } from "@/components/mindora/MoodPicker";
import { Pill } from "@/components/mindora/Pill";
import { Serif, T } from "@/components/mindora/type";
import { readable } from "@/lib/layout";
import { dayKey, greetingFor, moodOf, suggestionFor } from "@/lib/moods";
import { useTabPadding } from "@/lib/screen";
import { useApp } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function Week() {
  const { checkins } = useApp();
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d;
  });
  return (
    <View className="flex-row justify-between px-inset">
      {days.map((d, i) => {
        const mood = checkins[dayKey(d)];
        const today = i === 6;
        return (
          <View key={i} className="items-center gap-stack" accessibilityLabel={`${WEEKDAYS[d.getDay()]}: ${mood ? moodOf(mood).label : "no check-in"}`}>
            <View
              className={mood ? "" : "border-hairline border-foreground/20"}
              style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: mood ? moodOf(mood).color : "transparent" }}
            />
            <T className={today ? "font-ui-semibold text-[13px] leading-[18px]" : "text-[13px] leading-[18px] text-muted-foreground"}>
              {today ? "Today" : WEEKDAYS[d.getDay()]}
            </T>
          </View>
        );
      })}
    </View>
  );
}

export default function Home() {
  const { name, todayMood, checkIn } = useApp();
  const pad = useTabPadding();
  const c = useThemeColors();
  const suggestion = todayMood ? suggestionFor(todayMood) : null;

  return (
    <View className="flex-1 bg-background">
      <Ambient tone={todayMood ? moodOf(todayMood).color : undefined} />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[readable, { paddingTop: pad.top, paddingBottom: pad.bottom }]}
        contentContainerClassName="px-margin"
      >
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-stack">
            <Image
              source={require("../../assets/emblem.png")}
              accessibilityLabel=""
              style={{ width: 26, height: 26, borderRadius: 9, boxShadow: "0 0 14px rgba(124,154,130,0.7)" }}
            />
            <T className="font-ui-semibold text-[13px] leading-[18px] tracking-[4px]">MINDORA</T>
          </View>
          <View className="flex-row items-center gap-stack">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Crisis support"
              onPress={() => router.push("/sos")}
              className="min-h-[44px] min-w-[44px] items-center justify-center active:opacity-60"
            >
              <View className="rounded-full bg-foreground/[0.07] px-item py-inline">
                <T className="font-ui-semibold text-[13px] leading-[18px] tracking-[1px]">SOS</T>
              </View>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Settings"
              onPress={() => router.push("/settings")}
              className="min-h-[44px] min-w-[44px] items-center justify-center active:opacity-60"
            >
              <SymbolView {...symbolProps("gearshape")} size={22} tintColor={c.foreground} />
            </Pressable>
          </View>
        </View>

        <View className="gap-stack pt-pause">
          <Serif className="text-[40px] leading-[46px]">
            {greetingFor(new Date().getHours())},{"\n"}
            {name}
          </Serif>
          <T className="text-[17px] leading-[24px] text-muted-foreground">Take a slow breath. How are you arriving today?</T>
        </View>

        <Glass style={{ marginTop: 32, paddingVertical: 20, paddingHorizontal: 8 }}>
          <MoodPicker value={todayMood} onChange={checkIn} />
        </Glass>

        {suggestion && todayMood ? (
          <Animated.View key={suggestion.title} entering={FadeInDown.springify().dampingRatio(1).duration(450)} style={{ paddingTop: 16 }}>
            <Glass style={{ padding: 20, gap: 16 }}>
              <Serif>{suggestion.title}</Serif>
              <View className="flex-row flex-wrap gap-stack">
                {suggestion.actions.map((a, i) => (
                  <Pill
                    key={a.to}
                    label={a.label}
                    variant={i === 0 ? "primary" : "quiet"}
                    onPress={() => router.navigate(`/(tabs)/${a.to}`)}
                  />
                ))}
              </View>
            </Glass>
          </Animated.View>
        ) : null}

        <View className="gap-inset pt-pause">
          <T className="font-ui-semibold px-inset">Your week</T>
          <Week />
        </View>
      </ScrollView>
    </View>
  );
}
