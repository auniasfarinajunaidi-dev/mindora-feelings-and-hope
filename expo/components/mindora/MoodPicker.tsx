import { useEffect } from "react";
import { Pressable, View } from "react-native";
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withSpring, withTiming } from "react-native-reanimated";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";

import { tick } from "@/lib/haptics";
import { MOODS, type Mood, type MoodId } from "@/lib/moods";
import { tempo, useReduceMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

import { MoodFace } from "./MoodFace";
import { T } from "./type";

const AURA = 92;

function Item({ mood, selected, dimmed, size, onPress }: { mood: Mood; selected: boolean; dimmed: boolean; size: number; onPress: () => void }) {
  const lift = useSharedValue(selected ? 1 : 0);
  const pulse = useSharedValue(0);
  const still = useReduceMotion();
  useEffect(() => {
    lift.value = withSpring(selected ? 1 : 0, { dampingRatio: 1, duration: tempo.card });
    if (selected && !still) pulse.value = withRepeat(withTiming(1, { duration: 2400, easing: Easing.inOut(Easing.sin) }), -1, true);
    else {
      cancelAnimation(pulse);
      pulse.value = withTiming(0, { duration: 200 });
    }
  }, [selected, still, lift, pulse]);
  const face = useAnimatedStyle(() => ({ transform: [{ scale: 1 + lift.value * 0.12 }] }));
  const aura = useAnimatedStyle(() => ({ opacity: lift.value, transform: [{ scale: 0.9 + lift.value * 0.1 + pulse.value * 0.12 }] }));
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={mood.label}
      accessibilityState={{ selected }}
      onPress={onPress}
      className={cn("min-h-[44px] min-w-[44px] flex-1 items-center gap-stack py-inline active:opacity-80", dimmed && "opacity-60")}
    >
      <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
        <Animated.View pointerEvents="none" style={[{ position: "absolute", width: AURA, height: AURA }, aura]}>
          <Svg width={AURA} height={AURA}>
            <Defs>
              <RadialGradient id={`aura-${mood.id}`} cx="50%" cy="50%" r="50%">
                <Stop offset="0.35" stopColor={mood.color} stopOpacity={0.7} />
                <Stop offset="1" stopColor={mood.color} stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Circle cx={AURA / 2} cy={AURA / 2} r={AURA / 2} fill={`url(#aura-${mood.id})`} />
          </Svg>
        </Animated.View>
        <Animated.View style={face}>
          <MoodFace mood={mood.id} size={size} />
        </Animated.View>
      </View>
      <T className={cn("text-[13px] leading-[18px]", selected ? "font-ui-semibold text-foreground" : "text-muted-foreground")}>{mood.label}</T>
    </Pressable>
  );
}

/** The five moods; the chosen one glows in its own colour. */
export function MoodPicker({ value, onChange, size = 48 }: { value: MoodId | null; onChange: (mood: MoodId) => void; size?: number }) {
  return (
    <View accessibilityRole="radiogroup" className="flex-row">
      {MOODS.map((m) => (
        <Item
          key={m.id}
          mood={m}
          size={size}
          selected={value === m.id}
          dimmed={value !== null && value !== m.id}
          onPress={() => {
            tick();
            onChange(m.id);
          }}
        />
      ))}
    </View>
  );
}
