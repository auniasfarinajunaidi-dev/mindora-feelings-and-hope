import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View, type ViewStyle } from "react-native";
import Animated, { Easing, FadeIn, runOnJS, useAnimatedStyle, useSharedValue, withDelay, withTiming } from "react-native-reanimated";

import { Ambient } from "@/components/mindora/Ambient";
import { Pill } from "@/components/mindora/Pill";
import { Serif, T } from "@/components/mindora/type";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { useReduceMotion } from "@/lib/motion";
import { useTabPadding } from "@/lib/screen";
import { fonts, useAppColorScheme, useThemeColors } from "@/lib/theme";

type Phase = "write" | "releasing" | "released";
const RELEASE_MS = 1900;

function Mote({ x, y, size, delay, rise, color }: { x: number; y: number; size: number; delay: number; rise: number; color: string }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(delay, withTiming(1, { duration: RELEASE_MS - delay, easing: Easing.out(Easing.cubic) }));
  }, [delay, t]);
  const style = useAnimatedStyle(() => ({
    opacity: t.value < 0.15 ? t.value / 0.15 : 1 - (t.value - 0.15) / 0.85,
    transform: [{ translateY: -rise * t.value }, { translateX: Math.sin(t.value * 5 + x) * 10 }, { scale: 1 - 0.5 * t.value }],
  }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[{ position: "absolute", left: `${x}%`, top: y, width: size, height: size, borderRadius: size / 2, backgroundColor: color }, style]}
    />
  );
}

export default function Vent() {
  // Held only in this screen's memory and wiped on release: never written anywhere.
  const [text, setText] = useState("");
  const [phase, setPhase] = useState<Phase>("write");
  const pad = useTabPadding();
  const c = useThemeColors();
  const dark = useAppColorScheme() === "dark";
  const still = useReduceMotion();
  const t = useSharedValue(0);

  const motes = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        x: 6 + ((i * 37) % 88),
        y: 20 + ((i * 53) % 130),
        size: 3 + (i % 4) * 2,
        delay: (i % 7) * 110,
        rise: 150 + ((i * 29) % 140),
        color: ["#7C9A82", "#8EA8C3", "#D9B89C", "#B3A2CC"][i % 4],
      })),
    [],
  );

  const finish = () => {
    setText("");
    setPhase("released");
    success();
  };

  const release = () => {
    if (!text.trim()) return;
    setPhase("releasing");
    t.value = 0;
    t.value = withTiming(1, { duration: still ? 300 : RELEASE_MS, easing: Easing.out(Easing.cubic) }, (done) => {
      if (done) runOnJS(finish)();
    });
  };

  const mist = useAnimatedStyle(() => ({
    opacity: 1 - t.value,
    transform: [{ translateY: -120 * t.value }, { scale: 1 + 0.08 * t.value }],
  }));
  // Two faint offset copies stand in for a blur where the platform has none.
  const haze = useAnimatedStyle(() => ({ opacity: Math.sin(Math.min(1, t.value * 1.6) * Math.PI) * 0.45 }));
  const webBlur =
    Platform.OS === "web" ? ({ filter: phase === "releasing" ? "blur(7px)" : "blur(0px)", transition: `filter ${RELEASE_MS}ms ease-out` } as ViewStyle) : null;
  const words = { fontFamily: fonts.ui, fontSize: 20, lineHeight: 30, color: c.foreground, textAlign: "center" as const };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <Ambient tone="#8EA8C3" />
      <LinearGradient
        pointerEvents="none"
        colors={dark ? ["rgba(0,0,0,0.5)", "rgba(0,0,0,0)", "rgba(0,0,0,0.5)"] : ["rgba(44,48,46,0.07)", "rgba(44,48,46,0)", "rgba(44,48,46,0.08)"]}
        style={StyleSheet.absoluteFill}
      />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[readable, { flexGrow: 1, paddingTop: pad.top, paddingBottom: pad.bottom }]}
        contentContainerClassName="px-margin"
      >
        {phase === "released" ? (
          <Animated.View entering={FadeIn.duration(700)} style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 16 }}>
            <Serif className="text-center text-[52px] leading-[60px]">Released.</Serif>
            <Serif className="text-center text-[22px] leading-[30px] text-muted-foreground">You don't have to carry it all.</Serif>
            <View className="pt-group">
              <Pill
                label="Return Home"
                onPress={() => {
                  setPhase("write");
                  router.navigate("/(tabs)/home");
                }}
              />
            </View>
          </Animated.View>
        ) : (
          <View className="flex-1 pt-pause">
            <Serif className="text-center text-[34px] leading-[41px]">What's weighing{"\n"}on your mind?</Serif>
            <View className="min-h-[220px] flex-1 pt-group">
              {phase === "write" ? (
                <TextInput
                  value={text}
                  onChangeText={setText}
                  multiline
                  placeholder="Let it out here. Nothing is saved."
                  placeholderTextColor={c.mutedForeground}
                  accessibilityLabel="What's weighing on your mind"
                  textAlignVertical="top"
                  style={[words, { flex: 1, minHeight: 200, padding: 0 }, Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : null]}
                />
              ) : (
                <View style={webBlur}>
                  <Animated.Text style={[words, mist]}>{text}</Animated.Text>
                  <Animated.Text style={[words, { position: "absolute", left: 3, right: -3, top: -2 }, haze]}>{text}</Animated.Text>
                  <Animated.Text style={[words, { position: "absolute", left: -3, right: 3, top: 2 }, haze]}>{text}</Animated.Text>
                  {still ? null : motes.map((m, i) => <Mote key={i} {...m} />)}
                </View>
              )}
            </View>
            <View className="items-center pb-inset pt-inset">
              {phase === "write" ? <Pill label="Let It Go" onPress={release} disabled={!text.trim()} /> : <View className="min-h-[52px]" />}
              <T className="pt-stack text-[13px] leading-[18px] text-muted-foreground">Never stored. Gone when you let go.</T>
            </View>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
