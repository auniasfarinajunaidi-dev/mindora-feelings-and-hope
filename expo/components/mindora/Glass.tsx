import type { ReactNode } from "react";
import { Platform, View, type StyleProp, type ViewStyle } from "react-native";

import { hairline, radius, useThemeColors } from "@/lib/theme";

/** A frosted card floating over the ambient ground. */
export function Glass({ children, style, r = radius.hero }: { children: ReactNode; style?: StyleProp<ViewStyle>; r?: number }) {
  const c = useThemeColors();
  const frost = Platform.OS === "web" ? ({ backdropFilter: "blur(24px) saturate(1.4)" } as ViewStyle) : null;
  return (
    <View
      style={[
        { borderRadius: r, backgroundColor: c.glass, borderWidth: hairline, borderColor: c.glassEdge, boxShadow: c.shadow, padding: 16 },
        frost,
        style,
      ]}
    >
      {children}
    </View>
  );
}
