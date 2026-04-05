import React from "react";
import { useTheme } from "./context/ThemeContext";
import { ThemeProvider } from "./context/ThemeContext";
import { PlanKey, TabKey } from "./types";
import { useCalculator } from "./hooks/useCalculator";
import ErrorBoundary from "./components/ErrorBoundary";
import Navigation from "./components/Navigation";
import ClientForm from "./components/ClientForm";
import PlanTab from "./components/PlanTab";
import OverviewTab from "./components/OverviewTab";
import LicenseAdvisor from "./components/LicenseAdvisor";

import CommitmentAnalysis from "./components/CommitmentAnalysis";
import PerUserBreakdown from "./components/PerUserBreakdown";
import Toast from "./components/ui/Toast";

function AppContent() {
  const { theme, isDark } = useTheme();
  const calc = useCalculator();
  // Sync body background with theme
  React.useEffect(() => {
    document.body.style.background = isDark ? "#0E1520" : "#E8ECF2";
    document.documentElement.style.background = isDark ? "#0E1520" : "#E8ECF2";
  }, [isDark]);

  const [toast, setToast] = React.useState({ visible: false, message: "" });
  const showToast = (message: string) => setToast({ visible: true, message });

  // Ctrl+K / Cmd+K to focus search (on plan tabs)
  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        if (calc.isPlanTab) {
          calc.setMobileSearch(true);
          // Focus the search input
          setTimeout(() => {
            const input = document.querySelector('input[placeholder*="Zoek"]') as HTMLInputElement;
            input?.focus();
          }, 100);
        }
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [calc.isPlanTab, calc.setMobileSearch]);

  return (
    <div
      className="min-h-screen relative noise-bg"
      style={{ background: isDark ? "#0E1520" : "#E8ECF2", paddingBottom: calc.isPlanTab ? 180 : 100 }}
    >
      {/* Global styles */}
      <style>{`
        input[type=number]::-webkit-inner-spin-button,input[type=number]::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}
        input[type=number]{-moz-appearance:textfield}
        input::placeholder{color:${theme.textPlaceholder}!important}
        button:focus-visible,a:focus-visible,input:focus-visible{outline:2px solid #4A7FBF;outline-offset:2px;border-radius:8px}
        *:focus:not(:focus-visible){outline:none}
        @keyframes fadeSlideIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
        .card-enter{animation:fadeSlideIn 0.6s cubic-bezier(0.16,1,0.3,1) both}
        @keyframes fadeIn{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}
        .fade-in{animation:fadeIn 0.4s cubic-bezier(0.16,1,0.3,1) both}
        .transition-all,.transition-colors,.transition-opacity,.transition-transform{transition-timing-function:cubic-bezier(0.4,0,0.1,1)}
        .tabular-nums{font-variant-numeric:tabular-nums}
        ::selection{background:rgba(74,127,191,0.2)}
        html{scroll-behavior:smooth}
        @keyframes subtlePulse{0%,100%{opacity:0.03}50%{opacity:0.05}}
        .noise-bg::before{content:'';position:fixed;inset:0;z-index:1;pointer-events:none;opacity:${isDark ? 0.03 : 0.02};background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
        ::-webkit-scrollbar{width:5px;height:5px}
        ::-webkit-scrollbar-track{background:transparent}
        ::-webkit-scrollbar-thumb{background:rgba(128,128,128,0.15);border-radius:4px}
        ::-webkit-scrollbar-thumb:hover{background:rgba(128,128,128,0.3)}
        @media print{
          body{background:#fff!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}
          header,footer,.no-print,button:not(.print-keep){display:none!important}
          main{display:block!important;max-width:100%!important;padding:0!important;gap:16px!important}
          [style*="backdrop-filter"]{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:white!important;border:1px solid #e5e7eb!important}
          *{color:#000!important;box-shadow:none!important;text-shadow:none!important;transition:none!important;transform:none!important}
          [class*="overflow-hidden"]{overflow:visible!important;max-height:none!important}
          .card-enter{animation:none!important}
          .print-page-break{page-break-before:always}
          @page{margin:1.5cm;size:A4}
          h2,h3{page-break-after:avoid}
          .rounded-2xl{border-radius:8px!important}
          [style*="border-top: 4px"],[style*="border-top: 3px"]{border-top:2px solid #333!important}
          .grid{gap:12px!important}
          .no-print-section{display:none!important}
          .print-only{display:block!important}
          [style*="animation"]{animation:none!important}
          .space-y-6>*+*{margin-top:12px!important}
        }
        .print-only{display:none}
        @keyframes orbFloat1{0%,100%{transform:translate(0,0) scale(1)}25%{transform:translate(3vw,2vh) scale(1.05)}50%{transform:translate(-2vw,4vh) scale(0.97)}75%{transform:translate(4vw,-2vh) scale(1.03)}}
        @keyframes orbFloat2{0%,100%{transform:translate(0,0) scale(1)}25%{transform:translate(-4vw,-3vh) scale(1.04)}50%{transform:translate(3vw,-2vh) scale(0.96)}75%{transform:translate(-2vw,3vh) scale(1.02)}}
        @keyframes orbFloat3{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(2vw,3vh) scale(1.06)}66%{transform:translate(-3vw,-1vh) scale(0.98)}}
        @keyframes orbFloat4{0%,100%{transform:translate(0,0) scale(1)}20%{transform:translate(-3vw,2vh) scale(1.03)}60%{transform:translate(2vw,-3vh) scale(0.97)}80%{transform:translate(1vw,1vh) scale(1.02)}}
      `}</style>

      {/* Animated pastel background orbs */}
      <div style={{ position: "fixed", top: "-10%", left: "-15%", width: "60vw", height: "60vw", borderRadius: "50%", pointerEvents: "none", zIndex: 0, background: `radial-gradient(circle, ${isDark ? "rgba(100,180,235,0.15)" : "rgba(100,175,235,0.35)"} 0%, transparent 55%)`, filter: "blur(50px)", animation: "orbFloat1 25s ease-in-out infinite", willChange: "transform" }} />
      <div style={{ position: "fixed", top: "0%", left: "20%", width: "55vw", height: "55vw", borderRadius: "50%", pointerEvents: "none", zIndex: 0, background: `radial-gradient(circle, ${isDark ? "rgba(120,220,160,0.12)" : "rgba(120,215,155,0.3)"} 0%, transparent 55%)`, filter: "blur(60px)", animation: "orbFloat2 30s ease-in-out infinite", willChange: "transform" }} />
      <div style={{ position: "fixed", top: "15%", right: "-10%", width: "50vw", height: "50vw", borderRadius: "50%", pointerEvents: "none", zIndex: 0, background: `radial-gradient(circle, ${isDark ? "rgba(235,215,120,0.1)" : "rgba(245,235,120,0.25)"} 0%, transparent 55%)`, filter: "blur(60px)", animation: "orbFloat3 22s ease-in-out infinite", willChange: "transform" }} />
      <div style={{ position: "fixed", bottom: "-10%", right: "-5%", width: "55vw", height: "55vw", borderRadius: "50%", pointerEvents: "none", zIndex: 0, background: `radial-gradient(circle, ${isDark ? "rgba(220,140,175,0.12)" : "rgba(240,160,185,0.3)"} 0%, transparent 55%)`, filter: "blur(50px)", animation: "orbFloat4 28s ease-in-out infinite", willChange: "transform" }} />
      <div style={{ position: "fixed", bottom: "5%", left: "-10%", width: "45vw", height: "45vw", borderRadius: "50%", pointerEvents: "none", zIndex: 0, background: `radial-gradient(circle, ${isDark ? "rgba(240,180,130,0.08)" : "rgba(250,200,155,0.2)"} 0%, transparent 55%)`, filter: "blur(60px)", animation: "orbFloat1 35s ease-in-out infinite reverse", willChange: "transform" }} />

      {/* Navigation */}
      <Navigation
        currentTab={calc.tab}
        onSwitchTab={(t) => calc.switchTab(t as TabKey)}
        search={calc.search}
        setSearch={calc.setSearch}
        mobileSearch={calc.mobileSearch}
        setMobileSearch={calc.setMobileSearch}
        isPlanTab={calc.isPlanTab}
        mounted={calc.mounted}
        planItemCounts={{ BP: calc.resultBP.items.length, E3: calc.resultE3.items.length, E5: calc.resultE5.items.length }}
        grandTotalMnd={calc.grandTotal.totalMnd}
      />

      {/* Main content */}
      <main
        className={`relative z-10 mx-auto px-4 sm:px-6 ${calc.isOverview ? "flex flex-col items-center gap-6" : "grid grid-cols-1 lg:grid-cols-12 gap-6"}`}
        style={{
          maxWidth: 1400,
          opacity: calc.animating ? 0 : 1,
          transform: calc.animating ? "translateY(10px)" : "translateY(0)",
          transition: "opacity 350ms cubic-bezier(0.4, 0, 0.1, 1), transform 400ms cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        {/* Client tab */}
        {calc.isClient && (
          <ClientForm
            customer={calc.customer}
            setCustomer={calc.setCustomer}
            contractType={calc.contractType}
            setContractType={calc.setContractType}
            margin={calc.margin}
            setMargin={calc.setMargin}
            isCharity={calc.isCharity}
            setIsCharity={calc.setIsCharity}
            errors={calc.errors}
            setErrors={calc.setErrors}
            onNext={(plan?: string) => calc.switchTab((plan || "BP") as TabKey)}
            onLoadDemo={(type?: string) => { calc.loadDemoData(type); showToast(`Demo scenario geladen`); }}
            onGoToAdvisor={() => calc.switchTab("ADVIES" as TabKey)}
            onApplyTemplate={(quantities, beheer, onboarding) => {
              calc.applyProfileQuantities(quantities);
              calc.setBeheer(beheer);
              calc.setOnboarding(onboarding);
              showToast("Template toegepast — kies een plan");
            }}
          />
        )}

        {/* Advisor tab */}
        {calc.isAdvisor && (
          <div className="lg:col-span-8 lg:col-start-3 card-enter">
            <LicenseAdvisor
              surcharge={calc.surcharge}
              isCharity={calc.isCharity}
              onApplyToCalculator={(quantities: Record<PlanKey, Record<string, number>>) => {
                calc.applyProfileQuantities(quantities);
                showToast("Advies toegepast op calculatie");
                // Navigate to the plan with most items
                const planCounts = (["E5", "E3", "BP"] as PlanKey[]).map(p => ({ p, n: Object.values(quantities[p] || {}).reduce((s, v) => s + v, 0) }));
                const best = planCounts.find(x => x.n > 0)?.p || "BP";
                calc.switchTab(best as TabKey);
              }}
              onGoBack={() => calc.switchTab("CLIENT" as TabKey)}
            />
          </div>
        )}

        {/* Plan tabs (BP, E3, E5) */}
        {calc.isPlanTab && calc.currentResult && (
          <PlanTab
            tab={calc.tab as PlanKey}
            result={calc.currentResult}
            quantities={calc.quantities[calc.tab as PlanKey]}
            setQty={calc.setQty}
            surcharge={calc.surcharge}
            isCharity={calc.isCharity}
            margin={calc.margin}
            beheer={calc.beheer[calc.tab as PlanKey]}
            setBeheer={(v) => calc.setBeheer((p) => ({ ...p, [calc.tab]: v }))}
            onboarding={calc.onboarding[calc.tab as PlanKey]}
            setOnboarding={(v) => calc.setOnboarding((p) => ({ ...p, [calc.tab]: v }))}
            search={calc.search}
            setSearch={calc.setSearch}
            mobileSearch={calc.mobileSearch}
            validations={calc.allValidations}
            onResetPlan={() => calc.resetPlan(calc.tab as PlanKey)}
            onSwitchTab={(t) => calc.switchTab(t as TabKey)}
          />
        )}

        {/* Overview tab */}
        {calc.isOverview && (
          <>
            <OverviewTab
              resultBP={calc.resultBP}
              resultE3={calc.resultE3}
              resultE5={calc.resultE5}
              grandTotal={calc.grandTotal}
              customer={calc.customer}
              contractType={calc.contractType}
              isCharity={calc.isCharity}
              margin={calc.margin}
              surcharge={calc.surcharge}
              beheer={calc.beheer}
              onboarding={calc.onboarding}
              quantities={calc.quantities}
              validations={calc.allValidations}
              onResetAll={calc.resetAll}
              onSwitchTab={(t) => calc.switchTab(t as TabKey)}
            />
            {/* Extra analyses — compact */}
            {calc.grandTotal.users > 0 && (
              <div className="w-full card-enter" style={{ maxWidth: 1000, animationDelay: "0.15s" }}>
                <PerUserBreakdown
                  resultBP={calc.resultBP}
                  resultE3={calc.resultE3}
                  resultE5={calc.resultE5}
                />
                <div className="mt-4">
                  <CommitmentAnalysis
                    grandTotal={calc.grandTotal}
                    contractType={calc.contractType}
                  />
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Global toast */}
      <Toast message={toast.message} visible={toast.visible} onHide={() => setToast({ visible: false, message: "" })} />

      {/* Footer */}
      <footer className="relative z-10 text-center py-8 mt-8 no-print" role="contentinfo">
        <p className="text-[10px] tracking-wide" style={{ color: theme.footerColor }}>
          Alle prijzen excl. BTW · Onder voorbehoud · © {new Date().getFullYear()}
        </p>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </ErrorBoundary>
  );
}
