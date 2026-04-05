import { UserProfile, PlanKey } from "../types";

/**
 * Gebruikersprofielen voor snelle configuratie.
 * Elk profiel beveelt een basisplan + relevante add-ons aan.
 */
export const USER_PROFILES: UserProfile[] = [
  {
    key: "knowledge",
    name: "Kenniswerker",
    tagline: "Volledige productiviteit",
    description: "Kantoormedewerker die dagelijks met Office-apps, e-mail, Teams en OneDrive werkt",
    icon: "Monitor",
    recommendedPlan: "E3",
    recommendedBase: "e3",
    recommendedAddons: [],
    color: "#5B8BC4",
    examples: ["Accountant", "HR-medewerker", "Projectmanager", "Marketing"],
    includedFeatures: [
      "Word, Excel, PowerPoint (desktop)",
      "Outlook e-mail (50 GB)",
      "Microsoft Teams",
      "OneDrive (1 TB)",
      "SharePoint",
      "Intune basisbeheer",
    ],
    excludedFeatures: [
      "Advanced security (Defender)",
      "Copilot AI",
      "Teams Phone",
    ],
  },
  {
    key: "light",
    name: "Lichte gebruiker",
    tagline: "Alleen web & e-mail",
    description: "Medewerker die sporadisch e-mail en documenten nodig heeft via de browser",
    icon: "Globe",
    recommendedPlan: "BP",
    recommendedBase: "bb",
    recommendedAddons: [],
    color: "#5B9EC4",
    examples: ["Receptionist", "Parttimer", "Stagiair", "Vrijwilliger"],
    includedFeatures: [
      "Word, Excel, PowerPoint (web)",
      "Outlook e-mail (50 GB)",
      "Microsoft Teams",
      "OneDrive (1 TB)",
    ],
    excludedFeatures: [
      "Desktop apps",
      "Intune beheer",
      "Advanced security",
    ],
  },
  {
    key: "frontline",
    name: "Frontliner",
    tagline: "Mobiel & op locatie",
    description: "Medewerker zonder vaste werkplek die via telefoon of gedeelde terminal werkt",
    icon: "Smartphone",
    recommendedPlan: "E3",
    recommendedBase: "f3",
    recommendedAddons: [],
    color: "#C49A3C",
    examples: ["Winkelpersoneel", "Magazijnmedewerker", "Chauffeur", "Verpleegkundige"],
    includedFeatures: [
      "Office web + mobiele apps",
      "Outlook e-mail (2 GB)",
      "Microsoft Teams",
      "OneDrive (2 GB)",
      "SharePoint (lezen)",
    ],
    excludedFeatures: [
      "Desktop apps (beperkt)",
      "Volledige OneDrive opslag",
      "Copilot AI",
    ],
  },
  {
    key: "manager",
    name: "Manager / Executive",
    tagline: "Alles-in-een + AI",
    description: "Leidinggevende die maximale productiviteit, security, AI en telefonie nodig heeft",
    icon: "Crown",
    recommendedPlan: "E5",
    recommendedBase: "e5",
    recommendedAddons: ["cop_e", "cd"],
    color: "#8B6FB0",
    examples: ["Directeur", "Teamlead", "Senior consultant", "C-level"],
    includedFeatures: [
      "Alle Office desktop apps",
      "Copilot AI-assistent",
      "Teams Phone + bellen",
      "Defender security suite",
      "Power BI analytics",
      "Purview compliance",
      "Audio Conferencing",
    ],
    excludedFeatures: [],
  },
  {
    key: "external",
    name: "Externe / Gast",
    tagline: "Geen licentie nodig",
    description: "Externe partij die via een gastuitnodiging toegang krijgt tot jullie Teams en SharePoint",
    icon: "UserX",
    recommendedPlan: "BP",
    recommendedBase: "",
    recommendedAddons: [],
    color: "#7A8895",
    examples: ["Freelancer", "Leverancier", "Klant", "Extern bureau"],
    includedFeatures: [
      "Teams vergaderingen (als gast)",
      "SharePoint bestanden (gedeeld)",
      "Azure AD B2B-toegang",
    ],
    excludedFeatures: [
      "E-mail",
      "OneDrive",
      "Office apps",
    ],
  },
];

/**
 * Map een set profielallocaties naar concrete product-quantities per plan.
 */
export function profilestoQuantities(
  allocations: { profileKey: string; count: number }[]
): Record<PlanKey, Record<string, number>> {
  const quantities: Record<PlanKey, Record<string, number>> = { BP: {}, E3: {}, E5: {} };

  for (const alloc of allocations) {
    if (alloc.count <= 0) continue;
    const profile = USER_PROFILES.find((p) => p.key === alloc.profileKey);
    if (!profile || !profile.recommendedBase) continue;

    const plan = profile.recommendedPlan;

    // Add base license
    quantities[plan][profile.recommendedBase] =
      (quantities[plan][profile.recommendedBase] || 0) + alloc.count;

    // Add recommended add-ons
    for (const addon of profile.recommendedAddons) {
      quantities[plan][addon] = (quantities[plan][addon] || 0) + alloc.count;
    }
  }

  return quantities;
}
