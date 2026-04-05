import { ScenarioResult, BreakEvenResult } from "../types";
import { PRODUCTS } from "../constants/products";
import { fmt } from "./format";

/**
 * Features that are included in E5 but cost extra in E3.
 * Each entry: [productId, displayName, E3 add-on price]
 */
const E5_INCLUDED_FEATURES: { id: string; name: string; e3Price: number }[] = [
  { id: "tp", name: "Teams Phone Standard", e3Price: 7.00 },
  { id: "ac", name: "Audio Conferencing", e3Price: 3.60 },
  { id: "pbi", name: "Power BI Pro", e3Price: 9.40 },
  { id: "def_s", name: "Defender Suite", e3Price: 11.04 },
  { id: "entra_p2", name: "Entra ID P2", e3Price: 8.30 },
  { id: "def_ep", name: "Defender for Endpoint P2", e3Price: 4.80 },
  { id: "def_o365", name: "Defender for Office 365 P2", e3Price: 4.60 },
  { id: "def_id", name: "Defender for Identity", e3Price: 4.80 },
  { id: "def_ca", name: "Defender for Cloud Apps", e3Price: 3.20 },
  { id: "purv_s", name: "Microsoft Purview Suite", e3Price: 11.04 },
];

/**
 * Compare E3 + selected add-ons vs E5 all-inclusive.
 * Shows the break-even point and cost comparison.
 */
export function compareE3vsE5(
  selectedAddons: string[],
  userCount: number,
  surcharge: number,
  isCharity: boolean
): { e3Scenario: ScenarioResult; e5Scenario: ScenarioResult; breakEven: BreakEvenResult } {
  // Get base prices
  const e3Product = PRODUCTS.find((p) => p.id === "e3");
  const e5Product = PRODUCTS.find((p) => p.id === "e5");
  if (!e3Product || !e5Product) {
    throw new Error("E3 or E5 product not found in PRODUCTS — check products.ts");
  }

  const e3BasePrice = isCharity ? (e3Product.charityPrices?.E3 ?? e3Product.prices.E3 ?? 0) : (e3Product.prices.E3 ?? 0);
  const e5BasePrice = isCharity ? (e5Product.charityPrices?.E5 ?? e5Product.prices.E5 ?? 0) : (e5Product.prices.E5 ?? 0);

  const e3Base = +(e3BasePrice * surcharge).toFixed(2);
  const e5Base = +(e5BasePrice * surcharge).toFixed(2);

  // Calculate E3 add-on costs
  let e3AddonTotal = 0;
  const e3Addons: { name: string; price: number }[] = [];
  const includedInE5: string[] = [];
  const missingInE3: string[] = [];

  for (const feature of E5_INCLUDED_FEATURES) {
    const isSelected = selectedAddons.includes(feature.id);
    includedInE5.push(feature.name);

    if (isSelected) {
      // Get actual price from PRODUCTS
      const product = PRODUCTS.find((p) => p.id === feature.id);
      const price = product
        ? ((isCharity && product.charityPrices?.E3 !== undefined ? product.charityPrices.E3 : product.prices.E3) ?? 0) * surcharge
        : feature.e3Price * surcharge;
      const rounded = +price.toFixed(2);
      e3AddonTotal += rounded;
      e3Addons.push({ name: feature.name, price: rounded });
    } else {
      missingInE3.push(feature.name);
    }
  }

  const e3TotalPerUser = +(e3Base + e3AddonTotal).toFixed(2);
  const e5TotalPerUser = +e5Base.toFixed(2);

  const e3Scenario: ScenarioResult = {
    plan: "E3",
    label: "E3 + Add-ons",
    baseCost: e3Base,
    addonCost: e3AddonTotal,
    totalPerUser: e3TotalPerUser,
    totalMonthly: +(e3TotalPerUser * userCount).toFixed(2),
    totalYearly: +(e3TotalPerUser * userCount * 12).toFixed(2),
    includedFeatures: e3Addons.map((a) => a.name),
    missingFeatures: missingInE3,
  };

  const e5Scenario: ScenarioResult = {
    plan: "E5",
    label: "E5 All-inclusive",
    baseCost: e5Base,
    addonCost: 0,
    totalPerUser: e5TotalPerUser,
    totalMonthly: +(e5TotalPerUser * userCount).toFixed(2),
    totalYearly: +(e5TotalPerUser * userCount * 12).toFixed(2),
    includedFeatures: includedInE5,
    missingFeatures: [],
  };

  // Break-even calculation: how many add-ons needed before E5 is cheaper?
  const priceDiff = e5Base - e3Base; // Extra cost of E5 base
  let cumulativeAddonCost = 0;
  let breakEvenCount = 0;

  if (priceDiff > 0) {
    // Sort features by price descending (most impactful first)
    const sortedFeatures = [...E5_INCLUDED_FEATURES].sort((a, b) => b.e3Price - a.e3Price);

    for (const feature of sortedFeatures) {
      const product = PRODUCTS.find((p) => p.id === feature.id);
      const addonPrice = product
        ? ((isCharity && product.charityPrices?.E3 !== undefined ? product.charityPrices.E3 : product.prices.E3) ?? 0) * surcharge
        : feature.e3Price * surcharge;

      cumulativeAddonCost += addonPrice;
      breakEvenCount++;

      if (cumulativeAddonCost >= priceDiff) break;
    }
  }

  const savings = +(e3TotalPerUser - e5TotalPerUser).toFixed(2);
  const recommendation: "E3" | "E5" | "equal" =
    savings > 0 ? "E5" : savings < 0 ? "E3" : "equal";

  const breakEven: BreakEvenResult = {
    addonCount: breakEvenCount,
    e3Total: e3TotalPerUser,
    e5Total: e5TotalPerUser,
    recommendation,
    savings: Math.abs(savings),
    message:
      recommendation === "E5"
        ? `E5 is €${fmt(Math.abs(savings))}/user/mnd goedkoper dan E3 met ${selectedAddons.length} add-ons. Je bespaart €${fmt(+(Math.abs(savings) * userCount).toFixed(2))}/mnd totaal.`
        : recommendation === "E3"
        ? `E3 is €${fmt(Math.abs(savings))}/user/mnd goedkoper. E5 wordt voordeliger bij ${breakEvenCount}+ security/compliance add-ons.`
        : `Beide opties kosten evenveel. E5 biedt meer features out-of-the-box.`,
  };

  return { e3Scenario, e5Scenario, breakEven };
}

/**
 * Quick break-even check: at what number of add-ons does E5 become cheaper?
 */
export function getBreakEvenPoint(surcharge: number, isCharity: boolean): {
  addonsNeeded: number;
  featureNames: string[];
  e3PriceAtBreakEven: number;
  e5Price: number;
} {
  const e3Product = PRODUCTS.find((p) => p.id === "e3");
  const e5Product = PRODUCTS.find((p) => p.id === "e5");
  if (!e3Product || !e5Product) {
    return { addonsNeeded: 0, featureNames: [], e3PriceAtBreakEven: 0, e5Price: 0 };
  }

  const e3Base = (isCharity ? (e3Product.charityPrices?.E3 ?? e3Product.prices.E3 ?? 0) : (e3Product.prices.E3 ?? 0)) * surcharge;
  const e5Base = (isCharity ? (e5Product.charityPrices?.E5 ?? e5Product.prices.E5 ?? 0) : (e5Product.prices.E5 ?? 0)) * surcharge;
  const priceDiff = e5Base - e3Base;

  if (priceDiff <= 0) {
    return { addonsNeeded: 0, featureNames: [], e3PriceAtBreakEven: +e3Base.toFixed(2), e5Price: +e5Base.toFixed(2) };
  }

  let cumulative = 0;
  const features: string[] = [];

  const sorted = [...E5_INCLUDED_FEATURES].sort((a, b) => b.e3Price - a.e3Price);

  for (const feature of sorted) {
    const product = PRODUCTS.find((p) => p.id === feature.id);
    const addonPrice = product
      ? ((isCharity && product.charityPrices?.E3 !== undefined ? product.charityPrices.E3 : product.prices.E3) ?? 0) * surcharge
      : feature.e3Price * surcharge;

    cumulative += addonPrice;
    features.push(feature.name);

    if (cumulative >= priceDiff) {
      return {
        addonsNeeded: features.length,
        featureNames: features,
        e3PriceAtBreakEven: +(e3Base + cumulative).toFixed(2),
        e5Price: +e5Base.toFixed(2),
      };
    }
  }

  // E5 never becomes cheaper (shouldn't happen normally)
  return {
    addonsNeeded: sorted.length + 1,
    featureNames: features,
    e3PriceAtBreakEven: +(e3Base + cumulative).toFixed(2),
    e5Price: +e5Base.toFixed(2),
  };
}
