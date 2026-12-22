import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Redirect, router } from "expo-router";
import { useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Ambient } from "@/components/mindora/Ambient";
import { Glow } from "@/components/mindora/Glow";
import { Pill } from "@/components/mindora/Pill";
import { Serif, T } from "@/components/mindora/type";
import { readable } from "@/lib/layout";
import { useReduceMotion } from "@/lib/motion";
import { useApp } from "@/lib/store";
import { useAppColorScheme } from "@/lib/theme";

function Emblem() {
  const t = useSharedValue(0);
  const still = useReduceMotion();
  useEffect(() => {
    if (still) return;
    t.value = withRepeat(withTiming(1, { duration: 4200, easing: Easing.inOut(Easing.sin) }), -1, true);
    return () => cancelAnimation(t);
  }, [still, t]);
  const float = useAnimatedStyle(() => ({ transform: [{ translateY: -6 * t.value }, { scale: 1 + 0.04 * t.value }] }));
  const glow = useAnimatedStyle(() => ({ opacity: 0.6 + 0.4 * t.value, transform: [{ scale: 1 + 0.25 * t.value }] }));
  return (
    <View className="h-[132px] w-[132px] items-center justify-center">
      <Animated.View pointerEvents="none" style={[{ position: "absolute", left: -74, top: -74 }, glow]}>
        <Glow id="emblem-glow" color="#7C9A82" size={280} strength={0.75} />
      </Animated.View>
      <Animated.View style={float}>
        <Image
          source={require("../assets/emblem.png")}
          accessibilityLabel="MINDORA lotus"
          style={{ width: 104, height: 104, borderRadius: 32, boxShadow: "0 12px 32px rgba(44,48,46,0.16)" }}
        />
      </Animated.View>
    </View>
  );
}

export default function Welcome() {
  const { ready, entered, enterAsGuest } = useApp();
  const insets = useSafeAreaInsets();
  const dark = useAppColorScheme() === "dark";
  if (ready && entered) return <Redirect href="/(tabs)/home" />;
  return (
    <View className="flex-1 bg-background">
      <Ambient />
      <LinearGradient
        pointerEvents="none"
        colors={dark ? ["rgba(42,51,46,0.55)", "rgba(18,21,20,0)"] : ["rgba(124,154,130,0.20)", "rgba(250,248,245,0)", "rgba(232,183,154,0.16)"]}
        style={StyleSheet.absoluteFill}
      />
      {ready ? (
        <View style={[readable, { flex: 1, paddingTop: insets.top + 48, paddingBottom: insets.bottom + 20 }]} className="px-margin">
          <View className="flex-1 items-center justify-center gap-group">
            <Emblem />
            <View className="items-center gap-item">
              <T className="font-ui-semibold text-[13px] leading-[18px] tracking-[5px] text-muted-foreground">MINDORA</T>
              <Serif className="text-center text-[44px] leading-[50px]">A quiet place{"\n"}for your mind.</Serif>
            </View>
          </View>
          <View className="gap-item">
            <Pill label="Sign up" full onPress={() => router.push({ pathname: "/auth", params: { mode: "signup" } })} />
            <Pill label="Log in" variant="quiet" full onPress={() => router.push({ pathname: "/auth", params: { mode: "login" } })} />
            <Pressable accessibilityRole="button" onPress={() => enterAsGuest("")} className="min-h-[44px] items-center justify-center active:opacity-60">
              <T className="text-muted-foreground">Continue as guest</T>
            </Pressable>
          </View>
        </View>
      ) : null}
    </View>
  );
}
