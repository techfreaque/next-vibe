import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "E-mail quotidien des inscriptions",
  titleShort: "E-mail inscriptions",
  description:
    "Montre les nouveaux comptes d'une journée par source et par pays, et peut les envoyer à l'équipe. Se lance tout seul chaque nuit.",
  day: {
    label: "Jour (UTC)",
    description: "Vide signifie hier.",
  },
  send: {
    label: "Envoyer l'e-mail",
    description: "Sans cela, vous voyez seulement les chiffres.",
  },
  submit: "Afficher le jour",
  sent: "E-mail envoyé",
  notSent: "Aucun e-mail envoyé",
  subject: "{{accounts}} le {{day}}, {{before}} la veille",
  subjectAutomated:
    "{{accounts}} le {{day}}, dont {{automated}} par des programmes, {{before}} la veille",
  accounts: {
    one: "{{count}} nouveau compte",
    many: "{{count}} nouveaux comptes",
  },
  compare: "{{before}} la veille, {{average}} par jour la semaine précédente",
  figures: {
    accounts: "Nouveaux comptes",
    automated: "Créés par des programmes",
    verified: "E-mail confirmé",
  },
  sources: "Par source, sans les programmes",
  countries: "Par pays, sans les programmes",
  columns: {
    name: "Nom",
    before: "Veille",
    average: "Par jour la semaine précédente",
  },
  others: "{{count}} de plus",
  open: "Ouvrir le rapport des inscriptions",
  success: {
    title: "Journée chargée",
    description: "Les chiffres de cette journée sont prêts.",
  },
  errors: {
    failed: {
      title: "Cela n'a pas marché",
      description: "La cause figure dans les journaux du serveur.",
    },
  },
};
