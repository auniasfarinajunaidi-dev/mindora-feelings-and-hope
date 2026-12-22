import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, TextInput } from "react-native";

import { Pill } from "@/components/mindora/Pill";
import { Serif } from "@/components/mindora/type";
import { success } from "@/lib/haptics";
import { keyboardScrollProps } from "@/lib/motion";
import { useApp } from "@/lib/store";
import { fonts, radius, useThemeColors } from "@/lib/theme";

export default function JarNew() {
  const { addMemory } = useApp();
  const c = useThemeColors();
  const [text, setText] = useState("");
  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
      {...keyboardScrollProps}
      className="bg-background"
      contentContainerClassName="gap-group px-margin pb-pause pt-inset"
    >
      <Serif>What made today a little lighter?</Serif>
      <TextInput
        value={text}
        onChangeText={setText}
        multiline
        autoFocus
        maxLength={160}
        placeholder="Something small is enough."
        placeholderTextColor={c.mutedForeground}
        accessibilityLabel="A happy moment"
        textAlignVertical="top"
        className="bg-input p-inset text-foreground"
        style={{ minHeight: 110, borderRadius: radius.control, fontFamily: fonts.ui, fontSize: 17, lineHeight: 24 }}
      />
      <Pill
        label="Drop it in the jar"
        full
        disabled={!text.trim()}
        onPress={() => {
          addMemory(text);
          success();
          router.back();
        }}
      />
    </ScrollView>
  );
}
