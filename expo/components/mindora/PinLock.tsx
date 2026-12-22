import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/lib/store";

import { Ambient } from "./Ambient";
import { PinPad } from "./PinPad";
import { Serif, T } from "./type";

/** Covers the app at launch while a PIN is set. */
export function PinLock() {
  const { locked, unlock } = useApp();
  const insets = useSafeAreaInsets();
  const [value, setValue] = useState("");
  const [wrong, setWrong] = useState(false);
  if (!locked) return null;
  return (
    <View style={[StyleSheet.absoluteFill, { paddingTop: insets.top, paddingBottom: insets.bottom }]} className="items-center justify-center">
      <Ambient />
      <View className="items-center gap-stack pb-group">
        <Serif className="text-[34px] leading-[41px]">Welcome back</Serif>
        <T className={wrong ? "text-destructive" : "text-muted-foreground"}>{wrong ? "That PIN doesn't match. Try again." : "Enter your PIN"}</T>
      </View>
      <PinPad
        value={value}
        onChange={(v) => {
          setWrong(false);
          setValue(v);
        }}
        onComplete={(v) => {
          if (!unlock(v)) {
            setWrong(true);
            setValue("");
          }
        }}
      />
    </View>
  );
}
