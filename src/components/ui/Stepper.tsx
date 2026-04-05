import React, { useRef, useEffect } from "react";
import { Minus, Plus } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

interface StepperProps {
  value: number;
  onChange: (val: number) => void;
  max?: number;
}

const Stepper: React.FC<StepperProps> = ({ value, onChange, max = 9999 }) => {
  const { theme, isDark } = useTheme();
  const valRef = useRef(value);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => { valRef.current = value; }, [value]);
  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  const startHold = (delta: number) => {
    const next = Math.max(0, Math.min(max, valRef.current + delta));
    onChange(next);
    valRef.current = next;
    let delay = 250;
    const tick = () => {
      const n = Math.max(0, Math.min(max, valRef.current + delta));
      onChange(n);
      valRef.current = n;
      delay = Math.max(40, delay * 0.82);
      timerRef.current = setTimeout(tick, delay);
    };
    timerRef.current = setTimeout(tick, delay);
  };

  const stopHold = () => {
    if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null; }
  };

  const hasValue = value > 0;

  return (
    <div className="flex items-center" style={{
      borderRadius: 10,
      padding: 2,
      background: isDark ? "rgba(140,165,200,0.06)" : "rgba(100,125,160,0.05)",
      border: `1px solid ${hasValue ? "rgba(74,127,191,0.15)" : isDark ? "rgba(140,165,200,0.08)" : "rgba(100,125,160,0.08)"}`,
      transition: "border-color 0.2s",
    }}>
      <button
        onMouseDown={() => startHold(-1)} onMouseUp={stopHold} onMouseLeave={stopHold}
        onTouchStart={(e) => { e.preventDefault(); startHold(-1); }} onTouchEnd={stopHold}
        disabled={value <= 0}
        aria-label="Verlaag"
        className="w-6 h-6 flex items-center justify-center transition-all select-none active:scale-90"
        style={{
          borderRadius: 7,
          color: hasValue ? theme.textSoft : theme.textFaint,
          cursor: hasValue ? "pointer" : "not-allowed",
          opacity: hasValue ? 1 : 0.4,
        }}>
        <Minus size={10} strokeWidth={2.5} />
      </button>
      <input type="number" min="0" max={max} value={value > 0 ? value : ""} placeholder="0"
        onChange={(e) => { const n = parseInt(e.target.value); if (e.target.value === "") { valRef.current = 0; onChange(0); } else if (!isNaN(n) && n >= 0 && n <= max) { valRef.current = n; onChange(n); } }}
        className="w-10 bg-transparent text-center font-semibold text-xs focus:outline-none"
        style={{ color: hasValue ? theme.text : theme.textFaint, fontVariantNumeric: "tabular-nums", MozAppearance: "textfield" as any, WebkitAppearance: "none" as any }} />
      <button
        onMouseDown={() => startHold(1)} onMouseUp={stopHold} onMouseLeave={stopHold}
        onTouchStart={(e) => { e.preventDefault(); startHold(1); }} onTouchEnd={stopHold}
        aria-label="Verhoog"
        className="w-6 h-6 flex items-center justify-center transition-all active:scale-90 select-none"
        style={{
          borderRadius: 7,
          background: `linear-gradient(135deg, #4A7FBF, #3A6A9E)`,
          color: "white",
          boxShadow: "0 1px 4px rgba(74,127,191,0.2)",
        }}>
        <Plus size={10} strokeWidth={2.5} />
      </button>
    </div>
  );
};

export default Stepper;
