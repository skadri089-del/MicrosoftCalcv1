import {
  User, Layers, Server, Shield, LayoutGrid, ClipboardCheck,
} from "lucide-react";
import { PlanKey, TabKey, ContractType, CategoryValue, CAT } from "../types";
import type { LucideIcon } from "lucide-react";

// ── Plan definitions ──

export const PLANS: Record<PlanKey, string> = {
  BP: "Business Premium",
  E3: "Enterprise E3",
  E5: "Enterprise E5",
};

// Soft blue-grey palette
export const PLAN_COLORS: Record<PlanKey, string> = {
  BP: "#4A7FBF",   // Soft steel blue
  E3: "#C49A3C",   // Muted gold
  E5: "#5A9E6F",   // Sage green
};

// ── Contract surcharges ──

export const SURCHARGES: Record<ContractType, number> = {
  "A/A": 1.0,
  "A/M": 1.05,
  "M/M": 1.2,
};

// ── Tab navigation ──

// ADVIES is bereikbaar via link op client-tab, niet in de stepper
export const TABS: TabKey[] = ["CLIENT", "BP", "E3", "E5", "ALL"];

export const TAB_LABELS: Record<TabKey, string> = {
  CLIENT: "Klant",
  ADVIES: "Advies",
  BP: "Business",
  E3: "E3",
  E5: "E5",
  ALL: "Overzicht",
};

export const TAB_ICONS: Record<TabKey, LucideIcon> = {
  CLIENT: User,
  ADVIES: ClipboardCheck,
  BP: Layers,
  E3: Server,
  E5: Shield,
  ALL: LayoutGrid,
};

// ── Category styling — soft muted tones ──

export const CAT_COLORS: Record<CategoryValue, string> = {
  [CAT.BASIS]: "#4A7FBF",   // Steel blue
  [CAT.PROD]: "#5A9E6F",    // Sage green
  [CAT.TEL]: "#5B9EC4",     // Sky blue
  [CAT.SEC]: "#BF6A5A",     // Muted terracotta
  [CAT.COMP]: "#C49A3C",    // Muted gold
  [CAT.COMB]: "#8B6FB0",    // Soft purple
  [CAT.END]: "#5B8AA0",     // Teal blue
  [CAT.STOR]: "#7A8895",    // Blue-grey
  [CAT.PWR]: "#6B8FC4",     // Soft indigo
  [CAT.DYN]: "#7B6FA0",     // Soft violet
};

export const CATEGORIES = Object.values(CAT);
