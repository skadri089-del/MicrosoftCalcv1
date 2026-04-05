import { PersistedState } from "../types";

const STORAGE_KEY = "m365_calc_state";

export const saveState = (state: PersistedState): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch { /* ignore */ }
};

export const loadState = (): PersistedState | null => {
  try {
    const s = localStorage.getItem(STORAGE_KEY);
    if (!s) return null;
    const parsed = JSON.parse(s);
    // Basic schema validation — ensure required fields exist
    if (!parsed.quantities || !parsed.customer || !parsed.contractType) return null;
    if (!parsed.quantities.BP || !parsed.quantities.E3 || !parsed.quantities.E5) return null;
    // Ensure beheer and onboarding objects exist (added later, might be missing in old saves)
    if (!parsed.beheer) parsed.beheer = { BP: 0, E3: 0, E5: 0 };
    if (!parsed.onboarding) parsed.onboarding = { BP: 0, E3: 0, E5: 0 };
    return parsed;
  } catch {
    return null;
  }
};

export const clearState = (): void => {
  localStorage.removeItem(STORAGE_KEY);
};
