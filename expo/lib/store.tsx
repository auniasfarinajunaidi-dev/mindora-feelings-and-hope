import AsyncStorage from "@react-native-async-storage/async-storage";
import { colorScheme } from "nativewind";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { getProfile, updateProfile, type GetProfileOutput } from "./api.gen";
import { isBackendAvailable } from "./lovable-api";
import { dayKey, type Energy, type MoodId } from "./moods";
import { readPin, writePin } from "./pin-store";
import { sampleAccount, sampleSaved, useSampleData } from "./sample-data";
import { useSession } from "./supabase-auth";

export type Entry = { id: string; date: string; mood: MoodId; note: string; voiceSeconds?: number; sample?: boolean };
export type Memory = { id: string; date: string; text: string; sample?: boolean };
export type Appearance = "system" | "light" | "dark";
export type AvatarTone = "sage" | "sky" | "sand" | "lilac" | "rose";
type Profile = { displayName: string; avatarTone: AvatarTone; appearance: Appearance };

type Saved = {
  guest: boolean;
  guestName: string;
  appearance: Appearance;
  checkins: Record<string, MoodId>;
  entries: Entry[];
  stepsDone: Record<string, string[]>;
  energy: Energy;
  memories: Memory[];
};

const STORAGE_KEY = "mindora.v1";

// A value from a newer backend that this build does not know falls back to the default.
function known(p: GetProfileOutput): Profile {
  return {
    displayName: p.displayName,
    avatarTone: p.avatarTone === "__unknown__" ? "sage" : p.avatarTone,
    appearance: p.appearance === "__unknown__" ? "system" : p.appearance,
  };
}

function daysAgo(n: number, hour: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, 20, 0, 0);
  return d.toISOString();
}

function firstLaunch(): Saved {
  const entries: Entry[] = [
    { id: "s1", date: daysAgo(1, 21), mood: "okay", note: "Long day, but the walk home at dusk helped. The sky went pink over the flats.", sample: true },
    { id: "s2", date: daysAgo(2, 8), mood: "tired", note: "Slept badly. Kept today small: tea, one email, an early night.", sample: true },
    { id: "s3", date: daysAgo(4, 19), mood: "calm", note: "Cooked for myself and ate at the table instead of the sofa. Felt like care.", sample: true },
    { id: "s4", date: daysAgo(5, 13), mood: "anxious", note: "Presentation nerves all morning. It went fine. It usually does.", sample: true },
    { id: "s5", date: daysAgo(8, 22), mood: "heavy", note: "Missed home tonight. Called Mak and just listened to her talk about the garden.", sample: true },
  ];
  const checkins: Record<string, MoodId> = {};
  for (const e of entries) checkins[dayKey(new Date(e.date))] = e.mood;
  return {
    guest: false,
    guestName: "",
    appearance: "system",
    checkins,
    entries,
    stepsDone: {},
    energy: "low",
    memories: [
      { id: "m1", date: daysAgo(3, 17), text: "Warm teh tarik and rain on the window.", sample: true },
      { id: "m2", date: daysAgo(6, 10), text: "A stranger held the lift and smiled.", sample: true },
      { id: "m3", date: daysAgo(11, 20), text: "Laughing with my sister until it hurt.", sample: true },
    ],
  };
}

type Store = Saved & {
  ready: boolean;
  signedIn: boolean;
  entered: boolean;
  email: string | null;
  name: string;
  profile: Profile | null;
  profileState: "idle" | "loading" | "ready" | "failed";
  reloadProfile: () => void;
  saveProfile: (patch: Partial<Profile>) => Promise<void>;
  todayMood: MoodId | null;
  hasSamples: boolean;
  pin: string | null;
  locked: boolean;
  unlock: (attempt: string) => boolean;
  setPin: (pin: string | null) => void;
  enterAsGuest: (name: string) => void;
  leaveGuest: () => void;
  setAppearance: (a: Appearance) => void;
  checkIn: (mood: MoodId) => void;
  addEntry: (e: { mood: MoodId; note: string; voiceSeconds?: number }) => void;
  removeEntry: (id: string) => Entry | undefined;
  restoreEntry: (e: Entry) => void;
  setEnergy: (e: Energy) => void;
  toggleStep: (id: string) => boolean;
  addMemory: (text: string) => void;
  clearSamples: () => void;
};

const Ctx = createContext<Store | null>(null);

let seq = 0;
const newId = () => `${Date.now().toString(36)}-${(seq++).toString(36)}`;

export function AppProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<Saved>(firstLaunch);
  const [ready, setReady] = useState(false);
  const [pin, setPinState] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const { session, loading } = useSession();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileState, setProfileState] = useState<Store["profileState"]>("idle");
  const [profileTick, setProfileTick] = useState(0);
  const loaded = useRef(false);
  // Sample-data mode (store screenshots): made-up records held in memory, never written to the phone.
  const sample = useSampleData();
  const [demo, setDemo] = useState<Saved | null>(null);
  useEffect(() => setDemo(sample ? sampleSaved() : null), [sample]);
  const data = sample && demo ? demo : saved;

  useEffect(() => {
    Promise.all([AsyncStorage.getItem(STORAGE_KEY).catch(() => null), readPin()]).then(([raw, storedPin]) => {
      if (raw) {
        try {
          setSaved({ ...firstLaunch(), ...(JSON.parse(raw) as Partial<Saved>) });
        } catch {
          // A file that cannot be read starts fresh rather than blocking the app.
        }
      }
      if (storedPin) {
        setPinState(storedPin);
        setLocked(true);
      }
      loaded.current = true;
      setReady(true);
    });
  }, []);

  useEffect(() => {
    if (loaded.current) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(saved)).catch(() => {});
  }, [saved]);

  useEffect(() => {
    if (ready) colorScheme.set(data.appearance);
  }, [ready, data.appearance]);

  const userId = session?.user.id ?? null;
  useEffect(() => {
    if (!userId) {
      setProfile(null);
      setProfileState("idle");
      return;
    }
    if (!isBackendAvailable()) {
      setProfileState("failed");
      return;
    }
    let live = true;
    setProfileState("loading");
    getProfile()
      .then((raw) => {
        if (!live) return;
        const p = known(raw);
        setProfile(p);
        setProfileState("ready");
        // The account's saved appearance follows the person to this phone.
        setSaved((s) => (s.appearance === p.appearance ? s : { ...s, appearance: p.appearance }));
      })
      .catch(() => live && setProfileState("failed"));
    return () => {
      live = false;
    };
  }, [userId, profileTick]);

  const patch = useCallback(
    (fn: (s: Saved) => Saved) => (sample ? setDemo((d) => (d ? fn(d) : d)) : setSaved(fn)),
    [sample],
  );

  const store = useMemo<Store>(() => {
    const today = dayKey(new Date());
    const signedIn = sample || !!session;
    const metaName = typeof session?.user.user_metadata?.display_name === "string" ? session.user.user_metadata.display_name : "";
    return {
      ...data,
      ready: ready && !loading,
      signedIn,
      entered: signedIn || data.guest,
      email: sample ? sampleAccount.email : (session?.user.email ?? null),
      name: sample ? sampleAccount.profile.displayName : (signedIn ? profile?.displayName || metaName : data.guestName) || "friend",
      profile: sample ? sampleAccount.profile : profile,
      profileState: sample ? "ready" : profileState,
      reloadProfile: () => setProfileTick((t) => t + 1),
      saveProfile: async (change) => {
        const before = profile;
        if (profile) setProfile({ ...profile, ...change });
        try {
          setProfile(known(await updateProfile(change)));
          setProfileState("ready");
        } catch (error) {
          setProfile(before);
          throw error;
        }
      },
      todayMood: data.checkins[today] ?? null,
      hasSamples: data.entries.some((e) => e.sample) || data.memories.some((m) => m.sample),
      pin,
      locked: locked && !sample,
      unlock: (attempt) => {
        if (attempt !== pin) return false;
        setLocked(false);
        return true;
      },
      setPin: (next) => {
        setPinState(next);
        writePin(next).catch(() => {});
      },
      enterAsGuest: (name) => patch((s) => ({ ...s, guest: true, guestName: name.trim() })),
      leaveGuest: () => patch((s) => ({ ...s, guest: false })),
      setAppearance: (appearance) => patch((s) => ({ ...s, appearance })),
      checkIn: (mood) => patch((s) => ({ ...s, checkins: { ...s.checkins, [dayKey(new Date())]: mood } })),
      addEntry: (e) =>
        patch((s) => ({
          ...s,
          entries: [{ id: newId(), date: new Date().toISOString(), ...e }, ...s.entries],
          checkins: s.checkins[dayKey(new Date())] ? s.checkins : { ...s.checkins, [dayKey(new Date())]: e.mood },
        })),
      removeEntry: (id) => {
        const found = data.entries.find((e) => e.id === id);
        patch((s) => ({ ...s, entries: s.entries.filter((e) => e.id !== id) }));
        return found;
      },
      restoreEntry: (e) =>
        patch((s) => ({ ...s, entries: [...s.entries, e].sort((a, b) => b.date.localeCompare(a.date)) })),
      setEnergy: (energy) => patch((s) => ({ ...s, energy })),
      toggleStep: (id) => {
        const done = !(data.stepsDone[today] ?? []).includes(id);
        patch((s) => {
          const list = s.stepsDone[today] ?? [];
          return { ...s, stepsDone: { [today]: done ? [...list, id] : list.filter((x) => x !== id) } };
        });
        return done;
      },
      addMemory: (text) =>
        patch((s) => ({ ...s, memories: [{ id: newId(), date: new Date().toISOString(), text: text.trim() }, ...s.memories] })),
      clearSamples: () =>
        patch((s) => {
          const sampleDays = new Set(s.entries.filter((e) => e.sample).map((e) => dayKey(new Date(e.date))));
          const checkins = Object.fromEntries(Object.entries(s.checkins).filter(([k]) => !sampleDays.has(k) || k === today));
          return { ...s, checkins, entries: s.entries.filter((e) => !e.sample), memories: s.memories.filter((m) => !m.sample) };
        }),
    };
  }, [data, sample, ready, loading, session, profile, profileState, pin, locked, patch]);

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useApp(): Store {
  const store = useContext(Ctx);
  if (!store) throw new Error("useApp needs AppProvider");
  return store;
}
