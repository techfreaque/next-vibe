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
  importTitle: "Saisir les écritures de votre cabinet",
  importDescription:
    "Lit un fichier d’écritures DATEV (EXTF) de votre cabinet comptable, montre chaque écriture et les enregistre après votre accord.",
  importSection: "Écritures de votre cabinet",
  importSectionHint:
    "Votre cabinet vous a envoyé un fichier DATEV avec des écritures de clôture ou de paie ? Vérifiez-le ici, puis enregistrez-le.",
  importFile: "Fichier DATEV",
  importFileHint:
    "Le fichier d’écritures de votre cabinet, en base64. Son nom commence en général par EXTF_Buchungsstapel.",
  importChoose: "Choisir le fichier",
  importOther: "Choisir un autre fichier",
  importDrop: "Nom habituel : EXTF_Buchungsstapel….csv",
  importEnter: "Enregistrer les écritures",
  importEntering: "Enregistrement en cours",
  importEntered: "Enregistré",
  importKnown: "Déjà dans vos livres : {{count}}. Elles sont laissées de côté.",
  importNewAccounts: "Ces comptes sont ajoutés à votre plan comptable :",
  importDone: "Les écritures sont dans vos livres : {{count}}",
  importShow: "Voir les écritures",
  importCheck: "Contrôle du fichier",
  importRows: "Écritures du fichier",
  importMore: "Les {{count}} premières sont affichées.",
  importTaxNote:
    "La taxe de ces écritures n'entre pas dans votre déclaration de TVA. Voyez avec votre comptable qui la déclare.",
  importOpenItems:
    "Les paiements du fichier ne soldent pas les factures ouvertes. Rapprochez-les à la banque.",
  importDay: "Date",
  importText: "Libellé",
  importDebit: "Débit",
  importCredit: "Crédit",
  importAmount: "Montant",
  importTax: "TVA",
  importNotDatev:
    "Ce n’est pas un fichier DATEV. Demandez à votre cabinet les écritures au format DATEV.",
  importOtherKind:
    "Ce fichier DATEV contient {{kind}}, pas des écritures. Demandez le fichier d’écritures.",
  importTooMany:
    "Un fichier peut contenir {{max}} écritures au plus. Demandez des périodes plus courtes.",
  importBlocked:
    "Ces écritures ne peuvent pas encore être enregistrées. Vérifiez le fichier pour savoir pourquoi.",
  importTooLarge: "Le fichier dépasse 4 Mo.",
  issueClient:
    "Le fichier concerne un autre client ({{values}}). Vérifiez que c’est bien le vôtre.",
  issueChart:
    "Le fichier utilise {{values}}, vos livres l’autre plan. Demandez un fichier dans votre plan.",
  issueImported: "Vous avez déjà enregistré ce fichier.",
  issueUnreadable: "Lignes sans montant, compte ou date valable : {{values}}",
  issueEuro: "Lignes en devise sans montant en euros : {{values}}",
  issueAccounts:
    "Ces comptes manquent dans vos livres : {{values}}. Ajoutez-les au plan comptable, puis choisissez à nouveau le fichier.",
  issueKeys:
    "Codes de TVA que nous ne savons pas enregistrer, ligne (code) : {{values}}. Demandez ces lignes avec des comptes de TVA séparés.",
  issuePeriod: "Aucune période ouverte pour ces jours : {{values}}",
};
