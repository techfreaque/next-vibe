import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Destinataires de la lettre",
  description:
    "Ces adresses sont vérifiées et leurs titulaires ont accepté de recevoir la lettre.",
  search: "Rechercher une adresse e-mail",
  loading: "Chargement des destinataires…",
  total: "Adresses ayant donné leur accord : {{total}}",
  matches: "{{matches}} adresses sur {{total}} ayant donné leur accord",
  empty: "Personne n’a encore accepté de recevoir la lettre.",
  noMatches: "Aucune adresse correspondante",
  failed: "Impossible de charger les destinataires. Réessaie.",
};
