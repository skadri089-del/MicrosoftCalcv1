import React, { memo, useState, useCallback } from "react";
import { useTheme } from "../context/ThemeContext";
import { M365Product, PlanKey } from "../types";
import { CAT_COLORS } from "../constants/plans";
import { fmt } from "../utils/format";
import Stepper from "./ui/Stepper";
import {
  Shield, Layers, Phone, Lock, Cpu, Monitor, Database, Brain, ExternalLink,
  Zap, BarChart3,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { CAT } from "../types";

/** Microsoft info URLs for suite sub-components */
const SUITE_ITEM_URLS: Record<string, string> = {
  // Defender Suite componenten
  "Entra ID P2": "https://www.microsoft.com/nl-nl/security/business/identity-access/microsoft-entra-id",
  "Endpoint P2": "https://www.microsoft.com/nl-nl/security/business/endpoint-security/microsoft-defender-endpoint",
  "Office 365 P2": "https://www.microsoft.com/nl-nl/security/business/siem-and-xdr/microsoft-defender-office-365",
  "Identity": "https://www.microsoft.com/nl-nl/security/business/siem-and-xdr/microsoft-defender-for-identity",
  "Cloud Apps": "https://www.microsoft.com/nl-nl/security/business/siem-and-xdr/microsoft-defender-cloud-apps",
  "Vuln. Mgmt": "https://learn.microsoft.com/nl-nl/defender-vulnerability-management/defender-vulnerability-management",
  // Purview Suite componenten
  "Info Protection": "https://learn.microsoft.com/nl-nl/purview/information-protection",
  "DLP": "https://learn.microsoft.com/nl-nl/purview/dlp-learn-about-dlp",
  "eDiscovery": "https://learn.microsoft.com/nl-nl/purview/ediscovery",
  "Audit": "https://learn.microsoft.com/nl-nl/purview/audit-solutions-overview",
  "Insider Risk": "https://learn.microsoft.com/nl-nl/purview/insider-risk-management",
  "Communication Compliance": "https://learn.microsoft.com/nl-nl/purview/communication-compliance",
  // Combined Suite componenten
  "Defender Suite": "https://www.microsoft.com/nl-nl/security/business/microsoft-defender",
  "Purview Suite": "https://www.microsoft.com/nl-nl/security/business/microsoft-purview",
  // Entra Suite componenten
  "ID Governance": "https://www.microsoft.com/nl-nl/security/business/identity-access/microsoft-entra-id-governance",
  "Verified ID": "https://www.microsoft.com/nl-nl/security/business/identity-access/microsoft-entra-verified-id",
  "Internet Access": "https://www.microsoft.com/nl-nl/security/business/identity-access/microsoft-entra-internet-access",
  "Private Access": "https://www.microsoft.com/nl-nl/security/business/identity-access/microsoft-entra-private-access",
  // Intune Suite componenten
  "Remote Help": "https://learn.microsoft.com/nl-nl/mem/intune/fundamentals/remote-help",
  "EPM": "https://learn.microsoft.com/nl-nl/mem/intune/protect/endpoint-privilege-management",
  "Advanced Analytics": "https://learn.microsoft.com/nl-nl/mem/intune/fundamentals/advanced-endpoint-analytics",
  "Tunnel for MAM": "https://learn.microsoft.com/nl-nl/mem/intune/protect/microsoft-tunnel-mam",
  "Firmware-over-the-air": "https://learn.microsoft.com/nl-nl/mem/intune/protect/zebra-lifeguard-ota-integration",
};

const CAT_ICONS: Record<string, LucideIcon> = {
  [CAT.BASIS]: Layers,
  [CAT.PROD]: Brain,
  [CAT.TEL]: Phone,
  [CAT.SEC]: Shield,
  [CAT.COMP]: Lock,
  [CAT.COMB]: Cpu,
  [CAT.END]: Monitor,
  [CAT.STOR]: Database,
  [CAT.PWR]: Zap,
  [CAT.DYN]: BarChart3,
};

interface ProductRowProps {
  product: M365Product;
  planKey: PlanKey;
  qty: number;
  setQty: (plan: PlanKey, productId: string, val: number) => void;
  surcharge: number;
  isCharity: boolean;
}

const ProductRow: React.FC<ProductRowProps> = memo(
  ({ product, planKey, qty, setQty, surcharge, isCharity }) => {
    const { theme, isDark } = useTheme();
    const [hov, setHov] = useState(false);
    const [suiteOpen, setSuiteOpen] = useState(false);

    const priceSet = isCharity && product.charityPrices ? product.charityPrices : product.prices;
    const price = priceSet[planKey];
    const isIncluded = product.included?.[planKey];
    const isAvailable = price !== undefined || isIncluded;
    const active = qty > 0;
    const isPerTenant = product.isPerTenant === true;
    const displayPrice = price ? +(price * surcharge).toFixed(2) : 0;
    const total = +(displayPrice * qty).toFixed(2);
    const catColor = CAT_COLORS[product.cat] || "#4A7FBF";
    const Icon = CAT_ICONS[product.cat] || Layers;

    const handleQty = useCallback(
      (v: number) => setQty(planKey, product.id, v),
      [setQty, planKey, product.id]
    );

    if (!isAvailable) return null;

    const isSuite = product.isSuite && product.suiteItems;
    const freeInE5 = !isIncluded && planKey !== "E5" && product.included?.E5 === true;

    return (
      <div
        className="relative rounded-xl transition-all duration-300 group"
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        style={{
          padding: isSuite ? "12px 12px 10px" : "9px 12px",
          borderBottom: `1px solid ${theme.rowBorder}`,
          opacity: active || isIncluded ? 1 : hov ? 0.85 : 0.55,
          background:
            active
              ? isDark
                ? `linear-gradient(135deg, ${catColor}0a, ${catColor}04)`
                : `linear-gradient(135deg, ${catColor}06, ${catColor}02)`
              : isSuite && isIncluded
              ? isDark
                ? `linear-gradient(135deg, rgba(90,158,111,0.06), transparent)`
                : `linear-gradient(135deg, rgba(90,158,111,0.03), transparent)`
              : hov
              ? isDark
                ? "rgba(255,255,255,0.03)"
                : theme.rowHover
              : "transparent",
          borderLeft: active
            ? `3px solid ${catColor}`
            : isSuite
            ? `3px solid ${isIncluded ? "#5A9E6F" : isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"}`
            : "3px solid transparent",
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-3 flex-1" style={{ minWidth: 0 }}>
            <div className="relative shrink-0">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-300"
                style={{
                  background: active ? `linear-gradient(135deg, ${catColor}, ${catColor}cc)` : isIncluded ? "linear-gradient(135deg, #5A9E6F, #4A8A5E)" : theme.inputBg,
                  boxShadow: active ? `0 3px 10px ${catColor}30` : isIncluded ? "0 3px 10px rgba(90,158,111,0.2)" : "none",
                  color: active || isIncluded ? "white" : theme.textFaint,
                }}
              >
                <Icon size={16} strokeWidth={1.8} />
              </div>
              {isSuite && (
                <div
                  className="absolute -top-1.5 -right-1.5 rounded-md flex items-center justify-center"
                  style={{
                    padding: "1px 5px",
                    fontSize: 9,
                    fontWeight: 800,
                    letterSpacing: "0.05em",
                    background: active ? `${catColor}20` : isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.06)",
                    color: active ? catColor : theme.textFaint,
                    border: `1px solid ${active ? `${catColor}30` : isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)"}`,
                    backdropFilter: "blur(8px)",
                  }}
                >
                  {product.suiteItems!.length}x
                </div>
              )}
            </div>
            <div className="flex-1" style={{ minWidth: 0 }}>
              <div className="flex items-center gap-2">
                <h4 className="font-semibold text-sm truncate" style={{ color: active ? theme.text : theme.textMuted }}>
                  {product.name}
                </h4>
                {product.url && (
                  <a
                    href={product.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className={`shrink-0 w-5 h-5 rounded flex items-center justify-center transition-all hover:scale-110 ${active ? "opacity-40 hover:opacity-100" : "opacity-0 group-hover:opacity-60 hover:!opacity-100"}`}
                    style={{ color: theme.textFaint, background: isDark ? "rgba(140,165,200,0.08)" : "rgba(100,125,160,0.06)" }}
                    title="Meer info op microsoft.com"
                  >
                    <ExternalLink size={10} />
                  </a>
                )}
                {isSuite && (
                  <span
                    className="shrink-0 rounded-md font-bold uppercase"
                    style={{
                      fontSize: 8,
                      letterSpacing: "0.12em",
                      padding: "2px 6px",
                      background: active ? `${catColor}15` : `${catColor}08`,
                      color: catColor,
                      border: `1px solid ${catColor}20`,
                    }}
                  >
                    Suite
                  </span>
                )}
              </div>
              {product.notes && (
                <p className="text-[11px] truncate sm:whitespace-normal sm:line-clamp-2" style={{ color: theme.textFaint, marginTop: 1 }}>
                  {product.notes}
                </p>
              )}
              {freeInE5 && (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold mt-1 rounded-md"
                  style={{ padding: "1px 6px", background: "rgba(90,158,111,0.08)", color: "#5A9E6F", border: "1px solid rgba(90,158,111,0.12)" }}>
                  Inbegrepen in E5{active ? ` — bespaar €${fmt(displayPrice)}/user/mnd bij upgrade` : " — geen extra kosten"}
                </span>
              )}
            </div>
          </div>

          <div
            className="flex items-center justify-between sm:justify-end gap-3"
            style={{ paddingLeft: isSuite ? 56 : 52 }}
          >
            {isIncluded ? (
              <span
                className="text-xs font-semibold rounded-full"
                style={{
                  background: "rgba(90,158,111,0.12)",
                  color: "#5A9E6F",
                  border: "1px solid rgba(90,158,111,0.18)",
                  padding: "6px 12px",
                }}
              >
                ✓ Inbegrepen
              </span>
            ) : (
              <>
                <span className="text-[11px] font-medium tabular-nums" style={{ color: active ? theme.textSoft : theme.textFaint }}>
                  €{fmt(displayPrice)}/{isPerTenant ? "pack/mnd" : "user/mnd"}
                </span>
                <Stepper
                  value={qty}
                  onChange={handleQty}
                  max={product.maxBP && planKey === "BP" ? 300 : isPerTenant ? 99 : 9999}
                />
              </>
            )}
            <div className="text-right shrink-0" style={{ width: 80 }} title={active && total > 0 ? `€${fmt(+(total * 12).toFixed(2))}/jaar` : undefined}>
              <div
                className="text-base font-bold transition-colors tabular-nums"
                style={{
                  color: active
                    ? isDark ? "rgba(255,255,255,0.95)" : theme.text
                    : isIncluded ? "#5A9E6F" : theme.textFaint,
                }}
              >
                {isIncluded ? "€0,00" : `€${fmt(total)}`}
              </div>
              <div
                className="uppercase font-medium"
                style={{ fontSize: 9, letterSpacing: "0.12em", color: isDark ? "#555" : theme.textFaint }}
              >
                /mnd
              </div>
            </div>
          </div>
        </div>

        {/* Suite sub-items */}
        {isSuite && (
          <div style={{ paddingLeft: 52, marginTop: 8 }}>
            <button
              onClick={() => setSuiteOpen(!suiteOpen)}
              className="text-[10px] font-medium flex items-center gap-1 transition-colors"
              style={{ color: suiteOpen ? catColor : theme.textFaint }}
            >
              {suiteOpen ? "▾" : "▸"} {product.suiteItems!.length} componenten {suiteOpen ? "verbergen" : "bekijken"}
            </button>
            {suiteOpen && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {product.suiteItems!.map((item) => {
                  const url = SUITE_ITEM_URLS[item];
                  const baseStyle = {
                    fontSize: 10, fontWeight: 500 as const, padding: "3px 8px",
                    background: active ? `${catColor}0c` : isIncluded ? "rgba(90,158,111,0.06)" : isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)",
                    color: active ? catColor : isIncluded ? "#5A9E6F" : theme.textFaint,
                    border: `1px solid ${active ? `${catColor}18` : isIncluded ? "rgba(90,158,111,0.12)" : isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)"}`,
                  };
                  return url ? (
                    <a
                      key={item}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-md transition-all hover:scale-105 hover:shadow-sm cursor-pointer"
                      style={baseStyle}
                      title={`Meer info over ${item}`}
                    >
                      {item}
                      <ExternalLink size={8} style={{ opacity: 0.5 }} />
                    </a>
                  ) : (
                    <span key={item} className="inline-flex items-center rounded-md" style={baseStyle}>
                      {item}
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }
);

export default ProductRow;
