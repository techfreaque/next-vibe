import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Noter une dépense",
  description:
    "Dites ce que vous avez payé et combien. L'écriture se fait toute seule.",
  fields: {
    company: "Entreprise",
    amount: "Combien ?",
    amountHelp: "Le total payé, taxe comprise.",
    purpose: "C'était pour quoi ?",
    purposePlaceholder: "Par exemple parking, timbres, café",
    account: "Type de dépense",
    accountHelp: "Sans choix, le texte de la dépense décide.",
    paidFrom: "Payé avec",
    paidFromHelp: "Caisse ou compte bancaire. Sans choix, la caisse.",
    date: "Quand ?",
    dateHelp: "Sans choix, aujourd'hui.",
    taxRate: "Taxe sur le ticket",
    taxRateHelp:
      "Le taux indiqué sur le ticket, 0,2 pour 20 %. S'il n'y en a pas, laissez 0.",
    taxUnclaimed: "Sans déduire la taxe",
    taxOther: "Autre taux",
    receipt: "Justificatif (facultatif)",
    receiptHelp: "Une photo ou un PDF du ticket.",
    receiptName: "Nom du fichier du justificatif",
    receiptType: "Type de fichier du justificatif",
    corrects: "Corrige l'écriture",
    correctsHelp:
      "L'écriture erronée. Elle est annulée et remplacée par celle-ci.",
  },
  account: {
    fits: "« {{purpose}} » entre dans cette catégorie de dépenses. Tu peux la modifier.",
    general: "Un doute ? Ce choix convient à la plupart des petites dépenses.",
  },
  paidFrom: {
    cash: "Caisse",
    bank: "Banque",
    bankTitle: "Ce paiement figurera-t-il sur votre relevé ?",
    bankHint:
      "Dans ce cas, affectez-le dans Banque. Sinon il comptera deux fois.",
    openBank: "Ouvrir Banque",
  },
  booking: {
    title: "Voici l'écriture",
    tax: "Taxe récupérable",
    full: "Plusieurs dépenses ou comptes à la fois ? Ouvrir l'écriture complète",
  },
  submit: "Enregistrer la dépense",
  saved: "Dépense enregistrée",
  savedMessage: "{{amount}} pour {{purpose}}, payé avec {{account}}.",
  view: "Voir l'écriture",
  another: "En noter une autre",
  correct: {
    title: "Corriger une dépense",
    description:
      "Changez ce qui est faux et enregistrez. L'ancienne écriture est annulée et reste visible.",
    submit: "Enregistrer la correction",
    saved: "Montant corrigé à {{amount}}",
    savedMessage:
      "L’ancien montant ne compte plus. Ouvre la dépense pour voir les deux montants.",
    oldReceipt:
      "Le justificatif reste avec l'ancienne écriture. N'ajoutez ici qu'un nouveau.",
  },
  result: {
    entryNumber: "Numéro d'écriture",
    currency: "Devise",
    receiptProblem: "Justificatif non enregistré",
  },
  receipt: {
    tooLarge: "Le fichier est trop lourd. La limite est de {{size}}.",
    unreadable: "Le fichier n'a pas pu être lu. Choisissez-le à nouveau.",
  },
  errors: {
    amount: "Indiquez ce que vous avez payé, par exemple 12,50.",
    purpose: "Dites en un ou deux mots à quoi cela a servi.",
    account: "Choisissez le type de dépense.",
    paidFrom: "Choisissez caisse ou banque.",
    period:
      "Aucune période comptable ouverte ne couvre ce jour. Choisissez un jour d'un mois ouvert.",
    cashBook:
      "La caisse {{desk}} a son propre livre de caisse. Notez-y le paiement.",
    noTaxAccount:
      "Il manque un compte pour la taxe déductible. Indiquez 0 % ou ajoutez le compte.",
    noCash: "Vos livres n'ont pas encore de caisse ni de compte bancaire.",
    unauthorized: "Connectez-vous pour noter une dépense.",
    validation: "Vérifiez les champs signalés.",
    forbidden:
      "Seuls le propriétaire, un administrateur ou la comptabilité peuvent noter des dépenses.",
    server: "Cela n'a pas marché. Rien n'a été enregistré.",
    conflict: "Cette écriture ne peut pas être corrigée ici.",
    network: "Pas de connexion. Rien n'a été enregistré.",
    notFound: "Introuvable.",
    unsaved: "Vous avez des modifications non enregistrées.",
  },
};
