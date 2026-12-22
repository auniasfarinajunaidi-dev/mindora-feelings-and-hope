import { Image } from "expo-image";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { Ambient } from "@/components/mindora/Ambient";
import { Glow } from "@/components/mindora/Glow";
import { Pill } from "@/components/mindora/Pill";
import { Serif, T } from "@/components/mindora/type";
import { impact } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { pickOther } from "@/lib/moods";
import { tempo, useReduceMotion } from "@/lib/motion";
import { useTabPadding } from "@/lib/screen";
import { useApp, type Memory } from "@/lib/store";
import { hairline, radius, useAppColorScheme, useThemeColors } from "@/lib/theme";

const JAR_W = 240;
const JAR_H = 320;
const TONES = ["#F3C568", "#93C2A0", "#8FB6E2", "#F0A486", "#BFA4E6"];
const DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });

function Orb({ index }: { index: number }) {
  const t = useSharedValue(0);
  const still = useReduceMotion();
  // Spread through the jar's belly by a fixed pattern, so each memory keeps its place.
  const x = 0.33 + ((index * 0.381) % 1) * 0.34;
  const y = 0.84 - ((index * 0.618) % 1) * 0.44;
  const size = 14 + (index % 3) * 4;
  const color = TONES[index % TONES.length];
  useEffect(() => {
    if (still) return;
    t.value = withDelay(index * 260, withRepeat(withTiming(1, { duration: 2600 + (index % 4) * 500, easing: Easing.inOut(Easing.sin) }), -1, true));
    return () => cancelAnimation(t);
  }, [still, index, t]);
  const style = useAnimatedStyle(() => ({
    opacity: 0.72 + 0.28 * t.value,
    transform: [{ translateY: -8 * t.value }, { translateX: (index % 2 ? 4 : -4) * t.value }, { scale: 0.92 + 0.16 * t.value }],
  }));
  return (
    <Animated.View
      style={[
        { position: "absolute", left: x * JAR_W - size / 2, top: y * JAR_H - size / 2, width: size, height: size, borderRadius: size / 2 },
        { backgroundColor: color, boxShadow: `0 0 ${size * 1.4}px ${color}`, alignItems: "center", justifyContent: "center" },
        style,
      ]}
    >
      <View style={{ width: size * 0.22, height: size * 0.22, borderRadius: size, backgroundColor: "rgba(255,255,255,0.7)" }} />
    </Animated.View>
  );
}

export default function Jar() {
  const { memories } = useApp();
  const pad = useTabPadding();
  const c = useThemeColors();
  const dark = useAppColorScheme() === "dark";
  const still = useReduceMotion();
  const [open, setOpen] = useState<Memory | null>(null);
  const last = useRef<string | null>(null);
  const tilt = useSharedValue(0);
  const breath = useSharedValue(0);
  const card = useSharedValue(0);

  useEffect(() => {
    if (still) return;
    breath.value = withRepeat(withTiming(1, { duration: 4200, easing: Easing.inOut(Easing.sin) }), -1, true);
    return () => cancelAnimation(breath);
  }, [still, breath]);

  const jarStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${tilt.value}deg` }] }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: 0.7 + 0.3 * breath.value, transform: [{ scale: 1 + 0.08 * breath.value }] }));
  const cardStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, card.value * 2),
    transform: [{ translateY: 70 * (1 - card.value) }, { scale: 0.86 + 0.14 * card.value }, { rotate: `${-2 * card.value}deg` }],
  }));

  const openOne = () => {
    const memory = pickOther(memories, last.current);
    if (!memory) return;
    last.current = memory.id;
    impact();
    const swing = (deg: number) => withTiming(deg, { duration: 90, easing: Easing.inOut(Easing.quad) });
    tilt.value = still ? 0 : withSequence(swing(-6), swing(6), swing(-5), swing(4), swing(-2), swing(0));
    setTimeout(
      () => {
        setOpen(memory);
        card.value = 0;
        card.value = withSpring(1, { dampingRatio: 1, duration: tempo.card });
      },
      still ? 0 : 520,
    );
  };

  const close = () => {
    card.value = withTiming(0, { duration: 180 });
    setTimeout(() => setOpen(null), 180);
  };

  return (
    <View className="flex-1 bg-background">
      <Ambient tone="#D9B89C" />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[readable, { flexGrow: 1, paddingTop: pad.top, paddingBottom: pad.bottom }]}
        contentContainerClassName="px-margin"
      >
        <View className="gap-inline pt-group">
          <Serif className="text-[40px] leading-[46px]">Gratitude Jar</Serif>
          <T className="text-[17px] leading-[24px] text-muted-foreground">
            {memories.length === 0
              ? "Empty for now. Drop in your first good moment."
              : `${memories.length} good ${memories.length === 1 ? "moment" : "moments"}, kept safe.`}
          </T>
        </View>

        <View className="flex-1 items-center justify-center py-group">
          <View style={{ width: JAR_W, height: JAR_H }}>
            <Animated.View pointerEvents="none" style={[{ position: "absolute", left: -90, top: -40 }, glowStyle]}>
              <Glow id="jar-glow" color="#F2D9A6" size={420} strength={dark ? 0.32 : 0.95} />
            </Animated.View>
            <Animated.View style={[{ width: JAR_W, height: JAR_H }, jarStyle]} accessibilityLabel={`A glass jar holding ${memories.length} moments`}>
              <Image source={require("../../assets/jar.png")} style={{ width: JAR_W, height: JAR_H }} contentFit="contain" />
              {memories.slice(0, 18).map((m, i) => (
                <Orb key={m.id} index={i} />
              ))}
            </Animated.View>
          </View>
        </View>

        <View className="flex-row justify-center gap-item">
          <Pill label="Add Moment" onPress={() => router.push("/jar-new")} />
          <Pill label="Open One" variant="quiet" onPress={openOne} disabled={memories.length === 0} />
        </View>
      </ScrollView>

      {open ? (
        <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(160)} style={[StyleSheet.absoluteFill, { alignItems: "center", justifyContent: "center", paddingHorizontal: 32 }]}>
          <Pressable accessibilityLabel="Close" onPress={close} style={StyleSheet.absoluteFill} className="bg-black/30" />
          <Animated.View
            style={[
              {
                width: "100%",
                maxWidth: 360,
                borderRadius: radius.card,
                backgroundColor: dark ? c.card : "#FFFDF8",
                borderWidth: hairline,
                borderColor: c.border,
                boxShadow: "0 24px 60px rgba(0,0,0,0.22)",
                padding: 32,
                gap: 32,
              },
              cardStyle,
            ]}
          >
            <T className="text-[13px] leading-[18px] tracking-[2px] text-muted-foreground">{DATE.format(new Date(open.date)).toUpperCase()}</T>
            <Serif className="text-[32px] leading-[39px]">{open.text}</Serif>
            <Pill label="Tuck it back" variant="quiet" onPress={close} />
          </Animated.View>
        </Animated.View>
      ) : null}
    </View>
  );
}
