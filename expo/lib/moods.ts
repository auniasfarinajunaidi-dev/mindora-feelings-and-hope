// The five moods of the check-in, their aura colours, and where each one gently points.
export type MoodId = "calm" | "okay" | "tired" | "anxious" | "heavy";

export type Mood = { id: MoodId; label: string; color: string; soft: string };

export const MOODS: readonly Mood[] = [
  { id: "calm", label: "Calm", color: "#7C9A82", soft: "#DCE7DD" },
  { id: "okay", label: "Okay", color: "#8EA8C3", soft: "#DDE6EF" },
  { id: "tired", label: "Tired", color: "#D9B89C", soft: "#F3E6DA" },
  { id: "anxious", label: "Anxious", color: "#B3A2CC", soft: "#E8E1F1" },
  { id: "heavy", label: "Heavy", color: "#C99A9A", soft: "#F1E0E0" },
];

export function moodOf(id: MoodId): Mood {
  return MOODS.find((m) => m.id === id) ?? MOODS[0];
}

export type Suggestion = {
  title: string;
  actions: { label: string; to: "vent" | "steps" | "journal" | "jar" }[];
};

export function suggestionFor(mood: MoodId): Suggestion {
  if (mood === "anxious" || mood === "heavy") {
    return { title: "Want to put it down?", actions: [{ label: "Open Vent Space", to: "vent" }] };
  }
  if (mood === "tired") {
    return { title: "Low battery today? Let's keep it tiny.", actions: [{ label: "See Micro Steps", to: "steps" }] };
  }
  return {
    title: "Save a piece of this feeling.",
    actions: [
      { label: "Write in Journal", to: "journal" },
      { label: "Add to Jar", to: "jar" },
    ],
  };
}

export type Energy = "low" | "medium" | "high";

export type Step = { id: string; text: string };

// Never more than three per energy level.
export const STEPS: Record<Energy, readonly Step[]> = {
  low: [
    { id: "low-water", text: "Drink a glass of water" },
    { id: "low-window", text: "Open a window for 2 minutes" },
    { id: "low-shoulders", text: "Drop your shoulders and exhale" },
  ],
  medium: [
    { id: "med-walk", text: "Walk to the end of the street and back" },
    { id: "med-tidy", text: "Clear one small surface" },
    { id: "med-text", text: "Send a kind message to someone" },
  ],
  high: [
    { id: "high-move", text: "Move your body for 15 minutes" },
    { id: "high-meal", text: "Cook something warm for yourself" },
    { id: "high-task", text: "Finish one thing you've been putting off" },
  ],
};

export function greetingFor(hour: number): string {
  if (hour < 5) return "Still up";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function dayKey(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}`;
}

/** A random item that is not `previous`, unless it is the only one. */
export function pickOther<T extends { id: string }>(items: readonly T[], previous: string | null, random = Math.random): T | null {
  if (items.length === 0) return null;
  const pool = items.length > 1 ? items.filter((i) => i.id !== previous) : items;
  return pool[Math.floor(random() * pool.length)] ?? pool[0];
}
