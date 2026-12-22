import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
// MINDORA's idea: a quiet linen page that breathes; each mood leaves a soft aura of its own colour.
// Type: Plus Jakarta Sans for the interface, Instrument Serif italic for greetings and affirmations. Motion verb: breathe.
export const palette = {
  light: {
    background: "#faf8f5",
    foreground: "#2c302e",
    card: "#ffffff",
    cardForeground: "#2c302e",
    primary: "#7c9a82",
    primaryForeground: "#18201b",
    secondary: "#efebe4",
    secondaryForeground: "#2c302e",
    muted: "#efebe4",
    mutedForeground: "#666d69",
    destructive: "#b4483c",
    destructiveForeground: "#ffffff",
    border: "#e8e4dc",
    input: "#f1eee8",
    sageInk: "#4f6e57",
    sky: "#8ea8c3",
    sand: "#d9b89c",
    glass: "rgba(255,255,255,0.62)",
    glassEdge: "rgba(255,255,255,0.9)",
    shadow: "0 8px 30px rgba(44,48,46,0.06)",
  },
  dark: {
    background: "#121514",
    foreground: "#eceae4",
    card: "#1b201e",
    cardForeground: "#eceae4",
    primary: "#94b19a",
    primaryForeground: "#121514",
    secondary: "#2a332e",
    secondaryForeground: "#eceae4",
    muted: "#2a332e",
    mutedForeground: "#a4aca6",
    destructive: "#e88a7c",
    destructiveForeground: "#121514",
    border: "#2f3833",
    input: "#232a27",
    sageInk: "#a9c4ae",
    sky: "#8ea8c3",
    sand: "#d9b89c",
    glass: "rgba(42,51,46,0.55)",
    glassEdge: "rgba(255,255,255,0.09)",
    shadow: "0 0 0 rgba(0,0,0,0)",
  },
} as const;

export const fonts = {
  ui: "PlusJakartaSans_400Regular",
  uiMedium: "PlusJakartaSans_500Medium",
  uiSemibold: "PlusJakartaSans_600SemiBold",
  uiBold: "PlusJakartaSans_700Bold",
  serif: "InstrumentSerif_400Regular",
  serifItalic: "InstrumentSerif_400Regular_Italic",
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
