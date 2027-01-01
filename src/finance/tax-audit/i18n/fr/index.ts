import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "comptabilité",
  title: "Contrôle fiscal",
  titleShort: "Contrôle fiscal",
  description:
    "Tout ce que l'administration demande pour contrôler un exercice : les données pour son logiciel, un projet de documentation des procédures et les points à régler avant.",
  company: "Entreprise",
  year: "Début de l'exercice",
  from: "Du",
  to: "Au",
  checksTitle: "À régler avant le contrôle",
  checksHint:
    "Ces points reviennent à chaque contrôle. 0 veut dire : vérifié et en ordre.",
  notesTitle: "Bon à savoir",
  none: "Rien trouvé",
  show: "Afficher",
  back: "Retour",
  invoiceGaps: "Numéros de facture manquants",
  invoiceGapsHint: "Cherchez ce qu'est devenu chaque numéro et notez-le.",
  invoiceRepeats: "Numéros de facture en double",
  invoiceRepeatsHint:
    "Chaque numéro ne peut exister qu'une fois. Annulez l'une des deux factures.",
  entryGaps: "Numéros d'écriture manquants",
  entryGapsHint: "Notez pourquoi ce numéro n'a pas d'écriture.",
  unbalanced: "Écritures déséquilibrées",
  unbalancedHint:
    "Débit et crédit diffèrent. Annulez l'écriture et passez-la de nouveau.",
  billsWithoutOriginal: "Factures d'achat comptabilisées sans fichier",
  billsWithoutOriginalHint: "Ajoutez la facture reçue à la pièce.",
  drafts: "Écritures pas encore validées",
  draftsHint:
    "Validez-les ou supprimez-les. Elles ne figurent pas dans les données du contrôle.",
  openPeriods: "Mois encore ouverts",
  openPeriodsHint:
    "Clôturez-les pour que personne n'y passe d'écriture par erreur.",
  lateEntries: "Écritures tardives",
  lateEntriesHint:
    "Validées après la fin du mois suivant. Le contrôleur peut demander pourquoi.",
  corrections: "Écritures annulées",
  correctionsHint:
    "Les deux écritures restent dans les livres et renvoient l'une à l'autre.",
  reopened: "Mois clôturés puis rouverts",
  reopenedHint: "Les données indiquent qui l'a fait, quand et pourquoi.",
  tillSales: "Écritures de la caisse",
  tillSalesHint:
    "Cette caisse n'a ni dispositif de sécurité certifié (TSE) ni export DSFinV-K. Le contrôleur a aussi besoin des données de votre caisse certifiée.",
  dataTitle: "Données pour le contrôle",
  dataHint:
    "Un ZIP avec comptes, écritures, factures, achats, périodes et livre de caisse de l'exercice. Le fichier index.xml décrit chaque fichier pour le logiciel de l'administration. Vous le remettez vous-même.",
  dataButton: "Télécharger les données",
  documentationTitle: "Documentation des procédures",
  documentationHint:
    "Un projet en allemand avec les réglages de votre entreprise. Vous complétez les passages en jaune. Faites-le relire par votre conseil fiscal.",
  documentationButton: "Télécharger le projet",
  preparing: "Préparation …",
  ready: "Le fichier est dans vos téléchargements.",
  download: "Télécharger à nouveau",
  filename: "Fichier",
  part: "Que créer",
  exportTitle: "Créer les fichiers pour un contrôle fiscal",
  exportDescription:
    "Crée les données d'un exercice pour un contrôle fiscal allemand, ou le projet de documentation des procédures.",
  unsupported:
    "L'administration de ce pays n'utilise pas le format allemand. Remettez plutôt le journal sous forme de fichier.",
  openJournalExport: "Ouvrir l'export du journal",
  tooMany:
    "Cet exercice a trop d'écritures pour un seul fichier. Écrivez au support, nous l'exporterons en plusieurs parties.",
  errorInvalid: "Vérifiez votre saisie.",
  errorForbidden: "Il vous faut le rôle de comptable dans cette entreprise.",
  errorNotFound: "Cette entreprise n'existe pas.",
  errorServer: "Cela n'a pas marché. Réessayez.",
  errorUnsaved: "Vous avez des modifications non enregistrées.",
};
