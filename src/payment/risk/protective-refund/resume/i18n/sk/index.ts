import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Automatické ochranné refundácie",
    titleShort: "Auto refundácie",
    description:
      "Kontroluje balíky kreditov kúpené k novému plánu 24 hodín po nákupe: pri využití pod 10 % kreditov plánu a balíka spustí ochrannú refundáciu. Znova odošle aj refundácie odmietnuté pre nízky zostatok a dokončí prerušené. Kredity ostávajú do potvrdenia refundácie; zákazník dostane správu, keď je všetko vrátené.",
    tag: "Platby",
    submit: "Spustiť teraz",
    fields: {
      limit: {
        label: "Max. prípadov",
        description: "Horná hranica prípadov na jeden beh",
      },
    },
    response: {
      packsChecked: "Skontrolované balíky",
      packsRefunded: "Vrátené balíky",
      packsDropped: "Vyradené balíky",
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
    name: "Automatické ochranné refundácie",
    description:
      "Každých 30 minút: rozhodne o balíkoch k nevyužitým plánom 24 hodín po nákupe a znova odošle refundácie prerušené alebo odmietnuté pre nízky zostatok",
  },
};
