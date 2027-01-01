import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Transmettre au cabinet comptable",
  titleShort: "Cabinet comptable",
  description:
    "Un seul téléchargement avec les écritures, les clients, les fournisseurs et les pièces au format DATEV.",
  company: "Société",
  from: "Du",
  to: "Au",
  unsupported:
    "DATEV utilise les plans comptables allemands SKR03 et SKR04. Cette société en a un autre : transmets plutôt l'export du journal.",
  openJournalExport: "Ouvrir l'export du journal",
  back: "Retour",
  tag: "DATEV",
  numbersTitle: "Les numéros de ton cabinet",
  numbersHint:
    "Demande les deux numéros à ton cabinet comptable. Tu ne les saisis qu'une fois.",
  consultantNumber: "Numéro du cabinet (Beraternummer)",
  clientNumber: "Numéro de client (Mandantennummer)",
  accountLength: "Chiffres par compte",
  accountLengthHint:
    "4 en général. Choisis plus seulement si ton cabinet le demande.",
  save: "Enregistrer",
  saved: "Enregistré",
  accountsTitle: "Comptes inconnus de ton cabinet",
  accountsHint:
    "Ta comptabilité a quelques comptes à elle. Indique une fois le compte DATEV de chacun. En cas de doute, demande à ton cabinet.",
  datevAccount: "Compte DATEV",
  missingTitle: "Avant l'envoi",
  complete: "Il ne manque rien.",
  show: "Voir",
  missingNumbers: "Les deux numéros de ton cabinet manquent.",
  missingAccounts: "Comptes sans compte DATEV : {{count}}",
  missingEuro:
    "Écritures sans montant en euros : {{count}}. Ajoute d'abord le taux de change.",
  missingEntries: "Aucune écriture validée sur cette période.",
  missingTooMany:
    "Il y a trop d'écritures pour un seul fichier. Choisis une période plus courte.",
  draftEntries:
    "Écritures encore en brouillon : {{count}}. Elles ne sont pas dans le fichier.",
  openBills:
    "Factures fournisseurs non approuvées : {{count}}. Elles ne sont pas dans le fichier.",
  draftInvoices:
    "Factures encore en brouillon : {{count}}. Elles ne sont pas dans le fichier.",
  billsWithoutFile:
    "Factures fournisseurs sans pièce : {{count}}. Ton cabinet les demandera.",
  withoutPartner:
    "Écritures sans client ni fournisseur : {{count}}. Elles vont sur le compte collectif « Diverse ».",
  separateTax:
    "Écritures dont la taxe ne correspond pas aux montants : {{count}}. Elles sont transmises ligne par ligne. Préviens ton cabinet.",
  rounding:
    "DATEV calcule la taxe lui-même. Avec les arrondis, l'écart peut atteindre {{amount}} au total.",
  postedSince:
    "Écritures ajoutées depuis la dernière remise de cette période : {{count}}",
  contentsTitle: "Dans le téléchargement",
  bookings: "Écritures",
  partners: "Clients et fournisseurs",
  documents: "Pièces",
  contentsHint:
    "Le ZIP contient trois fichiers DATEV (écritures, clients et fournisseurs, noms des comptes) et un second ZIP avec les pièces pour DATEV Belege online.",
  prepare: "Créer le fichier",
  preparing: "Création du fichier",
  download: "Enregistrer le fichier",
  ready: "Le fichier est prêt. Enregistre-le et envoie-le à ton cabinet.",
  blocked: "Complète d'abord ce qui manque ci-dessus.",
  historyTitle: "Déjà transmis",
  exportTitle: "Créer les fichiers DATEV",
  exportDescription:
    "Crée les fichiers DATEV d'une période et garde la trace de la remise.",
  settingsTitle: "Enregistrer les numéros du cabinet",
  settingsDescription:
    "Enregistre les numéros du cabinet et le compte DATEV de chaque compte propre à la société.",
  filename: "Nom du fichier",
  contents: "Fichier",
  invalidRange:
    "La période doit tenir dans un seul exercice et finir après son début.",
  wrongAccount:
    "{{account}} n'est pas un compte DATEV. Saisis quatre chiffres.",
  numbersFull:
    "Il n'y a plus de numéros de compte libres pour les clients ou les fournisseurs.",
  documentFailed:
    "La pièce de {{number}} est illisible, rien n'a été créé. Ouvre-la et vérifie-la.",
  tooLarge:
    "Les pièces de cette période dépassent 60 Mo. Choisis une période plus courte.",
  errorInvalid: "Vérifie ta saisie.",
  errorForbidden: "Il te faut les droits de comptable dans cette société.",
  errorNotFound: "Cette société est introuvable.",
  errorServer: "Cela n'a pas marché. Réessaie.",
  errorUnsaved: "Tes modifications ne sont pas encore enregistrées.",
};
