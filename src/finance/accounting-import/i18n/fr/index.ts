import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Import comptable",
  description:
    "Vérifiez les factures fournisseurs d’un export POHODA XML 2.0 et créez des brouillons.",
  company: "Société",
  currency: "Devise comptable source",
  currencyHelp:
    "Saisissez la devise des montants nationaux de l’export, par exemple EUR ou CZK.",
  file: "Fichier XML POHODA",
  base64: "Fichier XML encodé en Base64",
  preview: "Prévisualiser l’import",
  review: "Vérification de l’import",
  reviewHelp:
    "Les totaux regroupent les pièces dont les lignes concordent avec le récapitulatif. Vérifiez chaque pièce avant de créer son brouillon.",
  sourceUnit: "Numéro d’immatriculation de la société source",
  pack: "Identifiant du lot d’export",
  sourceCount: "Pièces sources",
  reconciledCount: "Pièces rapprochées",
  readyCount: "Prêtes à importer",
  appliedCount: "Brouillons créés",
  bookNumber: "Numéro de pièce POHODA",
  date: "Date de facture",
  dueDate: "Échéance",
  vendor: "Fournisseur associé",
  kind: "Type de pièce",
  receivedInvoice: "Facture fournisseur",
  sourceId: "Identifiant de la pièce source",
  net: "Hors taxe",
  tax: "Taxe",
  gross: "Total",
  apply: "Créer un brouillon de facture",
  applyHelp:
    "Créez un brouillon pour cette facture dans la société sélectionnée. La comptabilisation et le paiement se font séparément.",
  confirm: "Confirmer la création",
  cancel: "Annuler",
  applied: "Brouillon créé",
  appliedHelp:
    "Le brouillon est lié à sa pièce source et aux totaux rapprochés.",
  openBill: "Ouvrir la facture",
  token: "Jeton de vérification",
  buyer: "Acheteur",
  supplierTaxId: "Identifiants fiscaux du fournisseur",
  taxDate: "Date fiscale",
  accountingDate: "Date de comptabilisation",
  lineItems: "Lignes de facture",
  issues: {
    fields:
      "Des champs obligatoires de la facture ou des identifiants des parties manquent ou se contredisent.",
    kind: "Ce type de pièce sort du périmètre de l’import des factures fournisseurs.",
    date: "Vérifiez les dates de facture, de taxe, de comptabilisation et d’échéance.",
    amount:
      "Les montants des lignes, la taxe ou les totaux de la pièce ne concordent pas.",
    mapping:
      "Cette facture contient un champ, une référence ou une règle de taxe non pris en charge.",
    duplicate:
      "L’export contient une autre pièce portant le même identifiant de facture.",
    vendor:
      "Les identifiants fiscaux doivent désigner un seul fournisseur actif de cette société.",
    currency:
      "Le brouillon exige une devise prise en charge qui correspond à celle de la société.",
    conflict:
      "Cette facture entre en conflit avec un brouillon ou un import existant.",
  },
  errors: {
    format:
      "Choisissez un export de factures POHODA 2.0 pris en charge, en UTF-8 ou Windows-1250.",
    company:
      "Le numéro d’immatriculation de l’export doit correspondre à la société sélectionnée.",
    file: "Choisissez un fichier XML de 512 Kio maximum.",
    review:
      "Relancez la prévisualisation et confirmez le brouillon pour les données vérifiées.",
    conflict:
      "Cette facture entre en conflit avec une pièce ou un enregistrement source existant.",
    forbidden: "Vous avez besoin de droits comptables dans cette société.",
    server: "L’import comptable n’a pas pu aboutir.",
  },
  band: {
    none: "Sans TVA",
    low: "Taux réduit",
    high: "Taux normal",
    third: "Troisième taux",
  },
};
