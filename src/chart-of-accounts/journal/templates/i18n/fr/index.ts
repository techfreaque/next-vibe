import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  listTitle: "Modèles d’écriture",
  listDescription: "Choisissez un modèle enregistré pour cette entreprise.",
  listSuccess: "Modèles chargés",
  detailTitle: "Modèle d’écriture",
  detailDescription:
    "Vérifiez les comptes, les montants et les libellés enregistrés.",
  detailSuccess: "Modèle chargé",
  saveTitle: "Enregistrer comme modèle",
  saveDescription:
    "Enregistrez ces lignes d’écriture et leurs valeurs par défaut pour l’entreprise.",
  saveSuccess: "Modèle enregistré",
  contextTitle: "Paramètres du brouillon d’écriture",
  contextDescription:
    "Chargez les périodes ouvertes et les comptes sur lesquels vous pouvez passer des écritures.",
  contextSuccess: "Paramètres comptables chargés",
  loadTemplate: "Utiliser un modèle",
  useInDraft: "Utiliser dans un nouveau brouillon",
  openEditor: "Ouvrir la saisie d’écriture",
  editorFirst:
    "Saisissez les lignes dans un brouillon d’écriture, puis enregistrez-les comme modèle.",
  reviewDraft:
    "Relisez et modifiez les informations avant d’enregistrer le brouillon.",
  back: "Retour",
  empty: "Cette entreprise n’a encore aucun modèle d’écriture.",
  name: "Nom du modèle",
  entryDescription: "Libellé de l’écriture",
  memo: "Note",
  company: "Entreprise",
  templateId: "Identifiant du modèle",
  companyId: "Identifiant de l’entreprise",
  page: "Page",
  pageSize: "Modèles par page",
  total: "Nombre de modèles",
  previous: "Précédente",
  next: "Suivante",
  lines: "Lignes d’écriture",
  account: "Compte",
  accountId: "Identifiant du compte",
  side: "Débit ou crédit",
  debit: "Débit",
  credit: "Crédit",
  amount: "Montant par défaut",
  currency: "Devise",
  lineDescription: "Libellé de la ligne",
  accounts: "Comptes ouverts à la saisie",
  periods: "Périodes ouvertes",
  periodName: "Période",
  startDate: "Date de début",
  endDate: "Date de fin",
  duplicate: "Un modèle porte déjà ce nom dans cette entreprise.",
  unavailable:
    "Le modèle contient un compte sur lequel vous ne pouvez plus passer d’écriture.",
  scopeChanged:
    "Le pays ou la devise de tenue des comptes a changé depuis l’enregistrement du modèle.",
  currencyMismatch:
    "Enregistrez les montants du modèle dans la devise comptable de l’entreprise.",
  invalidDefaults:
    "Saisissez au moins deux lignes valides dont les totaux au débit et au crédit s’équilibrent.",
  notFound: "Enregistrement introuvable.",
  errors: {
    unauthorized: "Connectez-vous pour continuer.",
    validation: "Vérifiez les données du modèle, puis réessayez.",
    forbidden: "Vous n’avez pas les droits requis pour cette entreprise.",
    server: "L’opération n’a pas abouti.",
    unknown: "Une erreur inattendue s’est produite.",
    conflict: "Impossible d’utiliser ou d’enregistrer le modèle.",
    network: "La connexion a été interrompue.",
    notFound: "Enregistrement introuvable.",
    unsaved: "Des modifications restent à enregistrer.",
  },
};
