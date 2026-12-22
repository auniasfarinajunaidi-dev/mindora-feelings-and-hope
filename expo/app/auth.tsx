import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";

import { Ambient } from "@/components/mindora/Ambient";
import { Pill } from "@/components/mindora/Pill";
import { Serif, T } from "@/components/mindora/type";
import { Input } from "@/components/ui/Input";
import { supabase } from "@/integrations/supabase/client";
import { readable } from "@/lib/layout";
import { keyboardScrollProps } from "@/lib/motion";
import { useApp } from "@/lib/store";

type Mode = "signup" | "login";

function explain(message: string, mode: Mode): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login")) return "That email and password don't match. Check them and try again.";
  if (m.includes("not confirmed")) return "Please confirm your email first, using the link we sent you.";
  if (m.includes("already registered") || m.includes("already been registered")) return "There is already an account with this email. Try logging in.";
  if (m.includes("password")) return "Choose a stronger password: at least 8 characters, and not a common one.";
  if (m.includes("email")) return "That email address doesn't look right.";
  return mode === "signup" ? "We couldn't create your account just now. Please try again." : "We couldn't log you in just now. Please try again.";
}

export default function Auth() {
  const params = useLocalSearchParams<{ mode?: string }>();
  const { leaveGuest } = useApp();
  const [mode, setMode] = useState<Mode>(params.mode === "login" ? "login" : "signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const enter = () => {
    leaveGuest();
    router.dismissTo("/");
  };

  const submit = async () => {
    const mail = email.trim().toLowerCase();
    if (mode === "signup" && !name.trim()) return setError("Tell us what to call you.");
    if (!mail.includes("@")) return setError("That email address doesn't look right.");
    if (password.length < 8) return setError("Your password needs at least 8 characters.");
    setError(null);
    setBusy(true);
    try {
      if (mode === "signup") {
        const { data, error: failure } = await supabase.auth.signUp({
          email: mail,
          password,
          options: { data: { display_name: name.trim().slice(0, 40) } },
        });
        if (failure) throw failure;
        if (data.session) enter();
        else setSent(true);
      } else {
        const { error: failure } = await supabase.auth.signInWithPassword({ email: mail, password });
        if (failure) throw failure;
        enter();
      }
    } catch (e) {
      setError(explain(e instanceof Error ? e.message : "", mode));
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <Ambient />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        {...keyboardScrollProps}
        contentContainerStyle={readable}
        contentContainerClassName="gap-group px-margin pb-pause pt-group"
      >
        {sent ? (
          <View className="gap-inset">
            <Serif className="text-[40px] leading-[46px]">Check your inbox.</Serif>
            <T className="text-[17px] leading-[25px] text-muted-foreground">
              We sent a confirmation link to {email.trim().toLowerCase()}. Open it, then come back and log in.
            </T>
            <View className="pt-inset">
              <Pill
                label="I've confirmed — log in"
                full
                onPress={() => {
                  setSent(false);
                  setMode("login");
                }}
              />
            </View>
          </View>
        ) : (
          <>
            <View className="gap-stack">
              <Serif className="text-[40px] leading-[46px]">{mode === "signup" ? "Make this place yours." : "Welcome back."}</Serif>
              <T className="text-[17px] leading-[24px] text-muted-foreground">
                {mode === "signup" ? "An account keeps your name and preferences with you." : "Log in to pick up where you left off."}
              </T>
            </View>
            <View className="gap-item">
              {mode === "signup" ? (
                <Input
                  value={name}
                  onChangeText={setName}
                  placeholder="Your name"
                  accessibilityLabel="Your name"
                  autoCapitalize="words"
                  autoComplete="given-name"
                  textContentType="givenName"
                  className="min-h-[52px] font-ui text-[17px]"
                />
              ) : null}
              <Input
                value={email}
                onChangeText={setEmail}
                placeholder="Email"
                accessibilityLabel="Email"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                className="min-h-[52px] font-ui text-[17px]"
              />
              <Input
                value={password}
                onChangeText={setPassword}
                placeholder="Password"
                accessibilityLabel="Password"
                secureTextEntry
                autoCapitalize="none"
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                textContentType={mode === "signup" ? "newPassword" : "password"}
                onSubmitEditing={submit}
                className="min-h-[52px] font-ui text-[17px]"
              />
              {error ? <T className="text-destructive">{error}</T> : null}
            </View>
            <View className="gap-stack">
              <Pill label={mode === "signup" ? "Create account" : "Log in"} full busy={busy} onPress={submit} />
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setError(null);
                  setMode(mode === "signup" ? "login" : "signup");
                }}
                className="min-h-[44px] items-center justify-center active:opacity-60"
              >
                <T className="text-muted-foreground">
                  {mode === "signup" ? "Already have an account? " : "New here? "}
                  <T className="font-ui-semibold text-sage-ink">{mode === "signup" ? "Log in" : "Sign up"}</T>
                </T>
              </Pressable>
            </View>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
