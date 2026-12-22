import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from "react-native-reanimated";

import { MoodPicker } from "@/components/mindora/MoodPicker";
import { Pill } from "@/components/mindora/Pill";
import { T } from "@/components/mindora/type";
import { LiveTime } from "@/components/native";
import { success } from "@/lib/haptics";
import { type MoodId } from "@/lib/moods";
import { keyboardScrollProps } from "@/lib/motion";
import { useApp } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { fonts, radius, useThemeColors } from "@/lib/theme";

function Bar({ index, color }: { index: number; color: string }) {
  const t = useSharedValue(0.3);
  useEffect(() => {
    t.value = withDelay(index * 90, withRepeat(withTiming(1, { duration: 420 + (index % 3) * 120, easing: Easing.inOut(Easing.quad) }), -1, true));
    return () => cancelAnimation(t);
  }, [index, t]);
  const style = useAnimatedStyle(() => ({ transform: [{ scaleY: t.value }] }));
  return <Animated.View style={[{ width: 4, height: 28, borderRadius: 2, backgroundColor: color }, style]} />;
}

export default function JournalNew() {
  const { todayMood, addEntry } = useApp();
  const c = useThemeColors();
  const [mood, setMood] = useState<MoodId>(todayMood ?? "okay");
  const [note, setNote] = useState("");
  const [startedAt, setStartedAt] = useState<Date | null>(null);
  const [voiceSeconds, setVoiceSeconds] = useState(0);
  const startRef = useRef<Date | null>(null);

  const toggleVoice = () => {
    if (startedAt) {
      setVoiceSeconds(Math.min(59, Math.max(1, Math.round((Date.now() - startedAt.getTime()) / 1000))));
      setStartedAt(null);
    } else {
      const now = new Date();
      startRef.current = now;
      setVoiceSeconds(0);
      setStartedAt(now);
    }
  };

  const canSave = note.trim().length > 0 || voiceSeconds > 0;
  const save = () => {
    addEntry({ mood, note: note.trim(), voiceSeconds: voiceSeconds || undefined });
    success();
    router.back();
  };

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
      {...keyboardScrollProps}
      className="bg-background"
      contentContainerClassName="gap-group px-margin pb-pause pt-inset"
    >
      <MoodPicker value={mood} onChange={setMood} size={44} />
      <TextInput
        value={note}
        onChangeText={setNote}
        multiline
        autoFocus
        placeholder="A few honest lines…"
        placeholderTextColor={c.mutedForeground}
        accessibilityLabel="Journal note"
        textAlignVertical="top"
        className="bg-input p-inset text-foreground"
        style={{ minHeight: 132, borderRadius: radius.control, fontFamily: fonts.ui, fontSize: 17, lineHeight: 24 }}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={startedAt ? "Stop voice note" : "Add a voice note"}
        onPress={toggleVoice}
        className="min-h-[64px] flex-row items-center gap-item bg-foreground/[0.05] px-inset active:opacity-70"
        style={{ borderRadius: radius.control }}
      >
        <View className="h-[40px] w-[40px] items-center justify-center rounded-full bg-primary">
          <SymbolView {...symbolProps(startedAt ? "stop.fill" : "mic.fill")} size={18} tintColor={c.primaryForeground} />
        </View>
        {startedAt ? (
          <>
            <View className="flex-1 flex-row items-center gap-inline">
              {Array.from({ length: 14 }, (_, i) => (
                <Bar key={i} index={i} color={c.primary} />
              ))}
            </View>
            <LiveTime date={startedAt} format="timer" size={15} color={c.foreground} />
          </>
        ) : (
          <View className="flex-1">
            <T className="font-ui-medium">{voiceSeconds ? `Voice note · 0:${String(voiceSeconds).padStart(2, "0")}` : "Add a voice note"}</T>
            <T className="text-[13px] leading-[18px] text-muted-foreground">A preview for now: no sound is recorded yet.</T>
          </View>
        )}
      </Pressable>
      <Pill label="Save entry" full onPress={save} disabled={!canSave} />
    </ScrollView>
  );
}
