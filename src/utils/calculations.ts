import { PlanKey, PlanResult, GrandTotal, M365Product } from "../types";
import { PRODUCTS } from "../constants/products";

/** Get the price for a product under a specific plan */
export function getPrice(
  product: M365Product,
  plan: PlanKey,
  isCharity: boolean
): number | undefined {
  if (isCharity && product.charityPrices) {
    const charityPrice = product.charityPrices[plan];
    if (charityPrice !== undefined) return charityPrice;
  }
  return product.prices[plan];
}

/** Count total base users for a plan */
export function getTotalUsers(
  plan: PlanKey,
  quantities: Record<string, number>
): number {
  const q = (id: string) => quantities[id] || 0;
  if (plan === "BP")
    return q("bp") + q("bs") + q("bb") + q("f1") + q("f3");
  if (plan === "E3") return q("e3") + q("o365_e1") + q("o365_e3") + q("o365_e5") + q("f1") + q("f3");
  if (plan === "E5") return q("e5") + q("o365_e1") + q("o365_e3") + q("o365_e5") + q("f1") + q("f3");
  return 0;
}

/** Calculate totals for a single plan */
export function calcPlan(
  plan: PlanKey,
  quantities: Record<string, number>,
  surcharge: number,
  margin: number,
  beheer: number,
  onboarding: number,
  isCharity: boolean
): PlanResult {
  let licTotalRaw = 0;
  const items: PlanResult["items"] = [];

  PRODUCTS.forEach((p) => {
    const qty = quantities[p.id] || 0;
    // Skip products that are included in this plan (they're free)
    if (p.included?.[plan] === true) return;
    const basePrice = getPrice(p, plan, isCharity);
    if (qty > 0 && basePrice !== undefined) {
      const price = +(basePrice * surcharge).toFixed(2);
      const lt = +(price * qty).toFixed(2);
      licTotalRaw += lt;
      items.push({ ...p, qty, price, lt, plan });
    }
  });

  const licTotal = +licTotalRaw.toFixed(2);
  const markup = +(licTotal * (margin / 100)).toFixed(2);
  const users = getTotalUsers(plan, quantities);
  const beh = +(beheer * users).toFixed(2);
  const totalMnd = +(licTotal + markup + beh).toFixed(2);
  const totalYr = +(totalMnd * 12).toFixed(2);
  const onb = +onboarding;
  const totalFirstYr = +(totalYr + onb).toFixed(2);
  const perUser = users > 0 ? +(totalMnd / users).toFixed(2) : 0;

  return { licTotal, markup, beh, totalMnd, totalYr, onb, totalFirstYr, users, perUser, items };
}

/** Calculate grand total across all plans */
export function calcGrandTotal(
  resultBP: PlanResult,
  resultE3: PlanResult,
  resultE5: PlanResult
): GrandTotal {
  const users = resultBP.users + resultE3.users + resultE5.users;
  const totalMnd = +(resultBP.totalMnd + resultE3.totalMnd + resultE5.totalMnd).toFixed(2);
  return {
    users,
    totalMnd,
    totalYr: +(resultBP.totalYr + resultE3.totalYr + resultE5.totalYr).toFixed(2),
    onb: +(resultBP.onb + resultE3.onb + resultE5.onb).toFixed(2),
    totalFirstYr: +(resultBP.totalFirstYr + resultE3.totalFirstYr + resultE5.totalFirstYr).toFixed(2),
    perUser: users > 0 ? +(totalMnd / users).toFixed(2) : 0,
  };
}
