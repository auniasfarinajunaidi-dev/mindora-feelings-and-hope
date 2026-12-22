import { useEffect } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";

import { useReduceMotion } from "@/lib/motion";
import { useAppColorScheme, useThemeColors } from "@/lib/theme";

type OrbProps = { id: string; color: string; size: number; left: number; top: number; drift: number; period: number; strength: number };

function Orb({ id, color, size, left, top, drift, period, strength }: OrbProps) {
  const t = useSharedValue(0);
  const still = useReduceMotion();
  useEffect(() => {
    if (still) return;
    t.value = withRepeat(withTiming(1, { duration: period, easing: Easing.inOut(Easing.sin) }), -1, true);
    return () => cancelAnimation(t);
  }, [still, period, t]);
  const anim = useAnimatedStyle(() => ({
    transform: [{ translateX: (t.value - 0.5) * drift }, { translateY: (0.5 - t.value) * drift * 0.7 }, { scale: 1 + t.value * 0.08 }],
  }));
  return (
    <Animated.View style={[{ position: "absolute", left, top, width: size, height: size }, anim]}>
      <Svg width={size} height={size}>
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={color} stopOpacity={strength} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={size / 2} fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}

function Star({ left, top, delay }: { left: number; top: number; delay: number }) {
  const o = useSharedValue(0.25);
  const still = useReduceMotion();
  useEffect(() => {
    if (still) return;
    const timer = setTimeout(() => {
      o.value = withRepeat(withTiming(0.9, { duration: 2600, easing: Easing.inOut(Easing.quad) }), -1, true);
    }, delay);
    return () => {
      clearTimeout(timer);
      cancelAnimation(o);
    };
  }, [still, delay, o]);
  const anim = useAnimatedStyle(() => ({ opacity: o.value }));
  return <Animated.View style={[{ position: "absolute", left, top, width: 2, height: 2, borderRadius: 1, backgroundColor: "#F3EDDF" }, anim]} />;
}

const STARS = [
  [0.12, 0.09, 0], [0.78, 0.06, 700], [0.52, 0.16, 1500], [0.9, 0.3, 300], [0.07, 0.42, 1900],
  [0.66, 0.5, 1100], [0.3, 0.66, 400], [0.86, 0.72, 2100], [0.18, 0.84, 900],
] as const;

/** The slow breathing ground behind every screen: blurred sage, peach and sky orbs; starlight when it is dark. */
export function Ambient({ tone }: { tone?: string }) {
  const { width, height } = useWindowDimensions();
  const c = useThemeColors();
  const dark = useAppColorScheme() === "dark";
  const k = dark ? 0.22 : 0.3;
  const big = Math.max(width, 320);
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: c.background, overflow: "hidden" }]}>
      <Orb id="orb-sage" color={tone ?? "#7C9A82"} size={big * 1.15} left={-big * 0.45} top={-big * 0.35} drift={46} period={15000} strength={k} />
      <Orb id="orb-peach" color="#E8B79A" size={big * 1.05} left={width - big * 0.6} top={height * 0.28} drift={56} period={19000} strength={k * 0.9} />
      <Orb id="orb-sky" color="#8EA8C3" size={big * 1.2} left={-big * 0.3} top={height * 0.62} drift={40} period={23000} strength={k * 0.85} />
      {dark ? STARS.map(([x, y, d]) => <Star key={`${x}-${y}`} left={x * width} top={y * height} delay={d} />) : null}
    </View>
  );
}
