import React, { useState } from "react";
import { Calendar, TrendingUp, AlertCircle, Receipt, ChevronDown, ChevronUp } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { GrandTotal, ContractType } from "../types";
import { fmt } from "../utils/format";
import Glass from "./ui/Glass";

interface CommitmentAnalysisProps {
  grandTotal: GrandTotal;
  contractType: ContractType;
}

const CONTRACT_TERMS: Record<ContractType, { name: string; duration: string; cancelNote: string; renewalNote: string }> = {
  "A/A": {
    name: "Jaarlijks commitment, jaarlijkse betaling",
    duration: "12 maanden",
    cancelNote: "Opzegtermijn: 30 dagen voor einde looptijd. Eerste 7 dagen na aanschaf: gratis annuleren (NCE).",
    renewalNote: "Automatische verlenging per 12 maanden tenzij opgezegd.",
  },
  "A/M": {
    name: "Jaarlijks commitment, maandelijkse betaling",
    duration: "12 maanden",
    cancelNote: "Opzegtermijn: 30 dagen voor einde looptijd. Tussentijds opzeggen niet mogelijk — maandelijkse betaling, maar 12-maanden commitment.",
    renewalNote: "Automatische verlenging per 12 maanden. +5% toeslag t.o.v. jaarlijkse betaling.",
  },
  "M/M": {
    name: "Maandelijks commitment, maandelijkse betaling",
    duration: "1 maand",
    cancelNote: "Per maand opzegbaar. Ideaal voor flexibele organisaties of tijdelijke projecten.",
    renewalNote: "Geen automatische verlenging — loopt door zolang betaald. +20% toeslag t.o.v. jaarlijks.",
  },
};

const CommitmentAnalysis: React.FC<CommitmentAnalysisProps> = ({ grandTotal, contractType }) => {
  const { theme, isDark } = useTheme();
  const [open, setOpen] = useState(false);

  if (grandTotal.users === 0 || grandTotal.totalMnd === 0) return null;

  const terms = CONTRACT_TERMS[contractType];
  const yearlyCommitment = grandTotal.totalYr;
  const threeYearCommitment = +(yearlyCommitment * 3).toFixed(2);
  const firstYearWithOnboarding = grandTotal.totalFirstYr;

  return (
    <Glass className="overflow-hidden">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between p-4 sm:p-5 text-left print-keep group">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "rgba(74,127,191,0.08)", color: "#4A7FBF" }}>
            <Receipt size={14} strokeWidth={2} />
          </div>
          <div>
            <h3 className="text-sm font-bold" style={{ color: theme.text }}>Contractanalyse</h3>
            <p className="text-[11px] tabular-nums" style={{ color: theme.textSoft }}>
              {terms.duration} · €{fmt(grandTotal.totalYr)}/jaar · €{fmt(+(grandTotal.totalYr * 3).toFixed(2))}/3 jaar
            </p>
          </div>
        </div>
        <div className="w-6 h-6 rounded-md flex items-center justify-center transition-all" style={{ background: isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)" }}>
          {open ? <ChevronUp size={13} style={{ color: theme.textFaint }} /> : <ChevronDown size={13} style={{ color: theme.textFaint }} />}
        </div>
      </button>
      {open && (
      <div className="px-4 sm:px-5 pb-4 sm:pb-5" style={{ borderTop: `1px solid ${theme.rowBorder}` }}>

      {/* Cost projection */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-4 mt-3">
        {([
          ["Per maand", grandTotal.totalMnd, "recurring"],
          ["Eerste jaar", firstYearWithOnboarding, "total"],
          ["Jaar 2+", yearlyCommitment, "recurring"],
          ["TCO 3 jaar", threeYearCommitment + (grandTotal.onb > 0 ? grandTotal.onb : 0), "projection"],
        ] as [string, number, string][]).map(([label, value, type]) => (
          <div
            key={label}
            className="rounded-xl p-3 transition-all"
            style={{
              background: type === "total"
                ? isDark ? "rgba(74,127,191,0.08)" : "rgba(74,127,191,0.04)"
                : isDark ? "rgba(140,165,200,0.04)" : "rgba(120,145,180,0.03)",
              border: `1px solid ${type === "total" ? "rgba(74,127,191,0.15)" : theme.rowBorder}`,
            }}
          >
            <div className="text-[9px] uppercase font-bold mb-1.5" style={{ color: type === "total" ? "#4A7FBF" : theme.textFaint, letterSpacing: "0.06em" }}>{label}</div>
            <div className="text-base font-bold" style={{ color: theme.text, fontVariantNumeric: "tabular-nums" }}>€{fmt(value)}</div>
          </div>
        ))}
      </div>

      {/* Contract details */}
      <div className="space-y-2.5">
        <div className="flex items-start gap-2.5">
          <Calendar size={14} className="shrink-0 mt-0.5" style={{ color: "#4A7FBF" }} />
          <div>
            <span className="text-xs font-semibold" style={{ color: theme.text }}>Looptijd: {terms.duration}</span>
            <p className="text-xs mt-0.5" style={{ color: theme.textSoft }}>{terms.renewalNote}</p>
          </div>
        </div>
        <div className="flex items-start gap-2.5">
          <AlertCircle size={14} className="shrink-0 mt-0.5" style={{ color: "#C49A3C" }} />
          <p className="text-xs" style={{ color: theme.textSoft }}>{terms.cancelNote}</p>
        </div>
        {contractType !== "A/A" && (
          <div className="p-3 rounded-xl" style={{ background: isDark ? "rgba(90,158,111,0.06)" : "rgba(90,158,111,0.04)", border: "1px solid rgba(90,158,111,0.1)" }}>
            <div className="flex items-start gap-2.5">
              <TrendingUp size={14} className="shrink-0 mt-0.5" style={{ color: "#5A9E6F" }} />
              <div>
                <p className="text-xs font-semibold" style={{ color: "#5A9E6F" }}>
                  Bespaar €{fmt(+(yearlyCommitment * (contractType === "A/M" ? 0.05 : 0.20) / (contractType === "A/M" ? 1.05 : 1.20)).toFixed(2))}/jaar
                </p>
                <p className="text-[10px] mt-0.5" style={{ color: theme.textSoft }}>
                  Overstappen naar jaarlijkse betaling (A/A) bespaart {contractType === "A/M" ? "5%" : "20%"} op alle licentiekosten.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
      </div>
      )}
    </Glass>
  );
};

export default CommitmentAnalysis;
