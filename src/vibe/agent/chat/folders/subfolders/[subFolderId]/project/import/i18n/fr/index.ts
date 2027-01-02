import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Histoires importées",
  description:
    "Suivez l’indexation, recherchez des passages et consultez les suggestions pour le canon des histoires importées.",
  uploadDescription:
    "Choisissez un fichier Markdown ou texte UTF-8 de 1 Mio maximum. Saisissez son nom avec l’extension.",
  indexDescription:
    "Indexez le prochain lot de passages. Vous pourrez reprendre depuis les fichiers de connaissances du projet.",
  fields: {
    folder: "Dossier du projet",
    file: "Fichier de l’histoire",
    name: "Nom du fichier avec extension",
    page: "Page",
    query: "Rechercher des passages",
    indexed: "Passages déjà indexés",
  },
  errors: {
    invalid:
      "Le fichier ne contient aucun texte lisible. Choisissez un fichier UTF-8 avec du texte, de 1 Mio au maximum.",
    invalidName:
      "Le nom doit se terminer par .md, .markdown ou .txt. Il ne peut pas commencer par un point ni contenir de guillemets, de barres obliques ou deux points de suite.",
    denied: "Vous devez avoir l’autorisation de gérer ce projet.",
    missing: "Ce projet ou cette source importée est indisponible.",
    changed:
      "Le découpage des passages a changé. Supprimez et réimportez la source pour reconstruire l’index.",
    failed: "Impossible de mettre à jour l’importation.",
  },
  ui: {
    saved: "Importation mise à jour.",
    back: "Retour",
    upload: "Importer une histoire",
    saving: "Enregistrement de l’histoire…",
    duplicate:
      "Ces octets figurent déjà dans ce projet. Les passages indexés ont été réutilisés.",
    progress: "{{indexed}} passages indexés sur {{total}}",
    estimate: "Coût d’indexation estimé : {{credits}} crédits",
    open: "Voir la source",
    continue: "Indexer le prochain lot",
    indexing: "Indexation des passages…",
    download: "Télécharger l’original",
    passages: "Passages indexés",
    suggestions: "Suggestions pour le canon",
    noSuggestions:
      "Aucune nouvelle annotation sur cette page. Proposez des faits avec des lignes comme Character: Iona: Garde le phare.",
    lines: "Lignes {{first}}–{{last}}",
    current: "Valeur actuelle : {{value}}",
    proposed: "Suggestion : {{value}}",
    empty: "Aucune histoire importée.",
    search: "Rechercher",
    noMatches: "Aucun passage ne correspond à la recherche.",
    previous: "Précédent",
    next: "Suivant",
  },
};
