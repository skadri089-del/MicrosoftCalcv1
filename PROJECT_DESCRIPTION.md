# M365 Calculator — Technische Beschrijving

## Wat is het?
Een React/TypeScript single-page applicatie voor het berekenen van Microsoft 365 licentiekosten. Gebouwd voor Hands On ICT (MSP/IT-dienstverlener in Weesp, NL). De tool helpt verkopers om snel offertes samen te stellen, klanten te adviseren over licentie-optimalisatie, en de juiste Microsoft 365 plannen te kiezen.

## Locatie
`/Users/samsmacbookair/Downloads/Microsoft Calc/`

## Tech Stack
- **React 18** + **TypeScript** (strict mode)
- **Vite 5** als bundler
- **Tailwind CSS 3** voor styling (utility classes, geen component library)
- **Lucide React** voor alle iconen
- Glassmorphism UI met **dark/light thema** (standaard dark)
- Geen backend — alles draait client-side, state in localStorage
- Build: ~267KB JS, ~19KB CSS

## Projectstructuur (38 bestanden, ~5.200 regels)
```
src/
├── types.ts                    — Alle TypeScript interfaces (253 regels)
├── main.tsx                    — Entry point
├── App.tsx                     — App shell, tab-routing, globale toast
│
├── constants/
│   ├── products.ts             — 34 Microsoft 365 producten met prijzen (commercieel + nonprofit)
│   ├── plans.ts                — Plan definities (BP/E3/E5), tab-navigatie, surcharges
│   ├── profiles.ts             — 5 gebruikersprofielen (Kenniswerker, Licht, Frontliner, Manager, Extern)
│   ├── templates.ts            — 4 offerte-templates (Klein kantoor, Security, Budget, Hybride)
│   └── theme.ts                — Light/dark thema kleuren
│
├── utils/
│   ├── calculations.ts         — calcPlan(), calcGrandTotal(), getPrice(), getTotalUsers()
│   ├── validation.ts           — 10+ business rules (max 300 BP users, Copilot vereist E3+, etc.)
│   ├── dependencies.ts         — Product-afhankelijkheden, overlap-detectie, smart suggestions
│   ├── optimizer.ts            — Licentie-analyse engine (9 optimalisatieregels)
│   ├── scenarios.ts            — E3 vs E5 vergelijking + break-even berekening
│   ├── format.ts               — fmt() voor NL valuta-formatting, copyToClipboard()
│   └── storage.ts              — localStorage save/load/clear
│
├── hooks/
│   └── useCalculator.ts        — Centrale state hook (alle business state + berekeningen)
│
├── services/
│   └── excelService.ts         — CSV export + quote-tekst generatie
│
├── context/
│   └── ThemeContext.tsx         — Dark/light thema provider
│
├── components/
│   ├── App shell
│   │   ├── Navigation.tsx      — Header + 5-staps stepper (Klant→BP→E3→E5→Overzicht), Advies via link
│   │   ├── ErrorBoundary.tsx   — React error boundary met herlaad-knop
│   │   └── MobileTotalBar.tsx  — Sticky footer op mobiel met lopend totaal
│   │
│   ├── Client tab
│   │   ├── ClientForm.tsx      — Klantgegevens, NCE contracttype, marge, nonprofit toggle
│   │   └── QuoteTemplates.tsx  — 4 preset-knoppen voor snelstart
│   │
│   ├── Advies tab
│   │   └── LicenseAdvisor.tsx  — Huidige licenties invoeren + optimalisatie-advies
│   │
│   ├── Plan tabs (BP/E3/E5)
│   │   ├── PlanTab.tsx         — Product-catalogus per categorie met stepper-controls
│   │   ├── ProductRow.tsx      — Enkel product met suite-accordion, E5-inclusie-badge
│   │   ├── PlanSidebar.tsx     — Sidebar met totaal, validatie, specificatie
│   │   ├── SmartSuggestions.tsx — Afhankelijkheids-waarschuwingen + besparingstips
│   │   └── ValidationPanel.tsx — Foutmeldingen met auto-fix knoppen
│   │
│   ├── Overview tab
│   │   ├── OverviewTab.tsx     — Offerte-samenvatting, plan-kaarten, export-knoppen
│   │   ├── PerUserBreakdown.tsx— Per-user kostenopbouw tabel
│   │   └── CommitmentAnalysis.tsx — Contract + 3-jarige projectie
│   │
│   ├── Niet actief in UI (beschikbaar maar niet gekoppeld)
│   │   ├── UserProfiles.tsx    — Profiel-gebaseerde snelconfiguratie
│   │   ├── ScenarioComparison.tsx — E3 vs E5 interactieve vergelijking
│   │   └── UpsellBanner.tsx    — Upgrade-suggesties
│   │
│   └── ui/
│       ├── Glass.tsx           — Glassmorphism panel wrapper
│       ├── Stepper.tsx         — +/- quantity control
│       └── Toast.tsx           — Geanimeerde notificatie
```

## Gebruikersflow (6 tabs)

### Tab 1: Klant
- Bedrijfsnaam, contactpersoon, email, telefoon
- NCE contracttype: A/A (basis), A/M (+5%), M/M (+20%)
- Marge-instelling (0-100%, hint: "Gebruikelijk: 8-15%")
- Nonprofit/charity toggle (tot 75% Microsoft-korting)
- Demo data knop
- 4 offerte-templates (Kantoor, Security, Budget, Hybride)

### Tab 2: Advies (Licentie-optimalisatie)
- Invoer van huidige licenties (product + aantal + huidige prijs per user)
- 3 preset-scenario's of handmatig invoeren
- Optimizer met 9 regels genereert:
  - Besparingen (bijv. "E3 + 3 security add-ons → E5 is goedkoper")
  - Waarschuwingen (bijv. "Geen security actief")
  - Suggesties (bijv. "Overweeg Copilot")
  - Wijzigingsoverzicht (per product: verwijder/upgrade/behoud)
- "Toepassen op calculator" knop

### Tab 3-5: Business Premium / Enterprise E3 / Enterprise E5
- 34 producten in 8 categorieën (Basis, Productiviteit, Telefonie, Security, Compliance, Combined, Endpoint, Storage)
- Per product: naam, beschrijving, prijs, stepper, suite-accordion
- "Gratis in E5" badge op producten die in E5 inbegrepen zijn
- Smart Suggestions panel (afhankelijkheden + besparingstips)
- Beheer & Onboarding invoer
- Sidebar: totaal, validatie met auto-fix knoppen, specificatie
- Mobile sticky total bar
- "Skip → Overzicht" knop

### Tab 6: Overzicht
- Grand total (maandelijks, jaarlijks, eerste jaar)
- Plan-kaarten (BP/E3/E5) met "Beste waarde" badge
- Gedetailleerde specificatie per plan
- Validatiestatus
- Acties: Kopieer, Print, CSV Export, E-mail, Nieuw
- Per-user kostenopbouw (uitklapbaar)
- Commitment-analyse (contractduur, opzegvoorwaarden, bespaartip)
- Terugkeer-knoppen per plan

## Datamodel (34 producten)

### Categorieën
| ID | Naam | Type |
|---|---|---|
| Basislicenties | BP/BS/BB/E3/E5/F1/F3 | Per user, maandelijks |
| Productiviteit & AI | Copilot, Power BI, Visio, Project | Per user, maandelijks |
| Telefonie & Voice | Teams Phone, Calling Plans, Audio Conferencing | Per user, maandelijks |
| Security — Defender | Defender Suite + 5 losse componenten | Per user, maandelijks |
| Compliance — Purview | Purview Suite | Per user, maandelijks |
| Combined Suite | Defender + Purview gecombineerd | Per user, maandelijks |
| Endpoint & Beheer | Entra Suite, Intune Suite, Defender Server, Windows 365 | Per user/server |
| Storage & Archiving | Exchange Archiving, SharePoint Storage | Per user/GB |

### Prijsstructuur
Elk product heeft:
- `prices`: commerciële prijs per plan `{ BP?: number, E3?: number, E5?: number }`
- `charityPrices`: nonprofit prijs (optioneel)
- `included`: welke plannen het gratis bevatten (bijv. `{ E5: true }`)
- `isSuite` + `suiteItems`: of het een bundel is en wat erin zit

### NCE Contract surcharges
- A/A (jaarlijks/jaarlijks): ×1.00
- A/M (jaarlijks/maandelijks): ×1.05
- M/M (maandelijks/maandelijks): ×1.20

## Business logica

### Validatieregels (validation.ts)
- Business plans max 300 users
- Copilot vereist basislicentie
- Copilot Business en Enterprise niet combineerbaar
- Calling Plan vereist Teams Phone
- Domestic en International niet samen
- Defender Suite niet samen met losse componenten
- Combined bundel vervangt losse suites
- Entra Suite bevat al Entra ID P2
- Add-ons vereisen basislicentie

### Optimizer regels (optimizer.ts)
1. Business > 300 users → migreer naar E3
2. E3 + 3+ security add-ons → E5 is goedkoper
3. Betaalt meer dan CSP-lijstprijs → besparing
4. Geen security actief → compliance-risico
5. Geen Copilot bij 10+ users → productiviteits-suggestie
6. Dubbele Defender-licenties → verwijder losse componenten
7. Teams Phone zonder Calling Plan → kan niet extern bellen
8. E5 users betalen voor inbegrepen add-ons → verwijder waste
9. Mix Business + Enterprise → consolidatie-advies

### Berekeningen (calculations.ts)
```
Licentiekosten = Σ (productprijs × surcharge × aantal)
Markup = licentiekosten × (marge / 100)
Beheer = beheerprijs_per_user × aantal_users
Maandelijks totaal = licentiekosten + markup + beheer
Jaartotaal = maandelijks × 12
Eerste jaar = jaartotaal + onboarding (eenmalig)
```

## Styling
- Glassmorphism: `backdrop-filter: blur()` + semi-transparante achtergronden
- Dark mode standaard, light mode beschikbaar
- Decoratieve gradient orbs op de achtergrond
- Gekleurde top-border per plan (BP=blauw, E3=amber, E5=groen)
- Print-geoptimaliseerde CSS (A4, geen animaties)
- Focus-visible styles voor keyboard navigatie

## Bekende beperkingen
- Prijzen hardcoded (maart 2026 NCE-prijzen) — geen API-koppeling
- Geen klantendatabase — localStorage only
- Geen CRM-integratie
- Geen branded PDF export
- Componenten UserProfiles, ScenarioComparison en UpsellBanner zijn gebouwd maar niet actief in de UI (verwijderd voor eenvoud)

## Commando's
```bash
npm run dev        # Start dev server (Vite)
npm run build      # Production build
npx tsc --noEmit   # Type-check
```
