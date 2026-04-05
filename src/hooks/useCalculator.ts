import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  PlanKey, TabKey, ContractType, CustomerInfo,
  PlanResult,
} from "../types";
import { SURCHARGES } from "../constants/plans";
import { calcPlan, calcGrandTotal } from "../utils/calculations";
import { runAllValidations } from "../utils/validation";
import { checkDependencies } from "../utils/dependencies";
import { saveState, loadState, clearState } from "../utils/storage";

export function useCalculator() {
  const saved = useRef(loadState());

  // ── UI state ──
  const [tab, setTab] = useState<TabKey>("CLIENT");
  const [mounted, setMounted] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [search, setSearch] = useState("");
  const [mobileSearch, setMobileSearch] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // ── Business state ──
  const [contractType, setContractType] = useState<ContractType>(saved.current?.contractType ?? "A/A");
  const [isCharity, setIsCharity] = useState(saved.current?.isCharity ?? false);
  const [margin, setMargin] = useState(saved.current?.margin ?? 0);
  const [customer, setCustomer] = useState<CustomerInfo>(
    saved.current?.customer ?? { companyName: "", contactPerson: "", email: "", telefoonnummer: "" }
  );
  const [quantities, setQuantities] = useState<Record<PlanKey, Record<string, number>>>(
    saved.current?.quantities ?? { BP: {}, E3: {}, E5: {} }
  );
  const [beheer, setBeheer] = useState<Record<PlanKey, number>>(
    saved.current?.beheer ?? { BP: 0, E3: 0, E5: 0 }
  );
  const [onboarding, setOnboarding] = useState<Record<PlanKey, number>>(
    saved.current?.onboarding ?? { BP: 0, E3: 0, E5: 0 }
  );

  // ── Mount ──
  useEffect(() => { setMounted(true); }, []);

  // ── Auto-save ──
  useEffect(() => {
    const timeout = setTimeout(() => {
      saveState({ contractType, isCharity, margin, customer, quantities, beheer, onboarding });
    }, 500);
    return () => clearTimeout(timeout);
  }, [contractType, isCharity, margin, customer, quantities, beheer, onboarding]);

  // ── Derived ──
  const surcharge = SURCHARGES[contractType];

  const setQty = useCallback((plan: PlanKey, productId: string, val: number) => {
    setQuantities((prev) => ({ ...prev, [plan]: { ...prev[plan], [productId]: val } }));
  }, []);

  const resetPlan = useCallback((plan: PlanKey) => {
    setQuantities((prev) => ({ ...prev, [plan]: {} }));
    setBeheer((prev) => ({ ...prev, [plan]: 0 }));
    setOnboarding((prev) => ({ ...prev, [plan]: 0 }));
  }, []);

  const resetAll = useCallback(() => {
    if (!window.confirm("Weet je zeker dat je de hele offerte wilt wissen? Dit kan niet ongedaan worden.")) return;
    setQuantities({ BP: {}, E3: {}, E5: {} });
    setBeheer({ BP: 0, E3: 0, E5: 0 });
    setOnboarding({ BP: 0, E3: 0, E5: 0 });
    setCustomer({ companyName: "", contactPerson: "", email: "", telefoonnummer: "" });
    setContractType("A/A");
    setMargin(0);
    setIsCharity(false);
    setErrors({});
    setMobileSearch(false);
    setSearch("");
    setTab("CLIENT");
    clearState();
    try { localStorage.removeItem("m365_advisor_licenses"); } catch { /* ignore */ }
  }, []);

  const switchTab = useCallback((t: TabKey) => {
    if (t === tab || animating) return;
    // Validate client info when navigating from CLIENT or ADVIES to plan tabs
    const needsClientValidation =
      (tab === "CLIENT" && t !== "CLIENT") ||
      (tab === "ADVIES" && (t === "BP" || t === "E3" || t === "E5" || t === "ALL"));
    if (needsClientValidation) {
      const e: Record<string, string> = {};
      if (!customer.companyName.trim()) e.companyName = "Bedrijfsnaam is verplicht";
      if (!customer.contactPerson.trim()) e.contactPerson = "Contactpersoon is verplicht";
      if (Object.keys(e).length) {
        setErrors(e);
        setAnimating(true);
        setTimeout(() => { setTab("CLIENT"); setTimeout(() => setAnimating(false), 80); }, 250);
        return;
      }
      setErrors({});
    }
    setAnimating(true);
    setTimeout(() => {
      setTab(t);
      setSearch("");
      setMobileSearch(false);
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      setTimeout(() => setAnimating(false), 80);
    }, 250);
  }, [tab, customer, animating]);

  // ── Calculations ──
  const resultBP = useMemo(
    () => calcPlan("BP", quantities.BP, surcharge, margin, beheer.BP, onboarding.BP, isCharity),
    [quantities, surcharge, margin, beheer, onboarding, isCharity]
  );
  const resultE3 = useMemo(
    () => calcPlan("E3", quantities.E3, surcharge, margin, beheer.E3, onboarding.E3, isCharity),
    [quantities, surcharge, margin, beheer, onboarding, isCharity]
  );
  const resultE5 = useMemo(
    () => calcPlan("E5", quantities.E5, surcharge, margin, beheer.E5, onboarding.E5, isCharity),
    [quantities, surcharge, margin, beheer, onboarding, isCharity]
  );
  const grandTotal = useMemo(
    () => calcGrandTotal(resultBP, resultE3, resultE5),
    [resultBP, resultE3, resultE5]
  );
  const allValidations = useMemo(() => {
    // runAllValidations handles: user limits, copilot conflicts, calling plans,
    // security/compliance overlaps, and base license checks
    const base = runAllValidations(quantities);
    // checkDependencies adds: product-level dependency checks (Copilot needs base, etc.)
    for (const plan of ["BP", "E3", "E5"] as PlanKey[]) {
      base.push(...checkDependencies(plan, quantities[plan]));
    }
    // Deduplicate by id
    const seen = new Set<string>();
    return base.filter((v) => {
      if (seen.has(v.id)) return false;
      seen.add(v.id);
      return true;
    });
  }, [quantities]);

  // ── Tab helpers ──
  const isPlanTab = (["BP", "E3", "E5"] as TabKey[]).includes(tab);
  const isOverview = tab === "ALL";
  const isClient = tab === "CLIENT";
  const isAdvisor = tab === "ADVIES";

  const currentResult: PlanResult | null =
    tab === "BP" ? resultBP : tab === "E3" ? resultE3 : tab === "E5" ? resultE5 : null;

  // ── Load demo data per scenario ──
  const DEMO_SCENARIOS: Record<string, {
    name: string; contact: string; email: string; tel: string;
    contract: ContractType; margin: number; charity: boolean;
    quantities: Record<PlanKey, Record<string, number>>;
    beheer: Record<PlanKey, number>; onboarding: Record<PlanKey, number>;
  }> = {
    bp: {
      name: "Bakkerij van Dijk B.V.", contact: "Peter van Dijk", email: "peter@bakkerijvandijk.nl", tel: "+31 6 12345678",
      contract: "A/A", margin: 5, charity: false,
      quantities: { BP: { bp: 150, cop_b: 25, tp: 150, cd: 150, def_s: 150 }, E3: {}, E5: {} },
      beheer: { BP: 3.50, E3: 0, E5: 0 }, onboarding: { BP: 2500, E3: 0, E5: 0 },
    },
    e3: {
      name: "TechFlow Solutions B.V.", contact: "Lisa de Groot", email: "lisa@techflow.nl", tel: "+31 6 98765432",
      contract: "A/A", margin: 8, charity: false,
      quantities: { BP: {}, E3: { e3: 200, f3: 50, cop_e: 40, tp: 200, cd: 200, def_s: 200, pbi: 30 }, E5: {} },
      beheer: { BP: 0, E3: 4.50, E5: 0 }, onboarding: { BP: 0, E3: 5000, E5: 0 },
    },
    e5: {
      name: "SecureBank N.V.", contact: "Mark Janssen", email: "m.janssen@securebank.nl", tel: "+31 6 55443322",
      contract: "A/A", margin: 10, charity: false,
      quantities: { BP: {}, E3: {}, E5: { e5: 300, f3: 100, cop_e: 150, cd: 300 } },
      beheer: { BP: 0, E3: 0, E5: 5.00 }, onboarding: { BP: 0, E3: 0, E5: 12000 },
    },
    mix: {
      name: "Zorggroep Horizon", contact: "Anne Bakker", email: "a.bakker@zorghorizon.nl", tel: "+31 6 11223344",
      contract: "A/M", margin: 6, charity: false,
      quantities: { BP: { bp: 50, cop_b: 10 }, E3: { e3: 120, f3: 40, tp: 120, cd: 120, def_s: 120 }, E5: { e5: 15, cop_e: 15, cd: 15 } },
      beheer: { BP: 2.50, E3: 3.50, E5: 5.00 }, onboarding: { BP: 1000, E3: 3500, E5: 2000 },
    },
    nonprofit: {
      name: "Stichting Buurthulp", contact: "Fatima El Amrani", email: "fatima@buurthulp.org", tel: "+31 6 77889900",
      contract: "A/A", margin: 0, charity: true,
      quantities: { BP: { bb: 20, bp: 5 }, E3: {}, E5: {} },
      beheer: { BP: 2.00, E3: 0, E5: 0 }, onboarding: { BP: 500, E3: 0, E5: 0 },
    },
  };

  const loadDemoData = useCallback((licentieType?: string) => {
    const scenario = DEMO_SCENARIOS[licentieType || "bp"];
    if (!scenario) return;
    setCustomer({ companyName: scenario.name, contactPerson: scenario.contact, email: scenario.email, telefoonnummer: scenario.tel });
    setContractType(scenario.contract);
    setMargin(scenario.margin);
    setIsCharity(scenario.charity);
    setErrors({});
    try { localStorage.removeItem("m365_advisor_licenses"); } catch { /* ignore */ }
    setQuantities(scenario.quantities);
    setBeheer(scenario.beheer);
    setOnboarding(scenario.onboarding);
  }, []);

  // ── Apply profile-based quantities (merges with existing) ──
  const applyProfileQuantities = useCallback(
    (profileQtys: Record<PlanKey, Record<string, number>>) => {
      setQuantities((prev) => {
        const next = { ...prev };
        for (const plan of ["BP", "E3", "E5"] as PlanKey[]) {
          next[plan] = { ...next[plan] };
          for (const [prodId, qty] of Object.entries(profileQtys[plan] || {})) {
            // Overwrite (not add) — profiles set the exact count
            next[plan][prodId] = qty;
          }
        }
        return next;
      });
    },
    []
  );

  return {
    // UI state
    tab, mounted, animating, search, setSearch, mobileSearch, setMobileSearch,
    errors, setErrors,
    // Business state
    contractType, setContractType, isCharity, setIsCharity,
    margin, setMargin, customer, setCustomer,
    quantities, beheer, setBeheer, onboarding, setOnboarding,
    // Actions
    setQty, setQuantities, resetPlan, resetAll, switchTab, surcharge,
    applyProfileQuantities, loadDemoData,
    // Calculations
    resultBP, resultE3, resultE5, grandTotal, allValidations, currentResult,
    // Tab helpers
    isPlanTab, isOverview, isClient, isAdvisor,
  };
}
