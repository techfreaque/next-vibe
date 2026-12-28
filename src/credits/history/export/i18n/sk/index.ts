import { translations as creditsTranslations } from "@/credits/i18n/sk";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  history: {
    get: {
      direction: creditsTranslations.history.get.direction,
      usageKind: creditsTranslations.history.get.usageKind,
      source: creditsTranslations.history.get.source,
      packId: creditsTranslations.history.get.packId,
    },
  },
  enums: {
    historyDirection: creditsTranslations.enums.historyDirection,
    historyUsageKind: creditsTranslations.enums.historyUsageKind,
    historySource: creditsTranslations.enums.historySource,
  },
  category: "Kredity",
  tags: {
    credits: "kredity",
    export: "export",
  },
  get: {
    title: "Exportovať históriu kreditov (CSV)",
    titleShort: "Exportovať CSV",
    description:
      "Stiahni si históriu kreditov ako súbor CSV: každé čerpanie, nákup, pripísanie a vrátenie s dátumom, typom, modelom alebo funkciou, sumou a zostatkom po operácii. Otvoríš ho v Exceli, Tabuľkách Google aj v každom účtovnom programe. Voliteľne rozsah dní a filter typu. Až 10 000 riadkov v jednom súbore.",
    from: {
      label: "Od",
      description: "Prvý zahrnutý deň, RRRR-MM-DD. Prázdne znamená všetko.",
    },
    to: {
      label: "Do",
      description: "Posledný zahrnutý deň, RRRR-MM-DD. Prázdne znamená dnes.",
    },
    timeZone: {
      label: "Časové pásmo",
      description:
        "Časové pásmo IANA pre dni a časy v súbore, napríklad Europe/Bratislava. Bez zadania platí UTC.",
    },
    typeFilter: {
      label: "Typ",
      description: "Iba pohyby tohto typu.",
    },
    targetUserId: {
      label: "ID účtu (admin)",
    },
    targetLeadId: {
      label: "ID leadu (admin)",
    },
    response: {
      fileName: { content: "Názov súboru" },
      csv: { content: "CSV" },
      rowCount: { content: "Riadky" },
      truncated: { content: "Orezané na limite riadkov" },
    },
    csv: {
      date: "Dátum ({{zone}})",
      type: "Typ",
      detail: "Model alebo funkcia",
      amount: "Suma (kredity)",
      balanceAfter: "Zostatok po operácii",
      messageId: "ID správy",
    },
    widget: {
      intro:
        "Každý pohyb kreditov v jednom súbore. Pripravený pre Excel, Tabuľky Google alebo tvoje účtovníctvo.",
      button: "Exportovať CSV",
      exporting: "Exportujem…",
      download: "Stiahnuť CSV",
      rows: "Riadky: {{count}}",
      truncated:
        "Orezané na {{max}} riadkoch. Zvoľ kratší rozsah a stiahni zvyšok.",
      empty: "V tomto rozsahu nie sú žiadne pohyby kreditov.",
      failed: "Export zlyhal. Skús to znova.",
      saved: "{{fileName}} je uložený v priečinku Stiahnuté súbory.",
    },
    errors: {
      validation: {
        title: "Neplatný rozsah",
        description: "Zadaj dni ako RRRR-MM-DD, Od pred Do.",
      },
      network: {
        title: "Chyba siete",
        description: "Server je nedostupný.",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Prihlás sa a exportuj svoju históriu kreditov.",
      },
      forbidden: {
        title: "Nepovolené",
        description: "Túto históriu nemôžeš exportovať.",
      },
      notFound: {
        title: "Nenašlo sa",
        description: "Tento účet nemá históriu kreditov.",
      },
      server: {
        title: "Export zlyhal",
        description: "Históriu kreditov sa nepodarilo exportovať.",
      },
      unknown: {
        title: "Neočakávaná chyba",
        description: "Počas exportu sa niečo pokazilo.",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Najprv ulož alebo zahoď zmeny.",
      },
      conflict: {
        title: "Konflikt",
        description: "Export narazil na inú požiadavku.",
      },
      rangeInverted: "Od ({{from}}) je neskôr ako Do ({{to}}).",
    },
    success: {
      title: "Export je pripravený",
      description: "Tvoje CSV s históriou kreditov je pripravené.",
    },
  },
};
