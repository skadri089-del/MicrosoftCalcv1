import React, { useState } from "react";
import {
  Monitor, Globe, Smartphone, Crown, UserX, Users, Zap, ArrowRight, Check, Minus,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { UserProfile, ProfileAllocation, PlanKey } from "../types";
import { USER_PROFILES, profilestoQuantities } from "../constants/profiles";
import { PLANS, PLAN_COLORS } from "../constants/plans";
import { PRODUCTS } from "../constants/products";
import { fmt } from "../utils/format";
import Glass from "./ui/Glass";
import Stepper from "./ui/Stepper";
import type { LucideIcon } from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = { Monitor, Globe, Smartphone, Crown, UserX };

interface UserProfilesProps {
  onApply: (quantities: Record<PlanKey, Record<string, number>>) => void;
  surcharge: number;
  isCharity: boolean;
}

function estimateProfileCost(profile: UserProfile, surcharge: number, isCharity: boolean): number {
  if (!profile.recommendedBase) return 0;
  const baseProduct = PRODUCTS.find((p) => p.id === profile.recommendedBase);
  if (!baseProduct) return 0;
  const plan = profile.recommendedPlan;
  const priceSet = isCharity && baseProduct.charityPrices ? baseProduct.charityPrices : baseProduct.prices;
  let cost = (priceSet[plan] ?? 0) * surcharge;
  for (const addonId of profile.recommendedAddons) {
    const addon = PRODUCTS.find((p) => p.id === addonId);
    if (!addon || addon.included?.[plan]) continue;
    const ap = isCharity && addon.charityPrices ? addon.charityPrices : addon.prices;
    cost += (ap[plan] ?? 0) * surcharge;
  }
  return +cost.toFixed(2);
}

// ── Feature comparison matrix ──
const FEATURES = [
  "Office desktop apps",
  "Office web apps",
  "E-mail (Outlook)",
  "Microsoft Teams",
  "OneDrive opslag",
  "SharePoint",
  "Intune beheer",
  "Defender security",
  "Teams Phone",
  "Copilot AI",
  "Power BI",
  "Purview compliance",
] as const;

// true = included, "partial" = limited, false = not included
type FeatureStatus = true | "partial" | false;

const MATRIX: Record<string, Record<string, FeatureStatus>> = {
  knowledge: {
    "Office desktop apps": true, "Office web apps": true, "E-mail (Outlook)": true,
    "Microsoft Teams": true, "OneDrive opslag": true, "SharePoint": true,
    "Intune beheer": true, "Defender security": false, "Teams Phone": false,
    "Copilot AI": false, "Power BI": false, "Purview compliance": false,
  },
  light: {
    "Office desktop apps": false, "Office web apps": true, "E-mail (Outlook)": true,
    "Microsoft Teams": true, "OneDrive opslag": true, "SharePoint": true,
    "Intune beheer": false, "Defender security": false, "Teams Phone": false,
    "Copilot AI": false, "Power BI": false, "Purview compliance": false,
  },
  frontline: {
    "Office desktop apps": "partial", "Office web apps": true, "E-mail (Outlook)": "partial",
    "Microsoft Teams": true, "OneDrive opslag": "partial", "SharePoint": "partial",
    "Intune beheer": true, "Defender security": false, "Teams Phone": false,
    "Copilot AI": false, "Power BI": false, "Purview compliance": false,
  },
  manager: {
    "Office desktop apps": true, "Office web apps": true, "E-mail (Outlook)": true,
    "Microsoft Teams": true, "OneDrive opslag": true, "SharePoint": true,
    "Intune beheer": true, "Defender security": true, "Teams Phone": true,
    "Copilot AI": true, "Power BI": true, "Purview compliance": true,
  },
};

// ════════════════════════════════════════

const UserProfiles: React.FC<UserProfilesProps> = ({ onApply, surcharge, isCharity }) => {
  const { theme, isDark } = useTheme();
  const [allocations, setAllocations] = useState<ProfileAllocation[]>(
    USER_PROFILES.map((p) => ({ profileKey: p.key, count: 0 }))
  );
  const [applied, setApplied] = useState(false);
  const [showMatrix, setShowMatrix] = useState(false);

  // Only count users that actually need a license (exclude external/guest)
  const totalUsers = allocations
    .filter((a) => USER_PROFILES.find((p) => p.key === a.profileKey)?.recommendedBase)
    .reduce((s, a) => s + a.count, 0);
  const licensedProfiles = USER_PROFILES.filter((p) => p.key !== "external");

  const setCount = (key: string, count: number) => {
    setAllocations((prev) => prev.map((a) => (a.profileKey === key ? { ...a, count } : a)));
    setApplied(false);
  };

  const handleApply = () => {
    onApply(profilestoQuantities(allocations));
    setApplied(true);
  };

  const handleReset = () => {
    setAllocations(USER_PROFILES.map((p) => ({ profileKey: p.key, count: 0 })));
    setApplied(false);
  };

  const preview = profilestoQuantities(allocations.filter((a) => a.count > 0));
  const baseIds = ["bp", "bs", "bb", "e3", "e5", "f1", "f3"];
  const planSummary = (["BP", "E3", "E5"] as PlanKey[])
    .filter((p) => Object.values(preview[p] || {}).some((v) => v > 0))
    .map((p) => ({
      plan: p, label: PLANS[p], color: PLAN_COLORS[p],
      users: Object.entries(preview[p] || {})
        .filter(([id]) => baseIds.includes(id))
        .reduce((s, [, v]) => s + v, 0),
    }));

  const totalEstimated = allocations.reduce((sum, alloc) => {
    const profile = USER_PROFILES.find((p) => p.key === alloc.profileKey);
    if (!profile || alloc.count <= 0) return sum;
    return sum + estimateProfileCost(profile, surcharge, isCharity) * alloc.count;
  }, 0);

  return (
    <Glass className="p-5 sm:p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-5 pb-4" style={{ borderBottom: `1px solid ${theme.rowBorder}` }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{
            background: "linear-gradient(135deg, rgba(139,111,176,0.15), rgba(91,139,196,0.1))",
            border: "1px solid rgba(139,111,176,0.2)",
          }}>
            <Users size={18} style={{ color: "#8B6FB0" }} strokeWidth={1.8} />
          </div>
          <div>
            <h3 className="text-base font-bold" style={{ color: theme.text }}>Snelconfiguratie</h3>
            <p className="text-xs" style={{ color: theme.textSoft }}>Kies aantallen per profiel — de juiste licenties worden automatisch geselecteerd</p>
          </div>
        </div>
      </div>

      {/* ════ Profile cards ════ */}
      <div className="space-y-2.5">
        {licensedProfiles.map((profile) => {
          const alloc = allocations.find((a) => a.profileKey === profile.key);
          const count = alloc?.count || 0;
          const active = count > 0;
          const Icon = ICON_MAP[profile.icon] || Monitor;
          const costPerUser = estimateProfileCost(profile, surcharge, isCharity);
          const planColor = PLAN_COLORS[profile.recommendedPlan];

          return (
            <div
              key={profile.key}
              className="rounded-xl transition-all duration-200"
              style={{
                padding: "14px 16px",
                borderLeft: `4px solid ${active ? profile.color : "transparent"}`,
                background: active
                  ? isDark ? `${profile.color}0a` : `${profile.color}05`
                  : "transparent",
                borderBottom: `1px solid ${theme.rowBorder}`,
              }}
            >
              {/* Main row */}
              <div className="flex items-center gap-3 sm:gap-4">
                {/* Icon */}
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all duration-200"
                  style={{
                    background: active ? profile.color : theme.inputBg,
                    color: active ? "white" : theme.textFaint,
                    boxShadow: active ? `0 3px 10px ${profile.color}35` : "none",
                  }}
                >
                  <Icon size={18} strokeWidth={1.8} />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm" style={{ color: theme.text }}>{profile.name}</span>
                    <span className="text-[9px] font-bold uppercase rounded-md" style={{
                      padding: "1px 6px", letterSpacing: "0.05em",
                      background: `${planColor}12`, color: planColor, border: `1px solid ${planColor}20`,
                    }}>
                      {PLANS[profile.recommendedPlan]}
                    </span>
                  </div>
                  <p className="text-xs mt-0.5" style={{ color: theme.textSoft }}>{profile.description}</p>
                  <div className="flex gap-1 mt-1.5">
                    {profile.examples.map((ex) => (
                      <span key={ex} className="text-[9px] rounded" style={{
                        padding: "1px 5px",
                        background: isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.025)",
                        color: theme.textFaint,
                      }}>{ex}</span>
                    ))}
                  </div>
                </div>

                {/* Price */}
                <div className="text-right shrink-0" style={{ minWidth: 72 }}>
                  <div className="text-base font-bold" style={{ color: active ? profile.color : theme.text, fontVariantNumeric: "tabular-nums" }}>
                    €{fmt(costPerUser)}
                  </div>
                  <div className="text-[9px] uppercase" style={{ color: theme.textFaint }}>per user/mnd</div>
                </div>

                {/* Stepper */}
                <div className="shrink-0">
                  <Stepper value={count} onChange={(v) => setCount(profile.key, v)} max={9999} />
                </div>

                {/* Line total */}
                <div className="text-right shrink-0" style={{ minWidth: 80 }}>
                  {active ? (
                    <>
                      <div className="text-base font-bold" style={{ color: theme.text, fontVariantNumeric: "tabular-nums" }}>
                        €{fmt(+(costPerUser * count).toFixed(2))}
                      </div>
                      <div className="text-[9px] uppercase" style={{ color: theme.textFaint }}>
                        {count} user{count !== 1 ? "s" : ""} /mnd
                      </div>
                    </>
                  ) : (
                    <span className="text-xs" style={{ color: theme.textFaint }}>—</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* External — inline footnote */}
        <div className="flex items-center gap-3 px-4 py-2 rounded-lg" style={{ background: isDark ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.01)" }}>
          <UserX size={14} style={{ color: theme.textFaint }} />
          <span className="text-xs" style={{ color: theme.textFaint }}>
            <strong style={{ color: theme.textSoft }}>Externen / Gasten</strong> — gratis via Azure AD B2B, geen licentie nodig
          </span>
        </div>
      </div>

      {/* ════ Feature comparison toggle ════ */}
      <button
        onClick={() => setShowMatrix(!showMatrix)}
        className="flex items-center gap-1.5 mt-4 text-xs font-medium transition-colors"
        style={{ color: showMatrix ? "#8B6FB0" : theme.textFaint }}
      >
        {showMatrix ? "▾" : "▸"} Vergelijk features per profiel
      </button>

      {showMatrix && (
        <div className="mt-3 overflow-x-auto rounded-xl" style={{ border: `1px solid ${theme.rowBorder}` }}>
          <table className="w-full text-xs" style={{ minWidth: 540 }}>
            {/* Table header: profile names */}
            <thead>
              <tr>
                <th className="text-left py-2.5 px-3 font-medium" style={{ color: theme.textFaint, width: "35%" }}>Feature</th>
                {licensedProfiles.map((p) => {
                  const Icon = ICON_MAP[p.icon] || Monitor;
                  return (
                    <th key={p.key} className="text-center py-2.5 px-2" style={{ width: `${65 / licensedProfiles.length}%` }}>
                      <div className="flex flex-col items-center gap-1">
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{
                          background: `${p.color}15`, color: p.color,
                        }}>
                          <Icon size={14} strokeWidth={2} />
                        </div>
                        <span className="font-bold text-[10px]" style={{ color: theme.text }}>{p.name.split(" ")[0]}</span>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {FEATURES.map((feature, i) => (
                <tr
                  key={feature}
                  style={{
                    borderTop: `1px solid ${theme.rowBorder}`,
                    background: i % 2 === 0
                      ? "transparent"
                      : isDark ? "rgba(255,255,255,0.015)" : "rgba(0,0,0,0.012)",
                  }}
                >
                  <td className="py-2 px-3 font-medium" style={{ color: theme.textMuted }}>{feature}</td>
                  {licensedProfiles.map((p) => {
                    const status = MATRIX[p.key]?.[feature];
                    return (
                      <td key={p.key} className="text-center py-2 px-2">
                        {status === true ? (
                          <div className="inline-flex items-center justify-center w-5 h-5 rounded-full" style={{ background: "rgba(90,158,111,0.12)" }}>
                            <Check size={12} style={{ color: "#5A9E6F" }} strokeWidth={2.5} />
                          </div>
                        ) : status === "partial" ? (
                          <div className="inline-flex items-center justify-center w-5 h-5 rounded-full" style={{ background: isDark ? "rgba(196,154,60,0.1)" : "rgba(196,154,60,0.08)" }}>
                            <Minus size={12} style={{ color: "#C49A3C" }} strokeWidth={2.5} />
                          </div>
                        ) : (
                          <span style={{ color: isDark ? "#374151" : "#d1d5db" }}>—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ════ Summary + Apply ════ */}
      {totalUsers > 0 && (
        <div className="mt-5 pt-4" style={{ borderTop: `1px solid ${theme.rowBorder}` }}>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-4">
            {/* Left: total */}
            <div>
              <div className="text-[10px] uppercase font-bold mb-1" style={{ color: theme.textFaint, letterSpacing: "0.08em" }}>
                Geschat totaal
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-bold" style={{ color: theme.text, fontVariantNumeric: "tabular-nums" }}>
                  €{fmt(+totalEstimated.toFixed(2))}
                </span>
                <span className="text-sm" style={{ color: theme.textFaint }}>/mnd</span>
              </div>
              <div className="text-xs mt-1" style={{ color: theme.textFaint }}>
                €{fmt(+(totalEstimated * 12).toFixed(2))}/jaar · gem. €{fmt(totalUsers > 0 ? +(totalEstimated / totalUsers).toFixed(2) : 0)}/user
              </div>
            </div>

            {/* Right: plan pills */}
            <div className="flex flex-wrap gap-1.5">
              {planSummary.map((ps) => (
                <span key={ps.plan} className="text-[10px] font-semibold rounded-lg flex items-center gap-1" style={{
                  padding: "3px 8px", background: `${ps.color}10`, color: ps.color, border: `1px solid ${ps.color}20`,
                }}>
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: ps.color }} />
                  {ps.label}: {ps.users}
                </span>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleApply}
              className="flex items-center gap-2 text-sm font-semibold transition-all hover:scale-[1.02] active:scale-[0.98]"
              style={{
                borderRadius: 28, padding: "10px 24px",
                background: applied ? "linear-gradient(135deg, #5A9E6F, #4A8A5E)" : "linear-gradient(135deg, #8B6FB0, #7A5FA0)",
                color: "white",
                boxShadow: applied ? "0 4px 12px rgba(90,158,111,0.3)" : "0 4px 12px rgba(139,111,176,0.3)",
              }}
            >
              {applied ? <><Zap size={14} /> Toegepast</> : <><ArrowRight size={14} /> Toepassen op calculatie</>}
            </button>
            <button
              onClick={handleReset}
              className="text-sm font-medium"
              style={{ borderRadius: 28, padding: "10px 16px", background: theme.resetBg, color: theme.resetColor, border: `1px solid ${theme.resetBorder}` }}
            >
              Reset
            </button>
          </div>
        </div>
      )}
    </Glass>
  );
};

export default UserProfiles;
