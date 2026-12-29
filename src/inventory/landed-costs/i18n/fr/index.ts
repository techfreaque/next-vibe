import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    method: {
      value: "Au prorata de la valeur",
      quantity: "Au prorata de la quantité",
      weight: "Au prorata du poids",
    },
  },
  tags: {
    inventory: "stock",
    landedCost: "frais d'approche",
  },
  list: {
    page: "Page",
    pageSize: "Enregistrements par page",
    search: "Rechercher par référence ou fournisseur",
    eligibleLots: "Lots auxquels imputer des frais",
    title: "Frais d'approche",
    titleShort: "Frais d'approche",
    description:
      "Transport, droits de douane et autres frais d'achat ajoutés au stock reçu. Les unités encore en stock prennent un coût unitaire plus élevé, celles déjà vendues passent en coût des ventes.",
    success: "Frais d'approche chargés",
    add: "Ajouter transport ou douane",
    addCost: "Ajouter un frais",
    empty: "Aucun frais d'approche pour l'instant",
    emptyMessage:
      "Affectez une facture de transport ou de douane à une livraison pour connaître le coût réel de votre stock.",
    booked: "Comptabilisé",
    notBooked: "Non comptabilisé",
  },
  allocate: {
    openAllocation: "Ouvrir la répartition",
    retry: "Réessayer",
    noMatchingLots: "Aucun lot ne correspond à la recherche.",
    title: "Ajouter transport ou douane au stock",
    titleShort: "Ajouter des frais d'approche",
    description:
      "Le transport, la douane ou la manutention augmentent le coût de votre stock. Choisissez les articles concernés.",
    success: "Frais d'approche enregistrés",
    done: "{{reference}} ajouté au stock",
    previewTitle: "Pas encore comptabilisé. Vérifiez la répartition.",
    summary:
      "{{inventory}} sur le stock restant, {{cogs}} en coût des ventes, pris sur {{account}}.",
    sourceSection: "Frais",
    lotsSection: "Marchandise",
    bookingSection: "Compte, date et note",
    defaultReference: "Frais d'approche",
    journalDescription: "Frais d'approche {{reference}}",
    cogsDescription:
      "Frais d'approche {{reference}} sur marchandises déjà vendues",
    skip: {
      noPeriods:
        "Non comptabilisé : cette société ne tient pas de périodes comptables. Les coûts unitaires ont été augmentés.",
    },
    errors: {
      billNotFound: "Cette facture fournisseur n'existe pas dans la société.",
      billNotBooked:
        "Seules les factures reçues, approuvées ou payées peuvent être ajoutées au stock. Enregistrez d'abord la facture.",
      billFullyAllocated:
        "Le montant HT de cette facture est déjà entièrement ajouté au stock.",
      amountRequired:
        "Saisissez le montant ou choisissez la facture de transport ou de douane.",
      overBill:
        "Le montant dépasse ce qui reste sur la facture : {{remaining}} {{currency}}.",
      badLots:
        "Lots illisibles. Un lot par ligne, avec un poids si besoin : LOT-001 = 120.",
      noLots:
        "Aucun lot trouvé. Saisissez la référence de réception ou les numéros de lot.",
      lotNotFound: "Le lot {{lot}} n'existe pas dans cette société.",
      lotAmbiguous:
        "Le numéro de lot {{lot}} existe plusieurs fois. Utilisez plutôt l'ID du lot.",
      weightMissing: "Le poids manque pour le lot {{lot}}.",
      noLotValue:
        "Le lot {{lot}} n'a pas de coût dans la devise de la société. Répartissez plutôt par quantité ou par poids.",
      zeroBasis: "Tous les lots ont une valeur, une quantité ou un poids nul.",
      badAccount: "Ce compte n'accepte pas d'écritures dans cette société.",
      accountRequired:
        "Choisissez le compte sur lequel le transport ou la douane a été comptabilisé. La facture n'a aucune ligne de charge comptabilisée d'où le reprendre.",
      periodClosed:
        "La période comptable de cette date est clôturée. Choisissez une date dans une période ouverte.",
      noPeriod:
        "Aucune période comptable ne couvre cette date. Ouvrez-en une d'abord.",
      missingAccounts:
        "Créez d'abord un compte de stock et un compte de coût des ventes dans le plan comptable.",
      postingFailed: "L'écriture n'a pas pu être comptabilisée.",
    },
    action: "Ajouter à la valeur du stock",
    lotsQuestion: "À quelle marchandise correspond ce coût ?",
    lotsSearch: "Produit, lot ou livraison",
    noLotsYet:
      "Aucune marchandise reçue par lot. Enregistrez d'abord la réception avec un numéro de lot.",
    lotLine:
      "{{lot}}, reçu le {{date}}, reste {{left}} sur {{received}}, {{value}}",
    weight: "Poids de {{lot}}",
  },
  fields: {
    companyId: "Société",
    currency: "Devise",
    allocations: "Frais ajoutés",
    lots: "Lots",
    billId: "Facture de transport ou de douane",
    billIdHint:
      "La facture d'où viennent les frais. Sans montant saisi, son montant HT est repris.",
    amount: "Montant",
    amountHint: "Montant HT dans la devise de la société.",
    method: "Répartir",
    methodHint:
      "Par valeur d'achat, par nombre de pièces ou par le poids saisi.",
    receipt: "Ou une livraison entière",
    receiptHint:
      "Le numéro de la réception. Tous ses articles reçoivent une part.",
    lotsInput: "Lots",
    lotsInputHint:
      "Numéros ou ID de lot, un par ligne. Pour une répartition au poids, ajoutez le poids : LOT-001 = 120",
    lotsPlaceholder: "LOT-2026-001 = 120\nLOT-2026-002 = 80",
    counterAccountId: "Frais comptabilisés sur",
    counterAccountIdHint:
      "Le compte où se trouvent aujourd'hui le transport ou la douane. Vide : le compte de charge de la facture.",
    reference: "Référence",
    referenceHint: "Affichée sur l'écriture. Vide : le numéro de facture.",
    date: "Date comptable",
    dateHint: "Vide signifie aujourd'hui.",
    datePlaceholder: "2026-12-31",
    note: "Note",
    preview: "Aperçu seulement",
    previewHint:
      "Affiche la répartition sans comptabiliser. Désactivez pour comptabiliser.",
    inventoryAmount: "Sur le stock",
    cogsAmount: "En coût des ventes",
    journalEntry: "Écriture comptable",
    skipReason: "Non comptabilisé car",
    supplier: "Fournisseur",
    lotCount: "Lots",
    lotNumber: "Lot",
    product: "Produit",
    warehouse: "Entrepôt",
    receivedAt: "Reçu le",
    onHand: "En stock / reçu",
    unitCost: "Coût unitaire",
    landedSoFar: "Déjà ajouté",
    basis: "Base",
    unitCostChange: "Coût unitaire avant → après",
  },
  errors: {
    validation: {
      title: "Vérifiez votre saisie",
      description: "Certains champs sont manquants ou invalides.",
    },
    network: {
      title: "Erreur réseau",
      description: "Le serveur est injoignable. Réessayez.",
    },
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour continuer.",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Pour comptabiliser des frais d'approche, il faut un rôle comptable, administrateur ou propriétaire dans cette société.",
    },
    notFound: {
      title: "Introuvable",
      description: "Cette société ou ce lot n'existe pas.",
    },
    server: {
      title: "Un problème est survenu",
      description: "Rien n'a été enregistré. Réessayez.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Un incident inattendu s'est produit. Réessayez.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Certaines modifications ne sont pas encore enregistrées.",
    },
    conflict: {
      title: "Impossible pour le moment",
      description:
        "La période est clôturée ou les données ont changé. Rechargez et réessayez.",
    },
  },
};
