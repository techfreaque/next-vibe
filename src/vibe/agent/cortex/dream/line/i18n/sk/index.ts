import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Rozhodni o informácii od iných",
    titleShort: "Informácia od iných",
    description:
      "Prenes do svojich poznámok, čo uvádzal mail, stránka alebo odpoveď, alebo to odstráň.",
    tags: { cortex: "Cortex" },
    status: { loading: "Ukladá sa...", done: "Uložené" },
    fields: {
      id: { label: "Riadok" },
      choice: { label: "Čo s tým" },
    },
    choices: { fact: "Je to tak", deleted: "Odstrániť", open: "Vrátiť späť" },
    buttons: {
      keep: "Stále platí",
      outdated: "Už neplatí, odstrániť",
      adopt: "Pridať do mojich poznámok",
      discard: "Zahodiť",
    },
    response: { state: { content: "Rozhodnutie" } },
    states: { fact: "Je vo vašich poznámkach", deleted: "Odstránené" },
    gone: "Tento riadok už neexistuje.",
    errors: {
      validation: {
        title: "Chyba validácie",
        description: "Tvoju voľbu sa nepodarilo uložiť.",
      },
      network: {
        title: "Chyba siete",
        description: "Tvoju voľbu sa nepodarilo uložiť.",
      },
      unauthorized: {
        title: "Neautorizované",
        description: "Tvoju voľbu sa nepodarilo uložiť.",
      },
      forbidden: {
        title: "Zakázané",
        description: "Tvoju voľbu sa nepodarilo uložiť.",
      },
      notFound: {
        title: "Nenájdené",
        description: "Tvoju voľbu sa nepodarilo uložiť.",
      },
      server: {
        title: "Chyba servera",
        description: "Tvoju voľbu sa nepodarilo uložiť.",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Tvoju voľbu sa nepodarilo uložiť.",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Tvoju voľbu sa nepodarilo uložiť.",
      },
      conflict: {
        title: "Konflikt",
        description: "Tvoju voľbu sa nepodarilo uložiť.",
      },
    },
    success: {
      title: "Uložené",
      description:
        "Prenes do svojich poznámok, čo uvádzal mail, stránka alebo odpoveď, alebo to odstráň.",
    },
  },
};
