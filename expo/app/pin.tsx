import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";

import { PinPad } from "@/components/mindora/PinPad";
import { T } from "@/components/mindora/type";
import { success } from "@/lib/haptics";
import { useApp } from "@/lib/store";

export default function SetPin() {
  const { setPin } = useApp();
  const [first, setFirst] = useState<string | null>(null);
  const [value, setValue] = useState("");
  const [mismatch, setMismatch] = useState(false);
  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" className="bg-background" contentContainerClassName="items-center gap-group px-margin pb-pause pt-inset">
      <View className="items-center gap-inline">
        <T className="font-ui-semibold text-[17px] leading-[24px]">{first ? "Enter it once more" : "Choose 4 digits"}</T>
        <T className={mismatch ? "text-destructive" : "text-muted-foreground"}>
          {mismatch ? "Those didn't match. Start again." : "MINDORA will ask for it when it opens."}
        </T>
      </View>
      <PinPad
        value={value}
        onChange={(v) => {
          setMismatch(false);
          setValue(v);
        }}
        onComplete={(v) => {
          if (!first) {
            setFirst(v);
            setValue("");
          } else if (v === first) {
            setPin(v);
            success();
            router.back();
          } else {
            setFirst(null);
            setValue("");
            setMismatch(true);
          }
        }}
      />
    </ScrollView>
  );
}
