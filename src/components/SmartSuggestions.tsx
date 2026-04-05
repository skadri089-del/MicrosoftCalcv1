import React from "react";
import { Lightbulb, TrendingDown, ArrowRight, X, Sparkles } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { PlanKey } from "../types";
import { PRODUCTS } from "../constants/products";
import { getSuggestions, checkInclusions } from "../utils/dependencies";
import { fmt } from "../utils/format";
import Glass from "./ui/Glass";

interface SmartSuggestionsProps {
  plan: PlanKey;
  quantities: Record<string, number>;
  surcharge: number;
  isCharity: boolean;
  onAddProduct: (productId: string) => void;
  onRemoveProduct: (productId: string) => void;
}

const SmartSuggestions: React.FC<SmartSuggestionsProps> = ({
  plan, quantities, surcharge, isCharity, onAddProduct, onRemoveProduct,
}) => {
  const { theme, isDark } = useTheme();

  const suggestions = getSuggestions(plan, quantities);
  const inclusions = checkInclusions(plan, quantities, surcharge, isCharity);

  if (suggestions.length === 0 && inclusions.length === 0) return null;

  return (
    <Glass className="p-4 sm:p-5 card-enter" style={{ borderLeft: "3px solid #4A7FBF", borderRadius: 16 }}>
      <div className="flex items-center gap-2 mb-3">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "rgba(74,127,191,0.1)", color: "#4A7FBF" }}>
          <Sparkles size={13} strokeWidth={2} />
        </div>
        <div>
          <span className="text-[11px] font-bold" style={{ color: "#4A7FBF" }}>Slimme tips</span>
          <span className="text-[10px] ml-2" style={{ color: theme.textFaint }}>
            {inclusions.length > 0 ? `${inclusions.length} besparing` : ""}{inclusions.length > 0 && suggestions.length > 0 ? " · " : ""}{suggestions.length > 0 ? `${suggestions.length} suggestie` : ""}
          </span>
        </div>
      </div>

      <div className="space-y-2.5">
        {/* Savings */}
        {inclusions.map((inc) => {
          const product = PRODUCTS.find((p) => p.id === inc.productId);
          return (
            <div
              key={`inc_${inc.productId}`}
              className="p-3 rounded-xl"
              style={{
                background: isDark ? "rgba(90,158,111,0.06)" : "rgba(90,158,111,0.03)",
                border: "1px solid rgba(90,158,111,0.12)",
              }}
            >
              <div className="flex items-start gap-2.5">
                <div className="w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-0.5" style={{ background: "rgba(90,158,111,0.12)" }}>
                  <TrendingDown size={12} style={{ color: "#5A9E6F" }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-medium leading-relaxed" style={{ color: isDark ? "#8ABFA0" : "#3A6B50" }}>
                    {inc.message}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-[11px] font-bold tabular-nums" style={{ color: "#5A9E6F" }}>
                      Bespaar €{fmt(inc.savings)}/mnd
                    </span>
                    <button
                      onClick={() => onRemoveProduct(inc.productId)}
                      className="flex items-center gap-1 text-[10px] font-semibold rounded-lg transition-all hover:scale-105 active:scale-95"
                      style={{
                        padding: "3px 10px",
                        background: "rgba(90,158,111,0.12)",
                        color: "#5A9E6F",
                        border: "1px solid rgba(90,158,111,0.2)",
                      }}
                    >
                      <X size={9} /> Verwijder {product?.name}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Suggestions */}
        {suggestions.map((sug) => {
          const product = PRODUCTS.find((p) => p.id === sug.productId);
          if (!product) return null;
          const priceSet = isCharity && product.charityPrices ? product.charityPrices : product.prices;
          const price = priceSet[plan];
          if (price === undefined) return null;

          return (
            <div
              key={`sug_${sug.productId}`}
              className="p-3 rounded-xl"
              style={{
                background: isDark ? "rgba(74,127,191,0.04)" : "rgba(74,127,191,0.02)",
                border: `1px solid ${isDark ? "rgba(74,127,191,0.1)" : "rgba(74,127,191,0.06)"}`,
              }}
            >
              <div className="flex items-start gap-2.5">
                <div className="w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-0.5" style={{ background: "rgba(74,127,191,0.1)" }}>
                  <Lightbulb size={12} style={{ color: "#4A7FBF" }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-medium leading-relaxed" style={{ color: theme.textMuted }}>
                    {sug.reason}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-[10px] tabular-nums" style={{ color: theme.textFaint }}>
                      €{fmt(+(price * surcharge).toFixed(2))}/user/mnd
                    </span>
                    <button
                      onClick={() => onAddProduct(sug.productId)}
                      className="flex items-center gap-1 text-[10px] font-semibold rounded-lg transition-all hover:scale-105 active:scale-95"
                      style={{
                        padding: "3px 10px",
                        background: isDark ? "rgba(74,127,191,0.15)" : "rgba(74,127,191,0.08)",
                        color: "#4A7FBF",
                        border: "1px solid rgba(74,127,191,0.2)",
                      }}
                    >
                      <ArrowRight size={9} /> Voeg toe
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Glass>
  );
};

export default SmartSuggestions;
