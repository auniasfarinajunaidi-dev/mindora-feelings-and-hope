import { expect, test } from "bun:test";

import { STEPS, greetingFor, pickOther, suggestionFor } from "./moods";

test("anxious and heavy point to the Vent Space", () => {
  for (const mood of ["anxious", "heavy"] as const) {
    const s = suggestionFor(mood);
    expect(s.title).toBe("Want to put it down?");
    expect(s.actions.map((a) => a.to)).toEqual(["vent"]);
  }
});

test("tired points to Micro Steps", () => {
  const s = suggestionFor("tired");
  expect(s.title).toBe("Low battery today? Let's keep it tiny.");
  expect(s.actions.map((a) => a.to)).toEqual(["steps"]);
});

test("calm and okay point to Journal and Jar", () => {
  for (const mood of ["calm", "okay"] as const) {
    const s = suggestionFor(mood);
    expect(s.title).toBe("Save a piece of this feeling.");
    expect(s.actions.map((a) => a.to)).toEqual(["journal", "jar"]);
  }
});

test("every energy level shows at most three steps", () => {
  for (const list of Object.values(STEPS)) expect(list.length).toBeLessThanOrEqual(3);
});

test("greeting follows the time of day", () => {
  expect(greetingFor(9)).toBe("Good morning");
  expect(greetingFor(15)).toBe("Good afternoon");
  expect(greetingFor(21)).toBe("Good evening");
});

test("opening the jar does not repeat the last memory", () => {
  const items = [{ id: "a" }, { id: "b" }];
  for (let i = 0; i < 20; i++) expect(pickOther(items, "a")?.id).toBe("b");
  expect(pickOther([{ id: "a" }], "a")?.id).toBe("a");
});
