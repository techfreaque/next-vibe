import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  savePreference: "Enregistrer le choix du lecteur",
  email: "Adresse e-mail",
  consent: "Cette personne a accepté de recevoir tes lettres d’information",
  preferenceHelp:
    "Coche la case seulement avec son accord. Laisse-la vide pour arrêter les envois à cette adresse.",
  preferenceSaved: "Choix enregistré pour {{email}}.",
  companyRequired: "Choisis d’abord une entreprise.",
  companyReadersUnavailable:
    "Tu pourras enregistrer les choix des lecteurs de ton entreprise une fois la mise à jour de la newsletter terminée.",
  companyDescription:
    "Ces personnes ont accepté de recevoir les lettres d’information de ton entreprise.",
  title: "Destinataires de la lettre",
  description: "Vérifie qui a accepté de recevoir la lettre d’information.",
  search: "Rechercher une adresse e-mail",
  loading: "Chargement des destinataires…",
  total: "Adresses ayant donné leur accord : {{total}}",
  matches: "{{matches}} adresses sur {{total}} ayant donné leur accord",
  empty: "Personne n’a encore accepté de recevoir la lettre.",
  noMatches: "Aucune adresse correspondante",
  failed: "Impossible de charger les destinataires. Réessaie.",
};
