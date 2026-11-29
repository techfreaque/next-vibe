import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Ukončiť čakajúce platby",
    titleShort: "Ukončiť čakajúce",
    description:
      "Označí ako vypršané checkouty, ktoré zostali príliš dlho nezaplatené, aby zoznamy platieb a lieviky ukazovali skutočné čísla.",
    tag: "Platby",
    container: {
      title: "Ukončiť čakajúce platby",
      description: "Checkouty, ktoré po limite stále čakajú, nikto nezaplatil",
    },
    fields: {
      olderThanHours: {
        label: "Staršie ako (hodiny)",
        description:
          "Čakajúce checkouty otvorené pred viac ako týmto počtom hodín vypršia",
      },
      dryRun: {
        label: "Skúšobný beh",
        description: "Len spočítať, nič nemeniť",
      },
    },
    response: {
      expiredCount: "Vypršané checkouty",
      dryRun: "Skúšobný beh",
    },
    errors: {
      unauthorized: {
        title: "Neprihlásený",
        description: "Prihlás sa ako admin a spusti to",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Platby môžu ukončiť len admini",
      },
      server: {
        title: "Chyba servera",
        description: "Čakajúce platby sa nepodarilo ukončiť",
      },
      unknown: { title: "Neznáma chyba", description: "Niečo sa pokazilo" },
      validation: {
        title: "Neplatný vstup",
        description: "Skontroluj počet hodín",
      },
    },
    success: {
      title: "Čakajúce platby ukončené",
      description: "Staré checkouty sú označené ako vypršané",
    },
  },
  task: {
    name: "Ukončiť čakajúce platby",
    description: "Každú hodinu: checkouty čakajúce viac ako 24 hodín vypršia",
  },
};
