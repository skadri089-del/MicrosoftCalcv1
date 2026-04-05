import React, { useState } from "react";
import {
  AlertCircle, Heart, FlaskConical,
  Building2, ShieldCheck, Wallet, Network,
  ArrowRight, Users, Shield, Sparkles, Crown,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { CustomerInfo, ContractType, PlanKey } from "../types";
import { QUOTE_TEMPLATES } from "../constants/templates";
import Glass from "./ui/Glass";


interface ClientFormProps {
  customer: CustomerInfo;
  setCustomer: React.Dispatch<React.SetStateAction<CustomerInfo>>;
  contractType: ContractType;
  setContractType: (ct: ContractType) => void;
  margin: number;
  setMargin: (m: number) => void;
  isCharity: boolean;
  setIsCharity: (v: boolean) => void;
  errors: Record<string, string>;
  setErrors: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  onNext: (plan?: string) => void;
  onLoadDemo?: (type?: string) => void;
  onGoToAdvisor?: () => void;
  onApplyTemplate?: (
    quantities: Record<PlanKey, Record<string, number>>,
    beheer: Record<PlanKey, number>,
    onboarding: Record<PlanKey, number>
  ) => void;
}

const ICON_MAP: Record<string, React.FC<any>> = { Building2, ShieldCheck, Wallet, Network };

const PLAN_OPTIONS = [
  {
    plan: "BP" as const,
    name: "Business Premium",
    sub: "Tot 300 gebruikers",
    price: "vanaf €20,60",
    color: "#4A7FBF",
    gradient: "linear-gradient(135deg, #4A7FBF, #3A6A9E)",
    icon: Building2,
    features: ["Desktop apps + basis security", "Apparaatbeheer (Intune)", "1 TB opslag per user"],
    badge: "",
  },
  {
    plan: "E3" as const,
    name: "Enterprise E3",
    sub: "Onbeperkt gebruikers",
    price: "vanaf €36,50",
    color: "#C49A3C",
    gradient: "linear-gradient(135deg, #C49A3C, #A88430)",
    icon: Shield,
    features: ["Geen gebruikerslimiet", "Geavanceerde compliance (DLP)", "Alles van BP + meer"],
    badge: "",
  },
  {
    plan: "E5" as const,
    name: "Enterprise E5",
    sub: "Alles inbegrepen",
    price: "vanaf €56,20",
    color: "#5A9E6F",
    gradient: "linear-gradient(135deg, #5A9E6F, #4A8A5E)",
    icon: Crown,
    features: ["Volledige security (Defender + Purview)", "Telefonie inbegrepen (Teams Phone)", "AI analytics (Power BI Pro)"],
    badge: "Meest compleet",
  },
] as const;

const ClientForm: React.FC<ClientFormProps> = ({
  customer, setCustomer, contractType, setContractType,
  margin, setMargin, isCharity, setIsCharity,
  errors, setErrors, onNext, onLoadDemo, onGoToAdvisor, onApplyTemplate,
}) => {
  const { theme, isDark } = useTheme();
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [appliedTemplate, setAppliedTemplate] = useState<string | null>(null);
  const [hoveredPlan, setHoveredPlan] = useState<string | null>(null);

  const fields: [keyof CustomerInfo, string, string, string][] = [
    ["companyName", "Bedrijfsnaam *", "Bijv. Acme B.V.", "text"],
    ["contactPerson", "Contactpersoon *", "Voornaam Achternaam", "text"],
    ["email", "E-mailadres (voor offerte-export)", "naam@bedrijf.nl", "email"],
    ["telefoonnummer", "Telefoonnummer", "+31 6 12345678", "tel"],
  ];

  return (
    <div className="lg:col-span-8 lg:col-start-3 space-y-5 card-enter">

      {/* ── Klantgegevens ── */}
      <Glass className="p-5 sm:p-7">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: isDark ? "rgba(74,127,191,0.12)" : "rgba(74,127,191,0.08)", color: "#4A7FBF" }}>
            <Users size={16} strokeWidth={2} />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold" style={{ color: theme.text }}>Klantgegevens</h2>
              {customer.companyName && <span className="text-[9px] font-medium px-1.5 py-0.5 rounded" style={{ background: "rgba(90,158,111,0.08)", color: "#5A9E6F" }}>Opgeslagen</span>}
            </div>
            <p className="text-[11px]" style={{ color: theme.textFaint }}>Vul de basisgegevens in voor de offerte</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
          {fields.map(([f, l, ph, inputType]) => (
            <div key={f}>
              <label className="text-[11px] font-semibold mb-1.5 block" style={{ color: theme.textSoft }}>{l}</label>
              <input type={inputType}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); onNext(); } }}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm outline-none transition-all duration-200"
                style={{
                  background: theme.inputBg,
                  border: `1.5px solid ${errors[f] ? "#C4635A" : theme.inputBorder}`,
                  color: theme.text,
                  boxShadow: errors[f] ? "0 0 0 3px rgba(196,99,90,0.1)" : "none",
                }}
                placeholder={ph} value={customer[f]}
                onFocus={(e) => { e.currentTarget.style.borderColor = errors[f] ? "#C4635A" : "#4A7FBF"; e.currentTarget.style.boxShadow = errors[f] ? "0 0 0 3px rgba(196,99,90,0.1)" : "0 0 0 3px rgba(74,127,191,0.1)"; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = errors[f] ? "#C4635A" : theme.inputBorder; e.currentTarget.style.boxShadow = errors[f] ? "0 0 0 3px rgba(196,99,90,0.1)" : "none"; }}
                onChange={(e) => { setCustomer((p) => ({ ...p, [f]: e.target.value })); if (errors[f]) setErrors((p) => { const n = { ...p }; delete n[f]; return n; }); }} />
              {errors[f] && <p className="text-[11px] flex items-center gap-1 mt-1.5" style={{ color: "#C4635A" }}><AlertCircle size={11} />{errors[f]}</p>}
            </div>
          ))}
        </div>

        {/* ── Contract + geavanceerd ── */}
        <div className="space-y-4 mt-2 pt-5" style={{ borderTop: `1px solid ${theme.rowBorder}` }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <label className="text-xs font-bold" style={{ color: theme.text }}>Contractvorm</label>
              {isCharity && !showAdvanced && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: "rgba(184,87,138,0.1)", color: "#B8578A" }}>
                  <Heart size={9} className="inline mr-0.5" style={{ verticalAlign: "-1px" }} fill="#B8578A" /> Nonprofit
                </span>
              )}
              {margin > 0 && !showAdvanced && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: "rgba(90,158,111,0.08)", color: "#5A9E6F" }}>{margin}% marge</span>
              )}
            </div>
            <button onClick={() => setShowAdvanced(!showAdvanced)}
              className="text-[11px] font-medium transition-colors" style={{ color: theme.textFaint }}>
              {showAdvanced ? "▾ Minder" : "▸ Geavanceerd"}
            </button>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {([
              { ct: "A/A" as ContractType, label: "Jaarlijks", sub: "12 maanden vast", detail: "Jaarlijkse vooruitbetaling", badge: "Voordeligst", badgeColor: "#5A9E6F", icon: "✦" },
              { ct: "A/M" as ContractType, label: "Jaar / maand", sub: "12 maanden vast", detail: "Maandelijks betalen", badge: "5% toeslag", badgeColor: "#C49A3C", icon: "" },
              { ct: "M/M" as ContractType, label: "Maandelijks", sub: "Flexibel opzegbaar", detail: "Per maand opzegbaar", badge: "20% toeslag", badgeColor: "#C4635A", icon: "" },
            ]).map(({ ct, label, sub, detail, badge, badgeColor, icon }) => {
              const active = contractType === ct;
              return (
                <button key={ct} onClick={() => setContractType(ct)}
                  className="relative p-4 rounded-xl text-left transition-all duration-300"
                  style={{
                    background: active
                      ? isDark ? "rgba(74,127,191,0.1)" : "rgba(74,127,191,0.05)"
                      : isDark ? "rgba(140,165,200,0.04)" : "rgba(100,125,160,0.03)",
                    border: `1.5px solid ${active ? "#4A7FBF" : theme.inputBorder}`,
                    boxShadow: active ? "0 2px 12px rgba(74,127,191,0.12)" : "none",
                  }}>
                  <span className="absolute -top-2.5 right-3 text-[9px] font-bold px-2 py-0.5 rounded-full"
                    style={{ background: isDark ? "#0E1520" : "#E8ECF2", color: badgeColor, border: `1.5px solid ${badgeColor}40`, boxShadow: `0 0 0 2px ${isDark ? "#0E1520" : "#E8ECF2"}` }}>
                    {icon && <span className="mr-0.5">{icon}</span>}{badge}
                  </span>
                  <div className="text-sm font-bold mb-1" style={{ color: active ? "#4A7FBF" : theme.text }}>{label}</div>
                  <div className="text-[11px] mb-0.5" style={{ color: theme.textSoft }}>{sub}</div>
                  <div className="text-[10px]" style={{ color: theme.textFaint }}>{detail}</div>
                </button>
              );
            })}
          </div>
        </div>

        {showAdvanced && (
          <div className="flex items-center gap-4 mt-3 p-3 rounded-xl transition-all" style={{ background: isDark ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.01)", border: `1px solid ${theme.rowBorder}` }}>
            <div className="flex items-center gap-2">
              <label className="text-[11px] font-medium" style={{ color: theme.textFaint }}>Marge</label>
              <input type="number" min="0" max="100" step="1" value={margin || ""} placeholder="0"
                onChange={(e) => setMargin(Math.min(100, Math.max(0, parseFloat(e.target.value) || 0)))}
                className="w-14 text-center text-xs py-1.5 rounded-lg"
                style={{ background: theme.inputBg, border: `1px solid ${theme.inputBorder}`, color: theme.text }} />
              <span className="text-[10px]" style={{ color: theme.textFaint }}>%</span>
            </div>
            <div className="flex items-center gap-2 ml-auto">
              <Heart size={13} style={{ color: isCharity ? "#B8578A" : theme.textFaint }} fill={isCharity ? "#B8578A" : "none"} />
              <span className="text-[11px]" style={{ color: theme.text }}>Nonprofit</span>
              <button onClick={() => setIsCharity(!isCharity)}
                className="w-10 h-5 rounded-full p-0.5 transition-all duration-200" role="switch" aria-checked={isCharity}
                style={{ background: isCharity ? "#B8578A" : isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)" }}>
                <div className="w-4 h-4 rounded-full bg-white transition-all duration-200" style={{ transform: isCharity ? "translateX(20px)" : "translateX(0)", boxShadow: "0 1px 3px rgba(0,0,0,0.2)" }} />
              </button>
            </div>
          </div>
        )}
      </Glass>

      {/* ── Kies een plan ── */}
      <Glass className="p-5 sm:p-7">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: isDark ? "rgba(90,158,111,0.12)" : "rgba(90,158,111,0.08)", color: "#5A9E6F" }}>
              <Sparkles size={16} strokeWidth={2} />
            </div>
            <div>
              <h2 className="text-sm font-bold" style={{ color: theme.text }}>Kies een plan</h2>
              <p className="text-[11px]" style={{ color: theme.textFaint }}>Selecteer het Microsoft 365 plan dat het beste past</p>
            </div>
          </div>
          <button onClick={onGoToAdvisor} className="text-[11px] font-semibold flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition-all hover:scale-105 active:scale-95"
            style={{ color: "white", background: "linear-gradient(135deg, #5A9E6F, #4A8A5E)", boxShadow: "0 2px 8px rgba(90,158,111,0.2)" }}>
            <Sparkles size={11} /> Licentie-advies
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {PLAN_OPTIONS.map(({ plan, name, sub, price, color, gradient, icon: PlanIcon, features, badge }) => {
            const isHovered = hoveredPlan === plan;
            return (
              <button
                key={plan}
                onClick={() => onNext(plan)}
                onMouseEnter={() => setHoveredPlan(plan)}
                onMouseLeave={() => setHoveredPlan(null)}
                className="relative p-4 rounded-xl text-left transition-all duration-300 group"
                style={{
                  background: isDark
                    ? isHovered ? `${color}12` : "rgba(255,255,255,0.03)"
                    : isHovered ? `${color}06` : "rgba(255,255,255,0.7)",
                  border: `1.5px solid ${isHovered ? `${color}50` : isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"}`,
                  transform: isHovered ? "translateY(-2px)" : "none",
                  boxShadow: isHovered ? `0 8px 24px ${color}15` : "none",
                }}
              >
                {badge && (
                  <span className="absolute -top-2.5 right-3 text-[9px] font-bold rounded-full px-2.5 py-0.5"
                    style={{ background: color, color: "white", boxShadow: `0 2px 8px ${color}40` }}>
                    {badge}
                  </span>
                )}
                <div className="flex items-center gap-2.5 mb-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300"
                    style={{
                      background: isHovered ? gradient : `${color}12`,
                      color: isHovered ? "white" : color,
                      boxShadow: isHovered ? `0 4px 12px ${color}30` : "none",
                    }}>
                    <PlanIcon size={16} strokeWidth={2} />
                  </div>
                  <div>
                    <div className="text-sm font-bold" style={{ color: theme.text }}>{name}</div>
                    <div className="text-[10px]" style={{ color: theme.textFaint }}>{sub}</div>
                  </div>
                </div>
                <div className="text-xs font-bold mb-3" style={{ color }}>
                  {isCharity ? "Nonprofit prijzen" : price}
                  <span className="font-normal text-[10px] ml-0.5" style={{ color: theme.textFaint }}>/user/mnd</span>
                </div>
                <div className="space-y-1.5">
                  {features.map((f) => (
                    <div key={f} className="flex items-center gap-1.5 text-[10px]" style={{ color: theme.textSoft }}>
                      <div className="w-1 h-1 rounded-full shrink-0" style={{ background: color }} />
                      {f}
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-center justify-center gap-1.5 py-2 rounded-lg text-[11px] font-semibold transition-all duration-300"
                  style={{
                    background: isHovered ? gradient : `${color}08`,
                    color: isHovered ? "white" : color,
                    boxShadow: isHovered ? `0 2px 8px ${color}25` : "none",
                  }}>
                  Configureer {plan} <ArrowRight size={12} />
                </div>
              </button>
            );
          })}
        </div>

        {/* Quick comparison */}
        <div className="mt-4 p-3 rounded-xl" style={{ background: isDark ? "rgba(140,165,200,0.03)" : "rgba(100,125,160,0.02)", border: `1px solid ${theme.rowBorder}` }}>
          <table className="w-full text-[10px]">
            <thead>
              <tr>
                <th className="text-left font-medium pb-1.5" style={{ color: theme.textFaint }}>Feature</th>
                <th className="text-center font-bold pb-1.5" style={{ color: "#4A7FBF" }}>BP</th>
                <th className="text-center font-bold pb-1.5" style={{ color: "#C49A3C" }}>E3</th>
                <th className="text-center font-bold pb-1.5" style={{ color: "#5A9E6F" }}>E5</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["Max gebruikers", "300", "Onbeperkt", "Onbeperkt"],
                ["Desktop Office apps", "✓ Business", "✓ Enterprise", "✓ Enterprise"],
                ["Windows licentie", "✓ Business", "✓ Enterprise", "✓ Enterprise"],
                ["Defender security", "✓ Defender for Business", "Add-on (P1 vanaf 2026)", "✓ Volledige suite"],
                ["Teams Phone", "Add-on", "Add-on", "✓ Inbegrepen"],
                ["Power BI Pro", "Add-on", "Add-on", "✓ Inbegrepen"],
                ["Compliance (Purview)", "Beperkt (AIP P1)", "Basis DLP + eDiscovery", "✓ Volledige suite"],
              ].map(([feature, bp, e3, e5]) => (
                <tr key={feature} style={{ borderTop: `1px solid ${theme.rowBorder}` }}>
                  <td className="py-1 font-medium" style={{ color: theme.textSoft }}>{feature}</td>
                  {[bp, e3, e5].map((val, ci) => (
                    <td key={ci} className="text-center py-1" style={{
                      color: val.startsWith("✓") ? "#5A9E6F" : val === "—" ? theme.textFaint : theme.textSoft,
                      fontWeight: val.startsWith("✓") ? 600 : 400,
                    }}>{val}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Templates + Advies */}
        <div className="flex items-center justify-between flex-wrap gap-2 mt-5 pt-4" style={{ borderTop: `1px solid ${theme.rowBorder}` }}>
          <div className="flex gap-1.5">
            <span className="text-[10px] font-medium self-center mr-1" style={{ color: theme.textFaint }}>Snelstart:</span>
            {QUOTE_TEMPLATES.map((t) => {
              const Icon = ICON_MAP[t.icon] || Building2;
              const isApplied = appliedTemplate === t.id;
              return (
                <button key={t.id} title={t.description}
                  onClick={() => {
                    if (onApplyTemplate) {
                      const fallback = { BP: 0, E3: 0, E5: 0 };
                      onApplyTemplate(t.quantities ?? { BP: {}, E3: {}, E5: {} }, t.beheer ?? fallback, t.onboarding ?? fallback);
                    }
                    setAppliedTemplate(t.id);
                    setTimeout(() => setAppliedTemplate(null), 2000);
                  }}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10px] font-medium transition-all duration-200 hover:scale-105"
                  style={{ background: isApplied ? "rgba(90,158,111,0.1)" : theme.inputBg, border: `1px solid ${isApplied ? "rgba(90,158,111,0.25)" : theme.inputBorder}`, color: isApplied ? "#5A9E6F" : theme.textSoft }}>
                  <Icon size={10} /> {isApplied ? "✓" : t.name}
                </button>
              );
            })}
          </div>
        </div>
      </Glass>

      {/* Demo scenario's */}
      {onLoadDemo && (
        <Glass className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <FlaskConical size={12} style={{ color: theme.textFaint }} />
            <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: theme.textFaint }}>Demo scenario's — vul direct een complete offerte</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {([
              { type: "bp", label: "MKB", sub: "150 users · BP", color: "#4A7FBF" },
              { type: "e3", label: "Enterprise", sub: "250 users · E3 + F3", color: "#C49A3C" },
              { type: "e5", label: "Security-first", sub: "400 users · E5 + F3", color: "#5A9E6F" },
              { type: "mix", label: "Hybride", sub: "BP + E3 + E5 mix", color: "#8B6FB0" },
              { type: "nonprofit", label: "Nonprofit", sub: "25 users · BB + BP", color: "#B8578A" },
            ]).map((opt) => (
              <button key={opt.type} onClick={() => onLoadDemo(opt.type)}
                className="p-2.5 rounded-xl text-left transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
                style={{ background: isDark ? `${opt.color}08` : `${opt.color}05`, border: `1px solid ${opt.color}15` }}>
                <div className="text-[11px] font-bold" style={{ color: opt.color }}>{opt.label}</div>
                <div className="text-[9px] mt-0.5" style={{ color: theme.textFaint }}>{opt.sub}</div>
              </button>
            ))}
          </div>
        </Glass>
      )}
    </div>
  );
};

export default ClientForm;
