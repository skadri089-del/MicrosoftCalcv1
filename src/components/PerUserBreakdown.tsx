import React, { useState } from "react";
import { ChevronDown, ChevronUp, User } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { PlanKey, PlanResult } from "../types";
import { PLANS, PLAN_COLORS } from "../constants/plans";
import { fmt } from "../utils/format";
import Glass from "./ui/Glass";

interface PerUserBreakdownProps {
  resultBP: PlanResult;
  resultE3: PlanResult;
  resultE5: PlanResult;
}

const PerUserBreakdown: React.FC<PerUserBreakdownProps> = ({ resultBP, resultE3, resultE5 }) => {
  const { theme, isDark } = useTheme();
  const [open, setOpen] = useState(false);

  const plans = [
    { key: "BP" as PlanKey, result: resultBP },
    { key: "E3" as PlanKey, result: resultE3 },
    { key: "E5" as PlanKey, result: resultE5 },
  ].filter((p) => p.result.users > 0);

  if (plans.length === 0) return null;

  return (
    <Glass className="overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 transition-colors group"
        style={{ color: theme.textSoft }}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: isDark ? "rgba(139,111,176,0.1)" : "rgba(139,111,176,0.06)", color: "#8B6FB0" }}>
            <User size={14} strokeWidth={2} />
          </div>
          <span className="text-sm font-bold" style={{ color: theme.text }}>Kosten per gebruiker</span>
        </div>
        <div className="w-6 h-6 rounded-md flex items-center justify-center transition-all" style={{ background: isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)" }}>
          {open ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        </div>
      </button>

      {open && (
        <div className="px-5 pb-5">
          <div className="overflow-x-auto">
            <table className="w-full text-xs" style={{ minWidth: 400 }}>
              <thead>
                <tr style={{ borderBottom: `2px solid ${theme.rowBorder}` }}>
                  <th className="text-left py-2.5 font-bold text-[11px]" style={{ color: theme.textFaint }}>Onderdeel</th>
                  {plans.map((p) => (
                    <th key={p.key} className="text-right py-2.5" style={{ color: PLAN_COLORS[p.key] }}>
                      <div className="text-[11px] font-bold">{PLANS[p.key]}</div>
                      <div className="text-[9px] font-medium" style={{ color: theme.textFaint }}>{p.result.users} users</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {/* Base license cost per gebruiker */}
                <tr style={{ borderBottom: `1px solid ${theme.rowBorder}` }}>
                  <td className="py-1.5" style={{ color: theme.textMuted }}>Licenties per gebruiker</td>
                  {plans.map((p) => (
                    <td key={p.key} className="text-right py-1.5 font-medium" style={{ color: theme.text, fontVariantNumeric: "tabular-nums" }}>
                      €{fmt(p.result.users > 0 ? +(p.result.licTotal / p.result.users).toFixed(2) : 0)}
                    </td>
                  ))}
                </tr>

                {/* Markup per gebruiker */}
                {plans.some((p) => p.result.markup > 0) && (
                  <tr style={{ borderBottom: `1px solid ${theme.rowBorder}` }}>
                    <td className="py-1.5" style={{ color: "#5A9E6F" }}>Markup per gebruiker</td>
                    {plans.map((p) => (
                      <td key={p.key} className="text-right py-1.5 font-medium" style={{ color: "#5A9E6F", fontVariantNumeric: "tabular-nums" }}>
                        {p.result.markup > 0 && p.result.users > 0 ? `€${fmt(+(p.result.markup / p.result.users).toFixed(2))}` : "—"}
                      </td>
                    ))}
                  </tr>
                )}

                {/* Beheer per gebruiker */}
                {plans.some((p) => p.result.beh > 0) && (
                  <tr style={{ borderBottom: `1px solid ${theme.rowBorder}` }}>
                    <td className="py-1.5" style={{ color: theme.textMuted }}>Beheer per gebruiker</td>
                    {plans.map((p) => (
                      <td key={p.key} className="text-right py-1.5 font-medium" style={{ color: theme.text, fontVariantNumeric: "tabular-nums" }}>
                        {p.result.beh > 0 && p.result.users > 0 ? `€${fmt(+(p.result.beh / p.result.users).toFixed(2))}` : "—"}
                      </td>
                    ))}
                  </tr>
                )}

                {/* Total per gebruiker */}
                <tr style={{ borderTop: `2px solid ${isDark ? "rgba(140,165,200,0.1)" : "rgba(100,125,160,0.1)"}` }}>
                  <td className="py-2.5 font-bold" style={{ color: theme.text }}>Totaal per gebruiker/mnd</td>
                  {plans.map((p) => (
                    <td key={p.key} className="text-right py-2 font-bold" style={{ color: PLAN_COLORS[p.key], fontVariantNumeric: "tabular-nums" }}>
                      €{fmt(p.result.perUser)}
                    </td>
                  ))}
                </tr>

                {/* Annual per gebruiker */}
                <tr>
                  <td className="py-1.5" style={{ color: theme.textFaint }}>Per user/jaar</td>
                  {plans.map((p) => (
                    <td key={p.key} className="text-right py-1.5" style={{ color: theme.textSoft, fontVariantNumeric: "tabular-nums" }}>
                      €{fmt(+(p.result.perUser * 12).toFixed(2))}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Glass>
  );
};

export default PerUserBreakdown;
