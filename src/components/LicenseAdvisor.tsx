import React, { useState, useMemo, useCallback } from "react";
import {
  Plus, X, AlertTriangle, Lightbulb,
  ArrowRight, ShieldCheck,
  TrendingDown, Building2, Shield, Users,
  ArrowUpRight, Trash2, Check, RotateCcw,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { PlanKey, CurrentLicense, AdvisorResult } from "../types";
import { PRODUCTS } from "../constants/products";
import { analyzeLicenses } from "../utils/optimizer";
import { fmt } from "../utils/format";
import Glass from "./ui/Glass";
import ProductSelect from "./ui/ProductSelect";

interface LicenseAdvisorProps {
  surcharge: number;
  isCharity: boolean;
  onApplyToCalculator: (quantities: Record<PlanKey, Record<string, number>>) => void;
  onGoBack?: () => void;
}

const LICENSABLE = PRODUCTS.filter((p) => !p.isPerTenant);
const GROUPED: { label: string; products: typeof LICENSABLE }[] = [];
const seenCats = new Set<string>();
for (const p of LICENSABLE) {
  if (!seenCats.has(p.cat)) {
    seenCats.add(p.cat);
    GROUPED.push({ label: p.cat, products: LICENSABLE.filter((x) => x.cat === p.cat) });
  }
}

const PRESETS = [
  { label: "Demo klant (HOICT)", desc: "105× BP, 188× O365 E3, 44× PBI, 14× Copilot", icon: Building2, color: "#4A7FBF", licenses: [
    { productId: "bp", productName: "Microsoft 365 Business Premium", quantity: 105, currentCost: 16.04 },
    { productId: "bs", productName: "Microsoft 365 Business Standard", quantity: 17, currentCost: 9.07 },
    { productId: "bb", productName: "Microsoft 365 Business Basic", quantity: 1, currentCost: 4.37 },
    { productId: "o365_e3", productName: "Office 365 E3", quantity: 188, currentCost: 19.49 },
    { productId: "cop_b", productName: "Copilot for M365 (Business)", quantity: 3, currentCost: 17.20 },
    { productId: "pbi", productName: "Power BI Pro", quantity: 44, currentCost: 10.16 },
    { productId: "exo_p1", productName: "Exchange Online Plan 1", quantity: 8, currentCost: 2.94 },
    { productId: "visio", productName: "Visio Plan 2", quantity: 5, currentCost: 10.92 },
    { productId: "proj", productName: "Project Plan 3", quantity: 1, currentCost: 21.84 },
    { productId: "tp", productName: "Teams Phone Standard", quantity: 1, currentCost: 7.31 },
    { productId: "ac", productName: "Audio Conferencing", quantity: 2, currentCost: 2.31 },
  ]},
  { label: "Klein kantoor", desc: "15× E3, 5× Frontline", icon: Shield, color: "#5A9E6F", licenses: [
    { productId: "e3", productName: "Microsoft 365 E3", quantity: 15, currentCost: 38.00 },
    { productId: "f3", productName: "Microsoft 365 F3 (Frontline)", quantity: 5, currentCost: 10.00 },
  ]},
  { label: "Enterprise mix", desc: "50× E5, 20× F3, 30× Copilot", icon: Users, color: "#8B6FB0", licenses: [
    { productId: "e5", productName: "Microsoft 365 E5", quantity: 50, currentCost: 58.00 },
    { productId: "f3", productName: "Microsoft 365 F3 (Frontline)", quantity: 20, currentCost: 10.00 },
    { productId: "cop_e", productName: "Copilot for M365 (Enterprise)", quantity: 30, currentCost: 30.00 },
  ]},
];

const LicenseAdvisor: React.FC<LicenseAdvisorProps> = ({ surcharge, isCharity, onApplyToCalculator, onGoBack }) => {
  const { theme, isDark } = useTheme();
  const [licenses, setLicenses] = useState<CurrentLicense[]>(() => {
    try { const s = localStorage.getItem("m365_advisor_licenses"); return s ? JSON.parse(s) : []; } catch { return []; }
  });

  // Persist advisor licenses to localStorage
  React.useEffect(() => {
    try { localStorage.setItem("m365_advisor_licenses", JSON.stringify(licenses)); } catch { /* ignore */ }
  }, [licenses]);

  const result = useMemo<AdvisorResult | null>(() => {
    const filled = licenses.filter((l) => l.productId && l.quantity > 0);
    return filled.length === 0 ? null : analyzeLicenses(filled, surcharge, isCharity);
  }, [licenses, surcharge, isCharity]);

  const usedIds = useMemo(() => new Set(licenses.map((l) => l.productId).filter(Boolean)), [licenses]);
  const totalCurrent = licenses.reduce((s, l) => s + l.currentCost * l.quantity, 0);
  const warnings = result?.advices.filter((a) => a.type === "warning") ?? [];
  const infos = result?.advices.filter((a) => a.type === "info") ?? [];

  const addRow = useCallback(() => { setLicenses((p) => [...p, { productId: "", productName: "", quantity: 1, currentCost: 0 }]); }, []);
  const removeRow = useCallback((i: number) => { setLicenses((p) => p.filter((_, idx) => idx !== i)); }, []);
  const updateRow = useCallback((i: number, patch: Partial<CurrentLicense>) => { setLicenses((p) => p.map((l, idx) => idx === i ? { ...l, ...patch } : l)); }, []);
  const selectProduct = useCallback((i: number, id: string) => {
    const product = PRODUCTS.find((p) => p.id === id);
    if (!product) return;
    const charityPrices = isCharity && product.charityPrices ? product.charityPrices : null;
    const regularPrices = product.prices;
    // Pick the first available plan price (E3 preferred, then E5, then BP), with charity fallback to regular
    const planPrice = (charityPrices?.E3 ?? charityPrices?.E5 ?? charityPrices?.BP) !== undefined
      ? (charityPrices?.E3 ?? charityPrices?.E5 ?? charityPrices?.BP ?? 0)
      : (regularPrices.E3 ?? regularPrices.E5 ?? regularPrices.BP ?? 0);
    updateRow(i, { productId: product.id, productName: product.name, currentCost: +(planPrice * surcharge).toFixed(2) });
  }, [isCharity, surcharge, updateRow]);
  const handleApply = useCallback(() => { if (result) { onApplyToCalculator(result.suggestedQuantities); } }, [result, onApplyToCalculator]);
  const clearAll = useCallback(() => { setLicenses([]); }, []);

  return (
    <div className="space-y-5">

      {/* ════ INVOER ════ */}
      <Glass className="p-5 sm:p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{
            background: "linear-gradient(135deg, rgba(74,127,191,0.12), rgba(90,158,111,0.08))",
            border: "1px solid rgba(74,127,191,0.15)",
          }}>
            <Lightbulb size={18} style={{ color: "#4A7FBF" }} />
          </div>
          <div>
            <h2 className="text-lg font-bold" style={{ color: theme.text }}>Licentie-advies</h2>
            <p className="text-[12px]" style={{ color: theme.textSoft }}>
              Voer de huidige licenties van de klant in en ontvang direct besparingsadvies
            </p>
          </div>
        </div>

        {/* How it works — compact */}
        {licenses.length === 0 && (
          <div className="flex gap-4 mb-4 text-[10px]" style={{ color: theme.textFaint }}>
            <div className="flex items-center gap-1.5"><span className="w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-bold" style={{ background: "rgba(74,127,191,0.1)", color: "#4A7FBF" }}>1</span> Licenties invoeren</div>
            <div className="flex items-center gap-1.5"><span className="w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-bold" style={{ background: "rgba(74,127,191,0.1)", color: "#4A7FBF" }}>2</span> Besparingen bekijken</div>
            <div className="flex items-center gap-1.5"><span className="w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-bold" style={{ background: "rgba(74,127,191,0.1)", color: "#4A7FBF" }}>3</span> Advies overnemen</div>
          </div>
        )}

        {/* ── Empty: presets ── */}
        {licenses.length === 0 && (
          <div className="py-6">
            <p className="text-sm text-center mb-5" style={{ color: theme.textSoft }}>
              Kies een startpunt of voer licenties handmatig in
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-5">
              {PRESETS.map((pr) => {
                const PresetIcon = pr.icon;
                return (
                <button key={pr.label} onClick={() => {
                    const adjusted = pr.licenses.map((lic) => {
                      const product = PRODUCTS.find((p) => p.id === lic.productId);
                      if (!product) return lic;
                      const prices = isCharity && product.charityPrices ? product.charityPrices : product.prices;
                      const price = prices.E3 ?? prices.E5 ?? prices.BP ?? Object.values(prices)[0] ?? 0;
                      return { ...lic, currentCost: +((price) * surcharge).toFixed(2) };
                    });
                    setLicenses(adjusted);
                  }}
                  className="p-4 rounded-xl text-left transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                  style={{
                    background: isDark ? "rgba(255,255,255,0.03)" : "rgba(255,255,255,0.5)",
                    border: `1px solid ${isDark ? `${pr.color}20` : `${pr.color}15`}`,
                    borderLeft: `3px solid ${pr.color}`,
                  }}>
                  <div className="flex items-center gap-2.5 mb-2">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${pr.color}12`, color: pr.color }}>
                      <PresetIcon size={14} strokeWidth={2} />
                    </div>
                    <div>
                      <div className="text-xs font-bold" style={{ color: theme.text }}>{pr.label}</div>
                      <div className="text-[10px]" style={{ color: theme.textFaint }}>{pr.desc}</div>
                    </div>
                  </div>
                </button>
                );
              })}
            </div>
            <div className="text-center">
              <button onClick={addRow} className="text-[11px] font-semibold px-4 py-1.5 rounded-lg transition-all hover:scale-105" style={{ color: "#4A7FBF", background: "rgba(74,127,191,0.06)", border: "1px solid rgba(74,127,191,0.12)" }}>
                + Handmatig invoeren
              </button>
            </div>
          </div>
        )}

        {/* ── Filled: summary + table ── */}
        {licenses.length > 0 && (
          <>
            {/* Quick summary of current setup */}
            {(() => {
              const filled = licenses.filter(l => l.productId && l.quantity > 0);
              const totalUsers = filled
                .filter(l => ["bp", "bs", "bb", "e3", "e5", "o365_e1", "o365_e3", "o365_e5", "f1", "f3"].includes(l.productId))
                .reduce((s, l) => s + l.quantity, 0);
              const hasSecurity = filled.some(l => ["def_s", "def_ep", "def_o365", "entra_p2", "def_id", "def_ca", "comb"].includes(l.productId));
              const hasCopilot = filled.some(l => ["cop_b", "cop_e"].includes(l.productId));
              if (filled.length === 0) return null;
              return (
                <div className="flex flex-wrap gap-2 mb-3">
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-lg" style={{ background: "rgba(74,127,191,0.06)", color: "#4A7FBF", border: "1px solid rgba(74,127,191,0.1)" }}>
                    {totalUsers} gebruikers
                  </span>
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-lg" style={{ background: "rgba(74,127,191,0.06)", color: "#4A7FBF", border: "1px solid rgba(74,127,191,0.1)" }}>
                    {filled.length} producten
                  </span>
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-lg" style={{
                    background: hasSecurity ? "rgba(90,158,111,0.06)" : "rgba(196,154,60,0.06)",
                    color: hasSecurity ? "#5A9E6F" : "#C49A3C",
                    border: `1px solid ${hasSecurity ? "rgba(90,158,111,0.1)" : "rgba(196,154,60,0.1)"}`,
                  }}>
                    {hasSecurity ? "✓ Security actief" : "⚠ Geen security"}
                  </span>
                  {hasCopilot && (
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-lg" style={{ background: "rgba(90,158,111,0.06)", color: "#5A9E6F", border: "1px solid rgba(90,158,111,0.1)" }}>
                      ✓ Copilot actief
                    </span>
                  )}
                </div>
              );
            })()}

            {/* Column headers */}
            <div className="flex items-center gap-2 sm:gap-3 px-1 pb-2 mb-1" style={{ borderBottom: `2px solid ${theme.rowBorder}` }}>
              <span className="w-5 shrink-0" />
              <span className="flex-1 text-[9px] font-bold uppercase tracking-wider" style={{ color: theme.textFaint }}>Product</span>
              <span className="w-14 text-center text-[9px] font-bold uppercase tracking-wider" style={{ color: theme.textFaint }}>Aantal</span>
              <span className="w-4" />
              <span className="w-20 text-right text-[9px] font-bold uppercase tracking-wider" style={{ color: theme.textFaint }}>Prijs/user</span>
              <span className="w-4" />
              <span className="w-20 text-right text-[9px] font-bold uppercase tracking-wider" style={{ color: theme.textFaint }}>Subtotaal</span>
              <span className="w-6" />
            </div>

            <div className="mb-4">
              {licenses.map((lic, i) => {
                const lineTotal = +(lic.currentCost * lic.quantity).toFixed(2);
                const product = lic.productId ? PRODUCTS.find(p => p.id === lic.productId) : null;
                const cspPrice = product ? ((isCharity && product.charityPrices ? (product.charityPrices.E3 ?? product.charityPrices.E5 ?? product.charityPrices.BP) : (product.prices.E3 ?? product.prices.E5 ?? product.prices.BP)) ?? 0) * surcharge : 0;
                const isOverpaying = lic.currentCost > 0 && cspPrice > 0 && lic.currentCost > cspPrice * 1.05;
                return (
                <div key={i} className="flex items-center gap-2 sm:gap-3 py-2.5 group" style={{ borderBottom: `1px solid ${theme.rowBorder}` }}>
                  <span className="text-[10px] font-bold w-5 text-center shrink-0 tabular-nums" style={{ color: theme.textFaint }}>{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <ProductSelect
                      value={lic.productId}
                      groups={GROUPED.map((g) => ({
                        label: g.label,
                        products: g.products.filter((p) => p.id === lic.productId || !usedIds.has(p.id)),
                      }))}
                      onChange={(id) => selectProduct(i, id)}
                    />
                    {isOverpaying && (
                      <div className="text-[9px] mt-0.5" style={{ color: "#C49A3C" }}>
                        CSP-prijs: €{fmt(+cspPrice.toFixed(2))} — je betaalt €{fmt(+(lic.currentCost - cspPrice).toFixed(2))} te veel
                      </div>
                    )}
                  </div>
                  <input type="number" min="0" value={lic.quantity || ""}
                    onChange={(e) => updateRow(i, { quantity: parseInt(e.target.value) || 0 })}
                    className="w-14 text-center text-[12px] font-bold py-1.5 rounded-lg"
                    style={{ background: theme.inputBg, border: `1px solid ${theme.inputBorder}`, color: theme.text }}
                    placeholder="0" />
                  <span className="text-[10px]" style={{ color: theme.textFaint }}>×</span>
                  <div className="flex items-center">
                    <span className="text-[10px] mr-0.5" style={{ color: theme.textFaint }}>€</span>
                    <input type="number" min="0" step="0.01" value={lic.currentCost || ""}
                      onChange={(e) => updateRow(i, { currentCost: parseFloat(e.target.value) || 0 })}
                      className="w-16 text-right text-[12px] py-1.5 px-1.5 rounded-lg"
                      style={{ background: theme.inputBg, border: `1px solid ${isOverpaying ? "rgba(196,154,60,0.3)" : theme.inputBorder}`, color: isOverpaying ? "#C49A3C" : theme.text }}
                      placeholder="0,00" />
                  </div>
                  <span className="text-[10px]" style={{ color: theme.textFaint }}>=</span>
                  <span className="text-[13px] font-bold w-20 text-right shrink-0 tabular-nums"
                    style={{ color: lic.productId ? theme.text : theme.textFaint }}>
                    €{fmt(lineTotal)}
                  </span>
                  <button onClick={() => removeRow(i)}
                    className="w-6 h-6 rounded-md flex items-center justify-center shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ color: "#C4635A" }} aria-label="Verwijder">
                    <X size={12} />
                  </button>
                </div>
                );
              })}
            </div>

            {/* Footer: add + reset + total */}
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex gap-2">
                <button onClick={addRow} className="flex items-center gap-1.5 text-[11px] font-semibold px-3 py-2 rounded-lg transition-all hover:scale-105"
                  style={{ color: "#4A7FBF", background: "rgba(74,127,191,0.06)", border: "1px solid rgba(74,127,191,0.15)" }}>
                  <Plus size={12} /> Product toevoegen
                </button>
                <button onClick={clearAll} className="flex items-center gap-1.5 text-[11px] font-medium px-3 py-2 rounded-lg transition-all hover:scale-105"
                  style={{ color: theme.textFaint, background: theme.resetBg, border: `1px solid ${theme.resetBorder}` }}>
                  <RotateCcw size={11} /> Wissen
                </button>
              </div>
              <div className="text-right">
                <div className="text-[9px] uppercase font-bold tracking-wider" style={{ color: theme.textFaint }}>Huidig totaal</div>
                <div className="flex items-baseline gap-0.5">
                  <span className="text-xl font-bold tabular-nums" style={{ color: theme.text }}>€{fmt(totalCurrent)}</span>
                  <span className="text-[10px]" style={{ color: theme.textFaint }}>/mnd</span>
                </div>
              </div>
            </div>
          </>
        )}
      </Glass>

      {/* ════ RESULTAAT ════ */}
      {result && (
        <Glass className="p-5 sm:p-6">

          {/* Headline */}
          {result.totalMonthlySaving > 0 ? (
            <div className="mb-6 pb-5 rounded-2xl p-5" style={{
              background: isDark ? "rgba(90,158,111,0.06)" : "rgba(90,158,111,0.03)",
              border: "1px solid rgba(90,158,111,0.12)",
            }}>
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "rgba(90,158,111,0.15)", color: "#5A9E6F" }}>
                  <TrendingDown size={16} strokeWidth={2} />
                </div>
                <span className="text-sm font-bold" style={{ color: "#5A9E6F" }}>Besparing gevonden</span>
              </div>
              <div className="flex items-baseline gap-0.5">
                <span className="text-sm font-light" style={{ color: "#5A9E6F" }}>€</span>
                <span className="text-4xl font-extrabold tracking-tight" style={{ color: "#5A9E6F" }}>
                  {fmt(result.totalMonthlySaving)}
                </span>
                <span className="text-base font-medium" style={{ color: theme.textFaint }}>/mnd</span>
              </div>
              {/* Kosten vergelijking */}
              <div className="grid grid-cols-2 gap-3 mt-4">
                <div className="p-3 rounded-xl" style={{ background: isDark ? "rgba(140,165,200,0.04)" : "rgba(100,125,160,0.03)", border: `1px solid ${theme.rowBorder}` }}>
                  <div className="text-[9px] font-bold uppercase tracking-wider mb-1" style={{ color: theme.textFaint }}>Huidige kosten</div>
                  <div className="text-lg font-bold tabular-nums" style={{ color: theme.text }}>€{fmt(result.currentTotal)}</div>
                  <div className="text-[10px]" style={{ color: theme.textFaint }}>per maand</div>
                </div>
                <div className="p-3 rounded-xl" style={{ background: isDark ? "rgba(90,158,111,0.06)" : "rgba(90,158,111,0.03)", border: "1px solid rgba(90,158,111,0.12)" }}>
                  <div className="text-[9px] font-bold uppercase tracking-wider mb-1" style={{ color: "#5A9E6F" }}>Na optimalisatie</div>
                  <div className="text-lg font-bold tabular-nums" style={{ color: "#5A9E6F" }}>€{fmt(result.optimizedTotal)}</div>
                  <div className="text-[10px]" style={{ color: theme.textFaint }}>per maand</div>
                </div>
              </div>

              {/* Besparingsdetails */}
              {result.advices.filter(a => a.monthlySaving > 0).length > 0 && (
                <div className="mt-4">
                  <div className="text-[9px] font-bold uppercase tracking-wider mb-2" style={{ color: theme.textFaint }}>
                    Besparingsdetails
                  </div>
                  <div className="space-y-2">
                    {result.advices.filter(a => a.monthlySaving > 0).map((adv) => (
                      <div key={adv.id} className="p-3 rounded-xl" style={{ background: isDark ? "rgba(90,158,111,0.04)" : "rgba(90,158,111,0.02)", border: "1px solid rgba(90,158,111,0.08)" }}>
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-[12px] font-semibold" style={{ color: theme.text }}>{adv.title}</div>
                            <div className="text-[10px] mt-0.5" style={{ color: theme.textSoft }}>{adv.description}</div>
                          </div>
                          <div className="shrink-0 text-right">
                            <div className="text-[10px] tabular-nums" style={{ color: theme.textFaint, textDecoration: "line-through" }}>€{fmt(adv.currentCost)}/mnd</div>
                            <div className="text-[12px] font-bold tabular-nums" style={{ color: "#5A9E6F" }}>€{fmt(adv.proposedCost)}/mnd</div>
                          </div>
                        </div>
                        <div className="flex items-center justify-end mt-2">
                          <span className="text-[11px] font-bold tabular-nums px-2 py-0.5 rounded-lg" style={{ background: "rgba(90,158,111,0.1)", color: "#5A9E6F" }}>
                            Besparing: €{fmt(adv.monthlySaving)}/mnd (€{fmt(adv.yearlySaving)}/jaar)
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between mt-3 p-3 rounded-xl" style={{ background: isDark ? "rgba(90,158,111,0.08)" : "rgba(90,158,111,0.04)", border: "1px solid rgba(90,158,111,0.15)" }}>
                    <span className="text-xs font-bold" style={{ color: theme.text }}>Totale besparing</span>
                    <div className="text-right">
                      <span className="text-sm font-bold tabular-nums" style={{ color: "#5A9E6F" }}>€{fmt(result.totalMonthlySaving)}/mnd</span>
                      <span className="text-[10px] ml-2 tabular-nums" style={{ color: theme.textSoft }}>€{fmt(result.totalYearlySaving)}/jaar</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center mb-6 pb-5 rounded-xl p-5" style={{ background: isDark ? "rgba(90,158,111,0.04)" : "rgba(90,158,111,0.02)", border: "1px solid rgba(90,158,111,0.1)" }}>
              <ShieldCheck size={24} style={{ color: "#5A9E6F", margin: "0 auto 6px" }} />
              <p className="text-base font-bold" style={{ color: "#5A9E6F" }}>Licentie-setup ziet er goed uit</p>
              <p className="text-xs mt-1" style={{ color: theme.textSoft }}>Alle licenties zijn correct geprijsd en er zijn geen dubbele of onnodige producten gevonden.</p>
            </div>
          )}

          {/* Wijzigingen */}
          {result.changes.filter((c) => c.type !== "keep" || c.currentPrice !== c.newPrice).length > 0 && (
            <div className="mb-5">
              <h3 className="text-[11px] uppercase font-bold mb-3" style={{ letterSpacing: "0.08em", color: theme.textFaint }}>
                Aanbevolen wijzigingen
              </h3>
              <div className="space-y-2">
                {result.changes.filter((c) => c.type !== "keep" || c.currentPrice !== c.newPrice).map((ch, i) => {
                  const isRemove = ch.type === "remove";
                  const isUpgrade = ch.type === "upgrade";
                  const color = isRemove ? "#C4635A" : isUpgrade ? "#4A7FBF" : "#5A9E6F";
                  return (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: `${color}08`, border: `1px solid ${color}15` }}>
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: `${color}18` }}>
                        {isRemove ? <Trash2 size={14} style={{ color }} /> : isUpgrade ? <ArrowUpRight size={14} style={{ color }} /> : <Check size={14} style={{ color }} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[13px] font-semibold" style={{ color: isRemove ? color : theme.text, textDecoration: isRemove ? "line-through" : "none" }}>
                          {ch.productName}
                        </div>
                        {ch.reason && <div className="text-[11px]" style={{ color: theme.textSoft }}>{ch.reason}</div>}
                      </div>
                      <div className="text-right shrink-0">
                        {isRemove ? (
                          <span className="text-xs font-bold" style={{ color }}>Verwijderen</span>
                        ) : (
                          <>
                            <div className="text-[11px]" style={{ color: theme.textFaint, textDecoration: "line-through" }}>€{fmt(ch.currentPrice)}/u</div>
                            <div className="text-[13px] font-bold" style={{ color: "#5A9E6F" }}>€{fmt(ch.newPrice)}/u</div>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Aandachtspunten */}
          {(warnings.length > 0 || infos.length > 0) && (
            <div className="mb-5">
              <h3 className="text-[11px] uppercase font-bold mb-3" style={{ letterSpacing: "0.08em", color: theme.textFaint }}>
                Risico's & aanbevelingen
              </h3>
              <div className="space-y-2">
                {[...warnings, ...infos].map((adv) => {
                  const isWarning = adv.type === "warning";
                  return (
                    <div key={adv.id} className="flex items-start gap-3 p-3 rounded-xl" style={{
                      background: isDark ? `rgba(${isWarning ? "245,158,11" : "0,120,212"},0.05)` : `rgba(${isWarning ? "245,158,11" : "0,120,212"},0.025)`,
                      border: `1px solid rgba(${isWarning ? "245,158,11" : "0,120,212"},0.12)`,
                    }}>
                      {isWarning
                        ? <AlertTriangle size={15} className="shrink-0 mt-0.5" style={{ color: "#C49A3C" }} />
                        : <Lightbulb size={15} className="shrink-0 mt-0.5" style={{ color: "#4A7FBF" }} />}
                      <div>
                        <div className="text-[13px] font-semibold" style={{ color: theme.text }}>{adv.title}</div>
                        <div className="text-[11px] mt-0.5 leading-relaxed" style={{ color: theme.textSoft }}>{adv.description}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* CTA */}
          <button onClick={handleApply}
            className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl text-sm font-bold transition-all duration-200 hover:scale-[1.01] active:scale-[0.98]"
            style={{
              background: "linear-gradient(135deg, #4A7FBF, #3A6A9E)",
              color: "#fff",
              boxShadow: "0 6px 24px rgba(74,127,191,0.25)",
            }}>
            <ArrowRight size={16} /> Advies toepassen op calculator
          </button>
        </Glass>
      )}
      {/* Back link */}
      {onGoBack && (
        <div className="text-center mt-2">
          <button onClick={onGoBack} className="text-xs font-medium" style={{ color: theme.textFaint }}>
            ← Terug naar klantgegevens
          </button>
        </div>
      )}
    </div>
  );
};

export default LicenseAdvisor;
