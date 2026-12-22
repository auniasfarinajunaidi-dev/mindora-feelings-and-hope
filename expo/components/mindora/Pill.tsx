import { ActivityIndicator } from "react-native";

import { useAppColorScheme, useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

import { PressScale } from "./PressScale";
import { T } from "./type";

type Props = {
  label: string;
  onPress: () => void;
  variant?: "primary" | "quiet" | "ghost" | "danger";
  busy?: boolean;
  disabled?: boolean;
  full?: boolean;
};

const ink = {
  primary: "text-primary-foreground",
  quiet: "text-foreground",
  ghost: "text-sage-ink",
  danger: "text-destructive-foreground",
};

/** MINDORA's pill button. */
export function Pill({ label, onPress, variant = "primary", busy, disabled, full }: Props) {
  const c = useThemeColors();
  const dark = useAppColorScheme() === "dark";
  const off = disabled || busy;
  const fill = {
    primary: c.primary,
    quiet: dark ? "rgba(236,234,228,0.10)" : "rgba(44,48,46,0.07)",
    ghost: "transparent",
    danger: c.destructive,
  }[variant];
  return (
    <PressScale
      onPress={onPress}
      disabled={off}
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!off, busy: !!busy }}
      className={cn("min-h-[52px] justify-center active:opacity-90", full ? "self-stretch" : "self-center")}
      innerStyle={{
        minHeight: 52,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        borderRadius: 26,
        paddingHorizontal: 28,
        backgroundColor: fill,
        opacity: disabled ? 0.45 : 1,
        boxShadow: variant === "primary" && !disabled && !dark ? "0 8px 22px rgba(79,110,87,0.28)" : undefined,
      }}
    >
      {busy ? <ActivityIndicator size="small" color={variant === "quiet" || variant === "ghost" ? c.foreground : c.primaryForeground} /> : null}
      <T className={cn("font-ui-semibold text-[16px]", ink[variant])}>{label}</T>
    </PressScale>
  );
}
