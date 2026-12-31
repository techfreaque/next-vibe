import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/sk";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  category: "Odporúčania",
  tags: {
    referral: "odporúčania",
    admin: "správca",
    analytics: "analytika",
  },
  get: {
    title: "Prehľad kódu odporúčania",
    titleShort: "Prehľad kódu",
    description:
      "Prehľad jedného kódu odporúčania. Ukazuje vlastníka, prechod od kliknutí ku kontaktom, registráciám a platiacim používateľom, tržby, provízie a výplaty vlastníkovi.",
    fields: {
      code: {
        label: "Kód odporúčania",
        description:
          "Kód, ktorého prehľad chcete zobraziť. Na veľkosti písmen nezáleží",
        placeholder: "Zadajte kód odporúčania",
      },
    },
    response: {
      window: "Obdobie",
      header: "Kód",
      kpis: "Hlavné ukazovatele",
      funnel: "Konverzný lievik",
      trend: "Trend",
      balance: "Zostatok vlastníka",
      earningsByLevel: "Provízie podľa úrovne",
      referredUsers: "Odporučení používatelia",
      referredTotal: "Odporučení používatelia spolu",
      payouts: "Výplaty vlastníkovi",
    },
    widget: {
      owner: "Vlastník",
      ownerEmail: "E-mail vlastníka",
      label: "Označenie",
      noLabel: "Bez označenia",
      bonus: "Bonus pri registrácii",
      bonusValue: "Bonus k prvému plánu: +{{credits}} kred.",
      noBonus: "Žiadne",
      status: "Stav",
      active: "Aktívne",
      inactive: "Neaktívne",
      created: "Vytvorené",
      uses: "Pripísané registrácie",
      editBonus: "Zmeniť bonus",
      reassign: "Presunúť kód",
      balance: {
        pending: "Zadržané počas lehoty na vrátenie platby",
        available: "Dostupné pred odpočítaním čakajúcich výplat",
        overCommitted:
          "Súčet otvorených žiadostí prekračuje potvrdený zostatok. Neschvaľujte všetky.",
        low: "Po otvorených žiadostiach zostane málo. Pred schválením ich skontroluj.",
        covered: "Zostatok pokrýva otvorené žiadosti.",
      },
      levels: {
        subtitle: "Z platieb používateľov tohto kódu za dané obdobie",
        dimension: "Úroveň",
        direct: "Priama provízia (vlastník kódu)",
        upline: "Nadradená úroveň {{level}}",
        count: "Platby",
        total: "Získané",
        pending: "Zadržané",
        confirmed: "Potvrdené",
        canceled: "Zrušené",
      },
      users: {
        subtitle:
          "Za celý čas, od najvyšších platieb. Zobrazené: {{shown}} z {{total}}.",
        dimension: "Používateľ",
        payments: "Platby",
        revenue: "Tržby",
        commission: "Provízia",
        signedUpAt: "Registrácia",
      },
      payouts: {
        subtitle: "Všetky žiadosti tohto partnera",
        amount: "Suma",
        openAll: "Otvoriť v prehľade výplat",
        requestedAt: "Požiadané",
        processedAt: "Vybavené",
        paidIn: "Vyplatené v",
      },
      pickCode: "Vyberte kód z tabuľky v prehľade alebo ho zadajte vyššie.",
      pickTitle: "Nie je vybraný žiadny kód",
      browseCodes: "Prehliadať kódy",
      subtitle:
        "Kliknutia, registrácie, tržby, provízie a zostatok partnera pre jeden kód.",
      loading: "Načítava sa prehľad kódu",
    },
  },
  errors: {
    validation: {
      title: "Neplatný vstup",
      description: "Skontrolujte kód a obdobie",
    },
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description:
        "Ak chcete zobraziť analytiku odporúčaní, prihláste sa ako správca",
    },
    forbidden: {
      title: "Iba pre správcov",
      description: "Analytiku odporúčaní môžu zobraziť iba správcovia",
    },
    notFound: {
      title: "Kód sa nenašiel",
      description: "Nenašiel sa zodpovedajúci kód odporúčania",
    },
    conflict: {
      title: "Konflikt",
      description: "Údaje sa pri načítavaní zmenili. Skúste znova.",
    },
    server: {
      title: "Chyba servera",
      description: "Prehľad kódu sa nepodarilo vytvoriť",
    },
    network: {
      title: "Chyba siete",
      description: "Požiadavka sa nedostala na server",
    },
    unknown: {
      title: "Neznáma chyba",
      description: "Vyskytla sa neočakávaná chyba",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Najprv zmeny uložte alebo zahoďte",
    },
    codeNotFound: "Kód odporúčania {{code}} neexistuje",
  },
  success: {
    title: "Načítané",
    description: "Prehľad kódu sa načítal",
  },
};
