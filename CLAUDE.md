# M365 Calculator — Hands On ICT

## Wat is dit?
Een React/TypeScript calculatietool voor Microsoft 365 licenties. Berekent kosten per plan (Business Premium, Enterprise E3, Enterprise E5) met ondersteuning voor:
- 63 Microsoft 365 producten in 10 categorieën (incl. O365, Power Platform, Dynamics 365)
- Licentie-adviesmodule met 14 optimalisatieregels
- Nonprofit/charity prijzen
- NCE contractvormen (A/A, A/M, M/M) met toeslagen
- Marge-berekening voor MSP's (verborgen achter "Geavanceerd")
- Beheerkosten en onboarding in sidebar
- Validatie met auto-fix knoppen
- 4 offerte-templates voor snelstart
- CSV export, e-mail, print

## Techstack
- **React 18** + **TypeScript** (strict mode)
- **Vite 5** als bundler
- **Tailwind CSS 3** voor styling
- **Lucide React** voor icons
- Glassmorphism UI met dark/light thema

## Projectstructuur
```
src/
├── types.ts                    # Alle TypeScript interfaces
├── constants/
│   ├── products.ts             # 34 M365 producten (data-only)
│   ├── plans.ts                # Plan definities, kleuren, tabs
│   ├── profiles.ts             # 5 gebruikersprofielen
│   └── theme.ts                # Light/dark thema
├── utils/
│   ├── calculations.ts         # Prijsberekeningen per plan
│   ├── validation.ts           # Business-rule validaties
│   ├── dependencies.ts         # Afhankelijkheden + overlap-detectie
│   ├── scenarios.ts            # E3 vs E5 scenario-vergelijking
│   ├── format.ts               # Euro-formatting + clipboard
│   └── storage.ts              # LocalStorage persistentie
├── hooks/
│   └── useCalculator.ts        # Alle state + berekeningen
├── services/
│   └── excelService.ts         # Quote-tekst generatie + CSV export
├── context/
│   └── ThemeContext.tsx         # Thema provider
├── components/
│   ├── ui/Glass.tsx             # Glassmorphism wrapper
│   ├── ui/Stepper.tsx           # +/- quantity control
│   ├── UserProfiles.tsx         # Profielkiezer met kostpreview
│   ├── ScenarioComparison.tsx   # E3 vs E5 break-even tool
│   ├── SmartSuggestions.tsx     # Slimme aanbevelingen per plan
│   ├── ProductRow.tsx           # Product met suite-logica
│   ├── ClientForm.tsx           # Klantgegevens tab
│   ├── PlanTab.tsx              # BP/E3/E5 configuratie
│   ├── PlanSidebar.tsx          # Sidebar met totalen
│   ├── OverviewTab.tsx          # Offerte overzicht + export
│   ├── Navigation.tsx           # Header + tab-stepper
│   └── ValidationPanel.tsx      # Foutmeldingen display
├── App.tsx                     # App shell (alleen layout)
└── main.tsx                    # Entry point
```

## Commando's
```bash
npm run dev      # Start dev server
npm run build    # Production build
npx tsc --noEmit # Type-check zonder build
```

## Prijzen updaten
Bewerk `src/constants/products.ts`. Elk product heeft:
- `prices`: commerciële prijzen per plan { BP, E3, E5 }
- `charityPrices`: nonprofit prijzen
- `included`: welke plannen het product gratis bevatten (bijv. E5)

## Profielen aanpassen
Bewerk `src/constants/profiles.ts`. Elk profiel koppelt aan:
- `recommendedBase`: welk basisproduct (bijv. "e3")
- `recommendedPlan`: welk plan (BP, E3, E5)
- `recommendedAddons`: automatisch toegevoegde add-ons

## Validatieregels toevoegen
Bewerk `src/utils/validation.ts` voor business rules of `src/utils/dependencies.ts` voor product-afhankelijkheden.
