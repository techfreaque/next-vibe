import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Otvoriť nasledujúce obdobia",
    titleShort: "Ďalšie obdobia",
    description:
      "Otvorí ďalšie účtovné obdobie skôr, než sa skončí aktuálne, takže na prelome roka sa žiadny zápis neodmietne.",
    tag: "Obdobie",
    submit: "Otvoriť teraz",
    fields: {
      dryRun: {
        label: "Skúšobný beh",
        description: "Iba ukázať, čo by sa otvorilo",
      },
    },
    response: {
      company: "Firma",
      period: "Obdobie",
      startDate: "Od",
      endDate: "Do",
      failedCount: "Firmy s chybou",
      dryRun: "Skúšobný beh",
      none: "Každá firma už má ďalšie obdobie alebo ešte nie je na rade.",
    },
    errors: {
      unauthorized: {
        title: "Neprihlásený",
        description: "Na spustenie sa prihláste ako správca",
      },
      forbidden: {
        title: "Nepovolené",
        description: "Spustiť to môžu iba správcovia",
      },
      server: {
        title: "Chyba servera",
        description: "Ďalšie obdobia sa nepodarilo otvoriť",
      },
      unknown: { title: "Neznáma chyba", description: "Niečo sa pokazilo" },
    },
    success: {
      title: "Obdobia skontrolované",
      description: "Nadchádzajúce obdobia sú otvorené",
    },
  },
  task: {
    name: "Otváranie nadchádzajúcich účtovných období",
    description:
      "Denne: otvorí ďalšie účtovné obdobie skôr, než sa skončí aktuálne",
  },
};
