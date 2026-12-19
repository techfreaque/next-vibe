import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "AI",
  tags: {
    files: "Súbory",
  },
  post: {
    title: "Podpísané odkazy na súbory",
    description:
      "Krátkodobé odkazy na súbory z chatu pre prehrávače a sťahovanie, ktoré nevedia použiť tvoje prihlásenie.",
    container: {
      title: "Podpísané odkazy na súbory",
      description:
        "Krátkodobé odkazy na súbory z chatu pre prehrávače a sťahovanie, ktoré nevedia použiť tvoje prihlásenie.",
    },
    paths: {
      label: "Cesty k súborom",
      description: "Cesty k súborom z chatu zobrazeným na stránke.",
    },
    response: {
      urls: "Podpísané odkazy",
    },
    success: {
      title: "Odkazy pripravené",
      description: "Každý odkaz platí 6 hodín.",
    },
    errors: {
      validation: {
        title: "Neplatná požiadavka",
        description: "Pošli 1 až 50 ciest k súborom.",
      },
      network: {
        title: "Spojenie prerušené",
        description: "Skontroluj pripojenie a skús to znova.",
      },
      unauthorized: {
        title: "Nie si prihlásený",
        description: "Obnov stránku a skús to znova.",
      },
      forbidden: {
        title: "Bez prístupu",
        description: "Tieto súbory nemôžeš otvoriť.",
      },
      notFound: {
        title: "Nenájdené",
        description: "Tieto súbory už neexistujú.",
      },
      server: {
        title: "Chyba servera",
        description: "Odkazy sa nepodarilo vytvoriť. Skús to znova.",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Niečo sa pokazilo. Skús to znova.",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Najprv ulož zmeny.",
      },
      conflict: {
        title: "Konflikt",
        description: "Obnov stránku a skús to znova.",
      },
    },
  },
};
