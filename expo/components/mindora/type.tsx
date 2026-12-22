import { Text, type TextProps } from "react-native";

import { cn } from "@/lib/utils";

/** Interface text in Plus Jakarta Sans. */
export function T({ className, ...props }: TextProps) {
  return <Text className={cn("font-ui text-[15px] leading-[22px] text-foreground", className)} {...props} />;
}

/** Greetings, quotes and affirmations in Instrument Serif italic. */
export function Serif({ className, ...props }: TextProps) {
  return <Text className={cn("font-serif-italic text-[28px] leading-[34px] text-foreground", className)} {...props} />;
}
