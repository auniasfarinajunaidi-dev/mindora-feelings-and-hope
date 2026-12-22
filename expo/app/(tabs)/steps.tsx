import { SymbolView } from "expo-symbols";
import { useEffect, useRef, useState } from "react";
import { ScrollView, View } from "react-native";
import Animated, { Easing, FadeInDown, FadeOutDown, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { Ambient } from "@/components/mindora/Ambient";
import { PressScale } from "@/components/mindora/PressScale";
import { Serif, T } from "@/components/mindora/type";
import { SegmentedControl } from "@/components/native";
import { success, tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { STEPS, dayKey, type Energy, type Step } from "@/lib/moods";
import { useTabPadding } from "@/lib/screen";
import { useApp } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { hairline, radius, useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

const LEVELS: { label: string; value: Energy }[] = [
  { label: "Low", value: "low" },
  { label: "Medium", value: "medium" },
  { label: "High", value: "high" },
];

function StepCard({ step, done, onToggle }: { step: Step; done: boolean; onToggle: () => void }) {
  const c = useThemeColors();
  const ripple = useSharedValue(1);
  const glow = useAnimatedStyle(() => ({ opacity: 0.4 * (1 - ripple.value), transform: [{ scale: 0.4 + ripple.value * 9 }] }));
  return (
    <PressScale
      accessibilityRole="checkbox"
      accessibilityState={{ checked: done }}
      accessibilityLabel={step.text}
      onPress={() => {
        if (!done) {
          ripple.value = 0;
          ripple.value = withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) });
        }
        onToggle();
      }}
      className="active:opacity-95"
      innerStyle={{
        minHeight: 84,
        borderRadius: radius.card,
        backgroundColor: c.card,
        borderWidth: hairline,
        borderColor: c.border,
        boxShadow: c.shadow,
        overflow: "hidden",
        flexDirection: "row",
        alignItems: "center",
        gap: 16,
        padding: 20,
      }}
    >
      <View style={{ width: 30, height: 30, alignItems: "center", justifyContent: "center" }}>
        <Animated.View pointerEvents="none" style={[{ position: "absolute", width: 30, height: 30, borderRadius: 15, backgroundColor: "#7C9A82" }, glow]} />
        <View
          className={cn("h-[30px] w-[30px] items-center justify-center rounded-full", done ? "bg-primary" : "border-2 border-foreground/20")}
        >
          {done ? <SymbolView {...symbolProps("checkmark")} size={16} tintColor={c.primaryForeground} /> : null}
        </View>
      </View>
      <T
        className={cn("flex-1 text-[17px] leading-[24px]", done ? "text-muted-foreground" : "font-ui-medium")}
        style={{ textDecorationLine: done ? "line-through" : "none" }}
      >
        {step.text}
      </T>
    </PressScale>
  );
}

export default function Steps() {
  const { energy, setEnergy, stepsDone, toggleStep } = useApp();
  const pad = useTabPadding();
  const done = stepsDone[dayKey(new Date())] ?? [];
  const [toast, setToast] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const toggle = (id: string) => {
    if (toggleStep(id)) {
      success();
      setToast(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setToast(false), 3200);
    } else tick();
  };

  return (
    <View className="flex-1 bg-background">
      <Ambient />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[readable, { paddingTop: pad.top, paddingBottom: pad.bottom + 72 }]}
        contentContainerClassName="px-margin"
      >
        <View className="gap-inline pb-group pt-group">
          <Serif className="text-[40px] leading-[46px]">Micro Steps</Serif>
          <T className="text-[17px] leading-[24px] text-muted-foreground">How much energy do you have right now?</T>
        </View>
        <SegmentedControl options={LEVELS} value={energy} onChange={setEnergy} />
        <View className="gap-inset pt-group">
          {STEPS[energy].map((step) => (
            <StepCard key={step.id} step={step} done={done.includes(step.id)} onToggle={() => toggle(step.id)} />
          ))}
        </View>
      </ScrollView>
      {toast ? (
        <Animated.View
          entering={FadeInDown.springify().dampingRatio(1).duration(400)}
          exiting={FadeOutDown.duration(200)}
          pointerEvents="none"
          accessibilityLiveRegion="polite"
          style={{ position: "absolute", left: 20, right: 20, bottom: pad.floatBottom + 8, alignItems: "center" }}
        >
          <View className="rounded-full bg-foreground px-margin py-item" style={{ boxShadow: "0 10px 30px rgba(0,0,0,0.18)" }}>
            <Serif className="text-[20px] leading-[26px] text-background">Even one small step counts today.</Serif>
          </View>
        </Animated.View>
      ) : null}
    </View>
  );
}
