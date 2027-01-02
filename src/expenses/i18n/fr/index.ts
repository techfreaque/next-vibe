import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    openRepaymentsByEmployee: "Dû à chaque employé",
    openRepaymentsTotal: "Dû aux employés",
  },
  category: "Frais et déplacements",
  tags: {
    expenses: "Notes de frais",
  },
  enums: {
    reportStatus: {
      draft: "Brouillon",
      submitted: "Soumise",
      approved: "Validée",
      refused: "Refusée",
      posted: "Comptabilisée",
      paid: "Remboursée",
      cancelled: "Annulée",
    },
    paidBy: {
      employee: "Salarié (à rembourser)",
      company: "Entreprise",
    },
    reportScope: {
      openRepayments: "Remboursements en attente",
      all: "Toutes les notes",
      mine: "Mes notes",
      toApprove: "En attente de ta validation",
      toPost: "À comptabiliser",
      toReimburse: "À rembourser",
    },
  },
  fields: {
    companyId: {
      label: "Entreprise",
      description:
        "L'entreprise à laquelle les notes de frais sont rattachées.",
    },
    reportId: {
      label: "Note de frais",
      description: "La note de frais à ouvrir.",
    },
    lineId: {
      label: "Ligne de dépense",
      description: "La ligne à supprimer.",
    },
    employeeId: {
      label: "Salarié",
      description:
        "La personne qui a avancé les frais. Laissez vide pour une note à votre nom.",
      placeholder: "Choisir un salarié",
    },
    employeeFilter: {
      description: "Uniquement les notes de ce salarié.",
    },
    title: {
      label: "Intitulé",
      description:
        "L'objet des dépenses, par exemple un déplacement ou un mois.",
      placeholder: "Salon à Lyon, mars",
    },
    currency: {
      label: "Devise",
      description:
        "Devise des justificatifs. Par défaut, la devise de l'entreprise.",
      placeholder: "Devise de l'entreprise",
    },
    expenseDate: {
      label: "Date",
      description: "Date figurant sur le justificatif.",
    },
    description: {
      label: "Description",
      description:
        "Ce qui a été acheté, par exemple un billet de train Paris-Lyon.",
      placeholder: "Billet de train Paris-Lyon",
    },
    merchant: {
      label: "Fournisseur",
      description:
        "Qui a été payé : magasin, compagnie aérienne ou restaurant.",
      placeholder: "SNCF",
    },
    accountId: {
      label: "Compte de charge",
      description:
        "Compte sur lequel la dépense est imputée (déplacements, repas, fournitures). Vide = frais généraux.",
      placeholder: "Choisir un compte de charge",
    },
    amount: {
      label: "Montant TTC",
      description: "Total du justificatif, TVA comprise.",
    },
    taxRate: {
      label: "Taux de TVA %",
      description:
        "Taux de TVA indiqué sur le justificatif, par exemple 20 ou 10. 0 s'il n'y en a pas.",
    },
    paidBy: {
      label: "Payé par",
      description:
        "Salarié = avancé sur ses fonds personnels puis remboursé. Entreprise = réglé avec la carte de l'entreprise ou en espèces.",
    },
    dimensionId: {
      label: "Centre de coûts ou projet",
      description: "Axe analytique sur lequel la dépense est suivie.",
      placeholder: "Choisir un axe analytique",
    },
    projectId: {
      label: "Projet",
      description: "Projet auquel imputer la dépense.",
    },
    refusedReason: {
      label: "Motif",
      description: "Pourquoi la note est renvoyée au salarié.",
      placeholder: "Il manque la facture de l'hôtel.",
    },
    postingDate: {
      label: "Date de comptabilisation",
      description: "Date de l'écriture comptable. Par défaut, aujourd'hui.",
    },
    companyPaidAccountId: {
      label: "Compte de règlement",
      description:
        "Compte de carte, de banque ou de caisse ayant servi à régler les lignes payées par l'entreprise.",
      placeholder: "Choisir la carte ou le compte bancaire",
    },
    bankAccountId: {
      label: "Payer depuis",
      description:
        "Compte de banque ou de caisse débité. Vide = banque principale.",
      placeholder: "Choisir un compte bancaire",
    },
    paidAt: {
      label: "Date de paiement",
      description:
        "Date à laquelle le salarié est remboursé. Par défaut, aujourd'hui.",
    },
    scope: {
      label: "Vue",
      description: "Les notes à afficher.",
    },
    status: {
      label: "Statut",
      description: "Uniquement les notes ayant ce statut.",
    },
    search: {
      label: "Recherche",
      description: "Numéro, intitulé ou salarié.",
      placeholder: "Rechercher un numéro, un intitulé ou un salarié",
    },
    page: {
      label: "Page",
      description: "Page de la liste.",
    },
    pageSize: {
      label: "Par page",
      description: "Notes par page.",
    },
  },
  response: {
    openAmount: "Reste à rembourser",
    id: "ID",
    count: "Notes",
    currentPage: "Page",
    pageSizeApplied: "Par page",
    pageCount: "Pages",
    selectedCompanyId: "Entreprise",
    canCreate: "Peut créer une note de frais",
    canRecordBills: "Peut enregistrer des factures fournisseurs",
    canManageEmployees: "Peut gérer les salariés",
    canWrite: "Peut modifier",
    reportNumber: "Numéro",
    title: "Intitulé",
    employeeName: "Salarié",
    status: "Statut",
    currency: "Devise",
    total: "Total",
    taxAmount: "TVA",
    netAmount: "HT",
    reimbursableTotal: "À rembourser",
    companyPaidTotal: "Payé par l'entreprise",
    firstExpenseDate: "Date",
    lineCount: "Lignes",
    submittedAt: "Soumise le",
    approvedAt: "Validée le",
    refusedReason: "Motif du refus",
    journalEntryNumber: "Écriture comptable",
    postedAt: "Comptabilisée le",
    paymentJournalEntryNumber: "Écriture de règlement",
    paidAt: "Remboursée le",
    createdAt: "Créée le",
    receiptCount: "Justificatifs",
    receiptsRequired: "Justificatifs obligatoires",
    lines: "Lignes de dépense",
    report: "Note de frais",
    canEdit: "Peut modifier",
    canSubmit: "Peut soumettre",
    canDecide: "Peut décider",
    canPost: "Peut comptabiliser",
    canReimburse: "Peut rembourser",
    canCancel: "Peut annuler",
  },
  create: {
    title: "Nouvelle note de frais",
    titleShort: "Nouvelle note",
    description:
      "Créez une note de frais pour vous-même ou, en tant que propriétaire, administrateur ou comptable, pour un salarié.",
    success: {
      title: "Note créée",
      description: "Ajoutez les dépenses et joignez les justificatifs.",
    },
    widget: {
      send: "Envoyer pour validation",
      receiptRequired: "Ajoute une photo ou un PDF du reçu.",
      forWhom: "Qui a payé ?",
      forMe: "Moi",
      receipt: "Justificatif",
      more: "Plus",
      titleHelp: "Indiquez ce que vous avez payé.",
      amountHelp: "Saisissez un montant d’au moins 0,01.",
      taxHelp: "Saisissez un taux de taxe de 0 à 100 %.",
      receiptTooLarge: "Choisissez un fichier plus petit.",
      receiptUnreadable: "Choisissez une photo lisible ou un PDF.",
      savedAmount: "Brouillon de {{amount}} enregistré",
      trip: "Déplacement professionnel",
      saveReceipt: "Enregistrer le justificatif",
      savedForTrip:
        "Le justificatif est rattaché au déplacement. Il sera remboursé avec les indemnités quand vous solderez le déplacement.",
      savedReady:
        "Votre justificatif est joint. Vous pouvez envoyer la note pour validation.",
      savedNeedsAmount:
        "Votre justificatif est joint. Ajoutez le montant avant d’envoyer la note.",
      savedNeedsReceipt: "Joignez le justificatif avant d’envoyer la note.",
      submit: "Enregistrer le brouillon",
      tripTitle: "Ajouter un justificatif au déplacement",
    },
  },
  list: {
    title: "Notes de frais",
    titleShort: "Notes de frais",
    description:
      "Les notes de frais par statut : les vôtres, celles qui attendent votre validation et celles à comptabiliser ou à rembourser.",
    success: {
      title: "Notes chargées",
      description: "Les notes de frais sont affichées.",
    },
  },
  get: {
    title: "Note de frais",
    titleShort: "Note",
    description:
      "Une note de frais avec ses lignes, ses justificatifs, sa validation et ses écritures comptables.",
    success: {
      title: "Note chargée",
      description: "La note de frais est affichée.",
    },
  },
  update: {
    title: "Modifier la note de frais",
    titleShort: "Modifier",
    description:
      "Modifiez l'intitulé ou la devise tant que la note est au brouillon.",
    success: {
      title: "Note enregistrée",
      description: "Les modifications sont enregistrées.",
    },
    widget: {
      submit: "Enregistrer",
    },
  },
  lineAdd: {
    title: "Ajouter une dépense",
    titleShort: "Ajouter une dépense",
    description:
      "Ajoutez un justificatif à la note : date, nature, montant TTC, taux de TVA et qui a payé.",
    success: {
      title: "Dépense ajoutée",
      description: "Les totaux de la note sont mis à jour.",
    },
    widget: {
      submit: "Ajouter la dépense",
    },
  },
  lineRemove: {
    title: "Supprimer la dépense",
    titleShort: "Supprimer",
    description: "Supprimez une ligne d'une note au brouillon ou refusée.",
    success: {
      title: "Dépense supprimée",
      description: "Les totaux de la note sont mis à jour.",
    },
    widget: {
      chooseExpense:
        "Ouvrez la note de frais et choisissez la dépense à supprimer.",
      consequence: "La ligne est supprimée et les totaux sont recalculés.",
      submit: "Supprimer la ligne",
    },
  },
  submit: {
    title: "Soumettre pour validation",
    titleShort: "Soumettre",
    description:
      "Transmettez la note à votre responsable. Les lignes sont verrouillées jusqu'à la validation ou au refus.",
    success: {
      title: "Note soumise",
      description: "Votre note est en attente de validation.",
    },
    widget: {
      consequence:
        "Envoyez la note pour examen. Vous pourrez la modifier si elle vous est renvoyée.",
      submit: "Soumettre",
    },
  },
  approve: {
    title: "Valider la note",
    titleShort: "Valider",
    description:
      "Validez une note soumise. Seuls le responsable du salarié, un propriétaire ou un administrateur le peuvent, jamais le salarié lui-même.",
    success: {
      title: "Note validée",
      description: "La comptabilité peut maintenant la comptabiliser.",
    },
    widget: {
      approvedFor: "Note validée : {{amount}} pour {{name}}.",
      consequence:
        "Les montants sont confirmés. La comptabilité passe ensuite l'écriture.",
      submit: "Valider",
    },
  },
  refuse: {
    title: "Refuser la note",
    titleShort: "Refuser",
    description:
      "Renvoyez une note soumise au salarié avec un motif. Il pourra la corriger et la soumettre à nouveau.",
    success: {
      title: "Note refusée",
      description: "Le salarié voit le motif et peut corriger sa note.",
    },
    widget: {
      consequence: "La note est renvoyée au salarié avec votre motif.",
      submit: "Refuser",
    },
  },
  post: {
    title: "Comptabiliser",
    titleShort: "Comptabiliser",
    description:
      "Passez l'écriture d'une note validée : charges et TVA déductible au débit, salarié et carte de l'entreprise au crédit.",
    success: {
      title: "Note comptabilisée",
      description: "L'écriture comptable est passée.",
    },
    widget: {
      consequence:
        "Une écriture équilibrée est passée. Les lignes avancées par le salarié deviennent une dette envers lui.",
      companyPaidHint:
        "Certaines lignes ont été payées par l'entreprise. Choisissez le compte de carte, de banque ou de caisse.",
      submit: "Comptabiliser",
    },
  },
  reimburse: {
    title: "Rembourser le salarié",
    titleShort: "Rembourser",
    description:
      "Remboursez le salarié : la dette envers lui est soldée par la banque.",
    success: {
      title: "Salarié remboursé",
      description: "La note est clôturée.",
    },
    widget: {
      consequence:
        "Passe l'écriture dette salarié / banque pour le montant à rembourser et clôture la note.",
      submit: "Rembourser",
    },
  },
  cancel: {
    title: "Annuler la note",
    titleShort: "Annuler",
    description:
      "Annulez une note pas encore comptabilisée. Une note comptabilisée se corrige par une écriture d'extourne.",
    success: {
      title: "Note annulée",
      description: "La note reste dans la liste avec le statut annulée.",
    },
    widget: {
      consequence: "La note est clôturée et rien n'est comptabilisé.",
      submit: "Annuler la note",
    },
  },
  repayment: {
    mark: "Marquer comme payé",
    explain:
      "Marque le montant une fois le paiement effectué. La date sera enregistrée. Tu peux ensuite saisir le paiement dans les comptes.",
    marked: "Marqué comme payé",
    markedDescription: "Le paiement a été noté.",
    markedAmount: "Le paiement de {{amount}} à {{name}} a été noté.",
    changed:
      "Le montant à rembourser a changé. Rouvre la liste pour vérifier le nouveau montant.",
    book: "Inscrire le paiement dans les comptes",
  },
  widget: {
    unnamedApprover:
      "Une personne habilitée peut vérifier cette dépense. Demande à ton entreprise qui valide les frais.",
    approvers: "Qui peut valider cette note ?",
    approverNames: "Peuvent valider cette note : {{names}}.",
    noApprover:
      "Personne d’autre ne peut encore valider cette note. Demandez à votre entreprise d’autoriser une autre personne.",
    manageApprovers: "Gérer les accès de l’entreprise",
    approvalQueue:
      "Cette liste affiche les notes que vous pouvez valider. Retrouvez les vôtres dans « {{mine}} ».",
    back: "Retour",
    loading: "Chargement des notes de frais…",
    retry: "Réessayer",
    noCompany: "Créez ou rejoignez d'abord une entreprise.",
    newReport: "Nouvelle note",
    allReports: "Toutes les notes",
    openReport: "Ouvrir la note",
    empty: "Aucune note de frais pour l'instant.",
    reimbursementTitle: "Remboursement des frais des salariés",
    useBillsHint:
      "Saisissez les justificatifs et factures de vos achats professionnels dans Factures fournisseurs.",
    addEmployeeHint:
      "Ajoutez un salarié actif avant de saisir une note de frais.",
    linkEmployeeHint:
      "Demandez à votre administrateur de rattacher votre compte à un salarié actif pour pouvoir déposer une note de frais.",
    recordBill: "Saisir une facture fournisseur",
    openEmployees: "Voir les salariés",
    emptyHint: "Créez une note, ajoutez les justificatifs et soumettez-la.",
    nothingToApprove: "Rien n'attend votre validation.",
    nothingToPost: "Aucune note validée à comptabiliser.",
    nothingToReimburse: "Aucun remboursement en attente.",
    select: "Ouvrir la note",
    edit: "Modifier",
    addLine: "Ajouter une dépense",
    removeLine: "Supprimer",
    submit: "Soumettre",
    approve: "Valider",
    refuse: "Refuser",
    post: "Comptabiliser",
    reimburse: "Rembourser",
    cancel: "Annuler la note",
    openJournal: "Écriture comptable",
    openPayment: "Écriture de règlement",
    openEmployee: "Salarié",
    details: "Note",
    amounts: "Montants",
    accounting: "Comptabilité",
    noLines: "Aucune dépense pour l'instant. Ajoutez le premier justificatif.",
    noValue: "Non renseigné",
    colDate: "Date",
    colDescription: "Description",
    colAccount: "Compte",
    colPaidBy: "Payé par",
    colTax: "TVA",
    colAmount: "Montant",
    refusedTitle: "Refusée",
    receiptsMissing: "Joignez au moins un justificatif avant de soumettre.",
    blocked: "Cette étape n'est pas possible pour cette note pour le moment.",
  },
  errors: {
    validation: {
      title: "Vérifiez la saisie",
      description: "Certains champs sont manquants ou invalides.",
    },
    network: {
      title: "Problème de connexion",
      description: "Impossible de joindre le serveur. Réessayez.",
    },
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour accéder aux notes de frais.",
    },
    forbidden: {
      title: "Action non autorisée",
      description: "Votre rôle dans l'entreprise ne le permet pas.",
    },
    notFound: {
      title: "Introuvable",
      description:
        "Cette note de frais n'existe pas ou vous n'avez pas accès à celle-ci.",
    },
    server: {
      title: "Erreur serveur",
      description: "Un problème est survenu de notre côté. Réessayez.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Une erreur inattendue s'est produite. Réessayez.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Enregistrez ou annulez d'abord vos modifications.",
    },
    conflict: {
      title: "Impossible pour le moment",
      description:
        "La note a été modifiée entre-temps. Rechargez la page et réessayez.",
    },
    notSelfService: "Vous ne pouvez gérer que vos propres notes de frais.",
    selfApproval:
      "Vous ne pouvez pas valider ni refuser votre propre note de frais.",
    notApprover:
      "Seuls le responsable du salarié, un propriétaire ou un administrateur peuvent statuer sur cette note.",
    notFinance:
      "Seuls un propriétaire, un administrateur ou un comptable peuvent effectuer cette action.",
    wrongStatus:
      "La note a le statut {{status}}. Cette étape n'est pas possible pour le moment.",
    notEditable:
      "Les lignes ne sont modifiables que si la note est au brouillon ou refusée.",
    noLines: "Ajoutez d'abord au moins une dépense.",
    receiptMissing: "Joignez au moins un justificatif avant de soumettre.",
    refuseReason: "Indiquez le motif du refus.",
    noEmployee:
      "Choisissez le salarié qui a payé. Pour vos propres frais, un administrateur doit relier votre compte à votre fiche dans Salariés.",
    employeeInvalid:
      "Cette personne ne fait pas partie des salariés de l'entreprise.",
    accountInvalid: "Choisissez un compte de charge actif de cette entreprise.",
    dimensionInvalid: "Choisissez un axe analytique actif de cette entreprise.",
    projectInvalid: "Choisissez un projet de cette entreprise.",
    lineNotFound: "Cette ligne ne figure pas sur la note.",
    companyPaidAccountRequired:
      "Certaines lignes ont été payées par l'entreprise. Choisissez le compte de carte, de banque ou de caisse utilisé.",
    companyPaidAccountInvalid:
      "Choisissez un compte de banque, de caisse ou de dette à court terme de cette entreprise.",
    employeePayableMissing:
      "Aucun compte pour les dettes envers les salariés. Créez un compte de passif avec le sous-type « Notes de frais à rembourser aux salariés » (EMPLOYEE_PAYABLE) ou attribuez-le à un compte existant.",
    postingReversed:
      "L'écriture de cette note de frais a été extournée. Comptabilisez-la à nouveau avant de la payer.",
    paidBeforePosting:
      "La date de paiement précède la date de comptabilisation du {{date}}. Choisissez le {{date}} ou une date ultérieure.",
    periodClosed:
      "Aucune période comptable ouverte au {{date}}. Ouvrez la période ou choisissez une autre date.",
    posting:
      "L'écriture comptable n'a pas pu être passée. Vérifiez les comptes et, pour une devise étrangère, le taux de change.",
    nothingToReimburse:
      "Rien à rembourser : l'entreprise a réglé toutes les lignes.",
    bankAccountInvalid:
      "Choisissez un compte de banque ou de caisse actif de cette entreprise.",
    tripCurrency:
      "Les justificatifs de ce déplacement sont en {{currency}}. Saisissez le montant débité en {{currency}}.",
  },
  trip: {
    belongs: "Justificatifs du déplacement à {{destination}}",
    sentTogether:
      "Ils attendent ici que le déplacement soit soldé. Les indemnités s’ajoutent alors et tout part ensemble.",
    open: "Ouvrir le déplacement",
    back: "Retour au déplacement",
    perDiem: "Indemnités journalières du déplacement",
    mileage: "Indemnités kilométriques du véhicule personnel",
  },
};
