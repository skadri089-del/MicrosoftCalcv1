import React from "react";
import { Check, Sun, Moon, Search } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { TabKey, PlanKey } from "../types";
import { TABS, TAB_LABELS, TAB_ICONS, PLAN_COLORS, PLANS } from "../constants/plans";
import { fmt } from "../utils/format";

interface NavigationProps {
  currentTab: TabKey;
  onSwitchTab: (tab: TabKey) => void;
  search: string;
  setSearch: (s: string) => void;
  mobileSearch: boolean;
  setMobileSearch: (v: boolean) => void;
  isPlanTab: boolean;
  mounted: boolean;
  planItemCounts?: Record<PlanKey, number>;
  grandTotalMnd?: number;
}

const Navigation: React.FC<NavigationProps> = ({
  currentTab, onSwitchTab, search, setSearch,
  mobileSearch, setMobileSearch, isPlanTab, mounted, planItemCounts, grandTotalMnd,
}) => {
  const { theme, isDark, toggle } = useTheme();
  const curStepIdx = TABS.indexOf(currentTab);

  return (
    <>
      {/* Header */}
      <header
        className="relative z-20 mx-auto px-4 sm:px-6 pb-2"
        style={{
          maxWidth: 1400, paddingTop: 14,
          opacity: mounted ? 1 : 0,
          transform: mounted ? "translateY(0)" : "translateY(-6px)",
          transition: "opacity 0.8s cubic-bezier(0.16,1,0.3,1), transform 1s cubic-bezier(0.16,1,0.3,1)",
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center" style={{
              borderRadius: 14,
              background: theme.glass,
              backdropFilter: "blur(20px)",
              border: `1px solid ${theme.glassBorder}`,
              boxShadow: isDark ? "0 2px 12px rgba(0,0,0,0.2)" : "0 2px 8px rgba(0,0,0,0.06)",
            }}>
              <svg width="26" height="26" viewBox="0 0 21 21" fill="none">
                <rect width="10" height="10" rx="2" fill="#D4604E"/>
                <rect x="11" width="10" height="10" rx="2" fill="#6AA87A"/>
                <rect y="11" width="10" height="10" rx="2" fill="#5B9EC4"/>
                <rect x="11" y="11" width="10" height="10" rx="2" fill="#C9A44A"/>
              </svg>
            </div>
            <div>
              <h1 className="text-lg sm:text-2xl font-bold tracking-tight" style={{ color: theme.text }}>
                M365 Calculator
              </h1>
              <div className="text-[9px] sm:text-[10px] font-medium" style={{ color: theme.textFaint }}>
                Microsoft 365 Licentieplanner
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* Totaalbedrag */}
            {grandTotalMnd !== undefined && grandTotalMnd > 0 && (
              <div className="hidden sm:flex items-baseline gap-0.5 px-3 py-1.5 rounded-lg" style={{ background: theme.inputBg, border: `1px solid ${theme.inputBorder}` }}>
                <span className="text-[10px]" style={{ color: theme.textFaint }}>€</span>
                <span className="text-sm font-bold tabular-nums" style={{ color: theme.text }}>{fmt(grandTotalMnd)}</span>
                <span className="text-[9px]" style={{ color: theme.textFaint }}>/mnd</span>
              </div>
            )}
            {isPlanTab && (
              <>
                <div className="hidden sm:flex items-center gap-2 rounded-xl" style={{
                  background: theme.glass,
                  backdropFilter: "blur(20px)",
                  border: `1px solid ${theme.glassBorder}`,
                  padding: "6px 12px",
                }}>
                  <Search size={13} style={{ color: theme.textFaint }} />
                  <input type="text" placeholder="Zoek... (⌘K)" value={search} onChange={(e) => setSearch(e.target.value)}
                    className="bg-transparent outline-none text-xs" style={{ color: theme.text, width: 110 }} />
                  {search && <button onClick={() => setSearch("")} className="text-[10px]" style={{ color: theme.textFaint }}>✕</button>}
                </div>
                <button onClick={() => setMobileSearch(!mobileSearch)} className="sm:hidden w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: theme.glass, border: `1px solid ${theme.glassBorder}` }}>
                  <Search size={14} style={{ color: mobileSearch ? "#4A7FBF" : theme.textFaint }} />
                </button>
              </>
            )}
            <button onClick={toggle} aria-label={isDark ? "Light mode" : "Dark mode"}
              className="w-9 h-9 rounded-lg flex items-center justify-center transition-all hover:scale-110 active:scale-95"
              style={{ background: theme.glass, border: `1px solid ${theme.glassBorder}` }}>
              {isDark ? <Sun size={14} style={{ color: "#D4A84A" }} /> : <Moon size={14} style={{ color: "#4E6378" }} />}
            </button>
          </div>
        </div>
      </header>

      {/* Stepper Nav */}
      <div className="relative z-20 mx-auto px-4 sm:px-6 pb-5 pt-1" style={{ maxWidth: 900 }}>
        <div className="flex items-center justify-between py-2">
          {TABS.map((t, i) => {
            const Icon = TAB_ICONS[t];
            const done = i < curStepIdx;
            const active = i === curStepIdx;
            const pc = PLAN_COLORS[t as PlanKey] || "#4A7FBF";

            return (
              <React.Fragment key={t}>
                {i > 0 && (
                  <div className="flex-1 mx-2 relative" style={{ height: 2 }}>
                    <div className="absolute inset-0 rounded-full" style={{ background: isDark ? "rgba(140,165,200,0.06)" : "rgba(100,125,160,0.08)" }} />
                    <div className="absolute inset-y-0 left-0 rounded-full"
                      style={{ width: done ? "100%" : active ? "50%" : "0%", background: done ? "#4A7FBF" : "rgba(74,127,191,0.3)", transition: "width 700ms cubic-bezier(0.16,1,0.3,1)" }} />
                  </div>
                )}
                <button onClick={() => onSwitchTab(t)} title={t === "CLIENT" ? "Klantgegevens" : t === "ALL" ? "Offerte overzicht & export" : `${PLANS[t as PlanKey] || t} configureren`} className="flex flex-col items-center gap-1.5 shrink-0">
                  <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center transition-all duration-500"
                    style={{
                      background: active
                        ? `linear-gradient(135deg, ${pc}, ${pc}bb)`
                        : done ? (isDark ? "rgba(74,127,191,0.12)" : "rgba(74,127,191,0.08)") : (isDark ? "rgba(140,165,200,0.05)" : "rgba(100,125,160,0.05)"),
                      border: active ? "none" : done ? "1px solid rgba(74,127,191,0.15)" : `1px solid ${isDark ? "rgba(140,165,200,0.08)" : "rgba(100,125,160,0.08)"}`,
                      boxShadow: active ? `0 3px 12px ${pc}35` : "none",
                      color: active ? "white" : done ? "#4A7FBF" : theme.textFaint,
                    }}>
                    {done ? <Check size={18} strokeWidth={2.5} /> : <Icon size={18} strokeWidth={active ? 2 : 1.5} />}
                    {!active && planItemCounts && (t === "BP" || t === "E3" || t === "E5") && planItemCounts[t] > 0 && (
                      <div className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full flex items-center justify-center text-[8px] font-bold"
                        style={{ background: pc, color: "white", boxShadow: `0 1px 4px ${pc}40` }}>
                        {planItemCounts[t as PlanKey]}
                      </div>
                    )}
                  </div>
                  <span className="whitespace-nowrap" style={{
                    fontSize: active ? 12 : 11,
                    fontWeight: active ? 700 : done ? 600 : 500,
                    color: active ? theme.text : done ? "#4A7FBF" : theme.textFaint,
                  }}>
                    {TAB_LABELS[t]}
                  </span>
                </button>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </>
  );
};

export default Navigation;
