import React, { useState, useEffect } from "react";
import {
  Search, Layers, RotateCcw,
  Shield, Phone, Lock, Cpu, Monitor, Database, Brain,
  Zap, BarChart3,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { PlanKey, PlanResult, ValidationError, M365Product, CAT } from "../types";
import { PLANS, PLAN_COLORS, CAT_COLORS, CATEGORIES } from "../constants/plans";
import { PRODUCTS } from "../constants/products";
import { fmt } from "../utils/format";
import Glass from "./ui/Glass";
import ProductRow from "./ProductRow";
import PlanSidebar from "./PlanSidebar";
import SmartSuggestions from "./SmartSuggestions";
import MobileTotalBar from "./MobileTotalBar";
import type { LucideIcon } from "lucide-react";

const CAT_ICONS: Record<string, LucideIcon> = {
  [CAT.BASIS]: Layers,
  [CAT.PROD]: Brain,
  [CAT.TEL]: Phone,
  [CAT.SEC]: Shield,
  [CAT.COMP]: Lock,
  [CAT.COMB]: Cpu,
  [CAT.END]: Monitor,
  [CAT.STOR]: Database,
  [CAT.PWR]: Zap,
  [CAT.DYN]: BarChart3,
};

interface PlanTabProps {
  tab: PlanKey;
  result: PlanResult;
  quantities: Record<string, number>;
  setQty: (plan: PlanKey, productId: string, val: number) => void;
  surcharge: number;
  isCharity: boolean;
  margin: number;
  beheer: number;
  setBeheer: (val: number) => void;
  onboarding: number;
  setOnboarding: (val: number) => void;
  onResetPlan: () => void;
  search: string;
  setSearch: (s: string) => void;
  mobileSearch: boolean;
  validations: ValidationError[];
  onSwitchTab: (tab: string) => void;
}

const PlanTab: React.FC<PlanTabProps> = ({
  tab, result, quantities, setQty, surcharge, isCharity,
  margin, beheer, setBeheer, onboarding, setOnboarding,
  search, setSearch, mobileSearch, validations, onResetPlan,
  onSwitchTab,
}) => {
  const { theme, isDark } = useTheme();
  const planColor = PLAN_COLORS[tab];
  // Auto-open categories with active products + always Basislicenties
  const [openCats, setOpenCats] = useState<Set<string>>(new Set([CATEGORIES[0]]));
  // Full reset on tab change
  useEffect(() => {
    const activeCats = new Set([CATEGORIES[0]]);
    CATEGORIES.forEach((cat) => {
      const catProds = PRODUCTS.filter((p) => p.cat === cat);
      if (catProds.some((p) => (quantities[p.id] || 0) > 0)) activeCats.add(cat);
    });
    setOpenCats(activeCats);
  }, [tab]); // eslint-disable-line react-hooks/exhaustive-deps
  // Auto-expand (but never collapse) when a product is added in a closed category
  useEffect(() => {
    setOpenCats((prev) => {
      let changed = false;
      const next = new Set(prev);
      CATEGORIES.forEach((cat) => {
        if (next.has(cat)) return;
        const catProds = PRODUCTS.filter((p) => p.cat === cat);
        if (catProds.some((p) => (quantities[p.id] || 0) > 0)) { next.add(cat); changed = true; }
      });
      return changed ? next : prev;
    });
  }, [quantities]);
  const toggleCat = (cat: string) => setOpenCats((prev) => {
    const next = new Set(prev);
    if (next.has(cat)) next.delete(cat); else next.add(cat);
    return next;
  });

  const filteredProducts = (cat: string): M365Product[] => {
    let p = PRODUCTS.filter((pr) => pr.cat === cat);
    if (search) p = p.filter((pr) => pr.name.toLowerCase().includes(search.toLowerCase()));
    return p.filter((pr) => {
      const priceSet = isCharity && pr.charityPrices ? pr.charityPrices : pr.prices;
      return priceSet[tab] !== undefined || pr.included?.[tab];
    });
  };

  return (
    <>
      <div className="lg:col-span-8 space-y-6">
        {/* Mobile search */}
        {mobileSearch && (
          <div className="sm:hidden card-enter">
            <Glass className="p-3">
              <div className="flex items-center gap-2">
                <Search size={15} style={{ color: theme.textSoft }} />
                <input type="text" placeholder="Zoek product..." value={search} onChange={(e) => setSearch(e.target.value)} className="flex-1 bg-transparent outline-none text-sm" style={{ color: theme.text }} autoFocus />
                {search && <>
                  <span className="text-[10px] tabular-nums" style={{ color: theme.textFaint }}>
                    {PRODUCTS.filter(p => p.name.toLowerCase().includes(search.toLowerCase())).length} resultaten
                  </span>
                  <button onClick={() => setSearch("")} className="text-xs" style={{ color: theme.textFaint }}>✕</button>
                </>}
              </div>
            </Glass>
          </div>
        )}

        {/* Plan header — modern */}
        <Glass className="p-4 sm:p-5 mb-4" style={{ borderTop: `3px solid ${planColor}` }}>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{
                background: `linear-gradient(135deg, ${planColor}, ${planColor}cc)`,
                boxShadow: `0 4px 14px ${planColor}30`,
              }}>
                <Layers size={18} color="white" strokeWidth={2} />
              </div>
              <div>
                <h2 className="text-lg font-bold tracking-tight" style={{ color: theme.text }}>{PLANS[tab]}</h2>
                {result.users > 0 ? (
                  <div className="flex items-center gap-2 text-xs" style={{ color: theme.textSoft }}>
                    <span className="font-medium">{result.users} users</span>
                    <span style={{ color: theme.textFaint }}>·</span>
                    <span className="font-semibold tabular-nums" style={{ color: planColor }}>€{fmt(result.totalMnd)}/mnd</span>
                    {isCharity && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded" style={{ background: "rgba(184,87,138,0.08)", color: "#B8578A" }}>Nonprofit</span>
                    )}
                  </div>
                ) : (
                  <span className="text-[11px]" style={{ color: theme.textFaint }}>Voeg producten toe om te beginnen</span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {result.items.length > 0 && (
                <button onClick={() => { if (window.confirm(`Weet je zeker dat je alle ${PLANS[tab]} data wilt wissen?`)) onResetPlan(); }}
                  className="p-2 rounded-lg transition-all hover:scale-110 active:scale-95"
                  style={{ color: theme.textFaint }}
                  title={`${PLANS[tab]} data wissen`}>
                  <RotateCcw size={14} />
                </button>
              )}
              <button onClick={() => onSwitchTab("ALL")}
                className="px-4 py-2 rounded-xl text-[11px] font-bold transition-all hover:scale-105 active:scale-95"
                style={{
                  background: `linear-gradient(135deg, ${planColor}, ${planColor}cc)`,
                  color: "white",
                  boxShadow: `0 3px 12px ${planColor}25`,
                }}>
                Overzicht →
              </button>
            </div>
          </div>

          {/* Quick user count — integrated */}
          {(() => {
            const baseId = tab === "BP" ? "bp" : tab === "E3" ? "e3" : "e5";
            const baseQty = quantities[baseId] || 0;
            const f3Qty = quantities["f3"] || 0;
            const baseProd = PRODUCTS.find(p => p.id === baseId);
            const basePrice = (isCharity ? (baseProd?.charityPrices?.[tab] ?? baseProd?.prices[tab]) : baseProd?.prices[tab]) ?? 0;
            return (
              <div className="mt-3 pt-3 space-y-2" style={{ borderTop: `1px solid ${theme.rowBorder}` }}>
                {/* Base users */}
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-medium w-28 shrink-0" style={{ color: theme.textSoft }}>
                    {tab === "BP" ? "Business Premium" : PLANS[tab]}
                  </span>
                  <input type="number" min="0" max={tab === "BP" ? 300 : 9999} value={baseQty || ""} placeholder="0"
                    autoFocus={baseQty === 0}
                    className="w-16 text-center text-sm font-bold py-1 rounded-lg"
                    style={{ background: theme.inputBg, border: `1.5px solid ${baseQty > 0 ? `${planColor}40` : theme.inputBorder}`, color: theme.text }}
                    onChange={(e) => setQty(tab, baseId, Math.max(0, parseInt(e.target.value) || 0))} />
                  <span className="text-[10px]" style={{ color: theme.textFaint }}>users</span>
                  {baseQty > 0 && <span className="text-[10px] font-semibold ml-auto tabular-nums" style={{ color: theme.text }}>€{fmt(+(basePrice * surcharge * baseQty).toFixed(2))}/mnd</span>}
                </div>
                {/* Frontline F3 — inline */}
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-medium w-28 shrink-0" style={{ color: theme.textFaint }}>Frontline (F3)</span>
                  <input type="number" min="0" max={tab === "BP" ? 300 : 9999} value={f3Qty || ""} placeholder="0"
                    className="w-16 text-center text-xs py-1 rounded-lg"
                    style={{ background: theme.inputBg, border: `1px solid ${theme.inputBorder}`, color: theme.text }}
                    onChange={(e) => setQty(tab, "f3", Math.max(0, parseInt(e.target.value) || 0))} />
                  <span className="text-[10px]" style={{ color: theme.textFaint }}>users</span>
                  {f3Qty > 0 && (() => {
                    const f3Prod = PRODUCTS.find(p => p.id === "f3");
                    const f3Price = ((isCharity ? (f3Prod?.charityPrices?.[tab] ?? f3Prod?.prices[tab]) : f3Prod?.prices[tab]) ?? 0) * surcharge;
                    return <span className="text-[10px] font-medium ml-auto tabular-nums" style={{ color: theme.textSoft }}>€{fmt(+(f3Price * f3Qty).toFixed(2))}/mnd</span>;
                  })()}
                </div>
                {/* Total users indicator */}
                {result.users > 0 && (
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] font-semibold tabular-nums" style={{ color: planColor }}>
                      {result.users} users · €{fmt(result.totalMnd)}/mnd
                    </span>
                    {result.markup > 0 && (
                      <span className="text-[9px] font-medium px-1.5 py-0.5 rounded" style={{ background: "rgba(90,158,111,0.06)", color: "#5A9E6F" }}>
                        marge: €{fmt(result.markup)}/mnd
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })()}

          {/* Quick-add suggestions when users selected but no add-ons */}
          {result.users > 0 && result.items.length <= 2 && (() => {
            const quickAdds = tab === "BP"
              ? [{ id: "cop_b", label: "Copilot" }, { id: "def_s", label: "Defender" }, { id: "tp", label: "Teams Phone" }]
              : tab === "E3"
              ? [{ id: "cop_e", label: "Copilot" }, { id: "def_s", label: "Defender" }, { id: "tp", label: "Teams Phone" }, { id: "pbi", label: "Power BI" }]
              : [{ id: "cop_e", label: "Copilot" }, { id: "cd", label: "Calling Plan" }];
            const available = quickAdds.filter(qa => !(quantities[qa.id] > 0));
            if (available.length === 0) return null;
            return (
              <div className="flex items-center gap-1.5 mt-3 pt-3 flex-wrap" style={{ borderTop: `1px solid ${theme.rowBorder}` }}>
                <span className="text-[10px]" style={{ color: theme.textFaint }}>Snel toevoegen:</span>
                {available.map(qa => {
                  const prod = PRODUCTS.find(p => p.id === qa.id);
                  const price = prod ? ((isCharity && prod.charityPrices?.[tab] !== undefined ? prod.charityPrices[tab] : prod.prices[tab]) ?? 0) * surcharge : 0;
                  return (
                    <button key={qa.id} onClick={() => setQty(tab, qa.id, result.users)}
                      className="text-[10px] font-medium px-2 py-1 rounded-lg transition-all hover:scale-105"
                      style={{ color: planColor, background: `${planColor}08`, border: `1px solid ${planColor}15` }}>
                      + {qa.label} {price > 0 && <span className="opacity-60 ml-0.5">€{fmt(+price.toFixed(2))}</span>}
                    </button>
                  );
                })}
              </div>
            );
          })()}
        </Glass>

        {/* E3→E5 upgrade tip when security add-ons make it more expensive */}
        {tab === "E3" && (() => {
          const secIds = ["def_s", "entra_p2", "def_ep", "def_o365", "def_id", "def_ca", "purv_s"];
          const secCount = secIds.filter(id => (quantities[id] || 0) > 0).length;
          const secCost = secIds.reduce((sum, id) => {
            const qty = quantities[id] || 0;
            if (qty <= 0) return sum;
            const prod = PRODUCTS.find(p => p.id === id);
            if (!prod) return sum;
            const price = (isCharity && prod.charityPrices?.E3 !== undefined ? prod.charityPrices.E3 : prod.prices.E3) ?? 0;
            return sum + price * surcharge * qty;
          }, 0);
          const e3Base = (quantities["e3"] || 0);
          const e5Prod = PRODUCTS.find(p => p.id === "e5");
          const e3Prod = PRODUCTS.find(p => p.id === "e3");
          const e5Price = ((isCharity ? (e5Prod?.charityPrices?.E5 ?? e5Prod?.prices.E5) : e5Prod?.prices.E5) ?? 0) * surcharge;
          const e3Price = ((isCharity ? (e3Prod?.charityPrices?.E3 ?? e3Prod?.prices.E3) : e3Prod?.prices.E3) ?? 0) * surcharge;
          const perUserDiff = e3Base > 0 ? +((e3Price + secCost / e3Base) - e5Price).toFixed(2) : 0;
          if (secCount >= 2 && perUserDiff > 0 && e3Base > 0) return (
            <div className="mb-3 p-3 rounded-xl flex items-start gap-2.5 card-enter" style={{
              background: isDark ? "rgba(90,158,111,0.06)" : "rgba(90,158,111,0.04)",
              border: "1px solid rgba(90,158,111,0.12)",
            }}>
              <span className="text-sm mt-0.5">💡</span>
              <div className="flex-1">
                <p className="text-[11px] font-semibold" style={{ color: "#5A9E6F" }}>
                  E5 is €{fmt(perUserDiff)}/user goedkoper dan E3 + {secCount} security add-ons
                </p>
                <p className="text-[10px] mt-0.5" style={{ color: theme.textFaint }}>
                  E5 bevat Defender, Purview, Teams Phone en Power BI Pro inbegrepen.
                </p>
              </div>
              <button onClick={() => onSwitchTab("E5")} className="text-[10px] font-semibold px-2.5 py-1 rounded-lg shrink-0 transition-all hover:scale-105"
                style={{ color: "#5A9E6F", background: "rgba(90,158,111,0.1)", border: "1px solid rgba(90,158,111,0.15)" }}>
                Bekijk E5 →
              </button>
            </div>
          );
          return null;
        })()}

        {/* Product categories */}
        {(() => {
          const allProds = CATEGORIES.map((cat) => filteredProducts(cat));
          const hasAny = allProds.some((p) => p.length > 0);

          if (!hasAny && search) {
            return (
              <Glass className="p-10 text-center card-enter">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)" }}>
                  <Search size={20} style={{ color: theme.textFaint }} />
                </div>
                <p className="text-sm font-semibold mb-1" style={{ color: theme.textMuted }}>Geen resultaten voor "{search}"</p>
                <p className="text-xs mb-3" style={{ color: theme.textFaint }}>Probeer: Copilot, Defender, Teams, Power BI, Visio</p>
                <button onClick={() => setSearch("")} className="text-[11px] font-semibold px-4 py-1.5 rounded-lg transition-all hover:scale-105" style={{ color: "#4A7FBF", background: "rgba(74,127,191,0.06)", border: "1px solid rgba(74,127,191,0.12)" }}>
                  Wis zoekopdracht
                </button>
              </Glass>
            );
          }

          return CATEGORIES.map((cat, ci) => {
            const prods = allProds[ci];
            if (!prods.length) return null;
            const CatIcon = CAT_ICONS[cat] || Layers;
            const catColor = CAT_COLORS[cat];
            const ac = prods.filter((p) => (quantities[p.id] || 0) > 0 || p.included?.[tab]).length;
            // Category subtotal
            const catTotal = prods.reduce((sum, p) => {
              const qty = quantities[p.id] || 0;
              if (qty <= 0) return sum;
              const priceSet = isCharity && p.charityPrices ? p.charityPrices : p.prices;
              const price = priceSet[tab] ?? 0;
              return sum + price * surcharge * qty;
            }, 0);

            return (
              <div key={cat} className="card-enter" style={{ animationDelay: `${ci * 0.08}s` }}>
                <Glass className="overflow-hidden">
                  {/* Category header — clickable to toggle */}
                  <button
                    onClick={() => toggleCat(cat)}
                    className="w-full flex items-center justify-between p-4 sm:p-5 text-left transition-all duration-200 print-keep group"
                    style={{ borderBottom: (openCats.has(cat) || ac > 0) ? `1px solid ${theme.rowBorder}` : "none" }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200" style={{
                        background: ac > 0 ? `linear-gradient(135deg, ${catColor}, ${catColor}cc)` : `${catColor}0c`,
                        color: ac > 0 ? "white" : catColor,
                        boxShadow: ac > 0 ? `0 3px 10px ${catColor}25` : "none",
                      }}>
                        <CatIcon size={15} strokeWidth={ac > 0 ? 2 : 1.5} />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold" style={{ color: theme.text }}>{cat}</h3>
                        <p className="text-[10px]" style={{ color: theme.textSoft }}>
                          {ac > 0 ? `${ac} van ${prods.length} actief` : `${prods.length} beschikbaar`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {catTotal > 0 && (
                        <span className="text-[10px] font-bold tabular-nums" style={{ color: catColor }}>
                          €{fmt(+catTotal.toFixed(2))}
                        </span>
                      )}
                      {ac > 0 && (
                        <span className="text-[10px] font-bold rounded-full" style={{ padding: "2px 7px", background: catColor, color: "white", boxShadow: `0 1px 4px ${catColor}30` }}>
                          {ac}
                        </span>
                      )}
                      <div className="w-5 h-5 rounded-md flex items-center justify-center" style={{ background: isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)" }}>
                        <span className="text-[10px]" style={{ color: theme.textFaint }}>{openCats.has(cat) ? "▾" : "▸"}</span>
                      </div>
                    </div>
                  </button>
                  {/* Products — collapsible */}
                  {(openCats.has(cat) || ac > 0) && (
                    <div className="px-3 sm:px-4 pb-3 fade-in">
                      {prods.map((p) => (
                        <ProductRow key={p.id} product={p} planKey={tab} qty={quantities[p.id] || 0} setQty={setQty} surcharge={surcharge} isCharity={isCharity} />
                      ))}
                    </div>
                  )}
                </Glass>
              </div>
            );
          });
        })()}

        {/* Smart Suggestions */}
        <SmartSuggestions
          plan={tab}
          quantities={quantities}
          surcharge={surcharge}
          isCharity={isCharity}
          onAddProduct={(productId) => {
            const baseCount = tab === "BP"
              ? (quantities["bp"] || 0) + (quantities["bs"] || 0) + (quantities["bb"] || 0)
              : tab === "E3" ? (quantities["e3"] || 0) : (quantities["e5"] || 0);
            setQty(tab, productId, Math.max(baseCount, 1));
          }}
          onRemoveProduct={(productId) => setQty(tab, productId, 0)}
        />

        {/* Bottom navigation */}
        <Glass className="p-3 mt-2">
          <div className="flex items-center justify-between">
            <button
              onClick={() => {
                const prev = tab === "E5" ? "E3" : tab === "E3" ? "BP" : "CLIENT";
                onSwitchTab(prev);
              }}
              className="flex items-center gap-1.5 text-[11px] font-medium px-3 py-1.5 rounded-lg transition-all hover:scale-105 active:scale-95"
              style={{ color: theme.textSoft }}
            >
              ← {tab === "E5" ? "E3" : tab === "E3" ? "Business" : "Klant"}
            </button>
            <button
              onClick={() => {
                const next = tab === "BP" ? "E3" : tab === "E3" ? "E5" : "ALL";
                onSwitchTab(next);
              }}
              className="flex items-center gap-1.5 text-[11px] font-semibold px-4 py-2 rounded-xl transition-all hover:scale-105 active:scale-95"
              style={{
                background: `linear-gradient(135deg, ${planColor}, ${planColor}cc)`,
                color: "white",
                boxShadow: `0 2px 8px ${planColor}20`,
            }}
          >
            {tab === "E5" ? "Overzicht" : tab === "E3" ? "E5" : "E3"} →
          </button>
          </div>
        </Glass>

      </div>

      {/* Sidebar */}
      <PlanSidebar
        result={result}
        planColor={planColor}
        margin={margin}
        validations={validations}
        onGoToOverview={() => onSwitchTab("ALL")}
        onFixValidation={(plan, productId, qty) => setQty(plan, productId, qty)}
        beheer={beheer}
        setBeheer={setBeheer}
        onboarding={onboarding}
        setOnboarding={setOnboarding}
      />

      {/* Mobile sticky total bar */}
      <MobileTotalBar
        result={result}
        planColor={planColor}
        onNext={() => onSwitchTab("ALL")}
        nextLabel="Overzicht →"
        errorCount={validations.filter(v => v.severity === "error").length}
      />
    </>
  );
};

export default PlanTab;
