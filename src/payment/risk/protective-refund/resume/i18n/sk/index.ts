import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Znova odoslať refundácie čakajúce na zostatok",
    titleShort: "Znova odoslať refundácie",
    description:
      "Znova odošle ochranné refundácie, ktoré poskytovateľ odmietol pre nízky zostatok obchodníka. Kredity ostávajú, kým sa refundácia nepotvrdí; zákazník dostane správu, keď je všetko vrátené.",
    tag: "Platby",
    submit: "Spustiť teraz",
    fields: {
      limit: {
        label: "Max. prípadov",
        description: "Horná hranica prípadov na jeden beh",
      },
    },
    response: {
      waitingCount: "Čakajúce prípady",
      completedCount: "Úplne vrátené",
      stillWaitingCount: "Stále čaká",
      noticesSent: "Odoslané správy",
    },
    errors: {
      unauthorized: {
        title: "Neprihlásený",
        description: "Prihláste sa ako admin",
      },
      forbidden: {
        title: "Nepovolené",
        description: "Refundácie môžu znova odoslať iba admini",
      },
      server: {
        title: "Chyba servera",
        description: "Refundácie sa nepodarilo znova odoslať",
      },
      unknown: { title: "Neznáma chyba", description: "Niečo sa pokazilo" },
      validation: {
        title: "Neplatný vstup",
        description: "Skontrolujte limit",
      },
    },
    success: {
      title: "Beh dokončený",
      description: "Čakajúce refundácie išli znova k poskytovateľovi",
    },
  },
  task: {
    name: "Znova odoslať refundácie čakajúce na zostatok",
    description:
      "Každých 30 minút: znova odošle refundácie odmietnuté pre nízky zostatok",
  },
};
