import React from "react";
import { XCircle, AlertTriangle, CheckCircle2, Wrench } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { ValidationError, PlanKey } from "../types";
import Glass from "./ui/Glass";

interface ValidationPanelProps {
  validations: ValidationError[];
  hasItems: boolean;
  onFix?: (plan: PlanKey, productId: string, qty: number) => void;
}

const ValidationPanel: React.FC<ValidationPanelProps> = ({ validations, hasItems, onFix }) => {
  const { isDark } = useTheme();

  if (validations.length > 0) {
    const errors = validations.filter(v => v.severity === "error");
    const warns = validations.filter(v => v.severity === "warning");
    const hasErrors = errors.length > 0;
    const accentColor = hasErrors ? "#C4635A" : "#C49A3C";

    return (
      <Glass className="overflow-hidden" style={{ borderTop: `3px solid ${accentColor}`, borderRadius: 16 }}>
        <div className="px-4 pt-3 pb-2 flex items-center justify-between" style={{ borderBottom: `1px solid ${isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)"}` }}>
          <div className="font-bold" style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.1em", color: accentColor }}>
            {(() => {
              if (errors.length > 0 && warns.length > 0) return `${errors.length} fout${errors.length !== 1 ? "en" : ""}, ${warns.length} waarschuwing${warns.length !== 1 ? "en" : ""}`;
              if (errors.length > 0) return `${errors.length} fout${errors.length !== 1 ? "en" : ""}`;
              return `${warns.length} waarschuwing${warns.length !== 1 ? "en" : ""}`;
            })()}
          </div>
          <div className="flex items-center gap-1">
            {errors.length > 0 && (
              <span className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold" style={{ background: "rgba(196,99,90,0.12)", color: "#C4635A" }}>
                {errors.length}
              </span>
            )}
            {warns.length > 0 && (
              <span className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold" style={{ background: "rgba(196,154,60,0.12)", color: "#C49A3C" }}>
                {warns.length}
              </span>
            )}
          </div>
        </div>
        <div className="p-3 space-y-2 overflow-y-auto" style={{ maxHeight: 220, scrollbarWidth: "thin" }}>
          {validations.map((v) => (
            <div key={v.id} className="p-2.5 rounded-xl transition-all" style={{
              background: v.severity === "error" ? "rgba(196,99,90,0.06)" : "rgba(196,154,60,0.06)",
              border: `1px solid ${v.severity === "error" ? "rgba(196,99,90,0.1)" : "rgba(196,154,60,0.1)"}`,
            }}>
              <div className="flex items-start gap-2 text-[11px] leading-relaxed">
                {v.severity === "error"
                  ? <XCircle size={13} className="shrink-0 mt-0.5" style={{ color: "#C4635A" }} />
                  : <AlertTriangle size={13} className="shrink-0 mt-0.5" style={{ color: "#C49A3C" }} />}
                <span style={{ color: v.severity === "error" ? (isDark ? "#D4948E" : "#8B4A44") : (isDark ? "#D4BC6E" : "#7A5E30") }}>{v.msg}</span>
              </div>
              {v.fix && onFix && (
                <button
                  onClick={() => { if (!v.fix) return; onFix(v.fix.plan, v.fix.productId, v.fix.qty); }}
                  className="flex items-center gap-1.5 mt-2 ml-5 text-[10px] font-semibold rounded-lg transition-all hover:scale-105 active:scale-95"
                  style={{
                    padding: "4px 12px",
                    background: isDark ? "rgba(74,127,191,0.12)" : "rgba(74,127,191,0.06)",
                    color: "#4A7FBF",
                    border: "1px solid rgba(74,127,191,0.18)",
                  }}
                >
                  <Wrench size={10} /> {v.fix.label}
                </button>
              )}
            </div>
          ))}
        </div>
      </Glass>
    );
  }

  if (hasItems) {
    return (
      <Glass className="p-3" style={{ borderTop: "3px solid #5A9E6F", borderRadius: 16 }}>
        <div className="flex items-center gap-2 text-sm font-medium" style={{ color: "#5A9E6F" }}>
          <CheckCircle2 size={16} /> Offerte is geldig — geen conflicten
        </div>
      </Glass>
    );
  }

  return null;
};

export default ValidationPanel;
