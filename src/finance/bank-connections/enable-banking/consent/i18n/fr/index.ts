import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Connecter une banque",
  description:
    "Accès en lecture seule. Choisissez votre banque, confirmez le compte comptable, autorisez chez votre banque. L'import démarre à votre retour.",
  company: "Entreprise",
  ledgerAccount: "Compte bancaire du grand livre",
  bankCountry: "Pays de la banque",
  bankName: "Nom de la banque",
  psu: "Type d’accès bancaire",
  personal: "Compte bancaire personnel",
  business: "Professionnel",
  start: "Lancer l’autorisation bancaire",
  ready: "Autorisation prête",
  continueDescription:
    "Vérifiez la banque et le compte comptable sélectionnés avant de continuer.",
  starting: "Démarrage de l’autorisation…",
  authorize: "Continuer vers votre banque",
  unavailable:
    "Impossible de lancer l’autorisation bancaire. Réessayez dans un instant.",
  bankUnavailable:
    "Cette banque est indisponible pour le pays ou le type d’accès sélectionné. Revenez en arrière et vérifiez votre choix.",
  invalidAuthorizationResponse:
    "Enable Banking n’a pas fourni de lien d’autorisation valide. Réessayez ou contactez votre administrateur.",
  redirectNotRegistered:
    "L’URL de retour n’est pas enregistrée dans Enable Banking. Demandez à votre administrateur de l’ajouter dans le panneau de contrôle.",
  applicationAccessDenied:
    "Enable Banking a refusé l’accès à l’application. Demandez à votre administrateur de vérifier son activation et ses autorisations dans le panneau de contrôle.",
  noLinkedAccounts:
    "Enable Banking exige un compte associé. Associez votre compte bancaire à l’application dans le panneau de contrôle, puis réessayez.",
  authorizationRequestRejected:
    "Enable Banking a rejeté la demande d’autorisation. Demandez à votre administrateur de consulter les détails de la demande dans le panneau de contrôle.",
  forbidden:
    "Vous n’avez pas accès à cette entreprise et à ce compte bancaire.",
  invalidAccount: "Le consentement bancaire est indisponible ou a expiré.",
  expiryTitle: "Le consentement bancaire expire bientôt",
  bankStep: "1 sur 4 · Choisir la banque",
  ledgerStep: "2 sur 4 · Choisir le compte comptable",
  authorizeStep: "3 sur 4 · Autoriser la consultation",
  next: "Choisir le compte comptable",
  back: "Revenir au choix de la banque",
  createAccount: "Créer un nouveau compte bancaire comptable",
  noLedger:
    "Cette société n'a pas encore de compte bancaire comptable. Nous en avons préparé un.",
  search: "Rechercher votre banque",
  noBanks:
    "Aucune banque correspondante. Vérifiez le nom, le pays ou le type de compte.",
  loading: "Chargement des banques…",
  unconfigured:
    "Demandez à l’administrateur du serveur de configurer l’identifiant de l’application Enable Banking et sa clé de signature.",
  directoryUnavailable:
    "L’annuaire des banques est indisponible. Essayez de le recharger.",
  retry: "Réessayer",
  newLedgerName: "Banque {{bank}}",
  ledgerHint:
    "Chaque opération de cette banque est comptabilisée sur ce compte.",
  ledgerSuggested: "Proposé car le nom correspond à votre banque.",
  ledgerCode: "Numéro de compte",
  ledgerName: "Libellé du compte",
  creatingLedger: "Création…",
  createLedgerAction: "Créer et utiliser",
  cancel: "Annuler",
  authorizeHint:
    "Votre banque s'ouvre dans cet onglet. Après avoir autorisé l'accès en lecture, vous revenez ici et l'import démarre tout seul.",
  accountNumber: "Compte {{ordinal}}",
  accountTypes: {
    current: "Compte courant",
    savings: "Compte d'épargne",
    card: "Compte carte",
    loan: "Compte de prêt",
  },
};
