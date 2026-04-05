import {
  PlanKey, PlanResult, GrandTotal, CustomerInfo, ContractType,
} from "../types";
import { PLANS } from "../constants/plans";
import { fmt } from "../utils/format";

/**
 * Generate a professional quote text for clipboard/export.
 */
export function generateQuoteText(
  results: Record<PlanKey, PlanResult>,
  grandTotal: GrandTotal,
  customer: CustomerInfo,
  contractType: ContractType,
  isCharity: boolean,
  margin: number,
  beheer: Record<PlanKey, number>
): string {
  const activePlans = (["BP", "E3", "E5"] as PlanKey[]).filter(
    (p) => results[p].items.length > 0
  );

  const contractLabel = contractType === "A/A" ? "Jaarlijks (Annual)" : contractType === "A/M" ? "Jaarlijks met maandelijkse betaling" : "Maandelijks (flexibel)";
  let txt = `MICROSOFT 365 OFFERTE\n`;
  txt += `${"─".repeat(50)}\n`;
  txt += `Bedrijf: ${customer.companyName || "—"}\n`;
  if (customer.contactPerson) txt += `Contact: ${customer.contactPerson}\n`;
  if (customer.email) txt += `E-mail: ${customer.email}\n`;
  if (customer.telefoonnummer) txt += `Tel: ${customer.telefoonnummer}\n`;
  txt += `Datum: ${new Date().toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" })}\n`;
  txt += `Contract: ${contractLabel}`;
  if (isCharity) txt += " | Nonprofit prijzen";
  if (margin > 0) txt += ` | MSP marge: ${margin}%`;
  txt += `\n${"═".repeat(50)}\n\n`;

  if (activePlans.length === 0) {
    txt += `Geen producten geselecteerd.\n\n`;
    return txt;
  }

  // Samenvatting bovenaan
  txt += `Samenvatting: ${grandTotal.users} gebruikers | €${fmt(grandTotal.totalMnd)}/mnd | €${fmt(grandTotal.perUser)} per gebruiker/mnd\n`;
  txt += `Plannen: ${activePlans.map(p => `${PLANS[p]} (${results[p].users} gebruikers)`).join(", ")}\n\n`;

  for (const plan of activePlans) {
    const r = results[plan];
    txt += `▸ ${PLANS[plan]} (${r.users} gebruikers)\n`;
    txt += `${"─".repeat(40)}\n`;

    r.items.forEach((item) => {
      txt += `  ${item.qty}× ${item.name} — €${fmt(item.price)}/user/mnd = €${fmt(item.lt)}/mnd\n`;
    });

    txt += `\n  Licenties: €${fmt(r.licTotal)}/mnd\n`;
    if (r.markup > 0) txt += `  Markup (${margin}%): €${fmt(r.markup)}/mnd\n`;
    if (r.beh > 0) txt += `  Beheer (${r.users} gebruikers × €${fmt(beheer[plan])}/user/mnd): €${fmt(r.beh)}/mnd\n`;
    txt += `  Totaal: €${fmt(r.totalMnd)}/mnd | €${fmt(r.totalYr)}/jaar\n`;
    if (r.onb > 0) txt += `  Onboarding: €${fmt(r.onb)} (eenmalig)\n`;
    txt += `  Eerste jaar: €${fmt(r.totalFirstYr)}\n\n`;
  }

  txt += `${"═".repeat(50)}\n`;
  txt += `TOTAAL\n`;
  txt += `  ${grandTotal.users} gebruikers\n`;
  txt += `  €${fmt(grandTotal.totalMnd)} per maand\n`;
  txt += `  €${fmt(grandTotal.totalYr)} per jaar\n`;
  if (grandTotal.onb > 0) txt += `  €${fmt(grandTotal.totalFirstYr)} eerste jaar (incl. eenmalige kosten)\n`;
  txt += `  Gemiddeld €${fmt(grandTotal.perUser)} per gebruiker/maand\n\n`;
  txt += `${"─".repeat(50)}\n`;
  txt += `Alle prijzen zijn exclusief BTW.\n`;
  txt += `Deze offerte is onder voorbehoud van prijswijzigingen door Microsoft.\n`;
  txt += `NCE contractvorm: ${contractLabel}\n`;
  txt += `Geldig tot: ${new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" })}`;

  return txt;
}

/**
 * Generate CSV export data.
 */
export function generateCSV(
  results: Record<PlanKey, PlanResult>,
  grandTotal: GrandTotal,
  _customer: CustomerInfo,
  _contractType: ContractType,
  margin: number
): string {
  const rows: string[] = [];

  // Header
  rows.push("Plan,Product,Aantal,Prijs per eenheid,Totaal");

  for (const plan of ["BP", "E3", "E5"] as PlanKey[]) {
    const r = results[plan];
    if (r.items.length === 0) continue;

    for (const item of r.items) {
      const safeName = item.name.replace(/"/g, '""').replace(/[\r\n]+/g, ' ');
      rows.push(
        `"${PLANS[plan]}","${safeName}",${item.qty},"€${fmt(item.price)}","€${fmt(item.lt)}"`
      );
    }

    if (r.markup > 0) {
      rows.push(`"${PLANS[plan]}","Markup (${margin}%)",1,"","€${fmt(r.markup)}"`);
    }
    if (r.beh > 0) {
      rows.push(`"${PLANS[plan]}","Beheerkosten",${r.users},"","€${fmt(r.beh)}"`);
    }
    if (r.onb > 0) {
      rows.push(`"${PLANS[plan]}","Onboarding (eenmalig)",1,"","€${fmt(r.onb)}"`);
    }
  }

  // Totals
  rows.push("");
  rows.push(`"TOTAAL","","${grandTotal.users}","€${fmt(grandTotal.perUser)}/user/mnd","€${fmt(grandTotal.totalMnd)}"`);
  rows.push(`"TOTAAL JAAR","","","","€${fmt(grandTotal.totalYr)}"`);
  if (grandTotal.onb > 0) {
    rows.push(`"ONBOARDING TOTAAL","","","","€${fmt(grandTotal.onb)}"`);
  }
  rows.push(`"EERSTE JAAR","","","","€${fmt(grandTotal.totalFirstYr)}"`);

  return rows.join("\n");
}

/**
 * Download a file with the given content.
 */
export function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob(["\uFEFF" + content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Export quote as CSV file.
 */
export function exportCSV(
  results: Record<PlanKey, PlanResult>,
  grandTotal: GrandTotal,
  customer: CustomerInfo,
  contractType: ContractType,
  margin: number
) {
  const csv = generateCSV(results, grandTotal, customer, contractType, margin);
  const date = new Date().toISOString().slice(0, 10);
  const name = customer.companyName?.replace(/[\/\\:*?"<>|]/g, "").replace(/\s+/g, "-") || "Klant";
  downloadFile(csv, `M365-Offerte-${name}-${date}.csv`, "text/csv");
}
