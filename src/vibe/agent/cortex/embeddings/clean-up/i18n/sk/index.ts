import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Vyčistiť záznamy vyhľadávania",
    titleShort: "Vyčistiť",
    description:
      "Spočíta alebo odstráni záznamy vyhľadávania Cortex, ktorých chat, súbor, skill alebo úloha už neexistuje.",
    status: { loading: "Prebieha...", done: "Hotovo" },
    tags: { cortex: "Cortex" },
    fields: {
      dryRun: {
        label: "Iba spočítať",
        description:
          "Ukáže, čo by zmizlo, a nič nezmení. Na odstránenie vypnite.",
      },
    },
    submitButton: { label: "Spustiť", loadingText: "Prebieha..." },
    response: {
      done: "Odstránené",
      counted: "Spočítané, nič sa neodstránilo",
      chats: "Vymazané chaty",
      uploads: "Vymazané súbory",
      results: "Vymazané správy vyhľadávania a generovania",
      skills: "Vymazané skilly",
      tasks: "Vymazané úlohy",
      renamed: "Prevedené na dnešný názov chatu",
      earlierNames: "Duplicity pod starším názvom",
      unsure: "Zostávajú: neisté alebo ešte potrebné",
    },
    errors: {
      validation: {
        title: "Neplatný vstup",
        description: "Neplatná požiadavka",
      },
      network: {
        title: "Offline",
        description: "So serverom sa nedá spojiť",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Najprv sa prihlás",
      },
      forbidden: {
        title: "Iba pre správcu",
        description: "Vyžaduje sa oprávnenie správcu",
      },
      notFound: {
        title: "Nenašlo sa",
        description: "Zdroj sa nenašiel.",
      },
      server: {
        title: "Chyba servera",
        description: "Služba na vytváranie embeddingov zlyhala",
      },
      unknown: {
        title: "Chyba",
        description: "Niečo sa pokazilo.",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Najprv ulož alebo zahoď zmeny.",
      },
      conflict: {
        title: "Už beží",
        description: "Čistenie už prebieha",
      },
    },
    success: {
      title: "Hotovo",
      description:
        "Spočíta alebo odstráni záznamy vyhľadávania Cortex, ktorých chat, súbor, skill alebo úloha už neexistuje.",
    },
  },
};
