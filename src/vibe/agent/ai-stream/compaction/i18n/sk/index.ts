import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Skrátiť čet",
  description: "Rozhodni, čo sa má stať pred zhrnutím starších správ.",
  fields: {
    threadId: "ID četu",
    id: "ID upozornenia",
    save: "Uložiť stav práce pred skrátením",
    sent: "Voľba odoslaná",
  },
  notice: {
    title: "Tento čet sa čoskoro skráti",
    body: "Staršie správy nahradí zhrnutie. Stav práce môžeš najprv uložiť do Cortexu.",
    threshold: "Hranica skrátenia: {{tokens}} tokenov",
    change: "Zmeniť hranicu",
    save: "Najprv uložiť stav",
    shorten: "Skrátiť teraz",
    saveFailed: "Stav práce sa nepodarilo uložiť do Cortexu. Čet zostal celý.",
    chooseFailed: "Tvoju voľbu sa nepodarilo odoslať. Skús to znova.",
  },
  tags: {
    chat: "Čet",
  },
};
