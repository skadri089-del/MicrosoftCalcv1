import { PlanKey, ValidationError } from "../types";

type AllQuantities = Record<PlanKey, Record<string, number>>;

/** Run all business-rule validations across all plans */
export function runAllValidations(allQuantities: AllQuantities): ValidationError[] {
  const errors: ValidationError[] = [];
  const q = (plan: PlanKey, id: string): number => (allQuantities[plan] || {})[id] || 0;

  // ── Business plan: max 300 users ──
  for (const pid of ["bp", "bs", "bb"] as const) {
    const pName = pid === "bp" ? "Business Premium" : pid === "bs" ? "Business Standard" : "Business Basic";
    if (q("BP", pid) > 300)
      errors.push({ id: `${pid}_300`, msg: `${pName} is beperkt tot 300 gebruikers (je hebt er ${q("BP", pid)}). Verlaag het aantal of kies Enterprise E3 voor onbeperkt.`, severity: "error" });
  }

  const totalBPUsers = q("BP", "bp") + q("BP", "bs") + q("BP", "bb") + q("BP", "apps_biz") + q("BP", "teams_ess") + q("BP", "f1") + q("BP", "f3");
  if (totalBPUsers > 300)
    errors.push({ id: "bp_total_300", msg: `Business-plannen zijn beperkt tot 300 gebruikers totaal per tenant (incl. alle BP/BS/BB/F1/F3). Je hebt er ${totalBPUsers} — kies Enterprise E3/E5 voor meer.`, severity: "error" });

  // ── Copilot conflicten ──
  const bpBaseUsers = q("BP", "bp") + q("BP", "bs");
  if (q("BP", "cop_b") > 0 && (q("E3", "cop_e") > 0 || q("E5", "cop_e") > 0))
    errors.push({ id: "cop_cross", msg: "Je hebt zowel Copilot Business (BP) als Copilot Enterprise (E3/E5) geselecteerd. Kies één van beide — ze kunnen niet gecombineerd worden.", severity: "error" });

  if (q("BP", "cop_b") > 0 && bpBaseUsers === 0)
    errors.push({ id: "bp_cop_no", msg: "BP: Copilot Business is geselecteerd, maar er is geen BP-basislicentie (Premium of Standard). Voeg eerst een basislicentie toe.", severity: "error", fix: { plan: "BP", productId: "bp", qty: q("BP", "cop_b"), label: `Voeg ${q("BP", "cop_b")}x Business Premium toe` } });

  if (q("BP", "cop_b") > 0 && q("BP", "cop_b") > bpBaseUsers && bpBaseUsers > 0)
    errors.push({ id: "bp_cop_gt", msg: `BP: Je hebt ${q("BP", "cop_b")} Copilot-licenties maar slechts ${bpBaseUsers} basislicenties (Premium + Standard). Elke Copilot-gebruiker heeft een basislicentie nodig.`, severity: "error", fix: { plan: "BP", productId: "bp", qty: q("BP", "cop_b") - bpBaseUsers + (q("BP", "bp") || 0), label: `Verhoog BP naar ${q("BP", "cop_b")}` } });

  if (q("E3", "cop_e") > 0 && q("E3", "e3") === 0)
    errors.push({ id: "e3_cop_no", msg: "E3: Copilot Enterprise is geselecteerd, maar er is geen M365 E3-basislicentie. Let op: Copilot vereist Microsoft 365, niet Office 365.", severity: "error", fix: { plan: "E3", productId: "e3", qty: q("E3", "cop_e"), label: `Voeg ${q("E3", "cop_e")}x E3 toe` } });
  // Copilot Enterprise met O365 (niet M365) — waarschuwing
  if (q("E3", "cop_e") > 0 && q("E3", "e3") === 0 && (q("E3", "o365_e1") > 0 || q("E3", "o365_e3") > 0 || q("E3", "o365_e5") > 0))
    errors.push({ id: "e3_cop_o365", msg: "E3: Copilot Enterprise werkt NIET met Office 365 licenties. Upgrade naar Microsoft 365 E3 voor Copilot-ondersteuning.", severity: "error" });

  if (q("E3", "cop_e") > 0 && q("E3", "cop_e") > q("E3", "e3") && q("E3", "e3") > 0)
    errors.push({ id: "e3_cop_gt", msg: `E3: Je hebt ${q("E3", "cop_e")} Copilot-licenties maar slechts ${q("E3", "e3")} E3-basislicenties.`, severity: "error", fix: { plan: "E3", productId: "e3", qty: q("E3", "cop_e"), label: `Verhoog E3 naar ${q("E3", "cop_e")}` } });

  if (q("E5", "cop_e") > 0 && q("E5", "e5") === 0)
    errors.push({ id: "e5_cop_no", msg: "E5: Copilot Enterprise is geselecteerd, maar er is geen M365 E5-basislicentie. Let op: Copilot vereist Microsoft 365, niet Office 365.", severity: "error", fix: { plan: "E5", productId: "e5", qty: q("E5", "cop_e"), label: `Voeg ${q("E5", "cop_e")}x E5 toe` } });
  if (q("E5", "cop_e") > 0 && q("E5", "e5") === 0 && (q("E5", "o365_e1") > 0 || q("E5", "o365_e3") > 0 || q("E5", "o365_e5") > 0))
    errors.push({ id: "e5_cop_o365", msg: "E5: Copilot Enterprise werkt NIET met Office 365 licenties. Upgrade naar Microsoft 365 E5.", severity: "error" });

  if (q("E5", "cop_e") > 0 && q("E5", "cop_e") > q("E5", "e5") && q("E5", "e5") > 0)
    errors.push({ id: "e5_cop_gt", msg: `E5: Je hebt ${q("E5", "cop_e")} Copilot-licenties maar slechts ${q("E5", "e5")} E5-basislicenties.`, severity: "error", fix: { plan: "E5", productId: "e5", qty: q("E5", "cop_e"), label: `Verhoog E5 naar ${q("E5", "cop_e")}` } });

  // ── Per-plan validaties ──
  for (const plan of ["BP", "E3", "E5"] as PlanKey[]) {
    const isE5 = plan === "E5";
    const planLabel = plan === "BP" ? "Business Premium" : plan === "E3" ? "Enterprise E3" : "Enterprise E5";
    const baseId = plan === "BP" ? "bp" : plan === "E3" ? "e3" : "e5";
    const baseCount = plan === "BP"
      ? q(plan, "bp") + q(plan, "bs") + q(plan, "bb") + q(plan, "apps_biz") + q(plan, "teams_ess") + q(plan, "f1") + q(plan, "f3")
      : q(plan, baseId) + q(plan, "o365_e1") + q(plan, "o365_e3") + q(plan, "o365_e5") + q(plan, "apps_ent") + q(plan, "f1") + q(plan, "f3");

    // Basislicentie check voor add-ons
    // Add-ons die een basislicentie vereisen
    // Exclusief: O365, Apps for Biz/Ent, Teams Essentials, Exchange/SharePoint/OneDrive standalone (die zijn zelf base)
    const addons = ["pbi", "pbi_ppu", "visio", "proj", "planner_p1", "planner_proj3", "tp", "cd", "ci", "ac", "teams_prem", "def_s", "def_biz", "entra_p1", "entra_p2", "def_ep", "def_o365", "def_id", "def_ca", "purv_s", "comb", "entra_s", "intune_p1", "intune_s", "def_srv", "cop_studio", "sec_cop", "pa_prem", "papp_prem"];
    const hasAnyAddon = addons.some((a) => q(plan, a) > 0);
    if (hasAnyAddon && baseCount === 0)
      errors.push({ id: `${plan}_nobase`, msg: `${planLabel}: Er zijn add-ons geselecteerd maar geen basislicentie. Voeg eerst een basislicentie toe.`, severity: "error" });

    // Telefonie
    if (isE5 && (q(plan, "cd") > 0 || q(plan, "ci") > 0) && q(plan, "e5") === 0)
      errors.push({ id: `${plan}_call_nobase`, msg: `${planLabel}: Calling Plan vereist een E5-basislicentie (Teams Phone is inbegrepen in E5). Voeg eerst Microsoft 365 E5 toe.`, severity: "error" });
    if ((q(plan, "cd") > 0 || q(plan, "ci") > 0) && q(plan, "tp") === 0 && !isE5)
      errors.push({ id: `${plan}_notp`, msg: `${planLabel}: Een Calling Plan vereist Teams Phone Standard. Voeg Teams Phone toe om te kunnen bellen.`, severity: "error" });
    if (q(plan, "cd") > 0 && q(plan, "ci") > 0)
      errors.push({ id: `${plan}_callx`, msg: `${planLabel}: Domestic en International Calling Plan zijn tegelijk geselecteerd. Kies één van beide — International omvat ook binnenlandse gesprekken.`, severity: "error" });
    if (!isE5 && q(plan, "tp") > 0 && q(plan, "cd") > q(plan, "tp"))
      errors.push({ id: `${plan}_cdgt`, msg: `${planLabel}: Je hebt ${q(plan, "cd")} Calling Plan maar slechts ${q(plan, "tp")} Teams Phone. Elke Calling Plan vereist een eigen Teams Phone-licentie (1:1 verhouding). Verlaag Calling Plan naar ${q(plan, "tp")} of voeg ${q(plan, "cd") - q(plan, "tp")} extra Teams Phone toe.`, severity: "error", fix: { plan: plan as PlanKey, productId: "cd", qty: q(plan, "tp"), label: `Verlaag naar ${q(plan, "tp")}` } });
    if (!isE5 && q(plan, "tp") > 0 && q(plan, "ci") > 0 && q(plan, "ci") > q(plan, "tp"))
      errors.push({ id: `${plan}_cigt_tp`, msg: `${planLabel}: Er zijn ${q(plan, "ci")} Calling Plan International-licenties maar slechts ${q(plan, "tp")} Teams Phone-licenties. Verlaag het aantal of voeg meer Teams Phone toe.`, severity: "error", fix: { plan: plan as PlanKey, productId: "ci", qty: q(plan, "tp"), label: `Verlaag naar ${q(plan, "tp")}` } });
    if (isE5 && q(plan, "cd") > 0 && q(plan, "cd") > q(plan, "e5"))
      errors.push({ id: `${plan}_cdgt`, msg: `${planLabel}: Er zijn ${q(plan, "cd")} Calling Plan Domestic maar slechts ${q(plan, "e5")} E5-licenties.`, severity: "error", fix: { plan: plan as PlanKey, productId: "cd", qty: q(plan, "e5"), label: `Verlaag naar ${q(plan, "e5")}` } });
    if (isE5 && q(plan, "ci") > 0 && q(plan, "ci") > q(plan, "e5"))
      errors.push({ id: `${plan}_cigt`, msg: `${planLabel}: Er zijn ${q(plan, "ci")} Calling Plan International maar slechts ${q(plan, "e5")} E5-licenties.`, severity: "error", fix: { plan: plan as PlanKey, productId: "ci", qty: q(plan, "e5"), label: `Verlaag naar ${q(plan, "e5")}` } });

    // Security & Compliance
    if (q(plan, "def_s") > 0 && (q(plan, "entra_p2") > 0 || q(plan, "def_ep") > 0 || q(plan, "def_o365") > 0 || q(plan, "def_id") > 0 || q(plan, "def_ca") > 0))
      errors.push({ id: `${plan}_defx`, msg: `${planLabel}: Defender Suite is geselecteerd samen met losse Defender-componenten. De Suite bevat al alle componenten — verwijder de losse onderdelen om dubbele kosten te voorkomen.`, severity: "error" });
    if (q(plan, "comb") > 0 && (q(plan, "def_s") > 0 || q(plan, "purv_s") > 0))
      errors.push({ id: `${plan}_combx`, msg: `${planLabel}: De Combined bundel (Defender + Purview) is geselecteerd samen met een losse Defender Suite of Purview Suite. De Combined bundel vervangt beide — verwijder de losse suites.`, severity: "error" });
    if (q(plan, "entra_s") > 0 && q(plan, "entra_p2") > 0)
      errors.push({ id: `${plan}_entx`, msg: `${planLabel}: Entra Suite bevat al Entra ID P2. Verwijder de losse Entra ID P2 om dubbele kosten te voorkomen.`, severity: "error" });
  }

  // ── Tenant-level waarschuwing bij E3+E5 mix ──
  const hasE3Users = (allQuantities.E3?.e3 || 0) + (allQuantities.E3?.o365_e1 || 0) + (allQuantities.E3?.o365_e3 || 0) + (allQuantities.E3?.o365_e5 || 0) + (allQuantities.E3?.f1 || 0) + (allQuantities.E3?.f3 || 0) > 0;
  const hasE5Users = (allQuantities.E5?.e5 || 0) + (allQuantities.E5?.o365_e1 || 0) + (allQuantities.E5?.o365_e3 || 0) + (allQuantities.E5?.o365_e5 || 0) + (allQuantities.E5?.f1 || 0) + (allQuantities.E5?.f3 || 0) > 0;
  if (hasE3Users && hasE5Users) {
    errors.push({
      id: "tenant_level_mix",
      msg: "Let op: E3 en E5 worden gecombineerd. Sommige E5 security-features (Defender, Purview) werken tenant-breed. Zorg dat E3-gebruikers niet onbedoeld onder E5-policies vallen.",
      severity: "warning",
    });
  }

  // ── Office 365 + Microsoft 365 mix waarschuwing ──
  for (const plan of ["E3", "E5"] as PlanKey[]) {
    const hasO365 = q(plan, "o365_e1") > 0 || q(plan, "o365_e3") > 0 || q(plan, "o365_e5") > 0;
    const hasM365 = plan === "E3" ? q(plan, "e3") > 0 : q(plan, "e5") > 0;
    if (hasO365 && hasM365)
      errors.push({ id: `${plan}_o365_m365_mix`, msg: `${plan}: Office 365 en Microsoft 365 licenties zijn tegelijk geselecteerd. Office 365 bevat GEEN Windows, Intune of Defender — overweeg consolidatie naar Microsoft 365.`, severity: "warning" });
  }

  // ── Defender for Business mag niet meer zijn dan BP base users ──
  const bpBase = q("BP", "bp") + q("BP", "bs") + q("BP", "bb");
  if (q("BP", "def_biz") > 0 && bpBase > 0 && q("BP", "def_biz") > bpBase)
    errors.push({ id: "bp_defbiz_gt", msg: `BP: Er zijn ${q("BP", "def_biz")} Defender for Business-licenties maar slechts ${bpBase} basislicenties. Elke Defender for Business-licentie vereist een Business-basislicentie.`, severity: "error", fix: { plan: "BP", productId: "def_biz", qty: bpBase, label: `Verlaag naar ${bpBase}` } });

  // ── Power BI PPU + Power BI Pro overlap ──
  for (const plan of ["BP", "E3", "E5"] as PlanKey[]) {
    if (q(plan, "pbi_ppu") > 0 && q(plan, "pbi") > 0)
      errors.push({ id: `${plan}_pbi_overlap`, msg: `${plan === "BP" ? "Business Premium" : plan === "E3" ? "Enterprise E3" : "Enterprise E5"}: Power BI Premium Per User bevat al alle Power BI Pro-features. Verwijder de losse Power BI Pro-licenties om dubbele kosten te voorkomen.`, severity: "error" });
  }

  // ── Planner + Project overlap ──
  for (const plan of ["BP", "E3", "E5"] as PlanKey[]) {
    if (q(plan, "planner_proj3") > 0 && (q(plan, "planner_p1") > 0 || q(plan, "proj") > 0)) {
      const overlapping = [q(plan, "planner_p1") > 0 ? "Planner Plan 1" : "", q(plan, "proj") > 0 ? "Project Plan 3" : ""].filter(Boolean).join(" en ");
      errors.push({ id: `${plan}_planner_overlap`, msg: `${plan === "BP" ? "Business Premium" : plan === "E3" ? "Enterprise E3" : "Enterprise E5"}: Planner and Project Plan 3 bevat al ${overlapping}. Verwijder de losse licentie(s) om dubbele kosten te voorkomen.`, severity: "error" });
    }
  }

  // ── Exchange Online standalone naast M365/O365 waarschuwing ──
  for (const plan of ["BP", "E3", "E5"] as PlanKey[]) {
    const hasExo = q(plan, "exo_p1") > 0 || q(plan, "exo_p2") > 0;
    const hasBase = plan === "BP"
      ? (q(plan, "bp") + q(plan, "bs") + q(plan, "bb")) > 0
      : (q(plan, plan === "E3" ? "e3" : "e5") + q(plan, "o365_e1") + q(plan, "o365_e3") + q(plan, "o365_e5")) > 0;
    if (hasExo && hasBase) {
      errors.push({ id: `${plan}_exo_dup`, msg: `${plan === "BP" ? "Business Premium" : plan === "E3" ? "Enterprise E3" : "Enterprise E5"}: Exchange Online standalone is overbodig — e-mail is al inbegrepen in je M365/O365 basislicentie. Verwijder Exchange Online om dubbele kosten te voorkomen.`, severity: "warning" });
    }
  }

  // ── Dynamics 365 overlap checks ──
  for (const plan of ["BP", "E3", "E5"] as PlanKey[]) {
    const planLabel = plan === "BP" ? "Business Premium" : plan === "E3" ? "Enterprise E3" : "Enterprise E5";
    // Sales Pro + Sales Enterprise tegelijk
    if (q(plan, "d365_sales_pro") > 0 && q(plan, "d365_sales_ent") > 0)
      errors.push({ id: `${plan}_d365_sales_dup`, msg: `${planLabel}: Dynamics 365 Sales Professional en Enterprise zijn tegelijk geselecteerd. Enterprise bevat alle Pro-features — verwijder Sales Professional.`, severity: "error" });
    // CS Pro + CS Enterprise tegelijk
    if (q(plan, "d365_cs_pro") > 0 && q(plan, "d365_cs_ent") > 0)
      errors.push({ id: `${plan}_d365_cs_dup`, msg: `${planLabel}: Dynamics 365 Customer Service Professional en Enterprise zijn tegelijk geselecteerd. Enterprise bevat alle Pro-features — verwijder CS Professional.`, severity: "error" });
    // BC Essentials + BC Premium tegelijk
    if (q(plan, "d365_bc_ess") > 0 && q(plan, "d365_bc_prem") > 0)
      errors.push({ id: `${plan}_d365_bc_dup`, msg: `${planLabel}: Dynamics 365 BC Essentials en Premium zijn tegelijk geselecteerd. Premium bevat alle Essentials-features — verwijder Essentials.`, severity: "error" });
  }

  return errors;
}
