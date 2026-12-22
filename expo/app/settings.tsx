import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useState, type ReactNode } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";

import { Pill } from "@/components/mindora/Pill";
import { Serif, T } from "@/components/mindora/type";
import { SegmentedControl, Toggle } from "@/components/native";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { deleteAccount } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { useApp, type Appearance, type AvatarTone } from "@/lib/store";
import { signOut } from "@/lib/supabase-auth";
import { symbolProps } from "@/lib/symbols";
import { hairline, radius, useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

const TONES: { id: AvatarTone; color: string; label: string }[] = [
  { id: "sage", color: "#7C9A82", label: "Sage" },
  { id: "sky", color: "#8EA8C3", label: "Sky" },
  { id: "sand", color: "#D9B89C", label: "Sand" },
  { id: "lilac", color: "#B3A2CC", label: "Lilac" },
  { id: "rose", color: "#C99A9A", label: "Rose" },
];

const LOOKS: { label: string; value: Appearance }[] = [
  { label: "System", value: "system" },
  { label: "Light", value: "light" },
  { label: "Dark", value: "dark" },
];

function Group({ title, children }: { title: string; children: ReactNode }) {
  const c = useThemeColors();
  return (
    <View className="gap-item">
      <T className="px-inset font-ui-semibold text-[13px] leading-[18px] text-muted-foreground">{title}</T>
      <View style={{ borderRadius: radius.card, backgroundColor: c.card, borderWidth: hairline, borderColor: c.border }} className="gap-inset p-inset">
        {children}
      </View>
    </View>
  );
}

function Row({ label, onPress, danger }: { label: string; onPress: () => void; danger?: boolean }) {
  const c = useThemeColors();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} className="min-h-[44px] flex-row items-center active:opacity-60">
      <T className={cn("flex-1 text-[17px] leading-[24px]", danger && "text-destructive")}>{label}</T>
      {danger ? null : <SymbolView {...symbolProps("chevron.right")} size={14} tintColor={c.mutedForeground} />}
    </Pressable>
  );
}

export default function Settings() {
  const app = useApp();
  const toast = useToast();
  const [name, setName] = useState(app.signedIn ? (app.profile?.displayName ?? "") : app.guestName);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const tone = TONES.find((t) => t.id === (app.profile?.avatarTone ?? "sage")) ?? TONES[0];

  useEffect(() => {
    if (app.signedIn && app.profile) setName(app.profile.displayName);
  }, [app.signedIn, app.profile?.displayName]);

  const failed = () => toast.show({ message: "Couldn't save that. Check your connection." });

  const saveName = () => {
    const next = name.trim();
    if (!next) return;
    if (!app.signedIn) return app.enterAsGuest(next);
    if (next !== app.profile?.displayName) app.saveProfile({ displayName: next }).catch(failed);
  };

  const setLook = (appearance: Appearance) => {
    app.setAppearance(appearance);
    if (app.signedIn && app.profile) app.saveProfile({ appearance }).catch(failed);
  };

  const remove = async () => {
    setDeleting(true);
    try {
      await deleteAccount();
      await signOut();
      router.dismissTo("/");
    } catch {
      setDeleting(false);
      toast.show({ message: "Couldn't delete your account. Please try again." });
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={readable}
        contentContainerClassName="gap-group px-margin pb-pause pt-inset"
      >
        <View className="flex-row items-center gap-inset">
          <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: tone.color }} className="items-center justify-center">
            <Serif className="text-[34px] leading-[40px] text-[#2C302E]">{app.name.charAt(0).toUpperCase()}</Serif>
          </View>
          <View className="flex-1 gap-inline">
            <T className="font-ui-semibold text-[22px] leading-[28px]">{app.name}</T>
            {app.signedIn ? (
              <T className="text-muted-foreground">{app.email}</T>
            ) : (
              <View className="self-start rounded-full bg-sand/40 px-item py-inline">
                <T className="font-ui-semibold text-[13px] leading-[18px]">Guest Mode</T>
              </View>
            )}
          </View>
        </View>

        {app.signedIn && app.profileState === "failed" ? (
          <Group title="Profile">
            <T className="text-muted-foreground">We couldn't load your profile.</T>
            <Pill label="Try again" variant="quiet" onPress={app.reloadProfile} />
          </Group>
        ) : app.signedIn && !app.profile ? (
          <Group title="Profile">
            <View className="h-[44px] rounded-control bg-muted" />
            <View className="h-[44px] w-2/3 rounded-control bg-muted" />
          </Group>
        ) : (
          <Group title="Profile">
            <Input
              value={name}
              onChangeText={setName}
              onBlur={saveName}
              onSubmitEditing={saveName}
              placeholder="Your name"
              accessibilityLabel="Your name"
              autoCapitalize="words"
              maxLength={40}
              returnKeyType="done"
              className="min-h-[48px] font-ui text-[17px]"
            />
            {app.signedIn ? (
              <View className="flex-row justify-between" accessibilityRole="radiogroup" accessibilityLabel="Avatar colour">
                {TONES.map((t) => {
                  const selected = t.id === tone.id;
                  return (
                    <Pressable
                      key={t.id}
                      accessibilityRole="radio"
                      accessibilityLabel={t.label}
                      accessibilityState={{ selected }}
                      onPress={() => app.saveProfile({ avatarTone: t.id }).catch(failed)}
                      className="h-[48px] w-[48px] items-center justify-center active:opacity-70"
                    >
                      <View
                        style={{ width: selected ? 40 : 30, height: selected ? 40 : 30, borderRadius: 20, backgroundColor: t.color }}
                        className={selected ? "border-2 border-foreground" : ""}
                      />
                    </Pressable>
                  );
                })}
              </View>
            ) : (
              <View className="gap-stack">
                <T className="text-muted-foreground">Create an account to keep your name and preferences with you.</T>
                <Pill label="Create an account" full onPress={() => router.push({ pathname: "/auth", params: { mode: "signup" } })} />
                <Pill label="Log in" variant="ghost" full onPress={() => router.push({ pathname: "/auth", params: { mode: "login" } })} />
              </View>
            )}
          </Group>
        )}

        <Group title="Appearance">
          <SegmentedControl options={LOOKS} value={app.appearance} onChange={setLook} />
        </Group>

        <Group title="Privacy">
          <Toggle
            label="PIN lock"
            detail="Ask for 4 digits when MINDORA opens"
            value={!!app.pin}
            onChange={(on) => (on ? router.push("/pin") : app.setPin(null))}
          />
          <Row label="How your data is handled" onPress={() => router.push("/privacy")} />
        </Group>

        {app.hasSamples ? (
          <Group title="Examples">
            <T className="text-muted-foreground">MINDORA starts with a few example journal entries and jar moments.</T>
            <Pill label="Clear examples" variant="quiet" onPress={app.clearSamples} />
          </Group>
        ) : null}

        <Group title="Account">
          {app.signedIn ? (
            <>
              <Row label="Log out" onPress={() => signOut().then(() => router.dismissTo("/"))} />
              {confirming ? (
                <View className="gap-item">
                  <T className="text-muted-foreground">This removes your account, name and profile for good. It cannot be undone.</T>
                  <View className="flex-row gap-item">
                    <View className="flex-1">
                      <Pill label="Keep it" variant="quiet" full onPress={() => setConfirming(false)} />
                    </View>
                    <View className="flex-1">
                      <Pill label="Delete" variant="danger" full busy={deleting} onPress={remove} />
                    </View>
                  </View>
                </View>
              ) : (
                <Row label="Delete account" danger onPress={() => setConfirming(true)} />
              )}
            </>
          ) : (
            <Row
              label="Leave guest mode"
              onPress={() => {
                app.leaveGuest();
                router.dismissTo("/");
              }}
            />
          )}
        </Group>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
