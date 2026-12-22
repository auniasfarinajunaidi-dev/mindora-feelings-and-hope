import type { ReactNode } from "react";
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";

import { tempo } from "@/lib/motion";

type Props = Omit<PressableProps, "children" | "style"> & {
  children: ReactNode;
  className?: string;
  style?: StyleProp<ViewStyle>;
  innerStyle?: StyleProp<ViewStyle>;
};

/** A tappable that dips gently under the finger and springs back. */
export function PressScale({ children, className, style, innerStyle, onPressIn, onPressOut, ...rest }: Props) {
  const scale = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Pressable
      accessibilityRole="button"
      className={className}
      style={style}
      onPressIn={(e) => {
        scale.value = withSpring(0.96, { dampingRatio: 1, duration: tempo.press });
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        scale.value = withSpring(1, { dampingRatio: 1, duration: tempo.press });
        onPressOut?.(e);
      }}
      {...rest}
    >
      <Animated.View style={[innerStyle, anim]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}
