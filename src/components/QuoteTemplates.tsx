import React, { useState } from "react";
import { Building2, ShieldCheck, Wallet, Network, Check } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { PlanKey } from "../types";
import { QUOTE_TEMPLATES, QuoteTemplate } from "../constants/templates";
import Glass from "./ui/Glass";
import type { LucideIcon } from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = { Building2, ShieldCheck, Wallet, Network };

interface QuoteTemplatesProps {
  onApply: (
    quantities: Record<PlanKey, Record<string, number>>,
    beheer: Record<PlanKey, number>,
    onboarding: Record<PlanKey, number>
  ) => void;
}

const QuoteTemplates: React.FC<QuoteTemplatesProps> = ({ onApply }) => {
  const { theme, isDark } = useTheme();
  const [appliedId, setAppliedId] = useState<string | null>(null);

  const handleApply = (template: QuoteTemplate) => {
    const fallback = { BP: 0, E3: 0, E5: 0 };
    const fallbackQty = { BP: {}, E3: {}, E5: {} };
    onApply(
      template.quantities ?? fallbackQty,
      template.beheer ?? fallback,
      template.onboarding ?? fallback
    );
    setAppliedId(template.id);
    setTimeout(() => setAppliedId(null), 2500);
  };

  return (
    <Glass className="p-4 sm:p-5">
      <p className="text-xs font-bold uppercase mb-3" style={{ letterSpacing: "0.08em", color: theme.textFaint }}>
        Snelstart — kies een template
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {QUOTE_TEMPLATES.map((t) => {
          const Icon = ICON_MAP[t.icon] || Building2;
          const isApplied = appliedId === t.id;
          return (
            <button
              key={t.id}
              onClick={() => handleApply(t)}
              className="p-3 rounded-xl text-left transition-all hover:scale-[1.02] active:scale-[0.98]"
              style={{
                background: isApplied
                  ? isDark ? "rgba(90,158,111,0.1)" : "rgba(90,158,111,0.06)"
                  : isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.015)",
                border: `1px solid ${isApplied ? "rgba(90,158,111,0.3)" : theme.rowBorder}`,
              }}
            >
              <div className="w-7 h-7 rounded-lg flex items-center justify-center mb-1.5"
                style={{ background: isApplied ? "#5A9E6F" : `${t.color}12`, color: isApplied ? "white" : t.color }}>
                {isApplied ? <Check size={14} /> : <Icon size={14} />}
              </div>
              <div className="text-xs font-semibold" style={{ color: theme.text }}>{t.name}</div>
              <div className="text-[10px] mt-0.5" style={{ color: theme.textFaint }}>{t.description}</div>
            </button>
          );
        })}
      </div>
    </Glass>
  );
};

export default QuoteTemplates;
