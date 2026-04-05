import { CurrentLicense, OptimizationAdvice, AdvisorResult, MigrationChange, PlanKey } from "../types";
import { PRODUCTS } from "../constants/products";
import { fmt } from "./format";

/**
 * Analyze current licenses and generate optimization advice.
 */
export function analyzeLicenses(
  currentLicenses: CurrentLicense[],
  surcharge: number,
  isCharity: boolean
): AdvisorResult {
  const advices: OptimizationAdvice[] = [];
  const suggestedQuantities: Record<PlanKey, Record<string, number>> = { BP: {}, E3: {}, E5: {} };

  // Calculate current total
  const currentTotal = currentLicenses.reduce((sum, lic) => sum + (lic.currentCost * lic.quantity), 0);

  // Count total users across all base licenses
  const baseIds = ["bp", "bs", "bb", "e3", "e5", "f1", "f3"];
  const totalBaseUsers = currentLicenses
    .filter(l => baseIds.includes(l.productId))
    .reduce((sum, l) => sum + l.quantity, 0);

  // Get prices helper
  const getPrice = (id: string, plan: PlanKey): number => {
    const product = PRODUCTS.find(p => p.id === id);
    if (!product) return 0;
    const prices = isCharity && product.charityPrices ? product.charityPrices : product.prices;
    return +(((prices[plan] ?? 0) * surcharge).toFixed(2));
  };

  // ── Rule 1: Business plans > 300 users → suggest E3 ──
  const bpUsers = currentLicenses
    .filter(l => ["bp", "bs", "bb"].includes(l.productId))
    .reduce((s, l) => s + l.quantity, 0);

  if (bpUsers > 300) {
    const e3Price = getPrice("e3", "E3");
    advices.push({
      id: "bp_over_300",
      type: "warning",
      title: "Business-limiet overschreden",
      description: `Je hebt ${bpUsers} Business-gebruikers, maar het maximum is 300. Migreer naar Enterprise E3 voor onbeperkte schaling.`,
      currentCost: 0,
      proposedCost: e3Price * bpUsers,
      monthlySaving: 0,
      yearlySaving: 0,
    });
  }

  // ── Rule 2: E3 + many security add-ons → suggest E5 ──
  const hasE3 = currentLicenses.some(l => l.productId === "e3" && l.quantity > 0);
  const e3Qty = currentLicenses.find(l => l.productId === "e3")?.quantity || 0;
  const securityAddons = ["def_s", "entra_p2", "def_ep", "def_o365", "def_id", "def_ca", "purv_s"];
  const activeSecurityCount = currentLicenses.filter(l => securityAddons.includes(l.productId) && l.quantity > 0).length;

  if (hasE3 && activeSecurityCount >= 3) {
    const e3Price = getPrice("e3", "E3");
    const e5Price = getPrice("e5", "E5");
    const addonsCost = currentLicenses
      .filter(l => securityAddons.includes(l.productId) && l.quantity > 0)
      .reduce((s, l) => s + l.currentCost * l.quantity, 0);
    const e3Total = (e3Price * e3Qty) + addonsCost;
    const e5Total = e5Price * e3Qty;

    if (e5Total < e3Total) {
      const saving = e3Total - e5Total;
      advices.push({
        id: "e3_to_e5",
        type: "saving",
        title: "Upgrade naar E5 bespaart geld",
        description: `Je betaalt E3 + ${activeSecurityCount} security add-ons. E5 bevat dit alles en is €${fmt(+saving.toFixed(2))}/mnd goedkoper.`,
        currentCost: e3Total,
        proposedCost: e5Total,
        monthlySaving: saving,
        yearlySaving: +(saving * 12).toFixed(2),
        action: { plan: "E5", productId: "e5", qty: e3Qty },
      });
      // Suggest E5
      suggestedQuantities.E5.e5 = e3Qty;
    }
  }

  // ── Rule 3: Paying more than list price ──
  const hasE3ToE5Advice = advices.some(a => a.id === "e3_to_e5");
  for (const lic of currentLicenses) {
    if (lic.quantity <= 0) continue;
    // Skip products that would be replaced by E5 upgrade (avoid double-counting savings)
    if (hasE3ToE5Advice && (lic.productId === "e3" || securityAddons.includes(lic.productId))) continue;
    const product = PRODUCTS.find(p => p.id === lic.productId);
    if (!product) continue;

    // Find cheapest plan price for this product
    const plans: PlanKey[] = ["BP", "E3", "E5"];
    let cheapestPrice = Infinity;
    for (const plan of plans) {
      const price = getPrice(lic.productId, plan);
      if (price > 0 && price < cheapestPrice) {
        cheapestPrice = price;
      }
    }

    if (cheapestPrice < Infinity && lic.currentCost > cheapestPrice * 1.05) {
      const saving = (lic.currentCost - cheapestPrice) * lic.quantity;
      advices.push({
        id: `overpay_${lic.productId}`,
        type: "saving",
        title: `${product.name}: te duur ingekocht`,
        description: `Je betaalt €${fmt(lic.currentCost)}/user maar de CSP-prijs is €${fmt(+cheapestPrice.toFixed(2))}/user. Bespaar €${fmt(+saving.toFixed(2))}/mnd.`,
        currentCost: lic.currentCost * lic.quantity,
        proposedCost: cheapestPrice * lic.quantity,
        monthlySaving: saving,
        yearlySaving: +(saving * 12).toFixed(2),
      });
    }
  }

  // ── Rule 4: No security → recommend Defender ──
  const hasAnySecurity = currentLicenses.some(l =>
    [...securityAddons, "sec_cop"].includes(l.productId) && l.quantity > 0
  );
  const hasE5 = currentLicenses.some(l => l.productId === "e5" && l.quantity > 0);

  if (!hasAnySecurity && !hasE5 && totalBaseUsers > 0) {
    advices.push({
      id: "no_security",
      type: "warning",
      title: "Geen security-oplossing actief",
      description: `${totalBaseUsers} gebruikers zonder Defender of endpoint protection. Dit is een risico voor compliance (AVG/NIS2).`,
      currentCost: 0,
      proposedCost: getPrice("def_s", "E3") * totalBaseUsers,
      monthlySaving: 0,
      yearlySaving: 0,
    });
  }

  // ── Rule 5: No Copilot → suggest it ──
  const hasCopilot = currentLicenses.some(l => ["cop_b", "cop_e"].includes(l.productId) && l.quantity > 0);
  if (!hasCopilot && totalBaseUsers >= 10) {
    advices.push({
      id: "no_copilot",
      type: "info",
      title: "Copilot AI niet actief",
      description: `Overweeg Copilot voor Microsoft 365 — AI-assistent die productiviteit met 30-50% verhoogt.`,
      currentCost: 0,
      proposedCost: (hasE3 || hasE5 ? getPrice("cop_e", "E3") : getPrice("cop_b", "BP")) * Math.min(totalBaseUsers, 10),
      monthlySaving: 0,
      yearlySaving: 0,
    });
  }

  // ── Rule 6: Duplicate/overlapping licenses ──
  // Skip if E3→E5 upgrade is already recommended (those savings already include this)
  const hasDefSuite = currentLicenses.some(l => l.productId === "def_s" && l.quantity > 0);
  const hasIndividualDef = currentLicenses.some(l =>
    ["entra_p2", "def_ep", "def_o365", "def_id", "def_ca"].includes(l.productId) && l.quantity > 0
  );

  if (hasDefSuite && hasIndividualDef && !hasE3ToE5Advice) {
    const duplicateCost = currentLicenses
      .filter(l => ["entra_p2", "def_ep", "def_o365", "def_id", "def_ca"].includes(l.productId) && l.quantity > 0)
      .reduce((s, l) => s + l.currentCost * l.quantity, 0);

    advices.push({
      id: "duplicate_defender",
      type: "saving",
      title: "Dubbele Defender-licenties",
      description: `Defender Suite is actief maar er worden ook losse Defender-componenten betaald. Verwijder de losse licenties en bespaar €${fmt(+duplicateCost.toFixed(2))}/mnd.`,
      currentCost: duplicateCost,
      proposedCost: 0,
      monthlySaving: duplicateCost,
      yearlySaving: +(duplicateCost * 12).toFixed(2),
    });
  }

  // ── Rule 7: Teams Phone without Calling Plan ──
  const hasTeamsPhone = currentLicenses.some(l => l.productId === "tp" && l.quantity > 0) || hasE5;
  const hasCallingPlan = currentLicenses.some(l => ["cd", "ci"].includes(l.productId) && l.quantity > 0);
  if (hasTeamsPhone && !hasCallingPlan) {
    advices.push({
      id: "no_calling_plan",
      type: "warning",
      title: "Teams Phone zonder Calling Plan",
      description: "Teams Phone is actief maar er is geen Calling Plan. Gebruikers kunnen niet extern bellen — alleen intern via Teams.",
      currentCost: 0,
      proposedCost: getPrice("cd", "E3") * totalBaseUsers,
      monthlySaving: 0,
      yearlySaving: 0,
    });
  }

  // ── Rule 8: E5 users still buying included add-ons ──
  // Only flag add-ons as waste if their qty fits within E5 user count (they're fully covered)
  if (hasE5) {
    const e5Qty = currentLicenses.find(l => l.productId === "e5")?.quantity || 0;
    const e5IncludedIds = ["tp", "ac", "pbi", "entra_p2", "def_ep", "def_o365", "def_id", "def_ca", "purv_s", "def_s"];
    const wasteLicenses = currentLicenses.filter(l => e5IncludedIds.includes(l.productId) && l.quantity > 0 && l.quantity <= e5Qty);
    if (wasteLicenses.length > 0) {
      const wasteCost = wasteLicenses.reduce((s, l) => s + l.currentCost * l.quantity, 0);
      advices.push({
        id: "e5_waste",
        type: "saving",
        title: "Add-ons betaald die al in E5 zitten",
        description: `${wasteLicenses.map(l => l.productName).join(", ")} zijn al inbegrepen in E5. Verwijder deze en bespaar €${fmt(+wasteCost.toFixed(2))}/mnd.`,
        currentCost: wasteCost,
        proposedCost: 0,
        monthlySaving: wasteCost,
        yearlySaving: +(wasteCost * 12).toFixed(2),
      });
    }
  }

  // ── Rule 9: Exchange Online standalone + M365 base = dubbel ──
  const hasExoStandalone = currentLicenses.some(l => ["exo_p1", "exo_p2"].includes(l.productId) && l.quantity > 0);
  const anyBase = currentLicenses.some(l => ["bp", "bs", "bb", "e3", "e5", "o365_e1", "o365_e3", "o365_e5"].includes(l.productId) && l.quantity > 0);
  if (hasExoStandalone && anyBase) {
    const exoCost = currentLicenses
      .filter(l => ["exo_p1", "exo_p2"].includes(l.productId) && l.quantity > 0)
      .reduce((s, l) => s + l.currentCost * l.quantity, 0);
    advices.push({
      id: "exo_duplicate",
      type: "saving",
      title: "Exchange Online naast M365 — dubbel",
      description: "Exchange Online Plan 1/2 is overbodig als je al M365 licenties hebt — die bevatten al Exchange. Verwijder de standalone licenties.",
      currentCost: exoCost,
      proposedCost: 0,
      monthlySaving: exoCost,
      yearlySaving: +(exoCost * 12).toFixed(2),
    });
  }

  // ── Rule 10: Mixed Business + Enterprise → consolidate ──
  const hasBusiness = currentLicenses.some(l => ["bp", "bs", "bb"].includes(l.productId) && l.quantity > 0);
  if (hasBusiness && (hasE3 || hasE5)) {
    advices.push({
      id: "mixed_plans",
      type: "info",
      title: "Gemixte Business + Enterprise plannen",
      description: "Je gebruikt zowel Business als Enterprise licenties. Overweeg consolidatie naar één plan voor eenvoudiger beheer en betere volumekortingen.",
      currentCost: 0,
      proposedCost: 0,
      monthlySaving: 0,
      yearlySaving: 0,
    });
  }

  // ── Rule 11: O365 → M365 upgrade opportunity ──
  const hasO365 = currentLicenses.some(l => ["o365_e1", "o365_e3", "o365_e5"].includes(l.productId) && l.quantity > 0);
  if (hasO365) {
    const o365Lics = currentLicenses.filter(l => ["o365_e1", "o365_e3", "o365_e5"].includes(l.productId) && l.quantity > 0);
    const o365Cost = o365Lics.reduce((s, l) => s + l.currentCost * l.quantity, 0);
    advices.push({
      id: "o365_to_m365",
      type: "info",
      title: "Office 365 → Microsoft 365 upgrade",
      description: `Je hebt ${o365Lics.reduce((s, l) => s + l.quantity, 0)} Office 365-licenties (€${fmt(+o365Cost.toFixed(2))}/mnd). Office 365 bevat GEEN Windows-licentie, Intune beheer of Defender security. Overweeg upgrade naar Microsoft 365 voor volledige beveiliging en beheer.`,
      currentCost: o365Cost,
      proposedCost: 0,
      monthlySaving: 0,
      yearlySaving: 0,
    });
  }

  // ── Rule 12: Power BI Pro + Power BI PPU overlap ──
  const hasPbiPro = currentLicenses.some(l => l.productId === "pbi" && l.quantity > 0);
  const hasPbiPpu = currentLicenses.some(l => l.productId === "pbi_ppu" && l.quantity > 0);
  if (hasPbiPro && hasPbiPpu) {
    const proCost = currentLicenses.filter(l => l.productId === "pbi" && l.quantity > 0).reduce((s, l) => s + l.currentCost * l.quantity, 0);
    advices.push({
      id: "pbi_overlap",
      type: "saving",
      title: "Power BI Pro overbodig bij Premium Per User",
      description: `Power BI Premium Per User bevat al alle Pro-features. Verwijder de ${currentLicenses.find(l => l.productId === "pbi")?.quantity || 0} losse Power BI Pro-licenties.`,
      currentCost: proCost,
      proposedCost: 0,
      monthlySaving: proCost,
      yearlySaving: +(proCost * 12).toFixed(2),
    });
  }

  // ── Rule 13: Business plans nearing 300 user limit ──
  if (hasBusiness) {
    const bpCount = currentLicenses
      .filter(l => ["bp", "bs", "bb"].includes(l.productId) && l.quantity > 0)
      .reduce((s, l) => s + l.quantity, 0);
    if (bpCount >= 250 && bpCount <= 300) {
      advices.push({
        id: "bp_near_limit",
        type: "warning",
        title: "Bijna aan de 300-gebruikerslimiet",
        description: `Je hebt ${bpCount} Business-gebruikers. Het maximum is 300 per tenant. Plan nu al een migratie naar Enterprise E3 als je verwacht te groeien.`,
        currentCost: 0,
        proposedCost: 0,
        monthlySaving: 0,
        yearlySaving: 0,
      });
    }
  }

  // ── Rule 14: Planner + Project overlap ──
  const hasPlannerProj3 = currentLicenses.some(l => l.productId === "planner_proj3" && l.quantity > 0);
  const hasPlannerP1 = currentLicenses.some(l => l.productId === "planner_p1" && l.quantity > 0);
  const hasProj3 = currentLicenses.some(l => l.productId === "proj" && l.quantity > 0);
  if (hasPlannerProj3 && (hasPlannerP1 || hasProj3)) {
    const overlapCost = currentLicenses
      .filter(l => (l.productId === "planner_p1" || l.productId === "proj") && l.quantity > 0)
      .reduce((s, l) => s + l.currentCost * l.quantity, 0);
    advices.push({
      id: "planner_proj_overlap",
      type: "saving",
      title: "Planner/Project dubbele licenties",
      description: "Planner and Project Plan 3 bevat zowel Planner Plan 1 als Project Plan 3. Verwijder de losse licenties.",
      currentCost: overlapCost,
      proposedCost: 0,
      monthlySaving: overlapCost,
      yearlySaving: +(overlapCost * 12).toFixed(2),
    });
  }

  // Build suggested quantities from current licenses (for "apply to calculator")
  for (const lic of currentLicenses) {
    if (lic.quantity <= 0) continue;
    const product = PRODUCTS.find(p => p.id === lic.productId);
    if (!product) continue;
    // Skip E3 base license if we're upgrading to E5 (already set above)
    const shouldUpgradeToE5 = advices.some(a => a.id === "e3_to_e5");
    if (shouldUpgradeToE5 && lic.productId === "e3") continue;
    // Skip security add-ons that are included in E5 if upgrading
    if (shouldUpgradeToE5 && securityAddons.includes(lic.productId)) continue;
    // Put in the first plan that supports this product
    for (const plan of ["E5", "E3", "BP"] as PlanKey[]) {
      const prices = isCharity && product.charityPrices ? product.charityPrices : product.prices;
      if (prices[plan] !== undefined || product.included?.[plan]) {
        suggestedQuantities[plan][lic.productId] = (suggestedQuantities[plan][lic.productId] || 0) + lic.quantity;
        break;
      }
    }
  }

  // ── Build migration changes (line-by-line: current → recommended) ──
  const changes: MigrationChange[] = [];
  const e3ToE5 = advices.some((a) => a.id === "e3_to_e5");

  for (const lic of currentLicenses) {
    if (lic.quantity <= 0) continue;
    const product = PRODUCTS.find((p) => p.id === lic.productId);
    if (!product) continue;

    // Determine best price for this product
    const plans: PlanKey[] = ["BP", "E3", "E5"];
    let bestPrice = lic.currentCost;
    for (const plan of plans) {
      const p = getPrice(lic.productId, plan);
      if (p > 0 && p < bestPrice) bestPrice = p;
    }

    // Check if this product should be removed (duplicate, or included in E5)
    const isDuplicate = advices.some((a) => a.id === "duplicate_defender") &&
      ["entra_p2", "def_ep", "def_o365", "def_id", "def_ca"].includes(lic.productId) && hasDefSuite;
    const isE5Waste = advices.some((a) => a.id === "e5_waste") &&
      ["tp", "ac", "pbi", "entra_p2", "def_ep", "def_o365", "def_id", "def_ca", "purv_s", "def_s"].includes(lic.productId);
    const isE3Upgrade = e3ToE5 && lic.productId === "e3";

    if (isDuplicate || isE5Waste) {
      changes.push({
        type: "remove",
        productName: lic.productName,
        currentQty: lic.quantity, currentPrice: lic.currentCost,
        newQty: 0, newPrice: 0,
        reason: isDuplicate ? "Al inbegrepen in Defender Suite" : "Al inbegrepen in E5",
      });
    } else if (isE3Upgrade) {
      changes.push({
        type: "upgrade",
        productName: `${lic.productName} → Microsoft 365 E5`,
        currentQty: lic.quantity, currentPrice: lic.currentCost,
        newQty: lic.quantity, newPrice: getPrice("e5", "E5"),
        reason: "E5 bevat security + compliance + telefonie",
      });
    } else if (bestPrice < lic.currentCost * 0.95) {
      changes.push({
        type: "keep",
        productName: lic.productName,
        currentQty: lic.quantity, currentPrice: lic.currentCost,
        newQty: lic.quantity, newPrice: bestPrice,
        reason: "Lagere CSP-prijs beschikbaar",
      });
    } else {
      changes.push({
        type: "keep",
        productName: lic.productName,
        currentQty: lic.quantity, currentPrice: lic.currentCost,
        newQty: lic.quantity, newPrice: lic.currentCost,
        reason: "",
      });
    }
  }

  // Sort: upgrades first, removes, then keeps
  const changeOrder = { upgrade: 0, remove: 1, add: 2, keep: 3 };
  changes.sort((a, b) => changeOrder[a.type] - changeOrder[b.type]);

  // Calculate optimized total
  const totalSavings = advices.reduce((s, a) => s + a.monthlySaving, 0);
  const optimizedTotal = Math.max(0, currentTotal - totalSavings);

  // Sort advices: savings first, then warnings, then info
  const order: Record<string, number> = { saving: 0, upgrade: 1, warning: 2, info: 3 };
  advices.sort((a, b) => order[a.type] - order[b.type]);

  return {
    currentTotal: +currentTotal.toFixed(2),
    optimizedTotal: +optimizedTotal.toFixed(2),
    totalMonthlySaving: +totalSavings.toFixed(2),
    totalYearlySaving: +(totalSavings * 12).toFixed(2),
    advices,
    changes,
    suggestedQuantities,
  };
}
