import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Odporúčania",
  tags: {
    referral: "odporúčania",
    admin: "správca",
  },
  post: {
    title: "Priradiť registrácie zo stránky ku kódu",
    titleShort: "Priradiť registrácie",
    description:
      "Priradí ku kódu partnera všetkých, ktorých priviedla jeho stránka, aj s províziou z toho, čo už zaplatili. Kto už má odporúčateľa, zostáva pri ňom. Predvolene sa spustí skúšobný beh.",
    fields: {
      code: {
        label: "Kód odporúčania",
        description: "Vlastný kód partnera. Vytvorí si ho vo svojom účte.",
        placeholder: "PARTNER",
      },
      hosts: {
        label: "Adresy stránok",
        description: "Názvy hostiteľov partnerových stránok oddelené čiarkami",
        placeholder: "my-ai-list.example.com",
      },
      from: {
        label: "Prvá návšteva od",
        description:
          "Iba ľudia, ktorí prvýkrát prišli v tento deň alebo neskôr",
      },
      to: {
        label: "Prvá návšteva do",
        description: "Iba ľudia, ktorí prvýkrát prišli v tento deň alebo skôr",
      },
      undoMovedAt: {
        label: "Zrušiť priradenie",
        description:
          "Čas zobrazený po priradení. Adresy stránok vtedy nechajte prázdne.",
        placeholder: "2026-12-31T12:00:00.000Z",
      },
      dryRun: {
        label: "Skúšobný beh",
        description: "Zobrazí súčty a nič nezmení",
      },
    },
    response: {
      dryRunApplied: "Skúšobný beh",
      undone: "Zrušené",
      transferCode: "Kód odporúčania",
      ownerEmail: "Majiteľ kódu",
      accounts: "Účty z týchto stránok",
      alreadyReferred: "Už majú odporúčateľa",
      ownAccounts: "Vlastné účty partnera",
      moved: "Účty pre kód",
      takenBack: "Vrátené účty",
      payers: "Platiaci zákazníci",
      payments: "Platby s províziou",
      paymentsLeftOut: "Vynechané platby",
      revenueUsdCents: "Zaplatené",
      commissionUsdCents: "Provízia",
      keptConfirmed: "Zostávajú, provízia je už potvrdená",
      movedAt: "Čas priradenia",
    },
    widget: {
      hint: "Overte, že stránky patria majiteľovi kódu. Najprv spustite skúšobný beh, potom ho vypnite a účty priraďte.",
      submit: "Priradiť registrácie",
      preview: "Skúšobný beh. Nič sa nezmenilo.",
      nothing: "Nie je koho priradiť. Nič sa nezmenilo.",
      done: "Účty sú priradené.",
      undone: "Priradenie je zrušené.",
      movedAt: "Čas priradenia: {{at}}",
    },
    note: "Účty z {{hosts}} priradené ku kódu {{code}}: {{people}}. Platby s províziou: {{payments}}. Čas priradenia: {{at}}.",
    noteUndo:
      "Priradenie z {{at}} ku kódu {{code}} zrušené. Vrátené účty: {{people}}. Odstránené provízie: {{payments}}.",
  },
  errors: {
    validation: {
      title: "Neplatný vstup",
      description: "Skontrolujte kód, adresy stránok a dátumy",
    },
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Ak chcete priraďovať registrácie, prihláste sa ako správca",
    },
    forbidden: {
      title: "Iba pre správcov",
      description: "Registrácie môžu ku kódu priradiť iba správcovia",
    },
    notFound: {
      title: "Nenašlo sa",
      description: "Kód alebo priradenie neexistuje",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Niekto medzitým dostal odporúčateľa. Nič sa nezmenilo. Spustite to znova.",
    },
    server: {
      title: "Chyba servera",
      description: "Registrácie sa nepodarilo priradiť. Nič sa nezmenilo.",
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
    hostsOrUndo:
      "Zadajte adresy stránok alebo čas priradenia, ktoré chcete zrušiť",
    transferNotFound: "Kód {{code}} nemá v tomto čase žiadne priradenie",
  },
  success: {
    title: "Hotovo",
    description: "Hotovo",
  },
};
