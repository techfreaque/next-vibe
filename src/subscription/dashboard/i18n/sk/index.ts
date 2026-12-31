import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    total: "Všetky predplatné",
  },
  get: {
    title: "Prehľad predplatného",
    titleShort: "Prehľad",
    description: "Aktívne, končiace a skúšobné predplatné",
    period: "Obdobie",
    errors: {
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Ak chceš zobraziť predplatné, prihlás sa",
      },
      validation: {
        title: "Chyba overenia údajov",
        description: "Neplatné parametre",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Nemáš oprávnenie zobraziť tieto údaje",
      },
      server: {
        title: "Chyba servera",
        description: "Údaje predplatného sa nepodarilo načítať",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Vyskytla sa neočakávaná chyba",
      },
      conflict: { title: "Konflikt", description: "Nastal konflikt údajov" },
      network: {
        title: "Chyba pripojenia",
        description: "Skontroluj internetové pripojenie",
      },
      notFound: {
        title: "Nenašlo sa",
        description: "Predplatné sa nenašlo",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máš neuložené zmeny",
      },
    },
    success: {
      title: "Načítané",
      description: "Údaje predplatného sa načítali",
    },
    response: {
      activeCount: "Práve aktívne predplatné",
      cancelingCount: "Predplatné, ktoré čoskoro končí",
      trialCount: "Skúšobné predplatné",
      totalCount: "Spolu",
    },
  },
  widget: {
    renewalDiagnostics: "Obnovenia a zlyhané platby",
    mySubscription: "Moje predplatné",
    manage: "Spravovať",
  },
  figures: {
    title: "Čísla predplatného",
    description:
      "Aktívne, rušené a skúšobné predplatné ako čísla pre prehľady.",
    only: "Len tieto čísla",
    byStatus: "Predplatné podľa stavu",
    byInterval: "Prebiehajúce predplatné podľa fakturačného obdobia",
    interval: "Fakturačné obdobie",
    status: "Stav",
    count: "Predplatné",
  },
};
