import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Corriger les marques des messages",
  description:
    "La mémoire ignore les messages écrits par une exécution automatique. Cet outil retire la marque des messages saisis par une personne, sur une période où elle a été posée par erreur.",
  failed: "Impossible de vérifier les marques.",
  complete: "Marques vérifiées.",
  dryRun: "Compter seulement",
  dryRunHelp: "Compte sans rien modifier.",
  from: "Du",
  fromHelp: "Début de la période, par exemple 2026-01-01T00:00:00Z.",
  to: "Au",
  toHelp:
    "Fin de la période. Choisissez le moment où les marques sont redevenues justes.",
  marked: "Messages marqués",
  typed: "Saisis par une personne",
  people: "Personnes",
  byRun: "Écrits par une exécution, la marque reste",
  unclear: "Incertains, la marque reste",
  cleared: "Marques retirées",
};
