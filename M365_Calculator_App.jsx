import React, { useState, useMemo, useEffect, createContext, useContext, memo, useCallback, useRef } from "react";
import {
  Shield, Layers, Server, Phone, Lock, Monitor, Cpu, Database,
  User, LayoutGrid, BarChart3, Search, ChevronLeft, Check, AlertCircle,
  TrendingUp, Zap, Sun, Moon, Minus, Plus,
  Brain, FileText, AlertTriangle, CheckCircle2, XCircle, Heart,
  Printer, RotateCcw, Download, Copy, CheckCheck, Sparkles, Globe
} from "lucide-react";

/* ══════════ THEME ══════════ */
const THEMES = {
  light: {
    bg: "#F5F0E8",
    glass: "rgba(255,255,255,0.65)", glassBorder: "rgba(0,0,0,0.15)", glassBlur: "blur(20px) saturate(1.8)",
    text: "#0f172a", textMuted: "#334155", textSoft: "#64748b", textFaint: "#94a3b8", textPlaceholder: "#cbd5e1",
    inputBg: "rgba(255,255,255,0.5)", inputBorder: "rgba(0,0,0,0.15)",
    rowBorder: "rgba(0,0,0,0.05)", rowHover: "rgba(59,130,246,0.05)",
    orb1: "rgba(59,130,246,0.15)", orb2: "rgba(139,92,246,0.15)", orbBlend: "multiply",
    shadow: "0 20px 40px -10px rgba(148,163,184,0.2)",
    qtyBadgeBg: "rgba(59,130,246,0.1)", qtyBadgeColor: "#1e40af",
    footerColor: "#94a3b8",
    resetBg: "rgba(255,255,255,0.5)", resetColor: "#475569", resetBorder: "rgba(0,0,0,0.15)",
    badgeBg: "rgba(255,255,255,0.6)",
  },
  dark: {
    bg: "radial-gradient(circle at 15% 50%, #2c3e50, #000000)",
    glass: "rgba(255,255,255,0.05)", glassBorder: "rgba(255,255,255,0.1)", glassBlur: "blur(24px)",
    text: "#ffffff", textMuted: "#9ca3af", textSoft: "#9ca3af", textFaint: "#6b7280", textPlaceholder: "#4b5563",
    inputBg: "rgba(0,0,0,0.2)", inputBorder: "rgba(255,255,255,0.05)",
    rowBorder: "rgba(255,255,255,0.05)", rowHover: "rgba(255,255,255,0.05)",
    orb1: "rgba(37,99,235,0.2)", orb2: "rgba(147,51,234,0.2)", orbBlend: "screen",
    shadow: "0 8px 32px 0 rgba(0,0,0,0.36)",
    qtyBadgeBg: "rgba(59,130,246,0.2)", qtyBadgeColor: "#93c5fd",
    footerColor: "#4b5563",
    resetBg: "rgba(255,255,255,0.05)", resetColor: "#e2e8f0", resetBorder: "rgba(255,255,255,0.1)",
    badgeBg: "rgba(255,255,255,0.1)",
  }
};

const ThemeCtx = createContext(undefined);
const useTheme = () => { const ctx = useContext(ThemeCtx); if (!ctx) throw new Error("useTheme must be used within ThemeProvider"); return ctx; };
const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(() => { try { const s = localStorage.getItem("m365_theme"); return s !== null ? s === "dark" : true; } catch { return true; } });
  useEffect(() => { try { localStorage.setItem("m365_theme", isDark ? "dark" : "light"); } catch {} }, [isDark]);
  const theme = isDark ? THEMES.dark : THEMES.light;
  return <ThemeCtx.Provider value={{ theme, isDark, toggle: () => setIsDark(p => !p) }}>{children}</ThemeCtx.Provider>;
};

/* ══════════ PRODUCT DATA ══════════ */
const CAT = { BASIS: "Basislicenties", PROD: "Productiviteit & AI", TEL: "Telefonie & Voice", SEC: "Security — Defender", COMP: "Compliance — Purview", COMB: "Combined Suite", END: "Endpoint & Beheer", STOR: "Storage & Archiving" };
const CAT_COLORS = { [CAT.BASIS]: "#3b82f6", [CAT.PROD]: "#8b5cf6", [CAT.TEL]: "#06b6d4", [CAT.SEC]: "#ef4444", [CAT.COMP]: "#f59e0b", [CAT.COMB]: "#10b981", [CAT.END]: "#6366f1", [CAT.STOR]: "#64748b" };
const CAT_ICONS = { [CAT.BASIS]: Layers, [CAT.PROD]: Brain, [CAT.TEL]: Phone, [CAT.SEC]: Shield, [CAT.COMP]: Lock, [CAT.COMB]: Cpu, [CAT.END]: Monitor, [CAT.STOR]: Database };

const PLANS = { BP: "Business Premium", E3: "Enterprise E3", E5: "Enterprise E5" };
const PLAN_COLORS = { BP: "#3b82f6", E3: "#f59e0b", E5: "#10b981" };

const PRODUCTS = [
  { id: "bp", name: "Microsoft 365 Business Premium", cat: CAT.BASIS, prices: { BP: 20.60 }, charityPrices: { BP: 5.30 }, notes: "Max 300 users", maxBP: 300 },
  { id: "bs", name: "Microsoft 365 Business Standard", cat: CAT.BASIS, prices: { BP: 11.70 }, charityPrices: { BP: 3.00 }, notes: "Max 300 users — zonder security", maxBP: 300 },
  { id: "bb", name: "Microsoft 365 Business Basic", cat: CAT.BASIS, prices: { BP: 5.60 }, charityPrices: { BP: 0.00 }, notes: "Max 300 users — web apps only", maxBP: 300 },
  { id: "e3", name: "Microsoft 365 E3", cat: CAT.BASIS, prices: { E3: 36.50 }, charityPrices: { E3: 9.40 }, notes: "Juli 2026: €39,50 (+8,1%)" },
  { id: "e5", name: "Microsoft 365 E5", cat: CAT.BASIS, prices: { E5: 56.20 }, charityPrices: { E5: 22.80 }, notes: "Juli 2026: €60,00 (+2,6%) — hoogste Enterprise tier" },
  { id: "f1", name: "Microsoft 365 F1 (Frontline)", cat: CAT.BASIS, prices: { BP: 2.10, E3: 2.10, E5: 2.10 }, charityPrices: { BP: 0.00, E3: 0.00, E5: 0.00 }, notes: "Zeer light users — web only, geen desktop apps" },
  { id: "f3", name: "Microsoft 365 F3 (Frontline)", cat: CAT.BASIS, prices: { BP: 9.40, E3: 9.40, E5: 9.40 }, charityPrices: { BP: 2.10, E3: 2.10, E5: 2.10 }, notes: "Light users (web/mobiel + limited desktop)" },
  { id: "cop_b", name: "Copilot for M365 (Business)", cat: CAT.PROD, prices: { BP: 21.00 }, charityPrices: { BP: 19.70 }, notes: "Alleen BP, max 300 users" },
  { id: "cop_e", name: "Copilot for M365 (Enterprise)", cat: CAT.PROD, prices: { E3: 28.10, E5: 28.10 }, charityPrices: { E3: 25.50, E5: 25.50 }, notes: "Vereist E3 of E5 basislicentie" },
  { id: "cop_studio", name: "Copilot Studio (per pack)", cat: CAT.PROD, prices: { BP: 28.00, E3: 28.00, E5: 28.00 }, charityPrices: { BP: 28.00, E3: 28.00, E5: 28.00 }, notes: "Per 25K berichten/mnd — geen nonprofit korting", isPerTenant: true },
  { id: "sec_cop", name: "Security Copilot (SCU)", cat: CAT.SEC, prices: { BP: 4.00, E3: 4.00, E5: 4.00 }, charityPrices: { BP: 4.00, E3: 4.00, E5: 4.00 }, notes: "Per SCU/uur (~€2.920/SCU/mnd) — geen nonprofit korting", isPerTenant: true },
  { id: "pbi", name: "Power BI Pro", cat: CAT.PROD, prices: { BP: 9.40, E3: 9.40 }, charityPrices: { BP: 3.00, E3: 3.00 }, included: { E5: true }, notes: "Inbegrepen in E5" },
  { id: "visio", name: "Visio Plan 2", cat: CAT.PROD, prices: { BP: 14.00, E3: 14.00, E5: 14.00 }, charityPrices: { BP: 4.90, E3: 4.90, E5: 4.90 } },
  { id: "proj", name: "Project Plan 3", cat: CAT.PROD, prices: { BP: 28.00, E3: 28.00, E5: 28.00 }, charityPrices: { BP: 9.80, E3: 9.80, E5: 9.80 } },
  { id: "tp", name: "Teams Phone Standard", cat: CAT.TEL, prices: { BP: 7.00, E3: 7.00 }, charityPrices: { BP: 2.45, E3: 2.45 }, included: { E5: true }, notes: "Inbegrepen in E5" },
  { id: "cd", name: "Calling Plan Domestic", cat: CAT.TEL, prices: { BP: 11.00, E3: 11.00, E5: 11.00 }, charityPrices: { BP: 3.85, E3: 3.85, E5: 3.85 }, notes: "Vereist Teams Phone" },
  { id: "ci", name: "Calling Plan International", cat: CAT.TEL, prices: { BP: 22.00, E3: 22.00, E5: 22.00 }, charityPrices: { BP: 7.70, E3: 7.70, E5: 7.70 }, notes: "Vereist Teams Phone" },
  { id: "ac", name: "Audio Conferencing", cat: CAT.TEL, prices: { BP: 3.60, E3: 3.60 }, charityPrices: { BP: 1.30, E3: 1.30 }, included: { E5: true }, notes: "Inbegrepen in E5" },
  { id: "def_s", name: "Microsoft Defender Suite", cat: CAT.SEC, prices: { BP: 9.20, E3: 11.04 }, charityPrices: { BP: 3.20, E3: 3.90 }, included: { E5: true }, notes: "Bundelt 6 Defender componenten", isSuite: true, suiteItems: ["Entra ID P2", "Endpoint P2", "Office 365 P2", "Identity", "Cloud Apps", "Vuln. Mgmt"] },
  { id: "entra_p2", name: "Entra ID P2", cat: CAT.SEC, prices: { BP: 8.30, E3: 8.30 }, charityPrices: { BP: 2.90, E3: 2.90 }, included: { E5: true } },
  { id: "def_ep", name: "Defender for Endpoint P2", cat: CAT.SEC, prices: { BP: 4.80, E3: 4.80 }, charityPrices: { BP: 1.70, E3: 1.70 }, included: { E5: true } },
  { id: "def_o365", name: "Defender for Office 365 P2", cat: CAT.SEC, prices: { BP: 4.60, E3: 4.60 }, charityPrices: { BP: 1.60, E3: 1.60 }, included: { E5: true } },
  { id: "def_id", name: "Defender for Identity", cat: CAT.SEC, prices: { BP: 4.80, E3: 4.80 }, charityPrices: { BP: 1.70, E3: 1.70 }, included: { E5: true } },
  { id: "def_ca", name: "Defender for Cloud Apps", cat: CAT.SEC, prices: { BP: 3.20, E3: 3.20 }, charityPrices: { BP: 1.10, E3: 1.10 }, included: { E5: true } },
  { id: "purv_s", name: "Microsoft Purview Suite", cat: CAT.COMP, prices: { BP: 9.20, E3: 11.04 }, charityPrices: { BP: 3.20, E3: 3.90 }, included: { E5: true }, notes: "Info Protection, DLP, eDiscovery, Audit", isSuite: true, suiteItems: ["Info Protection", "DLP", "eDiscovery", "Audit", "Insider Risk", "Communication Compliance"] },
  { id: "comb", name: "Defender + Purview Combined", cat: CAT.COMB, prices: { BP: 13.80 }, charityPrices: { BP: 4.80 }, notes: "Alleen BP — vervangt losse Defender + Purview", isSuite: true, suiteItems: ["Defender Suite", "Purview Suite"] },
  { id: "entra_s", name: "Microsoft Entra Suite", cat: CAT.END, prices: { BP: 12.00, E3: 12.00, E5: 12.00 }, charityPrices: { BP: 4.20, E3: 4.20, E5: 4.20 }, notes: "Bevat Entra P2 + Governance + Access", isSuite: true, suiteItems: ["Entra ID P2", "ID Governance", "Verified ID", "Internet Access", "Private Access"] },
  { id: "intune_s", name: "Microsoft Intune Suite", cat: CAT.END, prices: { BP: 10.00, E3: 10.00, E5: 10.00 }, charityPrices: { BP: 3.50, E3: 3.50, E5: 3.50 }, notes: "Remote Help, EPM, Analytics", isSuite: true, suiteItems: ["Remote Help", "EPM", "Advanced Analytics", "Tunnel for MAM", "Firmware-over-the-air"] },
  { id: "def_srv", name: "Defender for Endpoint Server P2", cat: CAT.END, prices: { BP: 15.00, E3: 15.00, E5: 15.00 }, charityPrices: { BP: 5.25, E3: 5.25, E5: 5.25 }, notes: "Per server" },
  { id: "w365", name: "Windows 365 Cloud PC", cat: CAT.END, prices: { BP: 34.00, E3: 34.00, E5: 34.00 }, charityPrices: { BP: 11.90, E3: 11.90, E5: 11.90 } },
  { id: "exo_arch", name: "Exchange Online Archiving", cat: CAT.STOR, prices: { BP: 2.80, E3: 2.80, E5: 2.80 }, charityPrices: { BP: 1.00, E3: 1.00, E5: 1.00 } },
  { id: "sp_stor", name: "SharePoint Extra Storage (per GB)", cat: CAT.STOR, prices: { BP: 0.20, E3: 0.20, E5: 0.20 }, charityPrices: { BP: 0.07, E3: 0.07, E5: 0.07 } },
];

const SURCHARGES = { "A/A": 1.0, "A/M": 1.05, "M/M": 1.2 };
const fmt = (n) => (typeof n === "number" && !isNaN(n) ? n : 0).toLocaleString("nl-NL", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/* ══════════ LOCAL STORAGE ══════════ */
const STORAGE_KEY = "m365_calc_state";
const saveState = (state) => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {} };
const loadState = () => { try { const s = localStorage.getItem(STORAGE_KEY); return s ? JSON.parse(s) : null; } catch { return null; } };

/* ══════════ COPY TO CLIPBOARD ══════════ */
const copyToClipboard = async (text) => { try { await navigator.clipboard.writeText(text); return true; } catch { return false; } };

/* ══════════ GLASS ══════════ */
const Glass = ({ children, className = "", style = {} }) => {
  const { theme } = useTheme();
  return (
    <div style={{ background: theme.glass, backdropFilter: theme.glassBlur, WebkitBackdropFilter: theme.glassBlur, border: `1px solid ${theme.glassBorder}`, boxShadow: theme.shadow, borderRadius: 24, ...style }}
      className={`relative overflow-hidden transition-all duration-500 ease-out ${className}`}>
      <div className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(180deg, rgba(255,255,255,0.05) 0%, transparent 40%)" }} />
      <div className="relative z-10">{children}</div>
    </div>
  );
};

/* ══════════ STEPPER ══════════ */
const Stepper = ({ value, onChange, max = 9999 }) => {
  const { theme, isDark } = useTheme();
  return (
    <div className="flex items-center p-1" style={{ borderRadius: 28, background: isDark ? "rgba(0,0,0,0.2)" : theme.inputBg, border: `1px solid ${theme.inputBorder}` }}>
      <button onClick={() => onChange(Math.max(0, value - 1))} disabled={value <= 0} aria-label="Verlaag aantal"
        className="w-9 h-9 flex items-center justify-center transition-all"
        style={{ borderRadius: 18, background: value > 0 ? (isDark ? "rgba(255,255,255,0.05)" : theme.inputBg) : "transparent", color: value > 0 ? (isDark ? "#fff" : theme.textMuted) : theme.textFaint, cursor: value > 0 ? "pointer" : "not-allowed" }}>
        <Minus size={13} strokeWidth={2.5} />
      </button>
      <input type="number" min="0" max={max} value={value > 0 ? value : ""} placeholder="0"
        onChange={e => { const n = parseInt(e.target.value); if (e.target.value === "") onChange(0); else if (!isNaN(n) && n >= 0 && n <= max) onChange(n); }}
        className="w-12 bg-transparent text-center font-semibold text-sm focus:outline-none"
        style={{ color: theme.text, fontVariantNumeric: "tabular-nums", MozAppearance: "textfield", WebkitAppearance: "none" }} />
      <button onClick={() => onChange(Math.min(max, value + 1))} aria-label="Verhoog aantal"
        className="w-9 h-9 flex items-center justify-center transition-all active:scale-90"
        style={{ borderRadius: 18, background: isDark ? "rgba(59,130,246,0.2)" : "linear-gradient(135deg, #3b82f6, #06b6d4)", color: isDark ? "#93c5fd" : "white", border: isDark ? "1px solid rgba(59,130,246,0.3)" : "none" }}>
        <Plus size={13} strokeWidth={2.5} />
      </button>
    </div>
  );
};

/* ══════════ PRODUCT ROW ══════════ */
const ProductRow = memo(({ product, planKey, qty, setQty, surcharge, isCharity }) => {
  const { theme, isDark } = useTheme();
  const [hov, setHov] = useState(false);
  const priceSet = isCharity && product.charityPrices ? product.charityPrices : product.prices;
  const price = priceSet[planKey];
  const isIncluded = product.included?.[planKey];
  const isAvailable = price !== undefined || isIncluded;
  const active = qty > 0;
  const displayPrice = price ? +(price * surcharge).toFixed(2) : 0;
  const total = +(displayPrice * qty).toFixed(2);
  const catColor = CAT_COLORS[product.cat] || "#3b82f6";
  const Icon = CAT_ICONS[product.cat] || Layers;
  const handleQty = useCallback((v) => setQty(planKey, product.id, v), [setQty, planKey, product.id]);
  if (!isAvailable) return null;

  const isSuite = product.isSuite && product.suiteItems;

  return (
    <div className="relative rounded-xl transition-all duration-200"
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        padding: isSuite ? "16px 16px 14px" : "14px 16px",
        borderBottom: `1px solid ${theme.rowBorder}`,
        opacity: active || isIncluded ? 1 : 0.75,
        transform: hov ? "translateY(-2px)" : "none",
        boxShadow: hov ? "0 4px 12px rgba(0,0,0,0.15)" : "none",
        background: isSuite && (active || isIncluded)
          ? (isDark ? `linear-gradient(135deg, ${catColor}10, ${catColor}05)` : `linear-gradient(135deg, ${catColor}08, ${catColor}03)`)
          : hov ? (isDark ? "rgba(255,255,255,0.05)" : theme.rowHover) : "transparent",
        borderLeft: isSuite ? `3px solid ${active || isIncluded ? catColor : (isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)")}` : "none",
      }}>
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
        <div className="flex items-center gap-3 flex-1" style={{ minWidth: 0 }}>
          <div className="relative shrink-0">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center transition-all duration-300"
              style={{ background: active ? catColor : isIncluded ? "#10b981" : theme.inputBg, boxShadow: active ? `0 4px 12px ${catColor}40` : "none", color: active || isIncluded ? "white" : theme.textFaint }}>
              <Icon size={18} strokeWidth={1.8} />
            </div>
            {isSuite && (
              <div className="absolute -top-1.5 -right-1.5 rounded-md flex items-center justify-center"
                style={{ padding: "1px 5px", fontSize: 9, fontWeight: 800, letterSpacing: "0.05em", background: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.06)", color: active ? catColor : theme.textFaint, border: `1px solid ${isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)"}`, backdropFilter: "blur(8px)" }}>
                {product.suiteItems.length}×
              </div>
            )}
          </div>
          <div className="flex-1" style={{ minWidth: 0 }}>
            <div className="flex items-center gap-2">
              <h4 className="font-semibold text-sm truncate" style={{ color: theme.text }}>{product.name}</h4>
              {isSuite && (
                <span className="shrink-0 rounded-md font-bold uppercase" style={{ fontSize: 9, letterSpacing: "0.1em", padding: "2px 6px", background: `${catColor}18`, color: catColor, border: `1px solid ${catColor}25` }}>Suite</span>
              )}
            </div>
            {product.notes && <p className="text-xs truncate" style={{ color: theme.textSoft, marginTop: 2 }}>{product.notes}</p>}
          </div>
        </div>
        <div className="flex items-center justify-between sm:justify-end gap-3" style={{ paddingLeft: isSuite ? 56 : 52 }}>
          {isIncluded ? (
            <span className="text-xs font-semibold rounded-full" style={{ background: "rgba(16,185,129,0.15)", color: "#10b981", border: "1px solid rgba(16,185,129,0.2)", padding: "6px 12px" }}>
              ✓ Inbegrepen
            </span>
          ) : (
            <>
              <span className="text-xs font-medium" style={{ color: theme.textFaint }}>€{fmt(displayPrice)}/u/m</span>
              <Stepper value={qty} onChange={handleQty} max={product.maxBP && planKey === "BP" ? 300 : 9999} />
            </>
          )}
          <div className="text-right shrink-0" style={{ width: 80 }}>
            <div className="text-base font-bold transition-colors" style={{ color: active ? (isDark ? "rgba(255,255,255,0.9)" : theme.text) : isIncluded ? "#10b981" : theme.textFaint, fontVariantNumeric: "tabular-nums" }}>
              {isIncluded ? "€0,00" : `€${fmt(total)}`}
            </div>
            <div className="uppercase font-medium" style={{ fontSize: 10, letterSpacing: "0.1em", color: isDark ? "#6b7280" : theme.textSoft }}>p/m</div>
          </div>
        </div>
      </div>
      {isSuite && (
        <div className="flex flex-wrap gap-1.5" style={{ marginTop: 10, paddingLeft: 52 }}>
          {product.suiteItems.map(item => (
            <span key={item} className="inline-flex items-center rounded-md transition-colors" style={{
              fontSize: 10, fontWeight: 500, padding: "3px 8px",
              background: active ? `${catColor}12` : isIncluded ? "rgba(16,185,129,0.08)" : (isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)"),
              color: active ? catColor : isIncluded ? "#10b981" : theme.textFaint,
              border: `1px solid ${active ? `${catColor}20` : isIncluded ? "rgba(16,185,129,0.15)" : (isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)")}`,
            }}>
              {item}
            </span>
          ))}
        </div>
      )}
    </div>
  );
});

/* ══════════ VALIDATION ══════════ */
function runAllValidations(allQuantities) {
  const errors = [];
  const q = (plan, id) => (allQuantities[plan] || {})[id] || 0;

  // Business plan: max 300 users per product EN totaal
  for (const pid of ["bp", "bs", "bb"]) {
    const pName = pid === "bp" ? "Business Premium" : pid === "bs" ? "Business Standard" : "Business Basic";
    if (q("BP", pid) > 300) errors.push({ id: `${pid}_300`, msg: `${pName} is beperkt tot maximaal 300 gebruikers. Je hebt er ${q("BP", pid)} geselecteerd.`, severity: "error" });
  }
  const totalBPUsers = q("BP","bp") + q("BP","bs") + q("BP","bb") + q("BP","f1") + q("BP","f3");
  if (totalBPUsers > 300) errors.push({ id: "bp_total_300", msg: `Business-plannen zijn beperkt tot 300 gebruikers totaal per tenant. Je hebt er ${totalBPUsers} geselecteerd — kies Enterprise E3/E5 voor meer.`, severity: "error" });

  // Copilot conflicten
  const bpBaseUsers = q("BP","bp") + q("BP","bs");
  if (q("BP","cop_b") > 0 && (q("E3","cop_e") > 0 || q("E5","cop_e") > 0)) errors.push({ id: "cop_cross", msg: "Je hebt zowel Copilot Business (BP) als Copilot Enterprise (E3/E5) geselecteerd. Kies één van beide — ze kunnen niet gecombineerd worden.", severity: "error" });
  if (q("BP","cop_b") > 0 && bpBaseUsers === 0) errors.push({ id: "bp_cop_no", msg: "BP: Copilot Business is geselecteerd, maar er is geen BP-basislicentie (Premium of Standard). Voeg eerst een basislicentie toe.", severity: "error" });
  if (q("BP","cop_b") > 0 && q("BP","cop_b") > bpBaseUsers && bpBaseUsers > 0) errors.push({ id: "bp_cop_gt", msg: `BP: Je hebt ${q("BP","cop_b")} Copilot-licenties maar slechts ${bpBaseUsers} basislicenties (Premium + Standard). Elke Copilot-gebruiker heeft een basislicentie nodig.`, severity: "error" });
  if (q("E3","cop_e") > 0 && q("E3","e3") === 0) errors.push({ id: "e3_cop_no", msg: "E3: Copilot Enterprise is geselecteerd, maar er is geen E3-basislicentie. Voeg eerst Microsoft 365 E3 toe.", severity: "error" });
  if (q("E3","cop_e") > 0 && q("E3","cop_e") > q("E3","e3") && q("E3","e3") > 0) errors.push({ id: "e3_cop_gt", msg: `E3: Je hebt ${q("E3","cop_e")} Copilot-licenties maar slechts ${q("E3","e3")} E3-basislicenties.`, severity: "error" });
  if (q("E5","cop_e") > 0 && q("E5","e5") === 0) errors.push({ id: "e5_cop_no", msg: "E5: Copilot Enterprise is geselecteerd, maar er is geen E5-basislicentie. Voeg eerst Microsoft 365 E5 toe.", severity: "error" });
  if (q("E5","cop_e") > 0 && q("E5","cop_e") > q("E5","e5") && q("E5","e5") > 0) errors.push({ id: "e5_cop_gt", msg: `E5: Je hebt ${q("E5","cop_e")} Copilot-licenties maar slechts ${q("E5","e5")} E5-basislicenties.`, severity: "error" });

  for (const plan of ["BP", "E3", "E5"]) {
    const isE5 = plan === "E5";
    const planLabel = plan === "BP" ? "Business Premium" : plan === "E3" ? "Enterprise E3" : "Enterprise E5";
    const baseId = plan === "BP" ? "bp" : plan === "E3" ? "e3" : "e5";
    const baseCount = plan === "BP" ? (q(plan,"bp") + q(plan,"bs") + q(plan,"bb") + q(plan,"f1") + q(plan,"f3")) : (q(plan, baseId) + q(plan,"f1") + q(plan,"f3"));

    // Basislicentie check voor add-ons
    const addons = ["pbi","visio","proj","tp","cd","ci","ac","def_s","entra_p2","def_ep","def_o365","def_id","def_ca","purv_s","comb","entra_s","intune_s","cop_studio","sec_cop"];
    const hasAnyAddon = addons.some(a => q(plan, a) > 0);
    if (hasAnyAddon && baseCount === 0) errors.push({ id: `${plan}_nobase`, msg: `${planLabel}: Er zijn add-ons geselecteerd maar geen basislicentie. Voeg eerst een basislicentie toe.`, severity: "error" });

    // Telefonie validaties
    if (isE5 && (q(plan,"cd") > 0 || q(plan,"ci") > 0) && q(plan,"e5") === 0) errors.push({ id: `${plan}_call_nobase`, msg: `${planLabel}: Calling Plan vereist een E5-basislicentie (Teams Phone is inbegrepen in E5). Voeg eerst Microsoft 365 E5 toe.`, severity: "error" });
    if ((q(plan,"cd") > 0 || q(plan,"ci") > 0) && q(plan,"tp") === 0 && !isE5) errors.push({ id: `${plan}_notp`, msg: `${planLabel}: Een Calling Plan vereist Teams Phone Standard. Voeg Teams Phone toe om te kunnen bellen.`, severity: "error" });
    if (q(plan,"cd") > 0 && q(plan,"ci") > 0) errors.push({ id: `${plan}_callx`, msg: `${planLabel}: Domestic en International Calling Plan zijn tegelijk geselecteerd. Kies één van beide — International omvat ook binnenlandse gesprekken.`, severity: "error" });
    if (!isE5 && q(plan,"tp") > 0 && q(plan,"cd") > q(plan,"tp")) errors.push({ id: `${plan}_cdgt`, msg: `${planLabel}: Er zijn ${q(plan,"cd")} Calling Plan-licenties maar slechts ${q(plan,"tp")} Teams Phone-licenties.`, severity: "warning" });
    if (isE5 && q(plan,"cd") > 0 && q(plan,"cd") > q(plan,"e5")) errors.push({ id: `${plan}_cdgt`, msg: `${planLabel}: Er zijn ${q(plan,"cd")} Calling Plan Domestic-licenties maar slechts ${q(plan,"e5")} E5-licenties.`, severity: "warning" });
    if (isE5 && q(plan,"ci") > 0 && q(plan,"ci") > q(plan,"e5")) errors.push({ id: `${plan}_cigt`, msg: `${planLabel}: Er zijn ${q(plan,"ci")} Calling Plan International-licenties maar slechts ${q(plan,"e5")} E5-licenties.`, severity: "warning" });

    // Security & Compliance validaties
    if (q(plan,"def_s") > 0 && (q(plan,"entra_p2") > 0 || q(plan,"def_ep") > 0 || q(plan,"def_o365") > 0 || q(plan,"def_id") > 0 || q(plan,"def_ca") > 0)) errors.push({ id: `${plan}_defx`, msg: `${planLabel}: Defender Suite is geselecteerd samen met losse Defender-componenten. De Suite bevat al alle componenten — verwijder de losse onderdelen om dubbele kosten te voorkomen.`, severity: "error" });
    if (q(plan,"comb") > 0 && (q(plan,"def_s") > 0 || q(plan,"purv_s") > 0)) errors.push({ id: `${plan}_combx`, msg: `${planLabel}: De Combined bundel (Defender + Purview) is geselecteerd samen met een losse Defender Suite of Purview Suite. De Combined bundel vervangt beide — verwijder de losse suites.`, severity: "error" });
    if (q(plan,"entra_s") > 0 && q(plan,"entra_p2") > 0) errors.push({ id: `${plan}_entx`, msg: `${planLabel}: Entra Suite bevat al Entra ID P2. Verwijder de losse Entra ID P2 om dubbele kosten te voorkomen.`, severity: "error" });
  }
  return errors;
}

/* ══════════ MAIN APP ══════════ */
const TABS = ["CLIENT", "BP", "E3", "E5", "ALL"];
const TAB_LABELS = { CLIENT: "Klant", BP: "Business Premium", E3: "Enterprise E3", E5: "Enterprise E5", ALL: "Overzicht" };
const TAB_ICONS_MAP = { CLIENT: User, BP: Layers, E3: Server, E5: Shield, ALL: LayoutGrid };

function AppContent() {
  const { theme, isDark, toggle } = useTheme();
  const saved = useRef(loadState());
  const [tab, setTab] = useState("CLIENT");
  const [mounted, setMounted] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [search, setSearch] = useState("");
  const [mobileSearch, setMobileSearch] = useState(false);
  const [copied, setCopied] = useState(false);
  const [contractType, setContractType] = useState(saved.current?.contractType ?? "A/A");
  const [isCharity, setIsCharity] = useState(saved.current?.isCharity ?? false);
  const [margin, setMargin] = useState(saved.current?.margin ?? 0);
  const [customer, setCustomer] = useState(saved.current?.customer ?? { companyName: "", contactPerson: "", email: "", telefoonnummer: "" });
  const [errors, setErrors] = useState({});
  const [quantities, setQuantities] = useState(saved.current?.quantities ?? { BP: {}, E3: {}, E5: {} });
  const [beheer, setBeheer] = useState(saved.current?.beheer ?? { BP: 0, E3: 0, E5: 0 });
  const [onboarding, setOnboarding] = useState(saved.current?.onboarding ?? { BP: 0, E3: 0, E5: 0 });

  useEffect(() => { setMounted(true); }, []);

  // Auto-save to localStorage
  useEffect(() => {
    const timeout = setTimeout(() => {
      saveState({ contractType, isCharity, margin, customer, quantities, beheer, onboarding });
    }, 500);
    return () => clearTimeout(timeout);
  }, [contractType, isCharity, margin, customer, quantities, beheer, onboarding]);

  const resetPlan = useCallback((plan) => {
    setQuantities(prev => ({ ...prev, [plan]: {} }));
    setBeheer(prev => ({ ...prev, [plan]: 0 }));
    setOnboarding(prev => ({ ...prev, [plan]: 0 }));
  }, []);

  const resetAll = useCallback(() => {
    if (!window.confirm("Weet je zeker dat je de hele offerte wilt wissen? Dit kan niet ongedaan worden.")) return;
    setQuantities({ BP: {}, E3: {}, E5: {} });
    setBeheer({ BP: 0, E3: 0, E5: 0 });
    setOnboarding({ BP: 0, E3: 0, E5: 0 });
    setCustomer({ companyName: "", contactPerson: "", email: "", telefoonnummer: "" });
    setContractType("A/A");
    setMargin(0);
    setIsCharity(false);
    setErrors({});
    setMobileSearch(false);
    setSearch("");
    localStorage.removeItem(STORAGE_KEY);
  }, []);
  const surcharge = SURCHARGES[contractType];

  const setQty = useCallback((plan, productId, val) => {
    setQuantities(prev => ({ ...prev, [plan]: { ...prev[plan], [productId]: val } }));
  }, []);

  const switchTab = (t) => {
    if (t === tab) return;
    if (tab === "CLIENT" && t !== "CLIENT") {
      const e = {};
      if (!customer.companyName.trim()) e.companyName = "Bedrijfsnaam is verplicht";
      if (!customer.contactPerson.trim()) e.contactPerson = "Contactpersoon is verplicht";
      if (Object.keys(e).length) { setErrors(e); return; }
      setErrors({});
    }
    setAnimating(true);
    setTimeout(() => { setTab(t); setSearch(""); setMobileSearch(false); setTimeout(() => setAnimating(false), 50); }, 150);
  };

  const getTotalUsers = (plan) => {
    const q = quantities[plan] || {};
    if (plan === "BP") return (q.bp || 0) + (q.bs || 0) + (q.bb || 0) + (q.f1 || 0) + (q.f3 || 0);
    if (plan === "E3") return (q.e3 || 0) + (q.f1 || 0) + (q.f3 || 0);
    if (plan === "E5") return (q.e5 || 0) + (q.f1 || 0) + (q.f3 || 0);
    return 0;
  };

  const getPrice = (product, plan) => {
    const priceSet = isCharity && product.charityPrices ? product.charityPrices : product.prices;
    return priceSet[plan];
  };

  const calcPlan = (plan) => {
    let licTotal = 0;
    const items = [];
    PRODUCTS.forEach(p => {
      const qty = quantities[plan]?.[p.id] || 0;
      const basePrice = getPrice(p, plan);
      if (qty > 0 && basePrice !== undefined) {
        const price = +(basePrice * surcharge).toFixed(2);
        const lt = +(price * qty).toFixed(2);
        licTotal = +(licTotal + lt).toFixed(2);
        items.push({ ...p, qty, price, lt, plan });
      }
    });
    const markup = +(licTotal * (margin / 100)).toFixed(2);
    const users = getTotalUsers(plan);
    const beh = +((beheer[plan] || 0) * users).toFixed(2);
    const totalMnd = +(licTotal + markup + beh).toFixed(2);
    const totalYr = +(totalMnd * 12).toFixed(2);
    const onb = +(onboarding[plan] || 0);
    const totalFirstYr = +(totalYr + onb).toFixed(2);
    const perUser = users > 0 ? +(totalMnd / users).toFixed(2) : 0;
    return { licTotal, markup, beh, totalMnd, totalYr, onb, totalFirstYr, users, perUser, items };
  };

  const resultBP = useMemo(() => calcPlan("BP"), [quantities, surcharge, margin, beheer, onboarding, isCharity]);
  const resultE3 = useMemo(() => calcPlan("E3"), [quantities, surcharge, margin, beheer, onboarding, isCharity]);
  const resultE5 = useMemo(() => calcPlan("E5"), [quantities, surcharge, margin, beheer, onboarding, isCharity]);

  const grandTotal = useMemo(() => {
    const users = resultBP.users + resultE3.users + resultE5.users;
    const totalMnd = +(resultBP.totalMnd + resultE3.totalMnd + resultE5.totalMnd).toFixed(2);
    return {
      users, totalMnd,
      totalYr: +(resultBP.totalYr + resultE3.totalYr + resultE5.totalYr).toFixed(2),
      onb: +(resultBP.onb + resultE3.onb + resultE5.onb).toFixed(2),
      totalFirstYr: +(resultBP.totalFirstYr + resultE3.totalFirstYr + resultE5.totalFirstYr).toFixed(2),
      perUser: users > 0 ? +(totalMnd / users).toFixed(2) : 0,
    };
  }, [resultBP, resultE3, resultE5]);

  const allValidations = useMemo(() => runAllValidations(quantities), [quantities]);

  const currentResult = tab === "BP" ? resultBP : tab === "E3" ? resultE3 : tab === "E5" ? resultE5 : null;
  const isOverview = tab === "ALL";
  const isClient = tab === "CLIENT";
  const isPlanTab = ["BP", "E3", "E5"].includes(tab);
  const curStepIdx = TABS.indexOf(tab);
  const categories = Object.values(CAT);
  const planColor = PLAN_COLORS[tab] || "#3b82f6";

  const filteredProducts = (cat) => {
    let p = PRODUCTS.filter(pr => pr.cat === cat);
    if (search) p = p.filter(pr => pr.name.toLowerCase().includes(search.toLowerCase()));
    return p.filter(pr => {
      const priceSet = isCharity && pr.charityPrices ? pr.charityPrices : pr.prices;
      return priceSet[tab] !== undefined || pr.included?.[tab];
    });
  };

  const S = {
    label: { fontSize: 10, textTransform: "uppercase", letterSpacing: "0.2em", fontWeight: 700, color: theme.textSoft },
    pill: (bg, color, border) => ({ borderRadius: 9999, background: bg, color, border: border ? `1px solid ${border}` : "none", padding: "4px 12px", fontSize: 12, fontWeight: 600 }),
    btn: (bg, color) => ({ borderRadius: 28, background: bg, color, padding: "10px 24px", fontWeight: 600, fontSize: 14, border: "none", cursor: "pointer", transition: "transform 0.15s" }),
  };

  return (
    <div className="min-h-screen relative transition-all duration-700" style={{ background: theme.bg, paddingBottom: 140 }}>
      <style>{`
        input[type=number]::-webkit-inner-spin-button,input[type=number]::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}
        input[type=number]{-moz-appearance:textfield}
        input::placeholder{color:${theme.textPlaceholder}!important}
        @keyframes fadeSlideIn{from{opacity:0;transform:translateY(20px) scale(0.98)}to{opacity:1;transform:translateY(0) scale(1)}}
        .card-enter{animation:fadeSlideIn 0.6s cubic-bezier(0.16,1,0.3,1) both}
        @media print{
          body{background:#fff!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}
          header,footer,.no-print,button{display:none!important}
          main{display:block!important}
          [style*="backdrop-filter"]{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:white!important;border:1px solid #e5e7eb!important}
          *{color:#000!important;box-shadow:none!important}
          .card-enter{animation:none!important}
        }
      `}</style>

      <div style={{ position: "fixed", top: "-10%", left: "-10%", width: "50vw", height: "50vw", borderRadius: "50%", pointerEvents: "none", background: `radial-gradient(circle,${theme.orb1} 0%,transparent 70%)`, mixBlendMode: theme.orbBlend, filter: "blur(120px)", opacity: isDark ? 1 : 0.3 }} />
      <div style={{ position: "fixed", bottom: "-10%", right: "-10%", width: "50vw", height: "50vw", borderRadius: "50%", pointerEvents: "none", background: `radial-gradient(circle,${theme.orb2} 0%,transparent 70%)`, mixBlendMode: theme.orbBlend, filter: "blur(100px)", opacity: isDark ? 1 : 0.3 }} />

      {/* HEADER */}
      <header className="relative z-20 mx-auto px-4 sm:px-6 pb-4" style={{ maxWidth: 1400, paddingTop: 16, opacity: mounted ? 1 : 0, transform: mounted ? "translateY(0)" : "translateY(-10px)", transition: "all 0.8s cubic-bezier(0.16,1,0.3,1)" }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 flex items-center justify-center" style={{ borderRadius: 16, background: theme.glass, backdropFilter: "blur(20px)", border: `1px solid ${theme.glassBorder}` }}>
              <BarChart3 size={22} style={{ color: isDark ? "#60a5fa" : "#3b82f6" }} strokeWidth={2} />
            </div>
            <div>
              <div className="font-bold" style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.25em", color: isDark ? "#60a5fa" : theme.textSoft }}>Hands On ICT</div>
              <h1 className="text-2xl sm:text-3xl font-bold" style={{ background: isDark ? "linear-gradient(to right,#fff,#fff,rgba(255,255,255,0.6))" : "none", WebkitBackgroundClip: isDark ? "text" : "initial", WebkitTextFillColor: isDark ? "transparent" : theme.text }}>M365 Calculator</h1>
              <div style={{ fontSize: 10, color: theme.textFaint, marginTop: 2, fontStyle: "italic" }}>by Samir Kadri</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {isPlanTab && (
              <>
                <div className="hidden sm:flex items-center gap-2" style={{ borderRadius: 28, background: theme.glass, backdropFilter: "blur(20px)", border: `1px solid ${theme.glassBorder}`, padding: "8px 16px" }}>
                  <Search size={15} style={{ color: theme.textSoft }} />
                  <input type="text" placeholder="Zoek product..." value={search} onChange={e => setSearch(e.target.value)} className="bg-transparent outline-none text-sm" style={{ color: theme.text, width: 140 }} />
                </div>
                <button onClick={() => setMobileSearch(p => !p)} className="sm:hidden w-10 h-10 rounded-full flex items-center justify-center" style={{ background: theme.glass, border: `1px solid ${theme.glassBorder}` }}>
                  <Search size={16} style={{ color: mobileSearch ? "#3b82f6" : theme.textSoft }} />
                </button>
              </>
            )}
            <button onClick={toggle} aria-label={isDark ? "Schakel naar licht thema" : "Schakel naar donker thema"} className="w-10 h-10 rounded-full flex items-center justify-center transition-all" style={{ background: theme.glass, border: `1px solid ${theme.glassBorder}` }}>
              {isDark ? <Sun size={16} style={{ color: "#fbbf24" }} /> : <Moon size={16} style={{ color: "#475569" }} />}
            </button>
            <span className="hidden sm:inline font-medium" style={{ ...S.pill(theme.badgeBg, theme.textSoft, theme.glassBorder), fontSize: 11 }}>v2.0</span>
          </div>
        </div>
      </header>

      {/* STEPPER NAV */}
      <div className="relative z-20 mx-auto px-4 sm:px-6 pb-6" style={{ maxWidth: 1400 }}>
        <div className="flex items-center justify-between gap-0 overflow-x-auto py-2">
          {TABS.map((t, i) => {
            const Icon = TAB_ICONS_MAP[t];
            const done = i < curStepIdx;
            const active = i === curStepIdx;
            const pc = PLAN_COLORS[t] || "#3b82f6";
            return (
              <React.Fragment key={t}>
                {i > 0 && <div className="flex-1 rounded-full transition-all duration-300" style={{ height: 2, minWidth: 16, margin: "0 4px", background: done ? "#3b82f6" : (isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)") }} />}
                <button onClick={() => switchTab(t)} className="flex flex-col items-center gap-1 shrink-0">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all duration-300"
                    style={{ background: active ? `linear-gradient(135deg, ${pc}, ${pc})` : done ? (isDark ? "rgba(59,130,246,0.2)" : "rgba(59,130,246,0.1)") : (isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"), border: active ? "none" : done ? "1px solid rgba(59,130,246,0.3)" : `1px solid ${isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"}`, boxShadow: active ? `0 4px 12px ${pc}60` : "none", color: active ? "white" : done ? "#3b82f6" : (isDark ? "#6b7280" : "#94a3b8") }}>
                    {done ? <Check size={16} strokeWidth={2.5} /> : <Icon size={16} strokeWidth={1.8} />}
                  </div>
                  <span className="font-medium whitespace-nowrap hidden sm:block" style={{ fontSize: 11, color: active ? (isDark ? "white" : "#1e293b") : done ? "#3b82f6" : (isDark ? "#6b7280" : "#94a3b8") }}>{TAB_LABELS[t]}</span>
                </button>
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* MAIN */}
      <main className={`relative z-10 mx-auto px-4 sm:px-6 ${isOverview ? "flex justify-center" : "grid grid-cols-1 lg:grid-cols-12 gap-6"}`}
        style={{ maxWidth: 1400, opacity: animating ? 0 : 1, transform: animating ? "translateY(8px)" : "none", transition: "opacity 200ms, transform 200ms" }}>

        {/* CLIENT TAB */}
        {isClient && (
          <div className="lg:col-span-8 lg:col-start-3 space-y-6 card-enter">
            <Glass className="p-6 sm:p-10">
              <div className="flex items-center gap-4 mb-8 pb-6" style={{ borderBottom: `1px solid ${theme.rowBorder}` }}>
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ background: "rgba(59,130,246,0.1)" }}><User size={28} style={{ color: "#3b82f6" }} /></div>
                <div>
                  <h2 className="text-2xl font-bold" style={{ color: theme.text }}>Klantgegevens</h2>
                  <p className="text-sm" style={{ color: theme.textSoft, opacity: 0.7 }}>Vul de gegevens in voor de offerte</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[["companyName", "Bedrijfsnaam *", "Bijv. Acme B.V."], ["contactPerson", "Contactpersoon *", "Voornaam Achternaam"], ["email", "E-mailadres", "naam@bedrijf.nl"], ["telefoonnummer", "Telefoonnummer", "+31 6 12345678"]].map(([f, l, ph]) => (
                  <div key={f} className="space-y-2">
                    <label className="text-sm font-semibold ml-1" style={{ color: theme.text }}>{l}</label>
                    <input type="text" className="w-full px-4 py-3 rounded-xl outline-none transition-all"
                      style={{ background: theme.inputBg, border: `1px solid ${errors[f] ? '#ef4444' : theme.inputBorder}`, color: theme.text }}
                      placeholder={ph} value={customer[f]} onChange={e => { setCustomer(p => ({ ...p, [f]: e.target.value })); if (errors[f]) setErrors(p => { const n = { ...p }; delete n[f]; return n; }); }} />
                    {errors[f] && <p className="text-xs font-medium flex items-center gap-1 ml-1" style={{ color: "#ef4444" }}><AlertCircle size={12} /> {errors[f]}</p>}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 pt-6" style={{ borderTop: `1px solid ${theme.rowBorder}` }}>
                <div className="space-y-2">
                  <label className="text-sm font-semibold ml-1" style={{ color: theme.text }}>NCE Contractvorm</label>
                  <div className="flex gap-2">
                    {["A/A", "A/M", "M/M"].map(ct => (
                      <button key={ct} onClick={() => setContractType(ct)} className="flex-1 py-3 rounded-xl text-sm font-semibold transition-all"
                        style={{ background: contractType === ct ? "linear-gradient(135deg, #3b82f6, #2563eb)" : theme.inputBg, color: contractType === ct ? "white" : theme.textSoft, border: `1px solid ${contractType === ct ? "transparent" : theme.inputBorder}`, boxShadow: contractType === ct ? "0 4px 12px rgba(59,130,246,0.3)" : "none" }}>
                        {ct} <span className="block font-normal" style={{ fontSize: 10, opacity: 0.7 }}>{ct === "A/A" ? "Basis" : ct === "A/M" ? "+5%" : "+20%"}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold ml-1" style={{ color: theme.text }}>Marge op licenties</label>
                  <div className="relative">
                    <input type="number" min="0" max="100" step="1" value={margin || ""} placeholder="0"
                      onChange={e => setMargin(Math.min(100, Math.max(0, parseFloat(e.target.value) || 0)))}
                      className="w-full px-4 py-3 rounded-xl outline-none transition-all" style={{ background: theme.inputBg, border: `1px solid ${theme.inputBorder}`, color: theme.text, paddingRight: 40 }} />
                    <span className="absolute top-1/2 text-sm font-medium" style={{ right: 16, transform: "translateY(-50%)", color: theme.textFaint }}>%</span>
                  </div>
                  <p className="text-xs ml-1" style={{ color: theme.textFaint }}>0% = kostprijs doorberekenen</p>
                </div>
              </div>
              <div className="mt-6 pt-6" style={{ borderTop: `1px solid ${theme.rowBorder}` }}>
                <div className="flex items-center justify-between rounded-2xl p-4 transition-all cursor-pointer"
                  role="switch" aria-checked={isCharity} tabIndex={0}
                  onClick={() => setIsCharity(!isCharity)}
                  onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setIsCharity(!isCharity); } }}
                  style={{
                    background: isCharity
                      ? (isDark ? "linear-gradient(135deg, rgba(236,72,153,0.15), rgba(168,85,247,0.1))" : "linear-gradient(135deg, rgba(236,72,153,0.08), rgba(168,85,247,0.05))")
                      : theme.inputBg,
                    border: `1px solid ${isCharity ? (isDark ? "rgba(236,72,153,0.3)" : "rgba(236,72,153,0.2)") : theme.inputBorder}`,
                    boxShadow: isCharity ? "0 4px 16px rgba(236,72,153,0.15)" : "none",
                  }}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center transition-all"
                      style={{ background: isCharity ? "linear-gradient(135deg, #ec4899, #a855f7)" : (isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"), color: isCharity ? "white" : theme.textFaint }}>
                      <Heart size={18} strokeWidth={1.8} fill={isCharity ? "white" : "none"} />
                    </div>
                    <div>
                      <div className="text-sm font-semibold" style={{ color: theme.text }}>Nonprofit / Charity licenties</div>
                      <div className="text-xs" style={{ color: theme.textSoft }}>ANBI, stichting of vereniging — tot 75% korting op Microsoft licenties</div>
                    </div>
                  </div>
                  <div className="w-12 h-7 rounded-full p-1 transition-all shrink-0"
                    style={{ background: isCharity ? "linear-gradient(135deg, #ec4899, #a855f7)" : (isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)") }}>
                    <div className="w-5 h-5 rounded-full transition-all"
                      style={{ background: "white", transform: isCharity ? "translateX(20px)" : "translateX(0)", boxShadow: "0 1px 3px rgba(0,0,0,0.2)" }} />
                  </div>
                </div>
                {isCharity && (
                  <div className="flex items-start gap-2 mt-3 p-3 rounded-xl text-xs" style={{ background: isDark ? "rgba(236,72,153,0.08)" : "rgba(236,72,153,0.05)", border: "1px solid rgba(236,72,153,0.15)", color: isDark ? "#f9a8d4" : "#9d174d" }}>
                    <Heart size={14} className="shrink-0 mt-0.5" style={{ color: "#ec4899" }} />
                    <span>Nonprofit-prijzen worden toegepast. Basisplannen ~75% korting, E5 ~60%, add-ons ~65%, Copilot ~9% t.o.v. commercieel. M365 Business Basic is gratis (max 300 users).</span>
                  </div>
                )}
              </div>
              <div className="mt-8 flex justify-end">
                <button onClick={() => switchTab("BP")} className="flex items-center gap-2 font-semibold transition-all"
                  style={{ ...S.btn("linear-gradient(135deg, #3b82f6, #2563eb)", "white"), boxShadow: "0 4px 16px rgba(59,130,246,0.3)" }}>
                  Start Calculatie <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
                </button>
              </div>
            </Glass>
          </div>
        )}

        {/* PLAN TABS */}
        {isPlanTab && (
          <>
            <div className="lg:col-span-8 space-y-6">
              {/* Mobile search bar */}
              {mobileSearch && (
                <div className="sm:hidden card-enter">
                  <Glass className="p-3">
                    <div className="flex items-center gap-2">
                      <Search size={15} style={{ color: theme.textSoft }} />
                      <input type="text" placeholder="Zoek product..." value={search} onChange={e => setSearch(e.target.value)} className="flex-1 bg-transparent outline-none text-sm" style={{ color: theme.text }} autoFocus />
                      {search && <button onClick={() => setSearch("")} className="text-xs" style={{ color: theme.textFaint }}>✕</button>}
                    </div>
                  </Glass>
                </div>
              )}

              <Glass className="p-5 sm:p-6" style={{ borderTop: `4px solid ${planColor}`, borderRadius: 24 }}>
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: planColor, boxShadow: `0 4px 16px ${planColor}40` }}><Layers size={22} color="white" /></div>
                    <div>
                      <h2 className="text-xl font-bold" style={{ color: theme.text }}>{PLANS[tab]}</h2>
                      <div className="flex items-center gap-3 flex-wrap text-xs" style={{ color: theme.textSoft }}>
                        {isCharity && <span className="inline-flex items-center gap-1 rounded-md font-bold" style={{ fontSize: 10, padding: "2px 8px", background: "linear-gradient(135deg, rgba(236,72,153,0.15), rgba(168,85,247,0.1))", color: "#ec4899", border: "1px solid rgba(236,72,153,0.2)" }}><Heart size={10} fill="#ec4899" /> Nonprofit</span>}
                        <span>Contract: <b style={{ color: theme.text }}>{contractType}</b></span><span>•</span>
                        <span>Toeslag: <b style={{ color: theme.text }}>{contractType === "A/A" ? "0%" : contractType === "A/M" ? "+5%" : "+20%"}</b></span>
                        {margin > 0 && <><span>•</span><span>Marge: <b style={{ color: "#10b981" }}>{margin}%</b></span></>}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => resetPlan(tab)} title="Reset dit plan" className="w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-105" style={{ background: theme.inputBg, border: `1px solid ${theme.inputBorder}`, color: theme.textSoft }}>
                      <RotateCcw size={15} />
                    </button>
                    {curStepIdx >= 1 && <button onClick={() => switchTab(TABS[curStepIdx - 1])} className="w-10 h-10 rounded-full flex items-center justify-center transition-all" style={{ background: theme.inputBg, border: `1px solid ${theme.inputBorder}`, color: theme.textSoft }}><ChevronLeft size={18} /></button>}
                    <button onClick={() => switchTab(TABS[curStepIdx + 1])} className="text-sm font-semibold transition-all" style={{ borderRadius: 28, padding: "8px 16px", background: `linear-gradient(135deg, ${planColor}, ${planColor}dd)`, color: "white", boxShadow: `0 4px 12px ${planColor}40` }}>
                      {curStepIdx < 3 ? "Volgend plan →" : "Overzicht →"}
                    </button>
                  </div>
                </div>
              </Glass>

              {(() => {
                const allProds = categories.map(cat => filteredProducts(cat));
                const hasAny = allProds.some(p => p.length > 0);
                if (!hasAny && search) return (
                  <Glass className="p-8 text-center card-enter">
                    <Search size={32} style={{ color: theme.textFaint, margin: "0 auto 12px" }} />
                    <p className="text-sm font-medium" style={{ color: theme.textMuted }}>Geen producten gevonden voor "{search}"</p>
                    <button onClick={() => setSearch("")} className="mt-3 text-xs font-semibold" style={{ color: "#3b82f6" }}>Wis zoekopdracht</button>
                  </Glass>
                );
                return categories.map((cat, ci) => {
                  const prods = allProds[ci];
                  if (!prods.length) return null;
                  const CatIcon = CAT_ICONS[cat];
                  const catColor = CAT_COLORS[cat];
                  const ac = prods.filter(p => (quantities[tab]?.[p.id] || 0) > 0 || p.included?.[tab]).length;
                  return (
                    <div key={cat} className="card-enter" style={{ animationDelay: `${ci * 0.08}s` }}>
                      <Glass className="p-4 sm:p-6">
                        <div className="flex items-center justify-between mb-4 pb-4" style={{ borderBottom: `1px solid ${theme.rowBorder}` }}>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${catColor}15`, border: `1px solid ${catColor}20` }}><CatIcon size={18} style={{ color: catColor }} strokeWidth={1.8} /></div>
                            <div>
                              <h3 className="text-base font-bold" style={{ color: theme.text }}>{cat}</h3>
                              <p style={{ fontSize: 11, color: theme.textSoft }}>{prods.length} product{prods.length !== 1 && "en"}</p>
                            </div>
                          </div>
                          {ac > 0 && <div className="flex items-center gap-1 rounded-full text-xs font-bold" style={{ background: catColor, color: "white", padding: "4px 10px", boxShadow: `0 2px 8px ${catColor}60` }}>{ac} <span className="hidden sm:inline ml-1">actief</span></div>}
                        </div>
                        {prods.map(p => <ProductRow key={p.id} product={p} planKey={tab} qty={quantities[tab]?.[p.id] || 0} setQty={setQty} surcharge={surcharge} isCharity={isCharity} />)}
                      </Glass>
                    </div>
                  );
                });
              })()}

              <Glass className="p-4 sm:p-6 card-enter" style={{ animationDelay: "0.5s" }}>
                <div className="flex items-center gap-3 mb-4 pb-4" style={{ borderBottom: `1px solid ${theme.rowBorder}` }}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(16,185,129,0.1)" }}><FileText size={18} style={{ color: "#10b981" }} /></div>
                  <h3 className="text-base font-bold" style={{ color: theme.text }}>Beheer & Onboarding</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[["Beheerkosten per user/mnd", beheer[tab], v => setBeheer(p => ({ ...p, [tab]: v }))], ["Onboarding (eenmalig)", onboarding[tab], v => setOnboarding(p => ({ ...p, [tab]: v }))]].map(([lbl, val, setter]) => (
                    <div key={lbl} className="space-y-2">
                      <label className="text-xs font-semibold" style={{ color: theme.textSoft }}>{lbl}</label>
                      <div className="relative">
                        <span className="absolute top-1/2 text-sm" style={{ left: 12, transform: "translateY(-50%)", color: theme.textFaint }}>€</span>
                        <input type="number" min="0" step="0.01" value={val || ""} placeholder="0"
                          onChange={e => setter(parseFloat(e.target.value) || 0)}
                          className="w-full rounded-xl text-sm outline-none" style={{ background: theme.inputBg, border: `1px solid ${theme.inputBorder}`, color: theme.text, padding: "10px 12px 10px 28px" }} />
                      </div>
                    </div>
                  ))}
                </div>
              </Glass>
            </div>

            {/* SIDEBAR */}
            <div className="lg:col-span-4">
              <div className="sticky top-8 space-y-4">
                <Glass className="p-5" style={{ borderTop: `4px solid ${planColor}`, borderRadius: 24 }}>
                  <div className="flex items-start justify-between">
                    <div>
                      <div style={S.label}>Maandelijks totaal</div>
                      <div className="flex items-baseline gap-1 mt-2">
                        <span className="text-xl font-light" style={{ color: isDark ? "#9ca3af" : planColor }}>€</span>
                        <span className="text-4xl font-bold" style={{ color: theme.text, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.02em" }}>{fmt(currentResult.totalMnd)}</span>
                      </div>
                    </div>
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${planColor}, ${planColor}cc)`, boxShadow: `0 4px 16px ${planColor}40` }}><TrendingUp size={20} color="white" strokeWidth={1.8} /></div>
                  </div>
                  {currentResult.totalMnd > 0 && (
                    <div className="mt-3 pt-3 space-y-1" style={{ borderTop: `1px solid ${theme.rowBorder}` }}>
                      <div className="flex justify-between text-sm"><span style={{ color: theme.textSoft }}>Licenties</span><span className="font-medium" style={{ color: theme.text }}>€{fmt(currentResult.licTotal)}</span></div>
                      {currentResult.markup > 0 && <div className="flex justify-between text-sm"><span style={{ color: "#10b981" }}>Markup ({margin}%)</span><span className="font-medium" style={{ color: "#10b981" }}>€{fmt(currentResult.markup)}</span></div>}
                      {currentResult.beh > 0 && <div className="flex justify-between text-sm"><span style={{ color: theme.textSoft }}>Beheer</span><span className="font-medium" style={{ color: theme.text }}>€{fmt(currentResult.beh)}</span></div>}
                      <div className="flex justify-between text-sm font-semibold pt-1" style={{ borderTop: `1px solid ${theme.rowBorder}` }}><span style={{ color: theme.text }}>Per jaar</span><span style={{ color: theme.text }}>€{fmt(currentResult.totalYr)}</span></div>
                      {currentResult.perUser > 0 && <div className="flex justify-between text-sm"><span style={{ color: theme.textSoft }}>Per user/mnd</span><span className="font-medium" style={{ color: theme.text }}>€{fmt(currentResult.perUser)}</span></div>}
                    </div>
                  )}
                  {currentResult.users > 0 && <div className="mt-3 text-xs" style={{ color: theme.textSoft }}>{currentResult.users} users geselecteerd</div>}
                </Glass>

                {currentResult?.onb > 0 && (
                  <Glass className="p-5" style={{ borderTop: "4px solid #f59e0b", borderRadius: 24 }}>
                    <div className="flex items-start justify-between">
                      <div>
                        <div style={S.label}>Eenmalig</div>
                        <div className="flex items-baseline gap-1 mt-2">
                          <span className="text-lg font-light" style={{ color: isDark ? "#9ca3af" : "#f59e0b" }}>€</span>
                          <span className="text-3xl font-bold" style={{ color: theme.text, fontVariantNumeric: "tabular-nums" }}>{fmt(currentResult.onb)}</span>
                        </div>
                      </div>
                      <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, #f59e0b, #d97706)", boxShadow: "0 4px 16px rgba(245,158,11,0.3)" }}><Zap size={20} color="white" /></div>
                    </div>
                  </Glass>
                )}

                {allValidations.length > 0 && (
                  <Glass className="p-5 overflow-hidden" style={{ borderTop: "4px solid #ef4444", borderRadius: 24 }}>
                    <div className="font-bold mb-3" style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.2em", color: "#ef4444" }}>⚠️ Validaties ({allValidations.length})</div>
                    <div className="space-y-2 overflow-y-auto" style={{ maxHeight: 160, scrollbarWidth: "thin" }}>
                      {allValidations.map(v => (
                        <div key={v.id} className="flex items-start gap-2 text-xs p-2 rounded-lg" style={{ background: v.severity === "error" ? "rgba(239,68,68,0.1)" : "rgba(245,158,11,0.1)" }}>
                          {v.severity === "error" ? <XCircle size={14} className="shrink-0 mt-0.5" style={{ color: "#ef4444" }} /> : <AlertTriangle size={14} className="shrink-0 mt-0.5" style={{ color: "#f59e0b" }} />}
                          <span style={{ color: isDark ? "#fca5a5" : "#991b1b" }}>{v.msg}</span>
                        </div>
                      ))}
                    </div>
                  </Glass>
                )}

                {allValidations.length === 0 && currentResult?.items?.length > 0 && (
                  <Glass className="p-4" style={{ borderTop: "4px solid #10b981", borderRadius: 24 }}>
                    <div className="flex items-center gap-2 text-sm font-medium" style={{ color: "#10b981" }}><CheckCircle2 size={16} /> Geen conflicten — offerte is geldig</div>
                  </Glass>
                )}

                {currentResult?.items?.length > 0 && (
                  <Glass className="overflow-hidden">
                    <div className="px-5 py-3 text-sm font-semibold" style={{ color: theme.textSoft, borderBottom: `1px solid ${theme.rowBorder}` }}>Specificatie ({currentResult.items.length})</div>
                    <div className="px-3 pb-3 space-y-1 overflow-y-auto" style={{ maxHeight: 200, scrollbarWidth: "thin" }}>
                      {currentResult.items.map(item => (
                        <div key={item.id} className="flex justify-between items-center px-2 py-2 rounded-xl transition-colors"
                          onMouseEnter={e => e.currentTarget.style.background = theme.rowHover} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                          <div className="flex items-center gap-2" style={{ minWidth: 0 }}>
                            <span className="font-bold rounded-full shrink-0" style={{ fontSize: 11, background: theme.qtyBadgeBg, color: theme.qtyBadgeColor, padding: "2px 8px" }}>{item.qty}×</span>
                            <span className="text-xs truncate" style={{ color: theme.textMuted }}>{item.name}</span>
                          </div>
                          <span className="text-xs font-semibold whitespace-nowrap ml-2" style={{ color: theme.text }}>€{fmt(item.lt)}</span>
                        </div>
                      ))}
                    </div>
                  </Glass>
                )}
              </div>
            </div>
          </>
        )}

        {/* OVERVIEW */}
        {isOverview && (() => {
          const allResults = { BP: resultBP, E3: resultE3, E5: resultE5 };
          const activePlans = ["BP", "E3", "E5"].filter(p => allResults[p].items.length > 0);

          const generateQuoteText = () => {
            let txt = `OFFERTE — ${customer.companyName || "Klant"}\n`;
            if (customer.contactPerson) txt += `Contact: ${customer.contactPerson}\n`;
            if (customer.email) txt += `E-mail: ${customer.email}\n`;
            if (customer.telefoonnummer) txt += `Tel: ${customer.telefoonnummer}\n`;
            txt += `Datum: ${new Date().toLocaleDateString("nl-NL")} | Contract: ${contractType}${isCharity ? " | Nonprofit" : ""}${margin > 0 ? ` | Marge: ${margin}%` : ""}\n`;
            txt += `${"═".repeat(60)}\n\n`;
            if (activePlans.length === 0) {
              txt += `Geen producten geselecteerd.\n\n`;
            }
            for (const plan of activePlans) {
              const r = allResults[plan];
              txt += `▸ ${PLANS[plan]} (${r.users} users)\n`;
              txt += `${"─".repeat(40)}\n`;
              r.items.forEach(item => { txt += `  ${item.qty}× ${item.name} — €${fmt(item.price)}/u/m = €${fmt(item.lt)}/m\n`; });
              txt += `\n  Licenties: €${fmt(r.licTotal)}/m\n`;
              if (r.markup > 0) txt += `  Markup (${margin}%): €${fmt(r.markup)}/m\n`;
              if (r.beh > 0) txt += `  Beheer (${r.users} users × €${fmt(beheer[plan])}/u/m): €${fmt(r.beh)}/m\n`;
              txt += `  Totaal: €${fmt(r.totalMnd)}/m | €${fmt(r.totalYr)}/j\n`;
              if (r.onb > 0) txt += `  Onboarding: €${fmt(r.onb)} (eenmalig)\n`;
              txt += `  Eerste jaar: €${fmt(r.totalFirstYr)}\n\n`;
            }
            txt += `${"═".repeat(60)}\n`;
            txt += `GRAND TOTAL: ${grandTotal.users} users | €${fmt(grandTotal.totalMnd)}/m | €${fmt(grandTotal.totalYr)}/j | Eerste jaar: €${fmt(grandTotal.totalFirstYr)}\n`;
            txt += `Gemiddeld €${fmt(grandTotal.perUser)} per user/maand\n\n`;
            txt += `Alle prijzen excl. BTW · NCE-prijzen mrt 2026 · Hands On ICT — Uw Microsoft Partner`;
            return txt;
          };

          const handleCopy = async () => {
            const ok = await copyToClipboard(generateQuoteText());
            if (ok) { setCopied(true); setTimeout(() => setCopied(false), 2000); }
          };

          return (
          <div className="w-full space-y-6 card-enter" style={{ maxWidth: 1000 }}>
            <Glass className="p-6 sm:p-10">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold mb-2" style={{ color: theme.text }}>Offerte Overzicht</h2>
                <div className="flex items-center justify-center gap-2 flex-wrap text-sm" style={{ color: theme.textSoft }}>
                  <span>{customer.companyName || "—"}</span>
                  {customer.contactPerson && <><span>•</span><span>{customer.contactPerson}</span></>}
                  <span>•</span><span>{contractType}</span>
                  <span>•</span><span>{new Date().toLocaleDateString("nl-NL")}</span>
                  {isCharity && <span className="inline-flex items-center gap-1 rounded-md font-bold" style={{ fontSize: 10, padding: "2px 8px", background: "linear-gradient(135deg, rgba(236,72,153,0.15), rgba(168,85,247,0.1))", color: "#ec4899", border: "1px solid rgba(236,72,153,0.2)" }}><Heart size={10} fill="#ec4899" /> Nonprofit</span>}
                </div>
                {/* Action buttons */}
                <div className="flex items-center justify-center gap-3 mt-4">
                  <button onClick={handleCopy} className="flex items-center gap-2 text-sm font-semibold transition-all rounded-full hover:scale-105"
                    style={{ padding: "8px 16px", background: copied ? "rgba(16,185,129,0.15)" : theme.inputBg, border: `1px solid ${copied ? "rgba(16,185,129,0.3)" : theme.inputBorder}`, color: copied ? "#10b981" : theme.textSoft }}>
                    {copied ? <><CheckCheck size={14} /> Gekopieerd!</> : <><Copy size={14} /> Kopieer offerte</>}
                  </button>
                  <button onClick={() => window.print()} className="flex items-center gap-2 text-sm font-semibold transition-all rounded-full hover:scale-105"
                    style={{ padding: "8px 16px", background: theme.inputBg, border: `1px solid ${theme.inputBorder}`, color: theme.textSoft }}>
                    <Printer size={14} /> Print / PDF
                  </button>
                  <button onClick={resetAll} className="flex items-center gap-2 text-sm font-semibold transition-all rounded-full hover:scale-105"
                    style={{ padding: "8px 16px", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", color: "#ef4444" }}>
                    <RotateCcw size={14} /> Nieuw
                  </button>
                </div>
              </div>

              {/* Empty state */}
              {activePlans.length === 0 && (
                <div className="text-center py-8 mb-4 rounded-2xl" style={{ background: isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)", border: `1px dashed ${theme.inputBorder}` }}>
                  <LayoutGrid size={32} style={{ color: theme.textFaint, margin: "0 auto 12px" }} />
                  <p className="text-sm font-medium" style={{ color: theme.textMuted }}>Geen producten geselecteerd</p>
                  <p className="text-xs mt-1" style={{ color: theme.textFaint }}>Ga terug naar een plan om producten toe te voegen</p>
                </div>
              )}

              {/* Plan summary cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                {["BP", "E3", "E5"].map(plan => {
                  const r = allResults[plan];
                  const c = PLAN_COLORS[plan];
                  const hasItems = r.items.length > 0;
                  return (
                    <div key={plan} className="rounded-2xl p-5 transition-all" style={{ background: isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)", border: `1px solid ${isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"}`, borderTop: `3px solid ${hasItems ? c : (isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)")}`, opacity: hasItems ? 1 : 0.5 }}>
                      <div className="text-xs font-bold uppercase mb-3" style={{ letterSpacing: "0.1em", color: hasItems ? c : theme.textFaint }}>{PLANS[plan]}</div>
                      <div className="text-2xl font-bold mb-1" style={{ color: theme.text, fontVariantNumeric: "tabular-nums" }}>€{fmt(r.totalMnd)}</div>
                      <div className="text-xs" style={{ color: theme.textSoft }}>{r.users} users{r.users > 0 ? ` • €${fmt(r.perUser)}/user/mnd` : ""}</div>
                      {hasItems && (
                        <div className="mt-3 pt-3 space-y-1" style={{ borderTop: `1px solid ${theme.rowBorder}` }}>
                          <div className="flex justify-between text-xs"><span style={{ color: theme.textSoft }}>Per jaar</span><span style={{ color: theme.text }}>€{fmt(r.totalYr)}</span></div>
                          {r.onb > 0 && <div className="flex justify-between text-xs"><span style={{ color: theme.textSoft }}>Onboarding</span><span style={{ color: theme.text }}>€{fmt(r.onb)}</span></div>}
                          <div className="flex justify-between text-xs font-semibold"><span style={{ color: theme.text }}>Eerste jaar</span><span style={{ color: c }}>€{fmt(r.totalFirstYr)}</span></div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Detailed line items per plan */}
              {activePlans.length > 0 && (
                <div className="space-y-4 mb-8">
                  <div className="text-xs font-bold uppercase" style={{ letterSpacing: "0.2em", color: theme.textSoft }}>Gedetailleerde specificatie</div>
                  {activePlans.map(plan => {
                    const r = allResults[plan];
                    const c = PLAN_COLORS[plan];
                    return (
                      <div key={plan} className="rounded-2xl overflow-hidden" style={{ border: `1px solid ${isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"}` }}>
                        <div className="px-5 py-3 flex items-center justify-between" style={{ background: isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)", borderBottom: `1px solid ${theme.rowBorder}` }}>
                          <span className="text-sm font-bold" style={{ color: c }}>{PLANS[plan]}</span>
                          <span className="text-xs font-medium" style={{ color: theme.textSoft }}>{r.items.length} product{r.items.length !== 1 ? "en" : ""} • {r.users} users</span>
                        </div>
                        <div className="divide-y" style={{ borderColor: theme.rowBorder }}>
                          {r.items.map(item => (
                            <div key={item.id} className="flex items-center justify-between px-5 py-2.5">
                              <div className="flex items-center gap-3" style={{ minWidth: 0 }}>
                                <span className="text-xs font-bold rounded-md shrink-0" style={{ background: theme.qtyBadgeBg, color: theme.qtyBadgeColor, padding: "2px 8px" }}>{item.qty}×</span>
                                <span className="text-sm truncate" style={{ color: theme.text }}>{item.name}</span>
                              </div>
                              <div className="flex items-center gap-4 shrink-0">
                                <span className="text-xs" style={{ color: theme.textFaint }}>€{fmt(item.price)}/u/m</span>
                                <span className="text-sm font-semibold" style={{ color: theme.text, fontVariantNumeric: "tabular-nums", minWidth: 80, textAlign: "right" }}>€{fmt(item.lt)}</span>
                              </div>
                            </div>
                          ))}
                          {r.markup > 0 && (
                            <div className="flex items-center justify-between px-5 py-2.5">
                              <span className="text-sm" style={{ color: "#10b981" }}>Markup ({margin}%)</span>
                              <span className="text-sm font-semibold" style={{ color: "#10b981", minWidth: 80, textAlign: "right" }}>€{fmt(r.markup)}</span>
                            </div>
                          )}
                          {r.beh > 0 && (
                            <div className="flex items-center justify-between px-5 py-2.5">
                              <span className="text-sm" style={{ color: theme.textSoft }}>Beheer ({r.users} users × €{fmt(beheer[plan])}/u/m)</span>
                              <span className="text-sm font-semibold" style={{ color: theme.text, minWidth: 80, textAlign: "right" }}>€{fmt(r.beh)}</span>
                            </div>
                          )}
                        </div>
                        <div className="px-5 py-3 flex items-center justify-between" style={{ background: isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)", borderTop: `2px solid ${c}30` }}>
                          <span className="text-sm font-bold" style={{ color: theme.text }}>Subtotaal p/m</span>
                          <span className="text-lg font-bold" style={{ color: c, fontVariantNumeric: "tabular-nums" }}>€{fmt(r.totalMnd)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Grand total */}
              <div className="rounded-2xl p-6" style={{ background: isDark ? "rgba(59,130,246,0.1)" : "rgba(59,130,246,0.05)", border: "1px solid rgba(59,130,246,0.2)" }}>
                <div className="text-xs font-bold uppercase mb-3" style={{ letterSpacing: "0.1em", color: "#3b82f6" }}>Grand Total — Alle Plannen</div>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {[["Users", grandTotal.users, false], ["Per maand", grandTotal.totalMnd, true], ["Per jaar", grandTotal.totalYr, true], ["Onboarding", grandTotal.onb, true], ["Eerste jaar", grandTotal.totalFirstYr, true]].map(([label, val, isCur]) => (
                    <div key={label}>
                      <div className="uppercase mb-1" style={{ fontSize: 10, letterSpacing: "0.1em", color: theme.textSoft }}>{label}</div>
                      <div className="text-xl font-bold" style={{ color: theme.text, fontVariantNumeric: "tabular-nums" }}>{isCur ? `€${fmt(val)}` : val}</div>
                    </div>
                  ))}
                </div>
                {grandTotal.users > 0 && (
                  <div className="mt-3 pt-3 text-sm" style={{ borderTop: "1px solid rgba(59,130,246,0.2)", color: theme.textSoft }}>
                    Gemiddeld <b style={{ color: theme.text }}>€{fmt(grandTotal.perUser)}</b> per user / maand over alle plannen
                  </div>
                )}
              </div>

              {/* Validation status */}
              <div className="mt-6 flex items-center justify-center gap-2 p-4 rounded-xl"
                style={{ background: allValidations.length === 0 ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)", border: `1px solid ${allValidations.length === 0 ? "rgba(16,185,129,0.2)" : "rgba(239,68,68,0.2)"}` }}>
                {allValidations.length === 0
                  ? <><CheckCircle2 size={18} style={{ color: "#10b981" }} /><span className="text-sm font-semibold" style={{ color: "#10b981" }}>Offerte is geldig — geen conflicten</span></>
                  : <><XCircle size={18} style={{ color: "#ef4444" }} /><span className="text-sm font-semibold" style={{ color: "#ef4444" }}>{allValidations.length} conflict{allValidations.length !== 1 ? "en" : ""} — corrigeer voor verzending</span></>}
              </div>
              <p className="text-center mt-6" style={{ fontSize: 11, color: theme.footerColor }}>Alle prijzen excl. BTW · NCE-prijzen mrt 2026 · Hands On ICT — Uw Microsoft Partner</p>
            </Glass>
            <div className="flex justify-center gap-3">
              <button onClick={() => switchTab("CLIENT")} className="flex items-center gap-2 font-semibold transition-all"
                style={{ ...S.btn(theme.resetBg, theme.resetColor), border: `1px solid ${theme.resetBorder}` }}>
                <ChevronLeft size={16} /> Terug naar begin
              </button>
            </div>
          </div>
          );
        })()}
      </main>

      <footer className="relative z-10 text-center py-6 mt-8 no-print">
        <p style={{ fontSize: 11, color: theme.footerColor }}>Prijzen onder voorbehoud · NCE-prijzen mrt 2026 · © {new Date().getFullYear()} Hands On ICT</p>
        <p style={{ fontSize: 10, color: theme.textFaint, marginTop: 4 }}>Data wordt automatisch opgeslagen in je browser</p>
      </footer>
    </div>
  );
}

export default function App() {
  return <ThemeProvider><AppContent /></ThemeProvider>;
}
