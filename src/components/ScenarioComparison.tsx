import React, { useState, useMemo } from "react";
import {
  TrendingUp, CheckCircle2,
  Shield, Phone, Lock, BarChart3, Sparkles,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { PLAN_COLORS } from "../constants/plans";
import { PRODUCTS } from "../constants/products";
import { compareE3vsE5, getBreakEvenPoint } from "../utils/scenarios";
import { fmt } from "../utils/format";
import Glass from "./ui/Glass";

// Available E5 features that can be toggled
const TOGGLEABLE_FEATURES = [
  { id: "tp", name: "Teams Phone", icon: Phone, category: "Telefonie" },
  { id: "ac", name: "Audio Conferencing", icon: Phone, category: "Telefonie" },
  { id: "pbi", name: "Power BI Pro", icon: BarChart3, category: "Productiviteit" },
  { id: "def_s", name: "Defender Suite", icon: Shield, category: "Security" },
  { id: "entra_p2", name: "Entra ID P2", icon: Shield, category: "Security" },
  { id: "def_ep", name: "Defender Endpoint P2", icon: Shield, category: "Security" },
  { id: "def_o365", name: "Defender Office 365 P2", icon: Shield, category: "Security" },
  { id: "def_id", name: "Defender Identity", icon: Shield, category: "Security" },
  { id: "def_ca", name: "Defender Cloud Apps", icon: Shield, category: "Security" },
  { id: "purv_s", name: "Purview Suite", icon: Lock, category: "Compliance" },
];

interface ScenarioComparisonProps {
  userCount: number;
  surcharge: number;
  isCharity: boolean;
}

const ScenarioComparison: React.FC<ScenarioComparisonProps> = ({
  userCount, surcharge, isCharity,
}) => {
  const { theme, isDark } = useTheme();
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);

  const isDemo = userCount <= 0;
  const effectiveUsers = isDemo ? 50 : userCount;

  const { e3Scenario, e5Scenario, breakEven } = useMemo(
    () => compareE3vsE5(selectedFeatures, effectiveUsers, surcharge, isCharity),
    [selectedFeatures, effectiveUsers, surcharge, isCharity]
  );

  const breakEvenInfo = useMemo(
    () => getBreakEvenPoint(surcharge, isCharity),
    [surcharge, isCharity]
  );

  const toggleFeature = (id: string) => {
    setSelectedFeatures((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    );
  };

  const selectAll = () => setSelectedFeatures(TOGGLEABLE_FEATURES.map((f) => f.id));
  const selectNone = () => setSelectedFeatures([]);

  const e3Cheaper = breakEven.recommendation === "E3";
  const e5Cheaper = breakEven.recommendation === "E5";

  return (
    <Glass className="p-5 sm:p-6">
      {/* Quick BP vs E3 comparison */}
      {(() => {
        const bpProduct = PRODUCTS.find(p => p.id === "bp");
        const e3Product = PRODUCTS.find(p => p.id === "e3");
        const bpBase = isCharity ? (bpProduct?.charityPrices?.BP ?? bpProduct?.prices.BP ?? 0) : (bpProduct?.prices.BP ?? 0);
        const e3Base = isCharity ? (e3Product?.charityPrices?.E3 ?? e3Product?.prices.E3 ?? 0) : (e3Product?.prices.E3 ?? 0);
        const bpPrice = +(bpBase * surcharge).toFixed(2);
        const e3Price = +(e3Base * surcharge).toFixed(2);
        const diff = +(e3Price - bpPrice).toFixed(2);
        return (
          <div className="flex flex-col sm:flex-row gap-2 mb-5 p-3 rounded-xl" style={{ background: isDark ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.015)", border: `1px solid ${theme.rowBorder}` }}>
            <div className="flex-1 flex items-center justify-between p-2 rounded-lg" style={{ background: isDark ? "rgba(91,139,196,0.06)" : "rgba(91,139,196,0.03)", border: "1px solid rgba(91,139,196,0.1)" }}>
              <span className="text-xs font-semibold" style={{ color: "#5B8BC4" }}>Business Premium</span>
              <span className="text-xs font-bold tabular-nums" style={{ color: theme.text }}>€{fmt(bpPrice)}/user/mnd</span>
            </div>
            <div className="flex items-center justify-center text-[10px] font-bold" style={{ color: theme.textFaint }}>vs</div>
            <div className="flex-1 flex items-center justify-between p-2 rounded-lg" style={{ background: isDark ? "rgba(196,154,60,0.06)" : "rgba(196,154,60,0.03)", border: "1px solid rgba(196,154,60,0.1)" }}>
              <span className="text-xs font-semibold" style={{ color: "#C49A3C" }}>Enterprise E3</span>
              <span className="text-xs font-bold tabular-nums" style={{ color: theme.text }}>€{fmt(e3Price)}/user/mnd</span>
            </div>
            <div className="flex items-center text-[10px] sm:ml-2" style={{ color: theme.textFaint }}>
              E3 is €{fmt(diff)} duurder maar onbeperkt gebruikers + Intune + DLP
            </div>
          </div>
        );
      })()}

      <div className="flex items-center justify-between mb-5 pb-4" style={{ borderBottom: `1px solid ${theme.rowBorder}` }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(90,158,111,0.1)", border: "1px solid rgba(90,158,111,0.2)" }}>
            <Sparkles size={18} style={{ color: "#5A9E6F" }} />
          </div>
          <div>
            <h3 className="text-base font-bold" style={{ color: theme.text }}>E3 vs E5 Scenario-vergelijking</h3>
            <p className="text-xs" style={{ color: theme.textSoft }}>
              Selecteer welke features je nodig hebt — wij berekenen wat voordeliger is
              {isDemo && <span className="ml-1 font-medium" style={{ color: "#C49A3C" }}>(voorbeeld: 50 users)</span>}
            </p>
          </div>
        </div>
      </div>

      {/* Feature selector */}
      <div className="mb-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold uppercase" style={{ letterSpacing: "0.1em", color: theme.textSoft }}>
            Welke features heb je nodig? ({selectedFeatures.length}/{TOGGLEABLE_FEATURES.length})
          </span>
          <div className="flex gap-2">
            <button onClick={selectAll} className="text-xs font-medium" style={{ color: "#5B8BC4" }}>Alles</button>
            <span style={{ color: theme.textFaint }}>|</span>
            <button onClick={selectNone} className="text-xs font-medium" style={{ color: "#5B8BC4" }}>Niets</button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {TOGGLEABLE_FEATURES.map((feature) => {
            const selected = selectedFeatures.includes(feature.id);
            const Icon = feature.icon;
            return (
              <button
                key={feature.id}
                onClick={() => toggleFeature(feature.id)}
                className="flex items-center gap-2 p-2.5 rounded-xl text-left transition-all"
                style={{
                  background: selected
                    ? isDark ? "rgba(90,158,111,0.1)" : "rgba(90,158,111,0.06)"
                    : isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)",
                  border: `1px solid ${selected ? "rgba(90,158,111,0.3)" : theme.rowBorder}`,
                }}
              >
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                  style={{
                    background: selected ? "#5A9E6F" : theme.inputBg,
                    color: selected ? "white" : theme.textFaint,
                  }}
                >
                  {selected ? <CheckCircle2 size={14} /> : <Icon size={14} />}
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-semibold block truncate" style={{ color: theme.text }}>{feature.name}</span>
                  <span className="text-[10px]" style={{ color: theme.textFaint }}>{feature.category}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Comparison cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
        {/* E3 Card */}
        <div
          className="rounded-2xl p-5 transition-all"
          style={{
            background: e3Cheaper
              ? isDark ? "rgba(196,154,60,0.08)" : "rgba(196,154,60,0.04)"
              : isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)",
            border: `2px solid ${e3Cheaper ? PLAN_COLORS.E3 : theme.rowBorder}`,
          }}
        >
          {e3Cheaper && (
            <div className="text-[10px] font-bold uppercase mb-2" style={{ color: PLAN_COLORS.E3, letterSpacing: "0.1em" }}>
              ✦ Voordeligst
            </div>
          )}
          <div className="text-sm font-bold mb-1" style={{ color: PLAN_COLORS.E3 }}>Enterprise E3 + Add-ons</div>
          <div className="flex items-baseline gap-1 mb-3">
            <span className="text-2xl font-bold" style={{ color: theme.text, fontVariantNumeric: "tabular-nums" }}>€{fmt(e3Scenario.totalPerUser)}</span>
            <span className="text-xs" style={{ color: theme.textSoft }}>/user/mnd</span>
          </div>
          <div className="space-y-1 text-xs" style={{ color: theme.textSoft }}>
            <div className="flex justify-between"><span>Basis E3</span><span>€{fmt(e3Scenario.baseCost)}</span></div>
            <div className="flex justify-between"><span>Add-ons ({selectedFeatures.length}x)</span><span>€{fmt(e3Scenario.addonCost)}</span></div>
            <div className="flex justify-between font-semibold pt-1" style={{ borderTop: `1px solid ${theme.rowBorder}`, color: theme.text }}>
              <span>{effectiveUsers} users/mnd</span><span>€{fmt(e3Scenario.totalMonthly)}</span>
            </div>
            <div className="flex justify-between font-semibold"><span>Per jaar</span><span>€{fmt(e3Scenario.totalYearly)}</span></div>
          </div>
          {e3Scenario.missingFeatures.length > 0 && (
            <div className="mt-3 pt-3" style={{ borderTop: `1px solid ${theme.rowBorder}` }}>
              <span className="text-[10px] font-bold uppercase" style={{ color: "#C4635A" }}>Niet inbegrepen:</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {e3Scenario.missingFeatures.map((f) => (
                  <span key={f} className="text-[10px] rounded-md" style={{ padding: "1px 6px", background: "rgba(196,99,90,0.1)", color: isDark ? "#D4948E" : "#8B4A44" }}>{f}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* E5 Card */}
        <div
          className="rounded-2xl p-5 transition-all"
          style={{
            background: e5Cheaper
              ? isDark ? "rgba(90,158,111,0.08)" : "rgba(90,158,111,0.04)"
              : isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)",
            border: `2px solid ${e5Cheaper ? PLAN_COLORS.E5 : theme.rowBorder}`,
          }}
        >
          {e5Cheaper && (
            <div className="text-[10px] font-bold uppercase mb-2" style={{ color: PLAN_COLORS.E5, letterSpacing: "0.1em" }}>
              ✦ Voordeligst
            </div>
          )}
          <div className="text-sm font-bold mb-1" style={{ color: PLAN_COLORS.E5 }}>Enterprise E5 All-inclusive</div>
          <div className="flex items-baseline gap-1 mb-3">
            <span className="text-2xl font-bold" style={{ color: theme.text, fontVariantNumeric: "tabular-nums" }}>€{fmt(e5Scenario.totalPerUser)}</span>
            <span className="text-xs" style={{ color: theme.textSoft }}>/user/mnd</span>
          </div>
          <div className="space-y-1 text-xs" style={{ color: theme.textSoft }}>
            <div className="flex justify-between"><span>Basis E5 (alles inbegrepen)</span><span>€{fmt(e5Scenario.baseCost)}</span></div>
            <div className="flex justify-between"><span>Add-ons</span><span style={{ color: "#5A9E6F" }}>€0,00</span></div>
            <div className="flex justify-between font-semibold pt-1" style={{ borderTop: `1px solid ${theme.rowBorder}`, color: theme.text }}>
              <span>{effectiveUsers} users/mnd</span><span>€{fmt(e5Scenario.totalMonthly)}</span>
            </div>
            <div className="flex justify-between font-semibold"><span>Per jaar</span><span>€{fmt(e5Scenario.totalYearly)}</span></div>
          </div>
          <div className="mt-3 pt-3" style={{ borderTop: `1px solid ${theme.rowBorder}` }}>
            <span className="text-[10px] font-bold uppercase" style={{ color: "#5A9E6F" }}>Altijd inbegrepen:</span>
            <div className="flex flex-wrap gap-1 mt-1">
              {e5Scenario.includedFeatures.map((f) => (
                <span key={f} className="text-[10px] rounded-md" style={{ padding: "1px 6px", background: "rgba(90,158,111,0.1)", color: isDark ? "#8ABFA0" : "#3A6B50" }}>{f}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Break-even insight */}
      <div
        className="rounded-xl p-4 flex items-start gap-3"
        style={{
          background: isDark ? "rgba(91,139,196,0.08)" : "rgba(91,139,196,0.04)",
          border: "1px solid rgba(91,139,196,0.2)",
        }}
      >
        <TrendingUp size={18} className="shrink-0 mt-0.5" style={{ color: "#5B8BC4" }} />
        <div>
          <div className="text-sm font-semibold mb-1" style={{ color: theme.text }}>Break-even analyse</div>
          <p className="text-xs" style={{ color: theme.textSoft }}>{breakEven.message}</p>
          <p className="text-xs mt-1" style={{ color: theme.textFaint }}>
            E5 wordt goedkoper bij {breakEvenInfo.addonsNeeded} of meer security/compliance add-ons
            ({breakEvenInfo.featureNames.slice(0, 3).join(", ")}{breakEvenInfo.featureNames.length > 3 ? "..." : ""}).
          </p>
        </div>
      </div>
    </Glass>
  );
};

export default ScenarioComparison;
