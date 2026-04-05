import React from "react";
import { AlertCircle, ArrowRight } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { PlanResult } from "../types";
import { fmt } from "../utils/format";

interface MobileTotalBarProps {
  result: PlanResult;
  planColor: string;
  onNext: () => void;
  nextLabel: string;
  errorCount?: number;
}

const MobileTotalBar: React.FC<MobileTotalBarProps> = ({ result, planColor, onNext, nextLabel, errorCount = 0 }) => {
  const { theme, isDark } = useTheme();

  if (result.users === 0) return null;

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50 lg:hidden no-print"
      style={{
        background: isDark ? "rgba(14,21,32,0.95)" : "rgba(232,236,242,0.95)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        borderTop: `1px solid ${isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)"}`,
        boxShadow: "0 -4px 24px rgba(0,0,0,0.15)",
      }}
    >
      <div className="flex items-center justify-between px-4 py-3 mx-auto" style={{ maxWidth: 1400 }}>
        <div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-extrabold tracking-tight" style={{ color: theme.text, fontVariantNumeric: "tabular-nums" }}>
              €{fmt(result.totalMnd)}
            </span>
            <span className="text-[11px] font-medium" style={{ color: theme.textFaint }}>/mnd</span>
            {errorCount > 0 && (
              <span className="ml-2 inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-md" style={{ color: "#C4635A", background: "rgba(196,99,90,0.1)" }}
                aria-label={`${errorCount} validatiefout${errorCount !== 1 ? "en" : ""}`}>
                <AlertCircle size={10} /> {errorCount}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 text-[10px]" style={{ color: theme.textSoft }}>
            <span>{result.users} users</span>
            <span className="font-semibold px-1 py-0.5 rounded tabular-nums" style={{ background: `${planColor}10`, color: planColor }}>€{fmt(result.perUser)}/user</span>
          </div>
        </div>
        <button onClick={onNext}
          className="flex items-center gap-1.5 text-sm font-bold px-5 py-2.5 rounded-xl transition-all duration-300 active:scale-95"
          style={{
            background: `linear-gradient(135deg, ${planColor}, ${planColor}cc)`,
            color: "white",
            boxShadow: `0 4px 16px ${planColor}30`,
          }}>
          {nextLabel} <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
};

export default MobileTotalBar;
