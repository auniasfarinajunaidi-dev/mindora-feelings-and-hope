// Sample-data mode for store screenshots: a link with ?lovable-sample-data=1 turns it on, =0 turns it off.
// Held in memory only, so a restart turns it off. While on, the app shows the made-up person and
// records below instead of the signed-in account and what is saved on this phone.
import { useGlobalSearchParams } from "expo-router";
import { useEffect, useSyncExternalStore } from "react";

import { dayKey, type MoodId } from "./moods";

let on = false;
const listeners = new Set<() => void>();

export function setSampleData(next: boolean) {
  if (on === next) return;
  on = next;
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

export function useSampleData(): boolean {
  return useSyncExternalStore(subscribe, () => on, () => false);
}

/** Reads the link's query on every route; call once from the root layout. */
export function useSampleDataLink() {
  const flag = useGlobalSearchParams()["lovable-sample-data"];
  const value = Array.isArray(flag) ? flag[0] : flag;
  useEffect(() => {
    if (value === "1") setSampleData(true);
    else if (value === "0") setSampleData(false);
  }, [value]);
}

export const sampleAccount = {
  email: "aisha@example.com",
  profile: { displayName: "Aisha", avatarTone: "sage" as const, appearance: "light" as const },
};

function at(daysAgo: number, hour: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, 20, 0, 0);
  return d.toISOString();
}

export function sampleSaved() {
  const entries: { id: string; date: string; mood: MoodId; note: string; voiceSeconds?: number }[] = [
    { id: "d0", date: at(0, 8), mood: "calm", note: "Woke before the alarm. Made coffee slowly and watched the light move across the kitchen wall." },
    { id: "d1", date: at(1, 21), mood: "okay", note: "Long day, but the walk home at dusk helped. The sky went pink over the flats." },
    { id: "d2", date: at(2, 8), mood: "tired", note: "Slept badly. Kept today small: tea, one email, an early night.", voiceSeconds: 42 },
    { id: "d3", date: at(3, 19), mood: "calm", note: "Cooked for myself and ate at the table instead of the sofa. Felt like care." },
    { id: "d4", date: at(4, 13), mood: "anxious", note: "Presentation nerves all morning. It went fine. It usually does." },
    { id: "d5", date: at(5, 22), mood: "heavy", note: "Missed home tonight. Called my mother and just listened to her talk about the garden." },
    { id: "d6", date: at(6, 18), mood: "okay", note: "Tidied the desk, lit a candle, read ten pages." },
  ];
  const checkins: Record<string, MoodId> = {};
  for (const e of entries) checkins[dayKey(new Date(e.date))] = e.mood;
  return {
    guest: false,
    guestName: "",
    appearance: sampleAccount.profile.appearance,
    checkins,
    entries,
    stepsDone: { [dayKey(new Date())]: ["low-water"] },
    energy: "low" as const,
    memories: [
      { id: "g1", date: at(0, 9), text: "The first sip of coffee in a quiet kitchen." },
      { id: "g2", date: at(2, 17), text: "Warm teh tarik and rain on the window." },
      { id: "g3", date: at(4, 10), text: "A stranger held the lift and smiled." },
      { id: "g4", date: at(7, 20), text: "Laughing with my sister until it hurt." },
      { id: "g5", date: at(9, 16), text: "Finding my old favourite song on the radio." },
    ],
  };
}
