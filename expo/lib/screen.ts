import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";

/** Padding a tab screen's scroll content needs: iOS insets it natively, Android and the web render need the top. */
export function useTabPadding(): { top: number; bottom: number; floatBottom: number } {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const top = (Platform.OS === "ios" ? 0 : insets.top) + 12;
  if (Platform.OS === "web") return { top, bottom: clearance + 16, floatBottom: clearance };
  // A control the screen floats itself has to clear the phone's own tab bar.
  return { top, bottom: 32, floatBottom: Platform.OS === "ios" ? insets.bottom + 68 : 16 };
}
