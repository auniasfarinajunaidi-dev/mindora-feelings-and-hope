import type { AndroidSymbol, SFSymbol } from "expo-symbols";

type Tab = { name: string; title: string; sf: { default: SFSymbol; selected: SFSymbol }; md: AndroidSymbol };

export const tabs: Tab[] = [
  { name: "home", title: "Home", sf: { default: "house", selected: "house.fill" }, md: "home" },
  { name: "journal", title: "Journal", sf: { default: "book", selected: "book.fill" }, md: "menu_book" },
  { name: "vent", title: "Vent", sf: { default: "wind", selected: "wind" }, md: "air" },
  { name: "steps", title: "Steps", sf: { default: "leaf", selected: "leaf.fill" }, md: "eco" },
  { name: "jar", title: "Jar", sf: { default: "sparkles", selected: "sparkles" }, md: "auto_awesome" },
];

export const accent = "#5F8067";
export const accentTint = "#DCE7DD";
