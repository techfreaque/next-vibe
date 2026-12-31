import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Lieu et contrat",
  description:
    "Notez où un fournisseur traite les données et si un contrat de sous-traitance est signé. Ce sont vos propres indications.",
  hint: "Indiquez ce que le fournisseur vous a confirmé par écrit. Rien n’est vérifié ni rempli à votre place.",
  submit: "Enregistrer",
  saved: "Enregistré.",
  provider: "Fournisseur",
  providerHint:
    "Réglage de la clé, comme OPENROUTER_API_KEY, ou l’identifiant d’un serveur personnel.",
  country: "Pays où les données sont traitées",
  notEntered: "Non renseigné",
  agreement: "Contrat de sous-traitance des données",
  agreementStates: {
    none: "Aucun",
    requested: "Demandé",
    signed: "Signé",
  },
  agreementShort: {
    none: "Pas de contrat de sous-traitance",
    requested: "Contrat de sous-traitance demandé",
    signed: "Contrat de sous-traitance signé",
    signedOn: "Contrat de sous-traitance signé le {{date}}",
  },
  agreementDate: "Signé le",
  agreementUrl: "Lien vers le contrat",
  agreementUrlHint: "Où votre organisation le conserve.",
  note: "Note",
  noteHint: "Par exemple un contact ou la fin du contrat.",
  openAgreement: "Ouvrir le contrat",
  edit: "Lieu et contrat",
  back: "Retour",
  errors: {
    invalid: "Vérifiez votre saisie.",
    failed: "Impossible d’enregistrer les indications. Réessayez.",
    adminsOnly: "Seuls les administrateurs peuvent modifier ceci.",
    unknownProvider: "Ce fournisseur n’existe pas ici.",
    unsaved: "Vos modifications ne sont pas enregistrées.",
  },
};
