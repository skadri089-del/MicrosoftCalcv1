// ── Category & Plan identifiers ──

export const CAT = {
  BASIS: "Basislicenties",
  PROD: "Productiviteit & AI",
  TEL: "Telefonie & Voice",
  SEC: "Security — Defender",
  COMP: "Compliance — Purview",
  COMB: "Combined Suite",
  END: "Endpoint & Beheer",
  STOR: "Storage & Archiving",
  PWR: "Power Platform",
  DYN: "Dynamics 365",
} as const;

export type CategoryKey = keyof typeof CAT;
export type CategoryValue = (typeof CAT)[CategoryKey];

export type PlanKey = "BP" | "E3" | "E5";
export type TabKey = "CLIENT" | "ADVIES" | PlanKey | "ALL";

export type ContractType = "A/A" | "A/M" | "M/M";

// ── Product ──

export interface M365Product {
  id: string;
  name: string;
  cat: CategoryValue;
  prices: Partial<Record<PlanKey, number>>;
  charityPrices?: Partial<Record<PlanKey, number>>;
  notes?: string;
  maxBP?: number;
  isPerTenant?: boolean;
  isSuite?: boolean;
  suiteItems?: string[];
  included?: Partial<Record<PlanKey, boolean>>;
  /** URL to Microsoft product info page */
  url?: string;
}

// ── Customer ──

export interface CustomerInfo {
  companyName: string;
  contactPerson: string;
  email: string;
  telefoonnummer: string;
}

// ── Calculation results ──

export interface PlanLineItem extends M365Product {
  qty: number;
  price: number;
  lt: number;
  plan: PlanKey;
}

export interface PlanResult {
  licTotal: number;
  markup: number;
  beh: number;
  totalMnd: number;
  totalYr: number;
  onb: number;
  totalFirstYr: number;
  users: number;
  perUser: number;
  items: PlanLineItem[];
}

export interface GrandTotal {
  users: number;
  totalMnd: number;
  totalYr: number;
  onb: number;
  totalFirstYr: number;
  perUser: number;
}

// ── Validation ──

export interface ValidationError {
  id: string;
  msg: string;
  severity: "error" | "warning";
  /** Optional quick-fix: plan + productId + suggested quantity */
  fix?: { plan: PlanKey; productId: string; qty: number; label: string };
}

// ── User Profiles ──

export type UserProfileKey = "knowledge" | "light" | "frontline" | "manager" | "external";

export interface UserProfile {
  key: UserProfileKey;
  name: string;
  description: string;
  icon: string; // lucide icon name
  recommendedPlan: PlanKey;
  recommendedBase: string; // product id (e.g. "e3", "bp", "f1")
  recommendedAddons: string[]; // product ids auto-selected
  color: string;
  /** Examples of who fits this profile */
  examples: string[];
  /** Key features/apps included */
  includedFeatures: string[];
  /** Features explicitly NOT included */
  excludedFeatures?: string[];
  /** Short tagline shown on the card */
  tagline: string;
}

export interface ProfileAllocation {
  profileKey: UserProfileKey;
  count: number;
}

// ── Dependencies ──

export interface ProductDependency {
  /** Product ID that has the dependency */
  productId: string;
  /** Product IDs that are required (at least one must be present) */
  requires: string[];
  /** Human-readable message */
  message: string;
}

export interface ProductInclusion {
  /** Product ID that is included in another */
  productId: string;
  /** Plan where it's included */
  plan: PlanKey;
  /** Product/suite that includes it */
  includedIn: string;
  /** Savings message */
  message: string;
}

// ── Scenario comparison ──

export interface ScenarioResult {
  plan: PlanKey;
  label: string;
  baseCost: number;
  addonCost: number;
  totalPerUser: number;
  totalMonthly: number;
  totalYearly: number;
  includedFeatures: string[];
  missingFeatures: string[];
}

export interface BreakEvenResult {
  addonCount: number;
  e3Total: number;
  e5Total: number;
  recommendation: "E3" | "E5" | "equal";
  savings: number;
  message: string;
}

// ── Persisted state ──

export interface PersistedState {
  contractType: ContractType;
  isCharity: boolean;
  margin: number;
  customer: CustomerInfo;
  quantities: Record<PlanKey, Record<string, number>>;
  beheer: Record<PlanKey, number>;
  onboarding: Record<PlanKey, number>;
}

// ── Theme ──

export interface ThemeColors {
  bg: string;
  glass: string;
  glassBorder: string;
  glassBlur: string;
  text: string;
  textMuted: string;
  textSoft: string;
  textFaint: string;
  textPlaceholder: string;
  inputBg: string;
  inputBorder: string;
  rowBorder: string;
  rowHover: string;
  orb1: string;
  orb2: string;
  orbBlend: "multiply" | "screen" | "normal";
  shadow: string;
  qtyBadgeBg: string;
  qtyBadgeColor: string;
  footerColor: string;
  resetBg: string;
  resetColor: string;
  resetBorder: string;
  badgeBg: string;
}

export interface ThemeContextType {
  theme: ThemeColors;
  isDark: boolean;
  toggle: () => void;
}

// ── License Advisor ──

export interface CurrentLicense {
  productId: string;    // matches M365Product.id
  productName: string;  // display name
  quantity: number;     // how many the customer currently has
  currentCost: number;  // what they're paying per user/month
}

export interface OptimizationAdvice {
  id: string;
  type: "saving" | "upgrade" | "warning" | "info";
  title: string;
  description: string;
  currentCost: number;
  proposedCost: number;
  monthlySaving: number;
  yearlySaving: number;
  action?: {
    plan: PlanKey;
    productId: string;
    qty: number;
  };
}

export interface MigrationChange {
  type: "add" | "remove" | "upgrade" | "keep";
  productName: string;
  currentQty: number;
  currentPrice: number;
  newQty: number;
  newPrice: number;
  reason: string;
}

export interface AdvisorResult {
  currentTotal: number;
  optimizedTotal: number;
  totalMonthlySaving: number;
  totalYearlySaving: number;
  advices: OptimizationAdvice[];
  changes: MigrationChange[];
  suggestedQuantities: Record<PlanKey, Record<string, number>>;
}
