import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  possibleDuplicateBookings:
    "Des opérations peuvent recouper un import précédent. Vérifiez le compte bancaire dans le grand livre avant de réessayer. Aucune opération n’a été enregistrée.",
  privacyBeforeImport:
    "Définissez les règles de confidentialité avant de prévisualiser ou d’importer des opérations.",
  previewResult: "Résultat de l’aperçu",
  importResult: "Résultat de l’importation",
  bookingDay: "Date de comptabilisation {{date}}",
  bookingWindow: "Période comptable du {{from}} au {{to}}",
  providerBookings: "Opérations du prestataire contrôlées",
  eligibleBookings: "Opérations professionnelles admissibles",
  savedBookings: "Comptabilisées",
  previewPrivacyResult:
    "Les opérations écartées ne répondaient pas à vos règles de confidentialité. Le rapprochement avec les factures s’effectue à l’enregistrement. Les correspondances ambiguës restent ouvertes.",
  importPrivacyResult:
    "Les opérations écartées ne répondaient pas à vos règles de confidentialité. Les correspondances ambiguës avec des factures restent ouvertes.",
  setup: "Configurer le compte bancaire",
  setupHint:
    "Enregistrez le compte comptable et la date de début, puis configurez la confidentialité. La configuration ne lit aucune opération.",
  privacyAction: "Configurer la confidentialité",
  privacyRequired:
    "Enregistrez vos choix de confidentialité avant de consulter les opérations bancaires.",
  setupSaved:
    "Compte enregistré. Vous pouvez définir les règles de sélection des fournisseurs.",
  supplierTotals: "Totaux des fournisseurs identifiés sur la période",
  errors: {
    validation: {
      title: "Vérifiez les données",
      description:
        "Sélectionnez une entreprise et un compte bancaire actif et imputable dans sa devise.",
    },
    network: {
      title: "Erreur réseau",
      description: "Vérifiez votre connexion et réessayez.",
    },
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour utiliser le rapprochement bancaire.",
    },
    forbidden: {
      title: "Accès refusé",
      description: "Votre rôle dans l’entreprise ne permet pas cette action.",
    },
    notFound: {
      title: "Compte ou ligne bancaire indisponible",
      description: "Vérifiez l’entreprise et le compte bancaire sélectionnés.",
    },
    server: {
      title: "Opération bancaire échouée",
      description: "Réessayez. En cas d’échec, les données restent inchangées.",
    },
    unknown: {
      title: "Erreur bancaire inattendue",
      description: "Réessayez.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Vos modifications sont toujours dans le formulaire.",
    },
    conflict: {
      title: "Conflit de rapprochement bancaire",
      description: "Actualisez le relevé et vérifiez l’écriture sélectionnée.",
    },
  },
  maintenance: "Entretien des connexions bancaires",
  maintenanceHint:
    "Efface les données privées arrivées à échéance, rappelle aux titulaires de renouveler leur consentement et actualise les connexions activées.",
  completed: "Connexions actualisées",
  failedFeeds: "Connexions à vérifier",
  notified: "Rappels envoyés",
  syncEnabled: "Synchronisation bancaire quotidienne active",
  matchedOnly:
    "Conserver uniquement les opérations correspondant aux règles fournisseurs",
  discardedCount: "Écartées",
  autoMatched: "Rapprochées des factures",
  discardHint:
    "Activé, les opérations sans règle professionnelle sont supprimées sans trace. Laissez-le désactivé : elles attendent 30 jours dans la boîte de vérification.",
  company: "Entreprise",
  account: "Compte bancaire du grand livre",
  start: "Premier jour comptable",
  daily: "Synchroniser chaque jour",
  connect: "Connecter une banque",
  review: "Vérifier les opérations",
  held: "En attente de vérification",
  privateCount: "Privées",
  connected:
    "Le premier import démarre maintenant. Il récupère jusqu'à un an d'opérations comptabilisées tant que la banque les fournit encore.",
  failed: "La connexion a échoué. Réessayez de connecter la banque.",
  consentFailure: {
    attemptUnavailable:
      "Ce lien de connexion bancaire a expiré ou a déjà servi. Choisissez Connecter une banque pour recommencer.",
    denied:
      "La connexion à la banque a été annulée ou refusée. Choisissez Connecter une banque pour réessayer.",
    noLinkedAccounts:
      "La connexion à la banque a réussi, mais aucun compte n'est revenu. Si la banque affiche une liste de comptes, cochez-en au moins un. Sinon, un administrateur doit d'abord lier cette banque à l'application Enable Banking (Control Panel, Link accounts). Reconnectez ensuite.",
    forbidden:
      "Seul un administrateur de l'entreprise peut connecter une banque. Demandez-le à un administrateur.",
    ledgerAccountUnavailable:
      "Le compte bancaire choisi dans le grand livre est inactif ou n'accepte plus d'écritures. Choisissez un compte actif et reconnectez.",
    bankMismatch:
      "La banque a confirmé une autre banque ou un autre type de compte que celui choisi. Choisissez exactement cette banque et Particulier ou Professionnel, puis reconnectez.",
    consentExpired:
      "L'accès accordé par la banque a déjà pris fin. Reconnectez pour obtenir une nouvelle autorisation.",
    providerUnavailable:
      "La banque ou Enable Banking n'a pas répondu. Attendez quelques minutes, puis reconnectez.",
    providerRejected:
      "Enable Banking a refusé la réponse de la banque. Reconnectez. En cas de deuxième échec, écrivez au support avec l'heure de la tentative.",
    applicationAccessDenied:
      "Enable Banking refuse l'accès à cette application. Vérifiez le statut de l'application, puis reconnectez.",
    invalidSession:
      "La banque a envoyé des données de compte illisibles pour nous. La cause est enregistrée. Écrivez au support avec l'heure de la tentative.",
    unexpected:
      "La connexion n'a pas pu être enregistrée. La cause est enregistrée. Réessayez dans quelques minutes.",
  },
  check: "Tester le service de connexion bancaire",
  active: "L’application est activée pour consulter les comptes.",
  inactive: "L’accès aux informations sur les comptes est inactif.",
  appUnavailable: "État de l’application indisponible.",
  linking:
    "Connectez une banque pour importer ses opérations comptabilisées. Le professionnel va en comptabilité, l'inconnu attend votre vérification.",
  pick: "Sélectionnez un compte pour prévisualiser les opérations comptabilisées.",
  finishPeriod: "Clore cette période",
  apply: "Importer",
  previewAction: "Aperçu de l’import",
  dailyHint:
    "Choisissez une date de début et vérifiez les fournisseurs reconnus avant de lancer l’import.",
  importFile: "Importer un fichier à la place",
  title: "Comptes bancaires connectés",
  description: "Votre banque envoie ici les nouvelles opérations toute seule.",
  select: "Sélectionner une connexion bancaire",
  preview: "Aperçu uniquement",
  sync: "Synchroniser les opérations",
  connection: "Connexion bancaire",
  consentUntil: "Consentement valable jusqu’au",
  period: "Période comptable",
  imported: "Importées",
  skipped: "Déjà importées",
  unavailable:
    "Cette connexion bancaire est indisponible. Vérifiez la connexion et les droits d’accès.",
  consent: "Le consentement a expiré. Renouvelez-le auprès de la banque.",
  rateLimit: "La banque est occupée. Réessayez plus tard.",
  invalidResponse:
    "Le relevé bancaire est incomplet. Le point de reprise a été conservé.",
  windowTooLarge:
    "Cette période contient trop d’opérations. Importez un relevé plus court.",
  empty: "Aucun compte bancaire connecté",
  noBookings: "Aucune opération sur cette période.",
  newBookings: "Nouvelles opérations",
  through: "Dernier jour importé",
  viewTransactions: "Voir les opérations importées",
  connectedTitle: "Banque connectée",
  failedTitle: "Banque non connectée",
  connectAgain: "Reconnecter",
  bookedInto: "Comptabilisé sur {{account}}",
  notInBooks: "Pas encore dans votre comptabilité",
  mapHint:
    "Choisissez le compte bancaire comptable sur lequel ce compte est enregistré. L'import démarre juste après.",
  mapAction: "Comptabiliser sur ce compte",
  importFirst: "Importer l'historique",
  importNew: "Importer les nouvelles opérations",
  importRunning: "Import des opérations comptabilisées depuis le {{date}}…",
  importRunningNew: "Import des nouvelles opérations…",
  importRunningHint:
    "Cela prend jusqu'à une minute. Vous pouvez rester sur cette page.",
  importFailed: "Import interrompu",
  nextReview:
    "Ensuite : classez en professionnel ou privé les opérations que vos règles n'ont pas reconnues ({{count}}).",
  nextMatch:
    "Ensuite : rapprochez les opérations ouvertes des factures ({{count}}).",
  nextDone:
    "Toutes les opérations importées sont rapprochées. Les nouvelles arrivent avec le prochain import.",
  reviewAction: "Vérifier maintenant ({{count}})",
  matchAction: "Rapprocher les opérations ({{count}})",
  balances: {
    title: "Contrôle du solde bancaire",
    titleShort: "Contrôle du solde",
    description:
      "Compare chaque jour le solde annoncé par votre banque avec votre comptabilité. Les paiements privés ne comptent que comme total journalier.",
    from: "Du",
    to: "Au",
    feeds: "Comptes bancaires",
    rangeInvalid:
      "Choisissez une date de début avant la date de fin, avec 400 jours d’écart au plus.",
    booksInto: "Comptabilisé sur {{account}}",
    latest: "Solde bancaire {{amount}} au {{date}}",
    types: {
      CLBD: "Solde de clôture du jour",
      ITBD: "Comptabilisé jusqu’ici ce jour-là",
      XPCD: "Inclut des paiements encore en attente",
    },
    noBalance:
      "Aucun solde enregistré pour l’instant. La prochaine synchronisation bancaire le récupère.",
    needTwo:
      "Le contrôle démarre dès que des soldes de deux jours différents sont enregistrés. La synchronisation quotidienne en ajoute un par jour.",
    mismatchSummary:
      "Jours avec un écart : {{count}}. Ce jour-là, une écriture manque ou est fausse.",
    allMatch:
      "Chaque jour concorde. La banque et la comptabilité sont d’accord.",
    table: "Contrôle quotidien du solde de {{name}}",
    columns: {
      day: "Jour",
      balance: "Solde bancaire",
      bankChange: "Variation banque",
      ledgerChange: "Comptabilisé",
      privateSum: "Privé",
      notBooked: "Pas encore comptabilisé",
      difference: "Résultat",
    },
    total: "{{from}} au {{to}}",
    compact: "Banque {{bank}} · comptabilisé {{booked}} · privé {{private}}",
    matches: "Concorde",
    off: "Écart de {{amount}}",
    formula:
      "Variation banque = comptabilisé + privé + pas encore comptabilisé. Pas encore comptabilisé regroupe les opérations bancaires sans écriture et les paiements qui attendent votre décision.",
    noFeeds: "Aucune connexion bancaire",
    noFeedsHint:
      "Connectez une banque dans Comptes bancaires. Le contrôle démarre avec la première synchronisation.",
    openCheck: "Contrôler les soldes",
  },
  wallet: {
    title: "Lire le portefeuille crypto",
    description:
      "Place vos transactions crypto Revolut dans les opérations à vérifier. Rien n’est comptabilisé.",
    from: "Depuis le",
    action: "Lire le portefeuille",
    read: "Transactions lues",
    new: "Nouvelles",
    known: "Déjà à vérifier ou traitées",
    unpriced: "Sans valeur en EUR",
    notConfigured:
      "Aucun portefeuille crypto n’est configuré pour cette connexion bancaire.",
    checkInput: "Choisissez une date de début qui n’est pas dans le futur.",
    refused:
      "Revolut a refusé la clé du portefeuille. Vérifiez qu’elle est active et autorise la lecture des transactions.",
    unavailable:
      "Revolut n’a pas renvoyé la liste complète. Rien n’a été enregistré. Réessayez dans quelques minutes.",
  },
};
