import React, { useState } from "react";
import { TrendingUp, Zap, ChevronDown, ChevronUp, Receipt, ArrowRight } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { PlanKey, PlanResult, ValidationError } from "../types";
import { fmt } from "../utils/format";
import Glass from "./ui/Glass";
import ValidationPanel from "./ValidationPanel";

interface PlanSidebarProps {
  result: PlanResult;
  planColor: string;
  margin: number;
  validations: ValidationError[];
  onGoToOverview?: () => void;
  onFixValidation?: (plan: PlanKey, productId: string, qty: number) => void;
  beheer: number;
  setBeheer: (v: number) => void;
  onboarding: number;
  setOnboarding: (v: number) => void;
}

const PlanSidebar: React.FC<PlanSidebarProps> = ({
  result, planColor, margin, validations, onGoToOverview, onFixValidation,
  beheer, setBeheer, onboarding, setOnboarding,
}) => {
  const { theme, isDark } = useTheme();
  const [specOpen, setSpecOpen] = useState(false);
  const [showYearly, setShowYearly] = useState(false);

  return (
    <div className="lg:col-span-4">
      <div className="sticky top-8 space-y-3">
        {/* Total card — hero style */}
        <Glass className="overflow-hidden" style={{ borderRadius: 16 }}>
          {/* Gradient header */}
          <div className="p-5 pb-4" style={{
            background: `linear-gradient(135deg, ${planColor}${isDark ? "18" : "0c"}, ${planColor}${isDark ? "08" : "04"})`,
            borderBottom: `1px solid ${planColor}15`,
          }}>
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="text-[9px] uppercase font-bold tracking-widest" style={{ color: planColor }}>
                    {showYearly ? "Jaarlijks totaal" : "Maandelijks totaal"}
                  </div>
                  <button onClick={() => setShowYearly(!showYearly)}
                    className="text-[9px] font-medium px-1.5 py-0.5 rounded transition-all"
                    style={{ color: theme.textFaint, background: isDark ? "rgba(140,165,200,0.06)" : "rgba(100,125,160,0.05)" }}>
                    {showYearly ? "/ mnd" : "/ jaar"}
                  </button>
                </div>
                <div className="flex items-baseline gap-0.5">
                  <span className="text-sm font-light" style={{ color: planColor }}>€</span>
                  <span className="text-3xl font-extrabold tracking-tight" style={{ color: theme.text, fontVariantNumeric: "tabular-nums" }}>
                    {fmt(showYearly ? result.totalYr : result.totalMnd)}
                  </span>
                </div>
                {result.users > 0 ? (
                  <button
                    onClick={() => { navigator.clipboard?.writeText(`€${fmt(result.perUser)}/user/mnd`); }}
                    className="text-[11px] mt-1 transition-colors hover:underline cursor-copy"
                    style={{ color: theme.textSoft }}
                    title="Klik om per-user prijs te kopiëren"
                  >
                    {result.users} users · €{fmt(showYearly ? +(result.perUser * 12).toFixed(2) : result.perUser)}/user{showYearly ? "/jaar" : "/mnd"}
                  </button>
                ) : result.items.length > 0 ? (
                  <div className="text-[11px] mt-1" style={{ color: theme.textFaint }}>
                    {result.items.length} product{result.items.length !== 1 ? "en" : ""} (geen user-licenties)
                  </div>
                ) : null}
              </div>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{
                background: `linear-gradient(135deg, ${planColor}, ${planColor}cc)`,
                boxShadow: `0 4px 12px ${planColor}30`,
              }}>
                <TrendingUp size={16} color="white" strokeWidth={2} />
              </div>
            </div>
          </div>

          {/* Breakdown with visual bar */}
          {result.totalMnd > 0 && (
            <div className="px-5 py-3 space-y-2">
              {/* Visual cost bar */}
              <div className="flex rounded-full overflow-hidden h-1.5 mb-1" style={{ background: isDark ? "rgba(140,165,200,0.06)" : "rgba(100,125,160,0.06)" }}>
                {result.licTotal > 0 && <div style={{ width: `${(result.licTotal / result.totalMnd) * 100}%`, background: planColor, transition: "width 0.5s ease" }} />}
                {result.markup > 0 && <div style={{ width: `${(result.markup / result.totalMnd) * 100}%`, background: "#5A9E6F", transition: "width 0.5s ease" }} />}
                {result.beh > 0 && <div style={{ width: `${(result.beh / result.totalMnd) * 100}%`, background: isDark ? "rgba(140,165,200,0.3)" : "rgba(100,125,160,0.2)", transition: "width 0.5s ease" }} />}
              </div>
              {[
                { label: "Licenties", value: result.licTotal, color: planColor, dot: true },
                ...(result.markup > 0 ? [{ label: `Markup (${margin}%)`, value: result.markup, color: "#5A9E6F", dot: true }] : []),
                ...(result.beh > 0 ? [{ label: "Beheerkosten", value: result.beh, color: theme.textFaint, dot: true }] : []),
              ].map(({ label, value, color, dot }) => (
                <div key={label} className="flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-1.5">
                    {dot && <div className="w-1.5 h-1.5 rounded-full" style={{ background: color }} />}
                    <span style={{ color: theme.textSoft }}>{label}</span>
                  </div>
                  <span className="font-medium tabular-nums" style={{ color: theme.text }}>€{fmt(value)}</span>
                </div>
              ))}
              <div className="flex justify-between text-xs font-bold pt-2 mt-1" style={{ borderTop: `1px solid ${theme.rowBorder}` }}>
                <span style={{ color: theme.text }}>Per jaar</span>
                <span className="tabular-nums" style={{ color: theme.text }}>€{fmt(result.totalYr)}</span>
              </div>
              {result.onb > 0 && (
                <div className="flex justify-between text-xs font-semibold pt-1">
                  <span style={{ color: planColor }}>Eerste jaar</span>
                  <span className="tabular-nums" style={{ color: planColor }}>€{fmt(result.totalFirstYr)}</span>
                </div>
              )}
              {/* Top 3 kostenposten */}
              {result.items.length > 2 && (
                <div className="mt-2 pt-2" style={{ borderTop: `1px dashed ${theme.rowBorder}` }}>
                  <div className="text-[9px] font-bold uppercase tracking-wider mb-1.5" style={{ color: theme.textFaint }}>Grootste kostenposten</div>
                  {[...result.items].sort((a, b) => b.lt - a.lt).slice(0, 3).map((item) => (
                    <div key={item.id} className="flex justify-between text-[10px] py-0.5">
                      <span className="truncate mr-2" style={{ color: theme.textSoft }}>{item.name}</span>
                      <span className="tabular-nums shrink-0 font-medium" style={{ color: theme.text }}>€{fmt(item.lt)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {result.onb > 0 && (
            <div className="mx-5 mb-3 px-3 py-2 rounded-lg flex items-center justify-between" style={{
              background: isDark ? "rgba(196,154,60,0.06)" : "rgba(196,154,60,0.04)",
              border: "1px solid rgba(196,154,60,0.12)",
            }}>
              <div className="flex items-center gap-1.5">
                <Zap size={11} style={{ color: "#C49A3C" }} />
                <span className="text-[11px] font-medium" style={{ color: theme.textSoft }}>Onboarding</span>
              </div>
              <span className="text-xs font-bold" style={{ color: theme.text, fontVariantNumeric: "tabular-nums" }}>€{fmt(result.onb)}</span>
            </div>
          )}

          {/* CTA */}
          {result.users > 0 && onGoToOverview && (
            <div className="px-5 pb-4">
              <button onClick={onGoToOverview}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-[11px] font-bold transition-all hover:scale-[1.01] active:scale-[0.99]"
                style={{
                  background: `linear-gradient(135deg, ${planColor}, ${planColor}dd)`,
                  color: "white",
                  boxShadow: `0 3px 12px ${planColor}25`,
                }}>
                Offerte bekijken <ArrowRight size={12} />
              </button>
            </div>
          )}
        </Glass>

        {/* Validations */}
        <ValidationPanel validations={validations} hasItems={result.items.length > 0} onFix={onFixValidation} />

        {/* Beheer & Onboarding — only when users selected */}
        {result.users > 0 && (
          <Glass className="p-4" style={{ borderRadius: 16 }}>
            <div className="flex items-center gap-2 mb-3">
              <Receipt size={13} style={{ color: theme.textSoft }} />
              <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: theme.textSoft }}>MSP diensten</span>
            </div>
            <div className="space-y-2.5">
              {[
                { label: "Support & beheer", sub: "Support, monitoring, administratie", unit: "per user/mnd", val: beheer, setter: setBeheer, step: "0.50" },
                { label: "Migratie & setup", sub: "Tenant inrichting, onboarding, datamigratie", unit: "eenmalig", val: onboarding, setter: setOnboarding, step: "100" },
              ].map(({ label, sub, val, setter, step }) => (
                <div key={label} className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-medium" style={{ color: theme.text }}>{label}</div>
                    <div className="text-[9px]" style={{ color: theme.textFaint }}>{sub}</div>
                  </div>
                  <div className="flex items-center">
                    <span className="text-[10px] mr-1" style={{ color: theme.textFaint }}>€</span>
                    <input type="number" min="0" step={step} value={val || ""} placeholder="0"
                      onChange={(e) => setter(parseFloat(e.target.value) || 0)}
                      className="w-20 text-right text-xs py-1.5 px-2 rounded-lg transition-all"
                      style={{ background: theme.inputBg, border: `1px solid ${theme.inputBorder}`, color: theme.text }} />
                  </div>
                </div>
              ))}
            </div>
          </Glass>
        )}

        {/* Specification — collapsible */}
        {result.items.length > 0 && (
          <div className="rounded-xl overflow-hidden" style={{ background: isDark ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.01)", border: `1px solid ${theme.rowBorder}` }}>
            <button onClick={() => setSpecOpen(!specOpen)}
              className="w-full flex items-center justify-between px-3 py-2.5 text-xs font-semibold print-keep"
              style={{ color: theme.textSoft }}>
              <span>{result.items.length} producten geselecteerd</span>
              {specOpen ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            </button>
            {specOpen && (
              <div className="px-2 pb-2 space-y-0.5">
                {result.items.map((item) => (
                  <div key={item.id} className="flex justify-between items-center px-2 py-1 text-[11px]">
                    <div className="flex items-center gap-1" style={{ minWidth: 0 }}>
                      <span className="font-bold shrink-0" style={{ color: theme.qtyBadgeColor }}>{item.qty}x</span>
                      <span className="truncate" style={{ color: theme.textMuted }}>{item.name}</span>
                    </div>
                    <span className="font-semibold whitespace-nowrap ml-2" style={{ color: theme.text, fontVariantNumeric: "tabular-nums" }}>€{fmt(item.lt)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PlanSidebar;
