import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  lineShape: {
    positionNumber: "Position",
    positionNumberHelp: "Numéro de la position, par exemple 01.020.",
    section: "Lot",
    sectionHelp: "Lot sous lequel figure la ligne.",
    unit: "Unité",
    unitHelp:
      "Unité de la quantité en code UN/ECE : H87 pièce, HUR heure, DAY jour, MTR mètre, MTK mètre carré, MTQ mètre cube, KGM kg, TNE tonne, LTR litre, KMT km, SET jeu, LS forfait, C62 unité.",
  },
  figureNames: {
    matchingOrders: "Nombre de commandes clients",
  },
  category: "Ventes",
  tags: {
    sales: "Ventes",
    order: "Commande client",
    delivery: "Livraison",
    invoice: "Facture",
  },
  enums: {
    deliveryKind: { delivery: "Livraison", return: "Retour" },
    returnSettlement: {
      credit: "Avoir",
      replace: "Envoyer un remplacement",
      stockOnly: "Retour en stock uniquement",
    },
    saleStep: {
      deal: "Opportunité",
      quote: "Devis",
      order: "Commande",
      delivery: "Livraison",
      return: "Retour",
      invoice: "Facture",
      creditNote: "Avoir",
    },
    saleStepStatus: {
      running: "En cours",
      won: "Gagnée",
      lost: "Perdue",
      draft: "Brouillon",
      withCustomer: "Chez le client",
      accepted: "Accepté",
      declined: "Refusé",
      expired: "Expiré",
      unpaid: "Ouverte",
      partlyPaid: "Partiellement réglée",
      paid: "Payée",
    },
    orderStatus: {
      draft: "Brouillon",
      confirmed: "Confirmée",
      partiallyDelivered: "Livrée en partie",
      delivered: "Livrée",
      cancelled: "Annulée",
    },
    invoiceStatus: {
      nothing: "Rien à facturer pour l’instant",
      toInvoice: "À facturer",
      partiallyInvoiced: "Facturée en partie",
      invoiced: "Entièrement facturée",
    },
    invoiceKind: {
      regular: "Facture",
      downPayment: "Facture d'acompte",
    },
    invoiceMode: {
      delivered: "Quantités livrées",
      downPayment: "Acompte",
      lines: "Quantités choisies",
    },
  },
  errors: {
    stockShort:
      "{{product}} : vous voulez livrer {{needed}}, mais seulement {{available}} sont disponibles dans {{warehouse}}.",
    stockShortElsewhere:
      "{{product}} : vous voulez livrer {{needed}}, mais seulement {{available}} sont disponibles dans {{warehouse}}. {{other}} en a {{otherAvailable}}. Choisissez cet entrepôt ou livrez moins.",
    overReturn:
      "Vous pouvez seulement reprendre ce que le client a reçu et pas encore rendu.",
    returnReplay: "Cet ID de retour a déjà servi avec d’autres quantités.",
    returnDraftInvoice:
      "Cette marchandise figure sur un brouillon de facture. Émettez d’abord la facture ou supprimez le brouillon.",
    returnNoInvoice:
      "Aucune facture ne correspond à cette marchandise. Choisissez « Retour en stock uniquement » et créez l’avoir depuis la facture.",
    validation: {
      title: "Vérifiez la commande",
      description: "Certaines valeurs manquent ou sont hors limites.",
    },
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour gérer les commandes clients.",
    },
    forbidden: {
      title: "Accès refusé",
      description: "Votre rôle dans cette entreprise ne le permet pas.",
    },
    notFound: {
      title: "Commande introuvable",
      description:
        "La commande n'existe pas ou appartient à une autre entreprise.",
    },
    conflict: {
      title: "Impossible dans ce statut",
      description:
        "La commande a été modifiée entre-temps. Rechargez-la et réessayez.",
    },
    server: {
      title: "Erreur serveur",
      description: "La commande n'a pas pu être enregistrée. Réessayez.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Un problème est survenu. Réessayez.",
    },
    network: {
      title: "Pas de connexion",
      description: "Vérifiez votre connexion et réessayez.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Enregistrez ou annulez d'abord vos modifications.",
    },
    invalidReference:
      "Le client, l'adresse de livraison, l'entrepôt ou l'article n'appartient pas à cette entreprise.",
    invalidLine:
      "Chaque ligne doit avoir une désignation, une quantité supérieure à 0, un prix de 0 ou plus, une remise de 0 à 100 % et un taux de TVA de 0 à 100 %.",
    invalidCurrency:
      "Cette devise n'est pas prise en charge pour la facturation.",
    notDraft: "Seules les commandes en brouillon sont modifiables.",
    notOpen:
      "Confirmez d'abord la commande. Une commande annulée ne peut être ni livrée ni facturée.",
    noLines: "Ajoutez au moins une ligne avant de confirmer.",
    cancelBlocked:
      "Des marchandises ont déjà été livrées ou facturées. L'annulation n'est plus possible.",
    overDelivery:
      "Vous ne pouvez pas livrer plus que le reste à livrer de la ligne.",
    noWarehouse: "Choisissez l'entrepôt d'expédition.",
    insufficientStock:
      "Stock insuffisant dans l'entrepôt pour cette livraison.",
    noCogsAccounts:
      "Paramétrez un compte de coût des marchandises vendues et un compte de stock avant de livrer des articles stockés.",
    posting:
      "Le coût des marchandises vendues n'a pas pu être comptabilisé. Vérifiez que la période comptable est ouverte.",
    nothingToInvoice: "Rien n'est encore facturable sur cette commande.",
    overInvoice:
      "Vous ne pouvez pas facturer plus que le reste à facturer de la ligne.",
    downPaymentInvalid:
      "Indiquez soit un pourcentage d'acompte supérieur à 0, soit un montant fixe supérieur à 0, pas les deux.",
    downPaymentTooLarge:
      "Les acomptes dépasseraient le montant restant de la commande.",
    finalNotPositive:
      "Après déduction des acomptes, cette facture serait de 0 ou moins. Facturez une quantité plus importante.",
    deliveryReplay:
      "Cet identifiant de livraison a déjà servi avec d'autres quantités.",
  },
  fields: {
    returnId: {
      label: "ID du retour",
      description:
        "Renvoyez le même ID pour répéter un retour sans l’enregistrer deux fois.",
    },
    returnLines: {
      label: "Quantités rendues",
      description: "Ligne de commande et quantité rendue par le client.",
    },
    returnReason: {
      label: "Motif",
      description: "Figure sur l’avoir.",
      placeholder: "p. ex. Rayé à l’arrivée",
    },
    settlement: {
      label: "Que reçoit le client ?",
      description: "Un avoir, un remplacement ou rien.",
    },
    returnWarehouseId: {
      label: "Remettre dans",
      description:
        "Laissez vide pour remettre la marchandise dans son entrepôt d’origine.",
    },
    recordType: {
      label: "Type de document",
      description: "Le document de départ.",
    },
    recordId: { label: "Document", description: "ID du document de départ." },
    companyId: {
      label: "Entreprise",
      description: "L'entreprise qui vend.",
      placeholder: "Choisir l'entreprise",
    },
    orderId: {
      label: "Commande client",
      description: "La commande à traiter.",
    },
    partnerId: {
      label: "Client",
      description: "Le client issu de vos contacts.",
      placeholder: "Choisir le client",
    },
    deliveryPartnerId: {
      label: "Adresse de livraison",
      description:
        "Livrer à une autre adresse du client. Vide : livraison à l'adresse du client.",
      placeholder: "Identique au client",
    },
    projectId: {
      label: "Projet",
      description: "Le chantier auquel il se rattache",
      placeholder: "Choisir un projet",
    },
    warehouseId: {
      label: "Expédié depuis",
      description: "L'entrepôt qui livre les articles stockés.",
      placeholder: "Choisir l'entrepôt",
    },
    currency: {
      label: "Devise",
      description:
        "Devise des prix et des factures. Vide : devise de l'entreprise.",
      placeholder: "Devise de l'entreprise",
    },
    commitmentDate: {
      label: "Date de livraison",
      description: "La date promise au client.",
      placeholder: "Choisir une date",
    },
    customerReference: {
      label: "Référence client",
      description:
        "Le numéro de bon de commande du client, imprimé sur les factures.",
      placeholder: "ex. BC 4711",
    },
    paymentTermsDays: {
      label: "Délai de paiement (jours)",
      description:
        "Nombre de jours avant l'échéance des factures. Vide : conditions du client.",
      placeholder: "ex. 30",
    },
    notes: {
      label: "Notes",
      description: "Notes internes sur la commande.",
      placeholder: "Facultatif",
    },
    lines: {
      replaceDescription:
        "La nouvelle liste complète des lignes. À omettre pour garder les lignes enregistrées.",
      label: "Lignes",
      description:
        "Articles ou prestations avec quantité, prix, remise et taux de TVA.",
    },
    lineId: {
      label: "Ligne",
      description: "La ligne de commande.",
    },
    productId: {
      label: "Article",
      description:
        "Article du catalogue. Les articles physiques sortent du stock.",
      placeholder: "Ligne en texte libre",
    },
    description: {
      label: "Désignation",
      description: "Texte affiché sur la commande et la facture.",
      placeholder: "ex. Table en chêne 180 cm",
    },
    quantity: {
      label: "Quantité",
      description: "Unités commandées.",
      placeholder: "1",
    },
    unitPrice: {
      label: "Prix unitaire",
      description:
        "Prix net unitaire avant remise. Laissez vide après avoir choisi un produit pour appliquer la liste de prix du client.",
      placeholder: "0.00",
    },
    discountPercent: {
      label: "Remise %",
      description: "Remise de ligne en pourcentage, appliquée avant TVA.",
      placeholder: "0",
    },
    taxRate: {
      label: "Taux de TVA",
      description: "Taux de TVA en décimal, ex. 0.20 pour 20 %.",
      placeholder: "0.20",
    },
    status: {
      label: "Statut",
      description: "Statut de livraison de la commande.",
      placeholder: "Tous les statuts",
    },
    invoiceStatus: {
      label: "Facturation",
      description: "Part de la commande déjà facturée.",
      placeholder: "Tous",
    },
    search: {
      label: "Recherche",
      description: "Numéro de commande, client ou référence client.",
      placeholder: "Rechercher des commandes",
    },
    page: { label: "Page", description: "Numéro de page." },
    pageSize: { label: "Par page", description: "Commandes par page." },
    deliveryId: {
      label: "Identifiant de livraison",
      description:
        "Renvoyez le même identifiant pour répéter une livraison sans risque de doublon.",
    },
    deliveryLines: {
      label: "Quantités à expédier",
      description: "Ligne de commande et quantité expédiée maintenant.",
    },
    mode: {
      label: "Quoi facturer",
      description: "Quantités livrées, acompte ou quantités choisies.",
    },
    downPaymentPercent: {
      label: "Acompte %",
      description: "Pourcentage du montant HT de la commande.",
      placeholder: "ex. 30",
    },
    downPaymentAmount: {
      label: "Montant de l'acompte",
      description:
        "Montant HT fixe, réparti selon les taux de TVA de la commande.",
      placeholder: "ex. 500",
    },
    invoiceLines: {
      label: "Quantités à facturer",
      description: "Ligne de commande et quantité facturée maintenant.",
    },
    dueDate: {
      label: "Date d'échéance",
      description: "Vide : délai de paiement de la commande.",
      placeholder: "Choisir une date",
    },
  },
  response: {
    returnNumber: "Retour",
    creditNotes: "Avoirs",
    steps: "Étapes",
    id: "Identifiant de commande",
    orderNumber: "Commande",
    partnerName: "Client",
    status: "Statut",
    invoiceStatus: "Facturation",
    orderDate: "Date de commande",
    commitmentDate: "Date de livraison",
    currency: "Devise",
    subtotal: "HT",
    taxAmount: "TVA",
    total: "TTC",
    createdAt: "Créée le",
    customerReference: "Référence client",
    projectName: "Projet",
    warehouseName: "Expédié depuis",
    deliveryPartnerName: "Adresse de livraison",
    paymentTermsDays: "Délai de paiement (jours)",
    estimateId: "Devis",
    lines: "Lignes",
    deliveries: "Livraisons",
    invoices: "Factures",
    deliveryNumber: "Bon de livraison",
    deliveryId: "Identifiant de livraison",
    journalEntryId: "Écriture comptable",
    totalCogs: "Coût des marchandises vendues",
    invoiceId: "Identifiant de facture",
    invoiceAmount: "Montant de la facture",
    invoiceKind: "Type",
    lineCount: "Lignes",
    canWrite: "Peut modifier",
    canInvoice: "Peut facturer",
  },
  orderCreate: {
    title: "Nouvelle commande",
    titleShort: "Nouvelle commande",
    description:
      "Saisissez ce que le client a commandé, avec prix, remises et TVA. La commande reste un brouillon jusqu'à votre confirmation.",
    success: {
      title: "Commande créée",
      description: "Le brouillon de commande est enregistré.",
    },
    widget: {
      more: "Plus de détails",
      addLine: "Ajouter une ligne",
      removeLine: "Supprimer",
      submit: "Créer la commande",
      openOrder: "Ouvrir la commande",
      back: "Retour",
      lineTotal: "Total ligne HT",
    },
  },
  orderList: {
    title: "Commandes clients",
    titleShort: "Commandes",
    description:
      "Commandes clients par client, statut de livraison et de facturation.",
    success: {
      title: "Commandes chargées",
      description: "La liste des commandes est à jour.",
    },
    widget: {
      newOrder: "Nouvelle commande",
      empty: "Aucune commande client pour l'instant.",
      emptyFiltered: "Aucune commande ne correspond à ces filtres.",
      clearFilters: "Effacer les filtres",
      loading: "Chargement des commandes",
      back: "Retour",
      order: "commande",
      orders: "commandes",
      toInvoice: "À facturer",
      presetDrafts: "Brouillons",
      presetToDeliver: "À livrer",
      presetToInvoice: "À facturer",
      colOrder: "Commande",
      colDate: "Date",
      colTotal: "TTC",
      colStatus: "Statut",
      retry: "Réessayer",
    },
  },
  orderGet: {
    title: "Commande client",
    titleShort: "Commande",
    description: "Une commande client avec ses lignes, livraisons et factures.",
    success: {
      title: "Commande chargée",
      description: "La commande est à jour.",
    },
    widget: {
      takeBack: "Reprendre la marchandise",
      colReturned: "Rendu",
      openQuote: "Ouvrir le devis",
      nextConfirm:
        "Confirmez la commande. Vous pourrez ensuite la livrer et la facturer.",
      nextAddLine: "Ajoutez la première ligne.",
      nextDeliver: "Il reste de la marchandise à livrer.",
      nextInvoice:
        "Le client a de la marchandise qui ne figure sur aucune facture.",
      nextIssue: "Le brouillon de facture n’est pas encore émis.",
      nextPayment: "Le client vous doit encore {{amount}}.",
      select: "Ouvrir la commande",
      back: "Retour",
      edit: "Modifier",
      addLine: "Ajouter une ligne",
      removeLine: "Supprimer",
      confirm: "Confirmer la commande",
      cancel: "Annuler la commande",
      deliver: "Livrer",
      invoice: "Créer la facture",
      tabLines: "Lignes",
      tabDeliveries: "Livraisons",
      tabInvoices: "Factures",
      noLines: "Aucune ligne. Ajoutez un premier article ou une prestation.",
      noDeliveries: "Rien n'a encore été livré.",
      noInvoices: "Aucune facture pour l'instant.",
      colDescription: "Désignation",
      colQuantity: "Qté",
      colPrice: "Prix unitaire",
      colDiscount: "Remise",
      colTax: "TVA",
      colNet: "HT",
      colDelivered: "Livré",
      colInvoiced: "Facturé",
      customer: "Client et livraison",
      orderDetails: "Commande",
      deliveryDetails: "Livraison",
      fromQuote: "Issue du devis",
      openInvoice: "Ouvrir la facture",
      printDeliveryNote: "Imprimer le bon de livraison",
      deliveryNote: "Bon de livraison",
      deliveredOn: "Livré le",
      cogs: "Coût comptabilisé",
      shipTo: "Livrer à",
      signature: "Reçu par (nom, signature, date)",
      noValue: "-",
    },
  },
  orderUpdate: {
    title: "Modifier la commande client",
    titleShort: "Modifier la commande",
    description:
      "Modifiez le client, les dates, les conditions ou les notes d'une commande en brouillon.",
    success: {
      title: "Commande enregistrée",
      description: "Vos modifications sont enregistrées.",
    },
    widget: {
      submit: "Enregistrer",
      back: "Retour à la commande",
      blocked: "Seules les commandes en brouillon sont modifiables.",
    },
  },
  orderLineAdd: {
    title: "Ajouter une ligne de commande",
    titleShort: "Ajouter une ligne",
    description:
      "Ajoutez un article ou une prestation à une commande en brouillon.",
    success: {
      title: "Ligne ajoutée",
      description: "Les totaux de la commande sont mis à jour.",
    },
    widget: {
      submit: "Ajouter la ligne",
      back: "Retour à la commande",
    },
  },
  orderLineRemove: {
    title: "Supprimer une ligne de commande",
    titleShort: "Supprimer la ligne",
    description: "Supprimez une ligne d'une commande en brouillon.",
    success: {
      title: "Ligne supprimée",
      description: "Les totaux de la commande sont mis à jour.",
    },
    widget: {
      consequence: "La ligne est supprimée et les totaux sont recalculés.",
      submit: "Supprimer la ligne",
    },
  },
  orderConfirm: {
    title: "Confirmer la commande",
    titleShort: "Confirmer",
    description:
      "Confirmez une commande en brouillon. Les lignes sont verrouillées et la commande peut être livrée et facturée.",
    success: {
      title: "Commande confirmée",
      description: "Vous pouvez maintenant la livrer et la facturer.",
    },
    widget: {
      consequence:
        "Les lignes et les prix sont figés. Livraisons et factures deviennent possibles.",
      blocked:
        "Seule une commande en brouillon avec au moins une ligne peut être confirmée.",
    },
  },
  orderCancel: {
    title: "Annuler la commande",
    titleShort: "Annuler",
    description: "Annulez une commande qui n'a encore ni livraison ni facture.",
    success: {
      title: "Commande annulée",
      description: "La commande reste dans la liste avec le statut annulée.",
    },
    widget: {
      consequence:
        "La commande est clôturée. Rien n'a été livré ni facturé : le stock et la comptabilité restent inchangés.",
      blocked:
        "Des marchandises ont déjà été livrées ou facturées, la commande ne peut donc pas être annulée.",
    },
  },
  orderDeliver: {
    title: "Livrer les marchandises",
    titleShort: "Livrer",
    description:
      "Livrez tout ou partie des quantités restantes. Le stock sort de l'entrepôt et le coût des marchandises vendues est comptabilisé.",
    success: {
      title: "Livraison enregistrée",
      description:
        "La sortie de stock et le coût des marchandises vendues sont comptabilisés.",
    },
    widget: {
      inStock: "en stock",
      open: "reste",
      submit: "Enregistrer la livraison",
      nothingOpen: "Toute la commande est livrée.",
      consequence:
        "La marchandise sort du stock. L’écriture se crée toute seule.",
    },
  },
  orderReturn: {
    title: "Reprendre la marchandise",
    titleShort: "Retour",
    description:
      "Reprenez de la marchandise livrée. Elle retourne en stock et le client reçoit un avoir ou un remplacement.",
    success: {
      title: "Marchandise reprise",
      description: "Le stock et la commande sont de nouveau justes.",
    },
    widget: {
      origin: "D’où elle vient",
      submit: "Reprendre la marchandise",
      open: "chez le client",
      nothingOpen:
        "Le client n’a aucune marchandise de cette commande à reprendre.",
      openCreditNote: "Ouvrir l’avoir",
      consequenceCredit:
        "La marchandise retourne en stock. Ce qui est déjà facturé donne lieu à un avoir.",
      consequenceReplace:
        "La marchandise retourne en stock. Elle redevient à livrer dans la commande pour que vous envoyiez le remplacement.",
      consequenceStock:
        "La marchandise retourne en stock. Le client ne reçoit pas d’avoir.",
    },
  },
  saleTrail: {
    title: "Parcours d’une vente",
    titleShort: "Parcours",
    description:
      "Montre tous les documents d’une vente dans l’ordre : opportunité, devis, commande, livraisons, factures et avoirs.",
    success: {
      title: "Parcours chargé",
      description: "Tous les documents de cette vente sont là.",
    },
    widget: { heading: "Cette vente" },
  },
  orderInvoice: {
    title: "Facturer la commande",
    titleShort: "Facturer",
    description:
      "Créez un brouillon de facture pour les quantités livrées, un acompte ou des quantités choisies. Les acomptes sont déduits de la facture finale.",
    success: {
      title: "Brouillon de facture créé",
      description: "Vérifiez-le et envoyez-le depuis la facture.",
    },
    widget: {
      submit: "Créer le brouillon de facture",
      openInvoice: "Ouvrir la facture",
      open: "reste",
      downPaymentDeduction: "Acompte déduit",
      downPaymentLine: "Acompte",
      downPaymentHint:
        "Saisissez un pourcentage ou un montant HT fixe. La TVA s'ajoute selon les taux de la commande.",
      nothingOpen: "Rien à facturer pour l'instant.",
    },
  },
  measurement: {
    rules: {
      none: "Déduire chaque ouverture",
      vobPlaster:
        "VOB/C DIN 18350 enduits : ouvertures jusqu’à 2,5 m² non déduites",
      vobPaint:
        "VOB/C DIN 18363 peinture : ouvertures jusqu’à 2,5 m² non déduites",
      vobTiles:
        "VOB/C DIN 18352 carrelage : ouvertures jusqu’à 0,1 m² non déduites",
    },
    name: "Métré",
    fields: {
      sheetId: "Feuille de métré",
      orderId: "Commande",
      orderIdHelp: "La commande dont vous métrez les positions",
      projectId: "Projet",
      projectIdHelp:
        "Sans commande : métrer sur toutes les commandes d’un projet",
      title: "Nom de la feuille",
      titleHelp: "Par exemple l’étage ou la partie du bâtiment",
      measuredOn: "Relevé le",
      overMeasure: "Règle des ouvertures",
      overMeasureHelp:
        "Choisissez une règle VOB/C seulement si le contrat inclut la VOB/C. Elle vaut pour les m² et ne se modifie plus.",
      entryId: "Ligne de métré",
      orderLineId: "Position",
      orderLineIdHelp:
        "La ligne de commande mesurée. Laissez vide pour une position découverte sur place.",
      positionNumber: "Numéro de position",
      description: "Ce qui est mesuré",
      unit: "Unité",
      place: "Pièce ou endroit",
      placeExample: "Salle de bain, mur nord",
      formula: "Formule",
      formulaHelp: "Par exemple 4,20 x 2,60. Virgule ou point.",
      openings: "Ouvertures à déduire",
      openingsHelp: "Une par signe plus, par exemple 1,01 x 2,13 + 1,20 x 1,40",
    },
    response: {
      order: "Commande",
      project: "Projet",
      customer: "Client",
      rows: "Lignes",
      billedRows: "Lignes facturées",
      sheets: "Feuilles de métré",
      positions: "Positions",
      entries: "Lignes de métré",
      quantity: "Quantité",
      deducted: "Déduit",
      positionTotal: "Total de la position",
      filename: "Nom du fichier",
      deleted: "Supprimé",
    },
    create: {
      title: "Nouvelle feuille de métré",
      description: "Commencer un métré pour une commande ou un projet",
      submit: "Commencer le métré",
      success: "Feuille créée",
    },
    list: {
      title: "Métrés",
      description: "Les feuilles de métré d’une commande ou d’un projet",
      empty: "Rien de métré pour l’instant",
      loaded: "Feuilles chargées",
    },
    get: {
      title: "Feuille de métré",
      description: "Positions avec pièces, formules et totaux",
      loaded: "Feuille chargée",
      add: "Mesurer",
      pdf: "PDF à signer",
      delete: "Supprimer la feuille",
      none: "Aucune ligne. Touchez Mesurer pour ajouter la première.",
      ordered: "Commandé",
      measured: "Métré",
      allSheets: "Toutes les feuilles",
      billed: "Sur une facture",
      edit: "Modifier",
      remove: "Retirer",
      notDeducted: "Non déduit",
      outsideOrder:
        "Hors commande. Ajoutez-la à une commande pour la facturer.",
    },
    entry: {
      title: "Mesurer",
      editTitle: "Modifier la ligne",
      description: "Saisir une mesure : lieu, formule et ouvertures",
      submit: "Enregistrer la ligne",
      success: "Enregistré",
      newPosition: "Autre position",
      back: "Retour à la feuille",
    },
    entryRemove: {
      title: "Retirer la ligne",
      description: "Retirer une ligne de métré d’une feuille",
      success: "Ligne retirée",
    },
    delete: {
      title: "Supprimer la feuille",
      description: "Supprimer une feuille de métré et ses lignes",
      success: "Feuille supprimée",
      consequence: "Les lignes et leurs quantités seront perdues.",
    },
    pdf: {
      title: "Métré en PDF",
      description: "La feuille en PDF avec les deux signatures",
      success: "PDF créé",
      download: "Télécharger le PDF",
    },
    formulaErrors: {
      empty: "{{field}} : saisissez un nombre ou une formule.",
      character:
        "{{field}} : « {{found}} » au caractère {{position}} n’est pas compris.",
      number:
        "{{field}} : « {{found}} » n’est pas un nombre. Une seule virgule ou un point, sans séparateur de milliers.",
      incomplete: "{{field}} : il manque un nombre à la fin.",
      bracket: "{{field}} : parenthèse non appariée au caractère {{position}}.",
      divideByZero: "{{field}} : division par zéro au caractère {{position}}.",
      tooLarge: "{{field}} : la formule ou le résultat est trop grand.",
      notPositive:
        "Il ne reste rien : les déductions égalent ou dépassent la mesure.",
    },
    errors: {
      billedRow:
        "Cette ligne figure sur une facture. Annulez-la pour la modifier.",
      orderOrProject: "Choisissez une commande ou un projet.",
      foreignLine:
        "Cette position n’appartient pas à la commande ou au projet de la feuille.",
      descriptionRequired:
        "Indiquez ce que vous mesurez ou choisissez une position.",
      nothingMeasured: "Rien n’est encore métré pour cette commande.",
      belowInvoiced:
        "{{position}} : {{invoiced}} déjà facturé, plus que les {{measured}} métrés. Annulez ou corrigez d’abord la facture.",
    },
    invoice: {
      mode: "Quantités métrées",
      final: "Le métré est complet",
      finalHelp:
        "Les positions métrées sont soldées, même sous la quantité commandée, et les acomptes sont déduits. Désactivez pour une facture intermédiaire.",
      note: "Quantités selon métré :",
      noteLine: "{{position}} : métré {{measured}}, commandé {{ordered}}",
      now: "Facturé maintenant",
      invoiced: "Facturé",
    },
  },
};
