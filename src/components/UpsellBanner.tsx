import React from "react";
import { Sparkles, ArrowUpRight } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { PlanKey, PlanResult } from "../types";
import { PRODUCTS } from "../constants/products";
import { fmt } from "../utils/format";

interface UpsellBannerProps {
  currentPlan: PlanKey;
  result: PlanResult;
  surcharge: number;
  isCharity: boolean;
  onSwitchTab: (tab: string) => void;
}

interface UpsellSuggestion {
  message: string;
  action: string;
  targetTab: string;
  savings?: string;
}

function getUpsells(
  plan: PlanKey,
  result: PlanResult,
  surcharge: number,
  isCharity: boolean
): UpsellSuggestion[] {
  const suggestions: UpsellSuggestion[] = [];
  const users = result.users;
  if (users === 0) return [];

  if (plan === "BP" && users > 200) {
    suggestions.push({
      message: `Je hebt ${users} Business-gebruikers — boven 300 moet je naar Enterprise.`,
      action: "Bekijk E3 →",
      targetTab: "E3",
    });
  }

  if (plan === "E3") {
    // Count how many security add-ons are selected
    // Count individual security add-ons (exclude suites like def_s to avoid double-counting)
    const secAddons = ["entra_p2", "def_ep", "def_o365", "def_id", "def_ca"].filter(
      (id) => result.items.some((i) => i.id === id)
    ).length;
    // Also count suites as equivalent of multiple add-ons
    const hasSuite = result.items.some((i) => i.id === "def_s" || i.id === "comb");
    const effectiveSecCount = hasSuite ? Math.max(secAddons, 3) : secAddons;

    if (effectiveSecCount >= 2) {
      const e5Product = PRODUCTS.find(p => p.id === "e5");
      const e3Product = PRODUCTS.find(p => p.id === "e3");
      const e5Price = +((isCharity ? (e5Product?.charityPrices?.E5 ?? e5Product?.prices.E5 ?? 0) : (e5Product?.prices.E5 ?? 0)) * surcharge).toFixed(2);
      const e3Price = +((isCharity ? (e3Product?.charityPrices?.E3 ?? e3Product?.prices.E3 ?? 0) : (e3Product?.prices.E3 ?? 0)) * surcharge).toFixed(2);
      const addonCost = result.items
        .filter((i) => ["def_s", "entra_p2", "def_ep", "def_o365", "def_id", "def_ca", "purv_s"].includes(i.id))
        .reduce((s, i) => s + i.price, 0);
      const e3Total = +(e3Price + addonCost).toFixed(2);

      if (e3Total > e5Price * 0.95) {
        suggestions.push({
          message: `E3 + ${effectiveSecCount} security add-ons kost €${fmt(e3Total)}/user. E5 (€${fmt(+e5Price.toFixed(2))}) bevat dit alles + Teams Phone + Power BI.`,
          action: "Overweeg E5 →",
          targetTab: "E5",
          savings: `Bespaar €${fmt(+(e3Total - e5Price).toFixed(2))}/user/mnd`,
        });
      }
    }

    if (!result.items.some((i) => i.id === "cop_e") && users >= 5) {
      suggestions.push({
        message: "Copilot AI is beschikbaar voor E3 — versnelt productiviteit met 30-50%.",
        action: "Voeg Copilot toe",
        targetTab: "E3",
      });
    }
  }

  if (plan === "E5" && !result.items.some((i) => i.id === "cop_e") && users >= 1) {
    suggestions.push({
      message: "Met E5 heb je de beste basis — voeg Copilot toe voor AI-productiviteit.",
      action: "Voeg Copilot toe",
      targetTab: "E5",
    });
  }

  return suggestions;
}

const UpsellBanner: React.FC<UpsellBannerProps> = ({ currentPlan, result, surcharge, isCharity, onSwitchTab }) => {
  const { theme, isDark } = useTheme();
  const upsells = getUpsells(currentPlan, result, surcharge, isCharity);

  if (upsells.length === 0) return null;

  return (
    <div className="space-y-2">
      {upsells.map((u, i) => (
        <div
          key={i}
          className="flex items-start gap-3 p-3 rounded-xl"
          style={{
            background: isDark ? "rgba(139,111,176,0.06)" : "rgba(139,111,176,0.03)",
            border: "1px solid rgba(139,111,176,0.12)",
          }}
        >
          <Sparkles size={14} className="shrink-0 mt-0.5" style={{ color: "#8B6FB0" }} />
          <div className="flex-1 min-w-0">
            <p className="text-xs" style={{ color: theme.textMuted }}>{u.message}</p>
            {u.savings && (
              <span className="text-[10px] font-bold" style={{ color: "#5A9E6F" }}>{u.savings}</span>
            )}
          </div>
          <button
            onClick={() => onSwitchTab(u.targetTab)}
            className="shrink-0 flex items-center gap-1 text-[11px] font-semibold rounded-full transition-all hover:scale-105"
            style={{
              padding: "4px 12px",
              background: isDark ? "rgba(139,111,176,0.15)" : "rgba(139,111,176,0.08)",
              color: "#8B6FB0",
              border: "1px solid rgba(139,111,176,0.2)",
            }}
          >
            {u.action} <ArrowUpRight size={10} />
          </button>
        </div>
      ))}
    </div>
  );
};

export default UpsellBanner;
