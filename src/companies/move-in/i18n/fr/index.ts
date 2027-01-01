import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Emménager : importer vos données",
  titleShort: "Emménagement",
  description:
    "Reprenez clients, fournisseurs et produits depuis lexoffice, sevdesk ou une liste Excel. Vous voyez chaque ligne avant tout enregistrement.",
  company: "Entreprise",
  kind: "Que contient le fichier ?",
  file: "Choisir un fichier",
  fileHint:
    "CSV ou Excel, 2 Mo au plus. La première ligne contient les noms de colonnes.",
  check: "Vérifier le fichier",
  apply: "Enregistrer",
  saved: "{{count}} enregistrés",
  found: "Lignes prêtes à enregistrer : {{count}}",
  summary: "Déjà présents : {{exists}}. Avec erreurs : {{errors}}.",
  ignored: "Non repris : {{columns}}",
  history: "Imports précédents",
  historyDescription: "Chaque import, et comment l'annuler.",
  noHistory: "Rien d'importé pour le moment.",
  undo: "Annuler l'import",
  undoDescription:
    "Supprime ce que cet import a créé. Ce qui figure déjà sur un document est archivé.",
  undone: "Annulé",
  undoResult: "Supprimés : {{removed}}. Archivés car utilisés : {{kept}}.",
  removed: "Supprimés",
  kept: "Archivés",
  kinds: {
    customers: "Clients",
    suppliers: "Fournisseurs",
    products: "Produits",
  },
  statuses: {
    ready: "prêt",
    created: "enregistré",
    exists: "déjà présent",
    error: "erreur",
  },
  rows: {
    noName: "Cette ligne n'a pas de nom.",
    country: "Pays inconnu « {{value}} ». Utilisez le code, par exemple DE.",
    price: "« {{value}} » n'est pas un prix.",
    taxRate: "« {{value}} » n'est pas un taux de taxe.",
    tooLong: "Le nom dépasse 255 caractères.",
  },
  errors: {
    file: "Fichier illisible. Choisissez un CSV ou Excel de 2 Mo au plus avec des noms de colonnes en première ligne, comme Firma ou Name.",
    rows: "Le fichier doit contenir entre 1 et {{max}} lignes.",
    forbidden: "Vous ne pouvez pas importer pour cette entreprise.",
    notFound: "Cet import n'existe plus.",
    conflict: "Cet import a déjà été annulé.",
    server: "L'import a échoué. Rien de plus n'a été enregistré.",
  },
};
