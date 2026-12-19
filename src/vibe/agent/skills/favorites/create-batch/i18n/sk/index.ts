import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    favorites: "Obľúbené",
  },
  post: {
    title: "Pridať obľúbené",
    titleShort: "Pridať",
    description: "Pridaj viac obľúbených jednou požiadavkou",
    favorites: {
      label: "Obľúbené",
      description:
        "Jedna položka na obľúbený: ID skillu alebo skill__variant a voliteľný výber modelov",
    },
    errors: {
      validation: {
        title: "Neplatná požiadavka",
        description: "Skontroluj obľúbené a skús to znova",
      },
      network: {
        title: "Chyba pripojenia",
        description: "Obľúbené sa nepridali. Skús to znova",
      },
      unauthorized: {
        title: "Prihlás sa",
        description: "Prihlás sa, aby si mohol pridať obľúbené",
      },
      forbidden: {
        title: "Bez oprávnenia",
        description: "Tieto obľúbené nemôžeš pridať",
      },
      notFound: {
        title: "Skill sa nenašiel",
        description: "Jeden z týchto skillov už neexistuje",
      },
      server: {
        title: "Niečo sa pokazilo",
        description: "Obľúbené sa nepridali. Skús to znova",
      },
      unknown: {
        title: "Neočakávaná chyba",
        description: "Stalo sa niečo neočakávané. Skús to znova",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Tvoje zmeny ešte nie sú uložené",
      },
      conflict: {
        title: "Už pridané",
        description: "Tieto obľúbené sa zmenili. Obnov stránku a skús to znova",
      },
    },
    widget: {
      submit: "Pridať obľúbené",
      summary: "Pridané: {{created}}, nepridané: {{failed}}",
      created: "Pridané",
      failed: "Nepridané",
    },
    success: {
      title: "Obľúbené pridané",
      description: "Tvoje obľúbené sú pripravené vo výbere",
    },
  },
};
