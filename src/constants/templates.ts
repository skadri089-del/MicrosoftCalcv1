import { PlanKey } from "../types";

export interface QuoteTemplate {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  quantities: Record<PlanKey, Record<string, number>>;
  beheer: Record<PlanKey, number>;
  onboarding: Record<PlanKey, number>;
}

export const QUOTE_TEMPLATES: QuoteTemplate[] = [
  {
    id: "standard_office",
    name: "Standaard kantoor",
    description: "20 kenniswerkers op E3, 5 frontliners op F3",
    icon: "Building2",
    color: "#5B8BC4",
    quantities: {
      BP: {},
      E3: { e3: 20, f3: 5 },
      E5: {},
    },
    beheer: { BP: 0, E3: 3.50, E5: 0 },
    onboarding: { BP: 0, E3: 1500, E5: 0 },
  },
  {
    id: "security_first",
    name: "Security-first",
    description: "E5 met Copilot en telefonie voor security-bewuste organisaties",
    icon: "ShieldCheck",
    color: "#5A9E6F",
    quantities: {
      BP: {},
      E3: {},
      E5: { e5: 25, cop_e: 25, cd: 25 },
    },
    beheer: { BP: 0, E3: 0, E5: 5.00 },
    onboarding: { BP: 0, E3: 0, E5: 3500 },
  },
  {
    id: "budget",
    name: "Budget / Starter",
    description: "Business Basic + Premium mix voor kleine organisaties",
    icon: "Wallet",
    color: "#C49A3C",
    quantities: {
      BP: { bb: 10, bp: 5 },
      E3: {},
      E5: {},
    },
    beheer: { BP: 2.50, E3: 0, E5: 0 },
    onboarding: { BP: 500, E3: 0, E5: 0 },
  },
  {
    id: "hybrid",
    name: "Hybride organisatie",
    description: "Mix van E3 kantoor + E5 management + F3 buitendienst",
    icon: "Network",
    color: "#8B6FB0",
    quantities: {
      BP: {},
      E3: { e3: 30, f3: 15, tp: 30, cd: 30 },
      E5: { e5: 5, cop_e: 5 },
    },
    beheer: { BP: 0, E3: 3.50, E5: 3.50 },
    onboarding: { BP: 0, E3: 2500, E5: 0 },
  },
];
