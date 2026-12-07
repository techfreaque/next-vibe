import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "État récapitulatif de TVA",
  description:
    "Vérifiez les ventes intracommunautaires par numéro de TVA du destinataire et par type d’opération.",
  company: "Entreprise",
  coverage:
    "Le relevé couvre les factures émises. Rapprochez séparément les opérations déclarables enregistrées ailleurs.",
  chooseCompany:
    "Sélectionnez l’entreprise dont vous souhaitez examiner les ventes.",
  jurisdiction: "Juridiction fiscale",
  period: "Période de déclaration",
  periodFormat: "Saisissez un mois (2026-10) ou un trimestre (2026-Q4).",
  issuer: "Numéro de TVA de l’émetteur",
  loaded: "État récapitulatif chargé",
  back: "Retour",
  vatReturn: "Déclaration de TVA",
  dateRange: "Du {{from}} au {{to}}",
  filingVatId: "Numéro de TVA de l’émetteur {{vatId}}",
  groups: "Ventes par destinataire",
  unresolved: "Factures à vérifier",
  noGroups: "Aucune vente classée pour cette période",
  vies: "Les numéros de TVA proviennent des factures émises. Leur statut dans VIES reste à vérifier.",
  originalInvoice: "Facture d’origine",
  tags: {
    tax: "Fiscalité",
    eu: "Ventes intracommunautaires",
  },
  categories: {
    goods: "Livraisons intracommunautaires de biens",
    services: "Prestations avec autoliquidation",
    triangular: "Opérations triangulaires",
  },
  availability: {
    review:
      "Vous pouvez préparer le XML slovaque après vérification des justificatifs.",
    unresolved:
      "Complétez les justificatifs manquants avant de préparer le XML.",
    empty:
      "Aucune opération à déclarer pour ce numéro de TVA et cette période.",
    roundingReview:
      "Ces opérations donnent un solde nul ou s’arrondissent à zéro euro. Vérifiez les justificatifs avant de déposer la déclaration manuellement.",
    profile:
      "La consultation des factures est disponible pour ce pays. L’export XML officiel n’est pas disponible.",
    jurisdiction:
      "Aucune juridiction fiscale de l’UE n’est configurée pour cette entreprise.",
    period: "Le formulaire officiel n’est pas disponible pour cette période.",
    frequency:
      "Vérifiez la fréquence de dépôt et l’immatriculation à la TVA pour cette période.",
    open: "La période de déclaration est encore en cours.",
    schema: "Le schéma XML officiel slovaque est indisponible.",
  },
  issues: {
    snapshot:
      "Les données fiscales enregistrées lors de l’émission de la facture sont manquantes.",
    original:
      "La facture d’origine ou le lien avec l’avoir manque ou présente une incohérence.",
    issuer:
      "Le numéro de TVA ou le pays d’immatriculation de l’émetteur manque ou présente une incohérence.",
    recipient:
      "Le numéro de TVA du destinataire manque ou ne relève pas du régime de TVA européen applicable à cette opération.",
    regime:
      "Le traitement de la TVA diffère du régime applicable à la date de livraison.",
    void: "Une facture émise a été annulée. Vérifiez la régularisation fiscale correspondante.",
    notice:
      "La date à laquelle le destinataire a reçu la notification de la correction reste à justifier.",
    amount:
      "Le total de la facture ne correspond pas à la somme des lignes hors TVA.",
    currency: "Le justificatif de conversion réglementaire en euros manque.",
    advance:
      "Un acompte sur une prestation a été constaté. Vérifiez les montants et les dates d’exigibilité.",
    taxPoint:
      "La date d’exigibilité de la TVA n’est pas suffisamment documentée.",
  },
  filing: {
    title: "Préparer le XML slovaque",
    description:
      "Créez la déclaration initiale SVDPHv20 à partir des factures vérifiées.",
    reference: "Référence du dossier de rapprochement",
    confirm:
      "J’ai rapproché les données de la déclaration initiale pour ce numéro de TVA et cette période.",
    checklist:
      "Vérifiez les immatriculations aux dates concernées, les justificatifs de livraison, les avis de correction, les acomptes sur prestations et la fréquence de dépôt. Rapprochez aussi les opérations hors facturation. Utilisez le formulaire officiel pour les stocks sous contrat de dépôt, les transferts de biens propres, la représentation fiscale et les rectifications.",
    download: "Télécharger le XML",
    copy: "Copier le XML",
    copied: "XML copié",
    copyError: "Impossible de copier le XML",
    ready: "XML SVDPHv20 validé",
    evidence: "Justificatifs de la déclaration",
    prepare: "Valider et préparer le XML",
  },
  errors: {
    validation: "Vérifiez la période, le numéro de TVA et les justificatifs.",
    unauthorized: "Connectez-vous pour consulter l’état récapitulatif.",
    forbidden: "Vous n’avez pas accès à cette entreprise ou à cette opération.",
    notFound: "Entreprise indisponible.",
    conflict: "Les justificatifs ont changé. Rechargez le rapport.",
    server: "Impossible de préparer l’état récapitulatif.",
    network: "Vérifiez votre connexion, puis réessayez.",
    unknown: "La demande n’a pas pu aboutir.",
    unsaved: "Vous avez des modifications non enregistrées.",
    tooMany: "La sélection contient trop de factures.",
    review: "Confirmez le rapprochement et indiquez la référence du dossier.",
    xml: "Le XML n’a pas passé la validation du schéma officiel. Aucun fichier n’a été créé.",
  },
};
