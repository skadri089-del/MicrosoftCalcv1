import React, { useState, useMemo, useRef } from "react";
import {
  LayoutGrid, Printer, Copy, CheckCheck, RotateCcw,
  Heart, CheckCircle2, XCircle, Download, Mail,
  ArrowRightLeft, FileDown, AlertTriangle,
} from "lucide-react";
import { PRODUCTS } from "../constants/products";
import { useTheme } from "../context/ThemeContext";
import {
  PlanKey, PlanResult, GrandTotal, CustomerInfo,
  ContractType, ValidationError, ThemeColors,
} from "../types";
import { PLANS, PLAN_COLORS } from "../constants/plans";
import { fmt } from "../utils/format";
import { copyToClipboard } from "../utils/format";
import { exportCSV, generateQuoteText } from "../services/excelService";
import Glass from "./ui/Glass";
import Toast from "./ui/Toast";

interface OverviewTabProps {
  resultBP: PlanResult;
  resultE3: PlanResult;
  resultE5: PlanResult;
  grandTotal: GrandTotal;
  customer: CustomerInfo;
  contractType: ContractType;
  isCharity: boolean;
  margin: number;
  surcharge: number;
  beheer: Record<PlanKey, number>;
  onboarding: Record<PlanKey, number>;
  quantities: Record<PlanKey, Record<string, number>>;
  validations: ValidationError[];
  onResetAll: () => void;
  onSwitchTab: (tab: string) => void;
}

const OverviewTab: React.FC<OverviewTabProps> = ({
  resultBP, resultE3, resultE5, grandTotal,
  customer, contractType, isCharity, margin, surcharge, beheer, onboarding, quantities,
  validations, onResetAll, onSwitchTab,
}) => {
  const { theme, isDark } = useTheme();
  const [copied, setCopied] = useState(false);
  const [showSpec, setShowSpec] = useState(false);
  const [exporting, setExporting] = useState(false);
  const pdfRef = useRef<HTMLDivElement>(null);

  const handleExportPDF = async () => {
    if (!pdfRef.current || exporting) return;
    setExporting(true);
    try {
      const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
        import("html2canvas"),
        import("jspdf"),
      ]);
      // Tijdelijk lichte achtergrond forceren voor leesbare PDF
      const el = pdfRef.current;
      const origBg = el.style.background;
      el.style.background = "white";

      let canvas: HTMLCanvasElement;
      try {
        canvas = await html2canvas(el, {
          scale: 2,
          useCORS: true,
          backgroundColor: "#ffffff",
          logging: false,
        });
      } catch (canvasErr) {
        el.style.background = origBg;
        throw canvasErr;
      }
      el.style.background = origBg;

      const imgData = canvas.toDataURL("image/png");
      const imgW = canvas.width;
      const imgH = canvas.height;

      // A4: 210mm x 297mm
      const aspectRatio = imgW / imgH;
      const pdfW = aspectRatio > 1 ? 297 : 210;
      const pdfH = (imgH * pdfW) / imgW;
      const pdf = new jsPDF({
        orientation: aspectRatio > 1 ? "landscape" : "portrait",
        unit: "mm",
        format: "a4",
      });

      // Als het overzicht langer is dan 1 pagina, meerdere pagina's maken
      const pageH = aspectRatio > 1 ? 210 : 297;
      let yOffset = 0;

      while (yOffset < pdfH) {
        if (yOffset > 0) pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, -yOffset, pdfW, pdfH);
        yOffset += pageH;
      }

      const filename = `M365_Overzicht_${customer.companyName || "Klant"}_${new Date().toISOString().split("T")[0]}.pdf`
        .replace(/[\/\\:*?"<>|]/g, "")
        .replace(/\s+/g, "_");
      pdf.save(filename);
    } catch (err) {
      console.error("PDF export failed:", err);
    } finally {
      setExporting(false);
    }
  };

  const allResults: Record<PlanKey, PlanResult> = { BP: resultBP, E3: resultE3, E5: resultE5 };
  const activePlans = (["BP", "E3", "E5"] as PlanKey[]).filter((p) => allResults[p].items.length > 0);

  // Find most cost-effective plan (lowest per-user cost with items)
  const planRanking = activePlans
    .filter((p) => allResults[p].perUser > 0)
    .sort((a, b) => allResults[a].perUser - allResults[b].perUser);
  const bestValuePlan = planRanking.length > 0 ? planRanking[0] : null;

  const handleCopy = async () => {
    const text = generateQuoteText(allResults, grandTotal, customer, contractType, isCharity, margin, beheer);
    const ok = await copyToClipboard(text);
    if (ok) { setCopied(true); setTimeout(() => setCopied(false), 2000); }
  };

  return (
    <div className="w-full space-y-6 card-enter" style={{ maxWidth: 1000 }}>
      <Glass className="p-5 sm:p-7" ref={pdfRef}>
        {/* Header — klant + metadata */}
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h2 className="text-xl font-bold" style={{ color: theme.text }}>{customer.companyName || "Nieuwe offerte"}</h2>
            <div className="flex items-center gap-1.5 flex-wrap text-[11px] mt-1" style={{ color: theme.textFaint }}>
              {customer.contactPerson && <span>{customer.contactPerson}</span>}
              {customer.contactPerson && <span>·</span>}
              <span>{contractType === "A/A" ? "Jaarlijks" : contractType === "A/M" ? "Jaar/maand (+5%)" : "Maandelijks (+20%)"}</span>
              <span>·</span>
              <span>{new Date().toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" })}</span>
              {margin > 0 && (
                <>
                  <span>·</span>
                  <span className="font-semibold" style={{ color: "#5A9E6F" }}>{margin}% marge</span>
                </>
              )}
              {isCharity && (
                <span className="inline-flex items-center gap-1 rounded-full font-bold" style={{ fontSize: 10, padding: "2px 8px", background: "rgba(184,87,138,0.08)", color: "#B8578A" }}>
                  <Heart size={9} fill="#B8578A" /> Nonprofit
                </span>
              )}
            </div>
          </div>
          {/* User count per plan */}
          {grandTotal.users > 0 && (
            <div className="flex items-center gap-3 shrink-0 px-4 py-2 rounded-xl" style={{ background: theme.inputBg, border: `1px solid ${theme.inputBorder}` }}>
              {activePlans.map((p) => (
                <div key={p} className="text-center">
                  <div className="text-[8px] font-bold uppercase tracking-wider" style={{ color: PLAN_COLORS[p] }}>{p}</div>
                  <div className="text-sm font-bold tabular-nums" style={{ color: theme.text }}>{allResults[p].users}</div>
                </div>
              ))}
              {activePlans.length > 1 && (
                <div className="text-center pl-3" style={{ borderLeft: `1px solid ${theme.rowBorder}` }}>
                  <div className="text-[8px] font-bold uppercase tracking-wider" style={{ color: theme.textFaint }}>Totaal</div>
                  <div className="text-sm font-bold tabular-nums" style={{ color: theme.text }}>{grandTotal.users}</div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Empty state — before grand total */}
        {activePlans.length === 0 && (
          <div className="text-center py-10 mt-4 rounded-2xl" style={{
            background: isDark ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.015)",
            border: `2px dashed ${isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"}`,
          }}>
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{
              background: isDark ? "rgba(74,127,191,0.08)" : "rgba(74,127,191,0.04)",
              border: "1px solid rgba(74,127,191,0.1)",
            }}>
              <LayoutGrid size={24} style={{ color: "#4A7FBF" }} />
            </div>
            <p className="text-sm font-semibold mb-2" style={{ color: theme.textMuted }}>Nog geen producten geselecteerd</p>
            <div className="flex flex-col items-center gap-1 mb-4 text-[11px]" style={{ color: theme.textFaint }}>
              <span>1. Kies een plan hieronder</span>
              <span>2. Stel het aantal gebruikers in</span>
              <span>3. Voeg add-ons toe</span>
            </div>
            <div className="flex gap-2 justify-center">
              {(["BP", "E3", "E5"] as PlanKey[]).map((p) => (
                <button key={p} onClick={() => onSwitchTab(p)}
                  className="text-[11px] font-semibold px-4 py-2 rounded-xl transition-all hover:scale-105 active:scale-95"
                  style={{ background: `${PLAN_COLORS[p]}10`, color: PLAN_COLORS[p], border: `1px solid ${PLAN_COLORS[p]}20` }}>
                  {PLANS[p]}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Grand total + export actions */}
        {grandTotal.totalMnd > 0 && (
          <div className="rounded-xl overflow-hidden" style={{
            background: isDark
              ? "linear-gradient(135deg, rgba(74,127,191,0.06), rgba(91,158,196,0.02))"
              : "linear-gradient(135deg, rgba(74,127,191,0.04), rgba(91,158,196,0.01))",
            border: "1px solid rgba(74,127,191,0.08)",
          }}>
            <div className="p-5 sm:p-6">
              {/* Top: bedragen */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
                <div>
                  <div className="text-[9px] uppercase font-bold tracking-wider mb-1" style={{ color: "#4A7FBF" }}>Per maand</div>
                  <div className="flex items-baseline gap-0.5">
                    <span className="text-xs" style={{ color: "#4A7FBF" }}>€</span>
                    <span className="text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums" style={{ color: theme.text }}>{fmt(grandTotal.totalMnd)}</span>
                  </div>
                </div>
                <div>
                  <div className="text-[9px] uppercase font-bold tracking-wider mb-1" style={{ color: theme.textFaint }}>Per jaar</div>
                  <div className="text-lg font-bold tabular-nums" style={{ color: theme.text }}>€{fmt(grandTotal.totalYr)}</div>
                </div>
                {grandTotal.users > 0 && (
                  <div>
                    <div className="text-[9px] uppercase font-bold tracking-wider mb-1" style={{ color: theme.textFaint }}>Per gebruiker</div>
                    <div className="text-lg font-bold tabular-nums" style={{ color: theme.text }}>€{fmt(grandTotal.perUser)}<span className="text-[10px] font-medium" style={{ color: theme.textFaint }}>/mnd</span></div>
                  </div>
                )}
                {grandTotal.onb > 0 && (
                  <div>
                    <div className="text-[9px] uppercase font-bold tracking-wider mb-1" style={{ color: "#C49A3C" }}>Eerste jaar</div>
                    <div className="text-lg font-bold tabular-nums" style={{ color: "#C49A3C" }}>€{fmt(grandTotal.totalFirstYr)}</div>
                  </div>
                )}
              </div>

              {/* Plan split bar */}
              {activePlans.length > 1 && (
                <div className="flex rounded-full overflow-hidden h-2 mb-3" style={{ background: isDark ? "rgba(140,165,200,0.06)" : "rgba(100,125,160,0.06)" }}>
                  {activePlans.map((p) => (
                    <div key={p} title={`${PLANS[p]}: €${fmt(allResults[p].totalMnd)}/mnd`}
                      style={{ width: `${(allResults[p].totalMnd / grandTotal.totalMnd) * 100}%`, background: PLAN_COLORS[p], transition: "width 0.5s ease", opacity: 0.8 }} />
                  ))}
                </div>
              )}

              {/* Per-user badges per plan */}
              <div className="flex gap-2 flex-wrap mb-4">
                {activePlans.map((p) => {
                  const r = allResults[p];
                  if (r.users === 0 && r.items.length === 0) return null;
                  return (
                    <div key={p} className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px]"
                      style={{ background: `${PLAN_COLORS[p]}08`, border: `1px solid ${PLAN_COLORS[p]}15` }}>
                      <span className="font-bold" style={{ color: PLAN_COLORS[p] }}>{PLANS[p]}</span>
                      {r.users > 0 && <span className="tabular-nums" style={{ color: theme.textSoft }}>€{fmt(r.perUser)}/user · {r.users} users</span>}
                      {r.users === 0 && <span style={{ color: theme.textFaint }}>{r.items.length} producten</span>}
                    </div>
                  );
                })}
                {grandTotal.users > 0 && (
                  <span className="text-[10px] self-center tabular-nums" style={{ color: theme.textFaint }}>
                    €{fmt(+(grandTotal.perUser / 30).toFixed(2))}/gebruiker/werkdag
                  </span>
                )}
              </div>

              {/* Export actions */}
              <div className="flex items-center gap-2 flex-wrap pt-3" style={{ borderTop: `1px solid ${isDark ? "rgba(74,127,191,0.08)" : "rgba(74,127,191,0.06)"}` }}>
                <button onClick={handleCopy}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-300 hover:scale-105 active:scale-95"
                  style={{ color: copied ? "#5A9E6F" : "white", background: copied ? "rgba(90,158,111,0.1)" : "linear-gradient(135deg, #4A7FBF, #3A6A9E)", border: copied ? "1px solid rgba(90,158,111,0.2)" : "none", boxShadow: copied ? "none" : "0 2px 8px rgba(74,127,191,0.15)" }}>
                  {copied ? <CheckCheck size={13} /> : <Copy size={13} />} {copied ? "Gekopieerd!" : "Kopieer offerte"}
                </button>
                {([
                  { label: "Print", icon: Printer, onClick: () => window.print() },
                  { label: exporting ? "Bezig..." : "PDF", icon: FileDown, onClick: handleExportPDF },
                  { label: "CSV", icon: Download, onClick: () => exportCSV(allResults, grandTotal, customer, contractType, margin) },
                  { label: "E-mail", icon: Mail, onClick: () => {
                    const text = generateQuoteText(allResults, grandTotal, customer, contractType, isCharity, margin, beheer);
                    window.location.href = `mailto:${customer.email || ""}?subject=${encodeURIComponent(`M365 Offerte — ${customer.companyName || "Klant"}`)}&body=${encodeURIComponent(text)}`;
                  }},
                ] as const).map(({ label, icon: BtnIcon, onClick }) => (
                  <button key={label} onClick={onClick} title={label}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-medium transition-all duration-300 hover:scale-105 active:scale-95"
                    style={{ color: theme.textSoft, background: isDark ? "rgba(140,165,200,0.06)" : "rgba(255,255,255,0.5)", border: `1px solid ${theme.inputBorder}` }}>
                    <BtnIcon size={12} /> {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Active plan cards */}
        {activePlans.length > 0 && (
          <div className={`grid gap-4 mb-6 mt-5 ${activePlans.length === 1 ? "grid-cols-1 max-w-md" : activePlans.length === 2 ? "grid-cols-2" : "grid-cols-1 md:grid-cols-3"}`}>
            {activePlans.map((plan) => {
              const r = allResults[plan];
              const c = PLAN_COLORS[plan];
              return (
                <button key={plan} onClick={() => onSwitchTab(plan)} className="print-keep rounded-xl overflow-hidden transition-all duration-300 text-left hover:scale-[1.01] active:scale-[0.99] group" style={{
                  background: isDark ? "rgba(255,255,255,0.03)" : "rgba(255,255,255,0.6)",
                  border: `1px solid ${isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)"}`,
                  boxShadow: isDark ? "0 2px 12px rgba(0,0,0,0.2)" : "0 1px 6px rgba(0,0,0,0.04)",
                }}>
                  {/* Color bar */}
                  <div style={{ height: 3, background: `linear-gradient(90deg, ${c}, ${c}99)` }} />
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-md flex items-center justify-center" style={{ background: `${c}15`, color: c }}>
                          <span className="text-[9px] font-extrabold">{plan}</span>
                        </div>
                        <span className="text-xs font-bold" style={{ color: c }}>{PLANS[plan]}</span>
                      </div>
                      {bestValuePlan === plan && activePlans.length > 1 && (
                        <span className="text-[8px] font-bold rounded-full px-2 py-0.5 uppercase tracking-wider" style={{ background: "#5A9E6F", color: "white" }}>Voordeligst</span>
                      )}
                    </div>
                    <div className="flex items-baseline gap-0.5">
                      <span className="text-xs font-light" style={{ color: c }}>€</span>
                      <span className="text-2xl font-extrabold tracking-tight" style={{ color: theme.text, fontVariantNumeric: "tabular-nums" }}>{fmt(r.totalMnd)}</span>
                      <span className="text-[10px] ml-0.5" style={{ color: theme.textFaint }}>/mnd</span>
                    </div>
                    <div className="text-[10px] mt-1 mb-2" style={{ color: theme.textSoft }}>
                      {r.users > 0 ? (
                        <div className="flex items-center gap-2">
                          <span className="tabular-nums">{r.users} users</span>
                          <span className="font-bold px-1.5 py-0.5 rounded tabular-nums" style={{ background: `${c}08`, color: c }}>
                            €{fmt(r.perUser)}/user
                          </span>
                        </div>
                      ) : (
                        <span>{r.items.length} product{r.items.length !== 1 ? "en" : ""} (geen gebruikers)</span>
                      )}
                    </div>

                    <div className="space-y-0.5 text-[10px] pt-2" style={{ borderTop: `1px solid ${theme.rowBorder}` }}>
                      <div className="flex justify-between">
                        <span style={{ color: theme.textFaint }}>Per jaar</span>
                        <span className="font-medium tabular-nums" style={{ color: theme.text }}>€{fmt(r.totalYr)}</span>
                      </div>
                      {r.onb > 0 && (
                        <div className="flex justify-between" style={{ color: "#C49A3C" }}>
                          <span>+ onboarding</span>
                          <span className="font-medium tabular-nums">€{fmt(r.onb)}</span>
                        </div>
                      )}
                      {(r.onb > 0 || r.totalFirstYr !== r.totalYr) && (
                        <div className="flex justify-between font-semibold pt-0.5">
                          <span style={{ color: theme.text }}>1e jaar</span>
                          <span className="tabular-nums" style={{ color: c }}>€{fmt(r.totalFirstYr)}</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-2 pt-2 flex items-center justify-between text-[10px]" style={{ borderTop: `1px solid ${theme.rowBorder}`, color: theme.textFaint }}>
                      <span>{r.items.length} product{r.items.length !== 1 ? "en" : ""}</span>
                      <span className="group-hover:translate-x-0.5 transition-transform font-medium" style={{ color: c }}>Bewerken →</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Inactive plans — compact add buttons */}
        {(["BP", "E3", "E5"] as PlanKey[]).filter(p => !activePlans.includes(p)).length > 0 && (
          <div className="flex gap-2 mb-6 mt-2">
            {(["BP", "E3", "E5"] as PlanKey[]).filter(p => !activePlans.includes(p)).map((plan) => (
              <button key={plan} onClick={() => onSwitchTab(plan)}
                className="px-3.5 py-2 rounded-xl text-[11px] font-medium transition-all duration-200 hover:scale-105 active:scale-95"
                style={{
                  background: theme.inputBg,
                  border: `1px dashed ${PLAN_COLORS[plan]}30`,
                  color: theme.textFaint,
                }}>
                + {PLANS[plan]} toevoegen
              </button>
            ))}
          </div>
        )}

        {/* Plan vergelijking — zij-aan-zij simulatie */}
        {activePlans.length >= 1 && (
          <PlanComparison
            allResults={allResults}
            activePlans={activePlans}
            beheer={beheer}
            onboarding={onboarding}
            margin={margin}
            surcharge={surcharge}
            isCharity={isCharity}
            quantities={quantities}
            theme={theme}
            isDark={isDark}
          />
        )}

        {/* Detailed line items */}
        {activePlans.length > 0 && (
          <div className="space-y-4 mb-8">
            <button onClick={() => setShowSpec(!showSpec)} className="flex items-center gap-2 text-xs font-bold uppercase group" style={{ letterSpacing: "0.1em", color: theme.textSoft }}>
              <div className="w-5 h-5 rounded-md flex items-center justify-center transition-all" style={{ background: isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)" }}>
                <span className="text-[10px]">{showSpec ? "▾" : "▸"}</span>
              </div>
              Specificatie per plan
              {!showSpec && (
                <span className="text-[10px] font-medium normal-case tracking-normal ml-1" style={{ color: theme.textFaint }}>
                  ({activePlans.map((p) => `${PLANS[p]}: ${allResults[p].items.length}`).join(", ")})
                </span>
              )}
            </button>
            {showSpec && activePlans.map((plan) => {
              const r = allResults[plan];
              const c = PLAN_COLORS[plan];
              return (
                <div key={plan} className="rounded-2xl overflow-hidden" style={{ border: `1px solid ${isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)"}` }}>
                  <div className="px-5 py-3 flex items-center justify-between" style={{
                    background: isDark ? `${c}08` : `${c}04`,
                    borderBottom: `1px solid ${theme.rowBorder}`,
                  }}>
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded flex items-center justify-center" style={{ background: `${c}20`, color: c }}>
                        <span className="text-[8px] font-extrabold">{plan}</span>
                      </div>
                      <span className="text-sm font-bold" style={{ color: c }}>{PLANS[plan]}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-medium" style={{ color: theme.textSoft }}>{r.items.length} product{r.items.length !== 1 ? "en" : ""} · {r.users} users</span>
                      {grandTotal.totalMnd > 0 && (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded" style={{ background: `${c}10`, color: c }}>
                          {Math.round((r.totalMnd / grandTotal.totalMnd) * 100)}%
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="divide-y" style={{ borderColor: theme.rowBorder }}>
                    {r.items.map((item) => (
                      <div key={item.id} className="flex items-center justify-between px-5 py-2.5 transition-colors" style={{ background: "transparent" }}>
                        <div className="flex items-center gap-3" style={{ minWidth: 0 }}>
                          <span className="text-[11px] font-bold rounded-lg shrink-0 tabular-nums" style={{ background: `${c}0c`, color: c, padding: "3px 8px", border: `1px solid ${c}15` }}>{item.qty}x</span>
                          <span className="text-[13px] truncate" style={{ color: theme.text }}>{item.name}</span>
                        </div>
                        <div className="flex items-center gap-4 shrink-0">
                          <span className="text-[11px] tabular-nums" style={{ color: theme.textFaint }}>€{fmt(item.price)}/{item.isPerTenant ? "pack" : "user"}/mnd</span>
                          <span className="text-[13px] font-semibold tabular-nums" style={{ color: theme.text, minWidth: 80, textAlign: "right" }}>€{fmt(item.lt)}</span>
                        </div>
                      </div>
                    ))}
                    {r.markup > 0 && (
                      <div className="flex items-center justify-between px-5 py-2" style={{ background: isDark ? "rgba(90,158,111,0.04)" : "rgba(90,158,111,0.02)" }}>
                        <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full" style={{ background: "#5A9E6F" }} />
                          <span className="text-[12px] font-medium" style={{ color: "#5A9E6F" }}>MSP marge ({margin}%)</span>
                        </div>
                        <span className="text-[13px] font-semibold tabular-nums" style={{ color: "#5A9E6F", minWidth: 80, textAlign: "right" }}>+€{fmt(r.markup)}</span>
                      </div>
                    )}
                    {r.beh > 0 && (
                      <div className="flex items-center justify-between px-5 py-2" style={{ background: isDark ? "rgba(140,165,200,0.03)" : "rgba(100,125,160,0.02)" }}>
                        <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full" style={{ background: theme.textFaint }} />
                          <span className="text-[12px] font-medium" style={{ color: theme.textSoft }}>Support & beheer ({r.users} × €{fmt(beheer[plan])})</span>
                        </div>
                        <span className="text-[13px] font-semibold tabular-nums" style={{ color: theme.text, minWidth: 80, textAlign: "right" }}>+€{fmt(r.beh)}</span>
                      </div>
                    )}
                  </div>
                  <div className="px-5 py-3 flex items-center justify-between" style={{ background: isDark ? `${c}06` : `${c}03`, borderTop: `2px solid ${c}20` }}>
                    <div>
                      <span className="text-sm font-bold" style={{ color: theme.text }}>Subtotaal per maand</span>
                      {r.users > 0 && <span className="text-[10px] ml-2 tabular-nums" style={{ color: theme.textFaint }}>€{fmt(r.perUser)}/user</span>}
                    </div>
                    <span className="text-lg font-bold tabular-nums" style={{ color: c }}>€{fmt(r.totalMnd)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Validation status */}
        <div className="mt-5 flex items-center justify-center gap-2 py-2.5 rounded-xl" style={{
          background: (() => {
            const hasErrors = validations.some(v => v.severity === "error");
            const hasWarns = validations.some(v => v.severity === "warning");
            if (!hasErrors && !hasWarns) return "rgba(90,158,111,0.06)";
            if (hasErrors) return "rgba(196,99,90,0.06)";
            return "rgba(196,154,60,0.06)";
          })(),
        }}>
          {(() => {
            const errors = validations.filter(v => v.severity === "error");
            const warns = validations.filter(v => v.severity === "warning");
            if (errors.length === 0 && warns.length === 0) return <><CheckCircle2 size={14} style={{ color: "#5A9E6F" }} /><span className="text-xs font-semibold" style={{ color: "#5A9E6F" }}>Offerte is compleet — klaar om te versturen</span></>;
            if (errors.length > 0) return <><XCircle size={14} style={{ color: "#C4635A" }} /><span className="text-xs font-semibold" style={{ color: "#C4635A" }}>{errors.length} fout{errors.length !== 1 ? "en" : ""}{warns.length > 0 ? `, ${warns.length} waarschuwing${warns.length !== 1 ? "en" : ""}` : ""}</span></>;
            return <><AlertTriangle size={14} style={{ color: "#C49A3C" }} /><span className="text-xs font-semibold" style={{ color: "#C49A3C" }}>{warns.length} waarschuwing{warns.length !== 1 ? "en" : ""}</span></>;
          })()}
        </div>

      </Glass>

      {/* Navigation + Reset */}
      <div className="flex items-center justify-between">
        <button onClick={() => onSwitchTab("CLIENT")} className="flex items-center gap-1.5 text-[11px] font-medium px-3 py-2 rounded-xl transition-all hover:scale-105" style={{ color: theme.textSoft, background: theme.resetBg, border: `1px solid ${theme.resetBorder}` }}>
          ← Klantgegevens
        </button>
        <div className="flex gap-2">
          {(["BP", "E3", "E5"] as PlanKey[]).map((p) => {
            const hasItems = allResults[p].items.length > 0;
            return (
              <button key={p} onClick={() => onSwitchTab(p)} className="text-[11px] font-semibold px-3 py-2 rounded-xl transition-all hover:scale-105"
                style={{
                  background: hasItems ? `${PLAN_COLORS[p]}0c` : theme.resetBg,
                  color: hasItems ? PLAN_COLORS[p] : theme.textFaint,
                  border: `1px solid ${hasItems ? `${PLAN_COLORS[p]}20` : theme.resetBorder}`,
                }}>
                {PLANS[p]} {hasItems && `(${allResults[p].items.length})`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Reset */}
      <div className="flex justify-center pt-4" style={{ borderTop: `1px solid ${theme.rowBorder}` }}>
        <button onClick={onResetAll} className="flex items-center gap-2 text-[11px] font-medium transition-all duration-200 rounded-xl hover:scale-105 active:scale-95 px-4 py-2"
          style={{ color: "#C4635A", background: "rgba(196,99,90,0.04)", border: "1px solid rgba(196,99,90,0.08)" }}>
          <RotateCcw size={11} /> Nieuwe offerte
        </button>
      </div>

      {/* Toast notification */}
      <Toast message="Offerte gekopieerd naar klembord" visible={copied} onHide={() => setCopied(false)} />
    </div>
  );
};

// ── Plan Vergelijking — "Wat als" simulatie ──
// Berekent dezelfde behoefte als BP, E3 en E5 met correcte afhankelijkheden

type SimItem = {
  name: string;
  qty: number;
  price: number;
  lt: number;
  status: "betaald" | "inbegrepen" | "niet_beschikbaar" | "alternatief";
  note?: string;
};

type SimResult = {
  totalMnd: number;
  perUser: number;
  items: SimItem[];
  savings: number;
};

function PlanComparison({
  allResults,
  activePlans,
  beheer,
  onboarding,
  margin,
  surcharge,
  isCharity,
  quantities,
  theme,
  isDark,
}: {
  allResults: Record<PlanKey, PlanResult>;
  activePlans: PlanKey[];
  beheer: Record<PlanKey, number>;
  onboarding: Record<PlanKey, number>;
  margin: number;
  surcharge: number;
  isCharity: boolean;
  quantities: Record<PlanKey, Record<string, number>>;
  theme: ThemeColors;
  isDark: boolean;
}) {
  const [showComparison, setShowComparison] = useState(false);

  const simulation = useMemo(() => {
    // 1. Verzamel alle geselecteerde producten — tel quantities op over alle plannen
    const mergedQty: Record<string, number> = {};
    let totalUsers = 0;

    for (const plan of activePlans) {
      const q = quantities[plan] || {};
      for (const [prodId, qty] of Object.entries(q)) {
        if (qty > 0) {
          // Tel op (niet max) — zodat BP(100) + E3(50) + E5(20) = 170 totaal
          mergedQty[prodId] = (mergedQty[prodId] || 0) + qty;
        }
      }
      totalUsers += allResults[plan].users;
    }
    if (totalUsers === 0) return null;

    // 2. Bepaal het totale basis-useraantal (som over alle plannen)
    const basisIds = ["bp", "bs", "bb", "e3", "e5", "o365_e1", "o365_e3", "o365_e5", "f1", "f3"];
    const baseUsers = Math.max(
      basisIds.reduce((sum, id) => sum + (mergedQty[id] || 0), 0),
      totalUsers
    );

    // 3. Simuleer elk plan
    const simResults: Record<PlanKey, SimResult> = {
      BP: { totalMnd: 0, perUser: 0, items: [], savings: 0 },
      E3: { totalMnd: 0, perUser: 0, items: [], savings: 0 },
      E5: { totalMnd: 0, perUser: 0, items: [], savings: 0 },
    };

    for (const targetPlan of ["BP", "E3", "E5"] as PlanKey[]) {
      let licTotal = 0;
      const items: SimItem[] = [];

      // A. Basislicentie toevoegen
      const baseId = targetPlan === "BP" ? "bp" : targetPlan === "E3" ? "e3" : "e5";
      const baseProd = PRODUCTS.find((p) => p.id === baseId);
      if (!baseProd) continue;
      const priceSet = (isCharity && baseProd.charityPrices) ? baseProd.charityPrices : baseProd.prices;
      const basePrice = priceSet[targetPlan] ?? 0;
      const price = +(basePrice * surcharge).toFixed(2);
      const lt = +(price * baseUsers).toFixed(2);
      licTotal += lt;
      items.push({ name: baseProd.name, qty: baseUsers, price, lt, status: "betaald" });

      // B. Add-ons verwerken
      for (const [prodId, qty] of Object.entries(mergedQty)) {
        if (basisIds.includes(prodId) || qty <= 0) continue;

        const prod = PRODUCTS.find((p) => p.id === prodId);
        if (!prod) continue;

        // Copilot: Business ↔ Enterprise variant wisselen + quantities samenvoegen
        let effectiveProd = prod;
        let effectiveId = prodId;
        let effectiveQty = qty;
        if (prodId === "cop_b" && targetPlan !== "BP") {
          // Wissel naar Enterprise variant, tel cop_e erbij
          effectiveQty = qty + (mergedQty["cop_e"] || 0);
          const entProd = PRODUCTS.find((p) => p.id === "cop_e");
          if (entProd) { effectiveProd = entProd; effectiveId = "cop_e"; }
        } else if (prodId === "cop_e" && targetPlan === "BP") {
          // Wissel naar Business variant, tel cop_b erbij
          effectiveQty = qty + (mergedQty["cop_b"] || 0);
          const busProd = PRODUCTS.find((p) => p.id === "cop_b");
          if (busProd) { effectiveProd = busProd; effectiveId = "cop_b"; }
        } else if (prodId === "cop_e" && mergedQty["cop_b"] > 0) {
          // cop_e al verwerkt via cop_b swap hierboven — skip dubbeltelling
          effectiveQty = qty + (mergedQty["cop_b"] || 0);
        } else if (prodId === "cop_b" && targetPlan === "BP" && mergedQty["cop_e"] > 0) {
          // cop_b op BP, maar er is ook cop_e van ander plan — tel samen
          effectiveQty = qty + (mergedQty["cop_e"] || 0);
        }

        // Check of al in items zit (voorkom duplicaten bij Copilot swap)
        if (items.some((i) => i.name === effectiveProd.name)) continue;

        // Check: inbegrepen in dit plan?
        if (effectiveProd.included?.[targetPlan] === true) {
          items.push({ name: effectiveProd.name, qty: effectiveQty, price: 0, lt: 0, status: "inbegrepen" });
          continue;
        }

        // Check: beschikbaar in dit plan?
        const addPriceSet = (isCharity && effectiveProd.charityPrices) ? effectiveProd.charityPrices : effectiveProd.prices;
        const addPrice = addPriceSet[targetPlan];

        if (addPrice === undefined) {
          // Niet beschikbaar — check of er een alternatief is
          if (effectiveId === "comb" && targetPlan !== "BP") {
            // Combined suite: in E3/E5 apart Defender + Purview nodig
            for (const altId of ["def_s", "purv_s"]) {
              const altProd = PRODUCTS.find((p) => p.id === altId);
              if (!altProd) continue;
              // Skip if already included in this plan (E5)
              if (altProd.included?.[targetPlan] === true) {
                if (!items.some((i) => i.name === altProd.name)) {
                  items.push({ name: altProd.name, qty, price: 0, lt: 0, status: "inbegrepen" });
                }
                continue;
              }
              const altPriceSet = (isCharity && altProd.charityPrices) ? altProd.charityPrices : altProd.prices;
              const altPrice = altPriceSet[targetPlan];
              if (altPrice !== undefined && !items.some((i) => i.name === altProd.name)) {
                const ap = +(altPrice * surcharge).toFixed(2);
                const alt = +(ap * effectiveQty).toFixed(2);
                licTotal += alt;
                items.push({ name: `${altProd.name} (vervangt Combined)`, qty: effectiveQty, price: ap, lt: alt, status: "alternatief" as SimItem["status"] });
              }
            }
          } else {
            items.push({ name: effectiveProd.name, qty: effectiveQty, price: 0, lt: 0, status: "niet_beschikbaar" });
          }
          continue;
        }

        const aPrice = +(addPrice * surcharge).toFixed(2);
        const aLt = +(aPrice * effectiveQty).toFixed(2);
        licTotal += aLt;
        items.push({ name: effectiveProd.name, qty: effectiveQty, price: aPrice, lt: aLt, status: "betaald" });
      }

      // C. Beheer + marge
      const avgBeheer = Math.max(beheer.BP, beheer.E3, beheer.E5);
      const beh = +(avgBeheer * baseUsers).toFixed(2);
      const markup = +(licTotal * (margin / 100)).toFixed(2);
      const total = +(licTotal + markup + beh).toFixed(2);

      simResults[targetPlan] = {
        totalMnd: total,
        perUser: baseUsers > 0 ? +(total / baseUsers).toFixed(2) : 0,
        items,
        savings: 0,
      };
    }

    // 4. Besparingen t.o.v. duurste
    const maxTotal = Math.max(simResults.BP.totalMnd, simResults.E3.totalMnd, simResults.E5.totalMnd);
    for (const p of ["BP", "E3", "E5"] as PlanKey[]) {
      simResults[p].savings = +(maxTotal - simResults[p].totalMnd).toFixed(2);
    }

    return { simResults, baseUsers };
  }, [activePlans, quantities, allResults, surcharge, isCharity, margin, beheer, onboarding]);

  if (!simulation) return null;

  const { simResults, baseUsers } = simulation;
  const allPlans: PlanKey[] = ["BP", "E3", "E5"];
  const cheapestPlan = allPlans
    .filter((p) => simResults[p].perUser > 0)
    .reduce<PlanKey | null>((a, b) => {
      if (!a) return b;
      return simResults[a].perUser <= simResults[b].perUser ? a : b;
    }, null);

  return (
    <div className="mb-6">
      <button
        onClick={() => setShowComparison(!showComparison)}
        className="flex items-center gap-2 text-xs font-bold uppercase mb-3 group"
        style={{ letterSpacing: "0.1em", color: theme.textSoft }}
      >
        <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: isDark ? "rgba(74,127,191,0.08)" : "rgba(74,127,191,0.04)", color: "#4A7FBF" }}>
          <ArrowRightLeft size={12} />
        </div>
        {showComparison ? "▾" : "▸"} Planvergelijking
        {!showComparison && cheapestPlan && (
          <span className="text-[10px] font-semibold normal-case tracking-normal ml-1" style={{ color: "#5A9E6F" }}>
            — {PLANS[cheapestPlan]} is voordeligst (€{fmt(simResults[cheapestPlan].perUser)}/user)
          </span>
        )}
        {showComparison && (
          <span className="text-[10px] font-medium normal-case tracking-normal" style={{ color: theme.textFaint }}>
            {baseUsers} users als BP / E3 / E5
          </span>
        )}
      </button>

      {showComparison && (
        <div className="space-y-4">
          {/* 3 kolommen naast elkaar */}
          <div className="grid grid-cols-3 gap-3">
            {allPlans.map((plan) => {
              const sim = simResults[plan];
              const c = PLAN_COLORS[plan];
              const isCheapest = cheapestPlan !== null && plan === cheapestPlan && sim.perUser > 0;
              const includedCount = sim.items.filter((i) => i.status === "inbegrepen").length;
              const unavailCount = sim.items.filter((i) => i.status === "niet_beschikbaar").length;

              return (
                <div
                  key={plan}
                  className="rounded-xl overflow-hidden relative transition-all duration-300"
                  style={{
                    background: isDark ? "rgba(255,255,255,0.03)" : "rgba(255,255,255,0.5)",
                    border: isCheapest ? `2px solid ${c}` : `1px solid ${isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)"}`,
                    boxShadow: isCheapest ? `0 4px 16px ${c}15` : "none",
                  }}
                >
                  <div style={{ height: 3, background: `linear-gradient(90deg, ${c}, ${c}88)` }} />
                <div className="p-4">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold uppercase" style={{ letterSpacing: "0.08em", color: c }}>
                      {PLANS[plan]}
                    </span>
                    {isCheapest && (
                      <span className="text-[8px] font-bold rounded-full px-2 py-0.5" style={{ background: "#5A9E6F", color: "white" }}>
                        Voordeligst
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    {includedCount > 0 && (
                      <span className="text-[9px] font-medium rounded px-1.5 py-0.5" style={{ background: "rgba(90,158,111,0.12)", color: "#5A9E6F" }}>
                        {includedCount} inbegrepen
                      </span>
                    )}
                    {unavailCount > 0 && (
                      <span className="text-[9px] font-medium rounded px-1.5 py-0.5" style={{ background: "rgba(196,99,90,0.12)", color: "#C4635A" }}>
                        {unavailCount} niet beschikbaar
                      </span>
                    )}
                  </div>
                  <div className="text-2xl font-bold mb-0.5" style={{ color: theme.text, fontVariantNumeric: "tabular-nums" }}>
                    €{fmt(sim.totalMnd)}
                  </div>
                  <div className="text-[11px] mb-3" style={{ color: theme.textSoft }}>
                    €{fmt(sim.perUser)}/user/mnd · {baseUsers} users
                  </div>

                  {/* Kosten samenvatting */}
                  <div className="text-xs space-y-1 pt-2" style={{ borderTop: `1px solid ${theme.rowBorder}` }}>
                    <div className="flex justify-between">
                      <span style={{ color: theme.textSoft }}>Per jaar</span>
                      <span style={{ color: theme.text, fontVariantNumeric: "tabular-nums" }}>€{fmt(sim.totalMnd * 12)}</span>
                    </div>
                    {sim.savings > 0 && (
                      <div className="flex justify-between">
                        <span style={{ color: "#5A9E6F" }}>Besparing /mnd</span>
                        <span className="font-semibold" style={{ color: "#5A9E6F", fontVariantNumeric: "tabular-nums" }}>€{fmt(sim.savings)}</span>
                      </div>
                    )}
                  </div>

                  {/* Product breakdown */}
                  <div className="mt-3 pt-2 space-y-1" style={{ borderTop: `1px solid ${theme.rowBorder}` }}>
                    {sim.items.map((item, i) => (
                      <div key={i} className="flex justify-between text-[11px] gap-1">
                        <span
                          className="truncate"
                          style={{
                            color: item.status === "inbegrepen" ? "#5A9E6F"
                              : item.status === "niet_beschikbaar" ? "#C4635A"
                              : theme.textSoft
                          }}
                        >
                          {item.status === "inbegrepen" ? "✓ " : item.status === "niet_beschikbaar" ? "✗ " : ""}
                          {item.name}
                          {item.qty > 1 && item.status !== "niet_beschikbaar" ? ` (${item.qty}×)` : ""}
                        </span>
                        <span
                          className="shrink-0 font-medium"
                          style={{
                            fontVariantNumeric: "tabular-nums",
                            color: item.status === "inbegrepen" ? "#5A9E6F"
                              : item.status === "niet_beschikbaar" ? "#C4635A"
                              : theme.text
                          }}
                        >
                          {item.status === "inbegrepen" ? "€0,00"
                            : item.status === "niet_beschikbaar" ? "N/B"
                            : `€${fmt(item.lt)}`}
                        </span>
                      </div>
                    ))}


                    {/* Wat je mist bij downgrade */}
                    {(() => {
                      const missingFeatures: string[] = [];
                      // BP mist E3/E5 features
                      if (plan === "BP") {
                        missingFeatures.push("Beperkt tot 300 gebruikers per tenant");
                        missingFeatures.push("Geavanceerde DLP & eDiscovery");
                        missingFeatures.push("Windows Enterprise (BP heeft Windows Business)");
                      }
                      // BP en E3 missen E5 features
                      if (plan === "BP" || plan === "E3") {
                        // Map feature names to product name fragments for matching
                        const e5Features: { label: string; match: string }[] = [
                          { label: "Teams Phone", match: "Teams Phone" },
                          { label: "Power BI Pro", match: "Power BI" },
                          { label: "Audio Conferencing", match: "Audio Conferencing" },
                          { label: "Defender Suite", match: "Defender" },
                          { label: "Purview Suite", match: "Purview" },
                          { label: "Entra ID P2", match: "Entra ID P2" },
                        ];
                        const selectedNames = sim.items
                          .filter(i => i.status === "betaald" || i.status === "inbegrepen")
                          .map(i => i.name);
                        const notCovered = e5Features.filter(f =>
                          !selectedNames.some(s => s.includes(f.match))
                        );
                        missingFeatures.push(...notCovered.slice(0, 3).map(f => `${f.label} (in E5 gratis)`));
                      }
                      if (missingFeatures.length === 0) return null;
                      return (
                        <div className="mt-2 pt-2 space-y-0.5" style={{ borderTop: `1px dashed ${theme.rowBorder}` }}>
                          <div className="text-[9px] font-bold uppercase tracking-wider mb-1" style={{ color: "#C49A3C" }}>
                            Wat je mist
                          </div>
                          {missingFeatures.map((f, idx) => (
                            <div key={idx} className="text-[10px] flex items-center gap-1" style={{ color: "#C49A3C" }}>
                              <span>⚠</span> {f}
                            </div>
                          ))}
                        </div>
                      );
                    })()}

                    {sim.items.some((i) => i.note) && (
                      <div className="mt-1 pt-1" style={{ borderTop: `1px dashed ${theme.rowBorder}` }}>
                        {sim.items.filter((i) => i.note).map((i, idx) => (
                          <p key={idx} className="text-[9px] italic" style={{ color: theme.textFaint }}>
                            {i.note}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Advies per plan */}
                  <div className="mt-3 pt-3" style={{ borderTop: `1px solid ${theme.rowBorder}` }}>
                    {(() => {
                      const secCount = sim.items.filter(i => i.name.includes("Defender") || i.name.includes("Purview") || i.name.includes("Entra")).length;
                      const hasIncluded = includedCount > 0;
                      const hasUnavail = unavailCount > 0;

                      // Advies logica per plan
                      if (plan === "BP") {
                        const reasons: string[] = [];
                        if (isCheapest) reasons.push("Laagste kosten per gebruiker");
                        reasons.push("Geschikt voor organisaties tot 300 medewerkers");
                        if (secCount > 0) reasons.push("Security add-ons apart — meer controle over kosten");
                        if (hasUnavail) reasons.push("Sommige enterprise-features niet beschikbaar");
                        return (
                          <div className="space-y-1">
                            <div className="text-[9px] font-bold uppercase tracking-wider" style={{ color: c }}>Kies BP als...</div>
                            {reasons.map((r, i) => (
                              <div key={i} className="text-[10px] flex items-start gap-1.5" style={{ color: theme.textSoft }}>
                                <span className="shrink-0 mt-0.5" style={{ color: c }}>›</span> {r}
                              </div>
                            ))}
                            {baseUsers > 250 && (
                              <div className="text-[10px] mt-1 p-1.5 rounded" style={{ background: "rgba(196,154,60,0.06)", color: "#C49A3C" }}>
                                ⚠ Let op: je zit dicht bij de 300-gebruikerslimiet. Overweeg E3 als je groeit.
                              </div>
                            )}
                          </div>
                        );
                      }
                      if (plan === "E3") {
                        const reasons: string[] = [];
                        if (isCheapest) reasons.push("Beste prijs-kwaliteitverhouding");
                        reasons.push("Onbeperkt gebruikers — schaalbaar");
                        reasons.push("Inclusief Windows, Intune en basis compliance");
                        if (secCount >= 2) reasons.push(`${secCount} security-producten als add-on — overweeg E5 als dit er meer worden`);
                        else reasons.push("Voeg security add-ons toe naar behoefte");
                        return (
                          <div className="space-y-1">
                            <div className="text-[9px] font-bold uppercase tracking-wider" style={{ color: c }}>Kies E3 als...</div>
                            {reasons.map((r, i) => (
                              <div key={i} className="text-[10px] flex items-start gap-1.5" style={{ color: theme.textSoft }}>
                                <span className="shrink-0 mt-0.5" style={{ color: c }}>›</span> {r}
                              </div>
                            ))}
                          </div>
                        );
                      }
                      // E5
                      const reasons: string[] = [];
                      reasons.push("Alles inbegrepen — geen verrassingen");
                      if (hasIncluded) reasons.push(`${includedCount} producten al inbegrepen (geen extra kosten)`);
                      reasons.push("Volledige security: Defender, Purview, Entra ID P2");
                      reasons.push("Teams Phone + Power BI Pro standaard");
                      const e5VsE3 = sim.totalMnd - simResults.E3.totalMnd;
                      if (isCheapest) reasons.push("Goedkoper dan E3 + alle add-ons apart!");
                      else if (e5VsE3 > 0 && e5VsE3 < simResults.E3.totalMnd * 0.15) reasons.push(`Slechts €${fmt(+e5VsE3.toFixed(2))}/mnd meer dan E3 — maar alles inbegrepen`);
                      return (
                        <div className="space-y-1">
                          <div className="text-[9px] font-bold uppercase tracking-wider" style={{ color: c }}>Kies E5 als...</div>
                          {reasons.map((r, i) => (
                            <div key={i} className="text-[10px] flex items-start gap-1.5" style={{ color: theme.textSoft }}>
                              <span className="shrink-0 mt-0.5" style={{ color: c }}>›</span> {r}
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                  </div>
                </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default OverviewTab;
