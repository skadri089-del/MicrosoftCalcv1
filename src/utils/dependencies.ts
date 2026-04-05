import { PlanKey, ProductDependency, ValidationError } from "../types";
import { PRODUCTS } from "../constants/products";

// ── Dependency rules ──
// Each rule says: "if product X is selected, at least one of Y must also be selected"

const DEPENDENCY_RULES: ProductDependency[] = [
  // Copilot requires base licenses
  { productId: "cop_b", requires: ["bp", "bs"], message: "Copilot Business vereist een Business Premium of Standard basislicentie" },
  { productId: "cop_e", requires: ["e3", "e5"], message: "Copilot Enterprise vereist een E3 of E5 basislicentie" },

  // Calling Plan requires Teams Phone (or E5 which includes it)
  { productId: "cd", requires: ["tp"], message: "Calling Plan Domestic vereist Teams Phone Standard (inbegrepen in E5)" },
  { productId: "ci", requires: ["tp"], message: "Calling Plan International vereist Teams Phone Standard (inbegrepen in E5)" },

  // Teams Premium requires a base Teams license
  { productId: "teams_prem", requires: ["bp", "bs", "bb", "e3", "e5", "f1", "f3", "teams_ess"], message: "Teams Premium vereist een basislicentie met Teams" },

  // Add-ons require a base license (generic)
  { productId: "pbi", requires: ["bp", "bs", "bb", "e3", "e5", "f1", "f3"], message: "Power BI Pro vereist een basislicentie" },
  { productId: "pbi_ppu", requires: ["bp", "bs", "bb", "e3", "e5", "f1", "f3"], message: "Power BI Premium Per User vereist een basislicentie" },
  { productId: "visio", requires: ["bp", "bs", "bb", "e3", "e5", "f1", "f3"], message: "Visio Plan 2 vereist een basislicentie" },
  { productId: "proj", requires: ["bp", "bs", "bb", "e3", "e5", "f1", "f3"], message: "Project Plan 3 vereist een basislicentie" },
  { productId: "planner_p1", requires: ["bp", "bs", "bb", "e3", "e5", "f1", "f3"], message: "Planner Plan 1 vereist een basislicentie" },
  { productId: "planner_proj3", requires: ["bp", "bs", "bb", "e3", "e5", "f1", "f3"], message: "Planner and Project Plan 3 vereist een basislicentie" },

  // Power Platform requires base license
  { productId: "pa_prem", requires: ["bp", "bs", "bb", "e3", "e5", "f1", "f3"], message: "Power Automate Premium vereist een M365 basislicentie" },
  { productId: "papp_prem", requires: ["bp", "bs", "bb", "e3", "e5", "f1", "f3"], message: "Power Apps Premium vereist een M365 basislicentie" },

  // Dynamics 365 are standalone but recommend a base license for full productivity
  { productId: "d365_bc_ess", requires: ["bp", "bs", "bb", "e3", "e5", "o365_e1", "o365_e3", "o365_e5"], message: "Dynamics 365 BC Essentials werkt het beste met een M365 of O365 basislicentie" },
  { productId: "d365_bc_prem", requires: ["bp", "bs", "bb", "e3", "e5", "o365_e1", "o365_e3", "o365_e5"], message: "Dynamics 365 BC Premium werkt het beste met een M365 of O365 basislicentie" },
];

// ── Inclusion/overlap rules ──
// Products that are already included in higher-tier plans

const INCLUSION_MAP: { productId: string; includedInPlan: PlanKey; includedBy: string }[] = [
  // E5 includes:
  { productId: "tp", includedInPlan: "E5", includedBy: "Microsoft 365 E5" },
  { productId: "ac", includedInPlan: "E5", includedBy: "Microsoft 365 E5" },
  { productId: "pbi", includedInPlan: "E5", includedBy: "Microsoft 365 E5" },
  { productId: "def_s", includedInPlan: "E5", includedBy: "Microsoft 365 E5" },
  { productId: "entra_p2", includedInPlan: "E5", includedBy: "Microsoft 365 E5" },
  { productId: "def_ep", includedInPlan: "E5", includedBy: "Microsoft 365 E5" },
  { productId: "def_o365", includedInPlan: "E5", includedBy: "Microsoft 365 E5" },
  { productId: "def_id", includedInPlan: "E5", includedBy: "Microsoft 365 E5" },
  { productId: "def_ca", includedInPlan: "E5", includedBy: "Microsoft 365 E5" },
  { productId: "purv_s", includedInPlan: "E5", includedBy: "Microsoft 365 E5" },
  // Entra ID P1 inbegrepen in BP/E3/E5:
  { productId: "entra_p1", includedInPlan: "BP", includedBy: "Microsoft 365 Business Premium" },
  { productId: "entra_p1", includedInPlan: "E3", includedBy: "Microsoft 365 E3" },
  { productId: "entra_p1", includedInPlan: "E5", includedBy: "Microsoft 365 E5" },
  // Intune Plan 1 inbegrepen in BP/E3/E5:
  { productId: "intune_p1", includedInPlan: "BP", includedBy: "Microsoft 365 Business Premium" },
  { productId: "intune_p1", includedInPlan: "E3", includedBy: "Microsoft 365 E3" },
  { productId: "intune_p1", includedInPlan: "E5", includedBy: "Microsoft 365 E5" },
  // Defender for Business inbegrepen in BP:
  { productId: "def_biz", includedInPlan: "BP", includedBy: "Microsoft 365 Business Premium" },
];

// ── Overlap detection rules ──
// Suites that overlap with individual products

interface OverlapRule {
  suiteId: string;
  suiteName: string;
  overlappingIds: string[];
}

const OVERLAP_RULES: OverlapRule[] = [
  {
    suiteId: "def_s",
    suiteName: "Defender Suite",
    overlappingIds: ["entra_p2", "def_ep", "def_o365", "def_id", "def_ca"],
  },
  {
    suiteId: "comb",
    suiteName: "Defender + Purview Combined",
    overlappingIds: ["def_s", "purv_s"],
  },
  {
    suiteId: "entra_s",
    suiteName: "Entra Suite",
    overlappingIds: ["entra_p2"],
  },
  {
    suiteId: "planner_proj3",
    suiteName: "Planner and Project Plan 3",
    overlappingIds: ["planner_p1", "proj"],
  },
  {
    suiteId: "pbi_ppu",
    suiteName: "Power BI Premium Per User",
    overlappingIds: ["pbi"],
  },
  // Dynamics 365 tier overlaps
  {
    suiteId: "d365_bc_prem",
    suiteName: "Dynamics 365 BC Premium",
    overlappingIds: ["d365_bc_ess"],
  },
  {
    suiteId: "d365_sales_ent",
    suiteName: "Dynamics 365 Sales Enterprise",
    overlappingIds: ["d365_sales_pro"],
  },
  {
    suiteId: "d365_cs_ent",
    suiteName: "Dynamics 365 CS Enterprise",
    overlappingIds: ["d365_cs_pro"],
  },
];

/**
 * Check dependencies for a single plan.
 * Returns warnings for missing dependencies.
 */
export function checkDependencies(
  plan: PlanKey,
  quantities: Record<string, number>
): ValidationError[] {
  const errors: ValidationError[] = [];
  const q = (id: string) => quantities[id] || 0;
  const planLabel = plan === "BP" ? "Business Premium" : plan === "E3" ? "Enterprise E3" : "Enterprise E5";

  for (const rule of DEPENDENCY_RULES) {
    if (q(rule.productId) > 0) {
      // Check if product is available in this plan
      const product = PRODUCTS.find((p) => p.id === rule.productId);
      if (!product) continue;
      const priceSet = product.prices;
      if (priceSet[plan] === undefined && !product.included?.[plan]) continue;

      // For E5, skip Teams Phone dependency check (it's included)
      if (plan === "E5" && (rule.productId === "cd" || rule.productId === "ci")) {
        // Calling plans in E5 don't need tp because it's included
        continue;
      }

      const hasRequired = rule.requires.some((r) => q(r) > 0);
      if (!hasRequired) {
        errors.push({
          id: `dep_${plan}_${rule.productId}`,
          msg: `${planLabel}: ${rule.message}`,
          severity: "error",
        });
      }
    }
  }

  return errors;
}

/**
 * Detect overlapping products (e.g. Defender Suite + individual Defender components).
 * Returns warnings about duplicate costs.
 */
export function checkOverlaps(
  plan: PlanKey,
  quantities: Record<string, number>
): ValidationError[] {
  const errors: ValidationError[] = [];
  const q = (id: string) => quantities[id] || 0;
  const planLabel = plan === "BP" ? "Business Premium" : plan === "E3" ? "Enterprise E3" : "Enterprise E5";

  for (const rule of OVERLAP_RULES) {
    if (q(rule.suiteId) > 0) {
      const overlapping = rule.overlappingIds.filter((id) => q(id) > 0);
      if (overlapping.length > 0) {
        const names = overlapping.map((id) => {
          const p = PRODUCTS.find((pr) => pr.id === id);
          return p?.name || id;
        });
        errors.push({
          id: `overlap_${plan}_${rule.suiteId}`,
          msg: `${planLabel}: ${rule.suiteName} is geselecteerd samen met ${names.join(", ")}. De suite bevat deze al — verwijder de losse onderdelen om dubbele kosten te voorkomen.`,
          severity: "error",
        });
      }
    }
  }

  return errors;
}

/**
 * Check what included features the user is needlessly buying as add-ons.
 * Returns info-level messages about potential savings.
 */
export function checkInclusions(
  plan: PlanKey,
  quantities: Record<string, number>,
  surcharge: number = 1,
  isCharity: boolean = false
): { productId: string; message: string; savings: number }[] {
  const savings: { productId: string; message: string; savings: number }[] = [];
  const q = (id: string) => quantities[id] || 0;

  for (const rule of INCLUSION_MAP) {
    if (plan === rule.includedInPlan && q(rule.productId) > 0) {
      const product = PRODUCTS.find((p) => p.id === rule.productId);
      if (product) {
        const basePrice = (isCharity && product.charityPrices?.[plan] !== undefined)
          ? product.charityPrices[plan]!
          : (product.prices[plan] ?? 0);
        const price = +(basePrice * surcharge).toFixed(2);
        const qty = q(rule.productId);
        const total = +(price * qty).toFixed(2);
        savings.push({
          productId: rule.productId,
          message: `${product.name} is al inbegrepen in ${rule.includedBy} — je bespaart €${total.toFixed(2)}/mnd door deze te verwijderen`,
          savings: total,
        });
      }
    }
  }

  return savings;
}

/**
 * Get all auto-suggested products based on what's already selected.
 * Used for "smart suggestions" in the UI.
 */
export function getSuggestions(
  plan: PlanKey,
  quantities: Record<string, number>
): { productId: string; reason: string }[] {
  const suggestions: { productId: string; reason: string }[] = [];
  const q = (id: string) => quantities[id] || 0;
  const baseUsers = plan === "BP"
    ? q("bp") + q("bs") + q("bb")
    : plan === "E3" ? q("e3") : q("e5");

  // If base users > 0 but no security, suggest it
  if (baseUsers > 0 && plan !== "E5") {
    if (q("def_s") === 0 && q("comb") === 0 && q("entra_p2") === 0) {
      suggestions.push({
        productId: "def_s",
        reason: "Overweeg Defender Suite voor endpoint protection en identity security",
      });
    }
  }

  // If Teams Phone selected but no Calling Plan
  if (q("tp") > 0 && q("cd") === 0 && q("ci") === 0) {
    suggestions.push({
      productId: "cd",
      reason: "Teams Phone is actief maar er is geen Calling Plan — gebruikers kunnen niet extern bellen",
    });
  }

  // If E5 but no Copilot
  if (plan === "E5" && q("e5") > 0 && q("cop_e") === 0) {
    suggestions.push({
      productId: "cop_e",
      reason: "Copilot AI kan productiviteit met 30-50% verhogen — Word, Excel, Outlook, Teams",
    });
  }

  // If many E3 users but no F3, suggest frontline for applicable roles
  if (plan === "E3" && q("e3") >= 20 && q("f3") === 0 && q("f1") === 0) {
    suggestions.push({
      productId: "f3",
      reason: "Heeft de organisatie frontline medewerkers (winkel, magazijn, productie)? F3 bespaart €27/user/mnd vs E3",
    });
  }

  // If E3 with many security add-ons, suggest E5
  if (plan === "E3" && q("e3") > 0) {
    const secCount = ["def_s", "entra_p2", "def_ep", "def_o365", "def_id", "def_ca", "purv_s"].filter(id => q(id) > 0).length;
    if (secCount >= 3) {
      suggestions.push({
        productId: "e5",
        reason: `Je hebt ${secCount} security add-ons op E3 — E5 bevat dit alles inbegrepen en is vaak voordeliger bij 3+ add-ons`,
      });
    }
  }

  // If BP with many users nearing 300
  if (plan === "BP" && baseUsers >= 200) {
    suggestions.push({
      productId: "e3",
      reason: `Je hebt ${baseUsers} Business-gebruikers. Het maximum is 300 — plan een migratie naar E3 als je groeit`,
    });
  }

  // If Teams Premium not selected but using Teams heavily
  if (baseUsers >= 50 && q("teams_prem") === 0 && q("tp") > 0) {
    suggestions.push({
      productId: "teams_prem",
      reason: "Overweeg Teams Premium voor AI-vergaderingnotes, branded meetings en geavanceerde webinars",
    });
  }

  return suggestions;
}
