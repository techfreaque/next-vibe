import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Obnoviť mediálnu úlohu",
  action: "Obnoviť",
  description:
    "Stiahne video, skladbu alebo zvuk, ktorý poskytovateľ dokončil, až keď sme prestali čakať. Súbor pridá zadarmo do histórie Štúdia používateľa.",
  tags: {
    studio: "Media Studio",
  },
  fields: {
    generationId: {
      label: "ID generovania v Štúdiu",
      description: "ID neúspešného alebo zaseknutého generovania v Štúdiu.",
    },
    recovered: { label: "Obnovené" },
    url: { label: "Uložený súbor" },
    bytes: { label: "Veľkosť" },
    attempts: { label: "Odpovede poskytovateľa" },
  },
  states: {
    ready: "hotové, obnovené",
    running: "stále beží",
    failed: "zlyhalo u poskytovateľa",
    noRetriever: "nie je napojené API na stiahnutie",
  },
  result: {
    yes: "Áno",
    no: "Nie",
    noRoutes: "Tento model nemá v katalógu žiadneho poskytovateľa.",
  },
  success: {
    title: "Poskytovateľ overený",
    description: "Odpoveď poskytovateľa k tejto úlohe je nižšie.",
  },
  errors: {
    unauthorized: {
      title: "Treba sa prihlásiť",
      description: "Prihlás sa administrátorským účtom.",
    },
    forbidden: {
      title: "Len pre adminov",
      description: "Mediálne úlohy môžu obnovovať len administrátori.",
    },
    server: {
      title: "Obnova zlyhala",
      description: "Príčinu nájdeš v logoch servera.",
    },
    unknown: {
      title: "Obnova zlyhala",
      description: "Príčinu nájdeš v logoch servera.",
    },
    validation: {
      title: "Neplatné ID",
      description: "Zadaj UUID generovania v Štúdiu.",
    },
    notFound: {
      title: "Generovanie sa nenašlo",
      description: "Žiadne generovanie v Štúdiu nemá toto ID.",
    },
    conflict: {
      title: "Už dokončené",
      description: "Toto generovanie už má svoj súbor.",
    },
    network: {
      title: "Chyba siete",
      description: "Požiadavka sa nedostala na server. Skús to znova.",
    },
    unsaved: {
      title: "Neuložené zmeny",
      description: "Najprv formulár odošli alebo zahoď.",
    },
    alreadyCompleted: {
      description: "Toto generovanie je už dokončené.",
    },
    noProviderJob: {
      description:
        "Toto generovanie nemá ID úlohy u poskytovateľa, takže sa naň nedá opýtať.",
    },
    unsupportedKind: {
      description: "Obnoviť sa dajú len generovania videa, hudby a zvuku.",
    },
  },
};
