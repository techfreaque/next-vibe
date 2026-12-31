import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Comptabilité et gestion d’entreprise avec {{appName}}",
    category: "Logiciel de gestion",
    description:
      "Factures, achats, rapprochement bancaire, comptabilité, TVA, CRM, caisse, stock, projets et personnel : la suite next-vibe, sur votre propre serveur.",
  },
  hero: {
    label: "Comptabilité et gestion d’entreprise",
    title: "Vos soirées valent mieux que ça",
    subtitle:
      "Vous avez fermé boutique. Il reste pourtant à envoyer les factures, trier celles des fournisseurs, pointer les paiements et préparer les chiffres pour la TVA.",
    demo: "Visiter l’entreprise exemple",
    start: "Voir comment démarrer",
  },
  launcher: {
    hint: "Touchez une appli pour y aller",
  },
  workflow: {
    title: "De la vente aux comptes",
    intro:
      "Toutes les applis du lanceur ci-dessus, classées selon le travail qu’elles font. Les exemples reprennent les vrais écrans avec les données d’un atelier de meubles fictif.",
    sample: "Données fictives · Lecture seule",
  },
  features: {
    contracts: {
      title: "Repérez les préavis à temps",
      subline:
        "Retrouvez les contrats clients et fournisseurs, leur échéance, leur préavis et leur coût mensuel.",
      body: "Ouvrez un contrat depuis la liste quand il faut le renouveler ou le résilier.",
      cta: "Voir les contrats",
    },
    payroll: {
      title: "Voyez les salaires restant à payer",
      subline:
        "Les relevés de paie importés indiquent le montant net et le solde restant.",
      body: "Vérifiez chaque relevé et enregistrez les règlements au fur et à mesure.",
      cta: "Voir les relevés de paie",
    },
    invoices: {
      title: "Repérez les factures à encaisser",
      subline:
        "Établissez vos factures et voyez quels clients ont encore un solde à régler.",
      body: "Transformez un devis en facture, puis enregistrez les règlements au fil de l’eau. La liste indique l’échéance et le montant restant à encaisser.",
      cta: "Voir les factures à encaisser",
    },
    bills: {
      title: "Gardez les échéances en vue",
      subline:
        "Retrouvez les factures fournisseurs, les dates de paiement et les soldes sur un seul écran.",
      body: "Saisissez la facture et validez-la avant de la comptabiliser. Avant un virement, vérifiez le montant exact qu’il reste à payer.",
      cta: "Vérifier les soldes fournisseurs",
    },
    bank: {
      title: "Pointez les paiements sans chercher",
      subline:
        "Associez les mouvements bancaires aux factures clients et fournisseurs.",
      body: "Importez un relevé ou récupérez les opérations d’une banque compatible. Vérifiez les pièces proposées avant de valider le rapprochement.",
      cta: "Examiner les opérations fictives",
    },
    reports: {
      title: "Voyez ce que vous gagnez",
      subline:
        "Retrouvez vos produits, vos charges et votre résultat sur la période choisie.",
      body: "Les rapports reprennent les écritures déjà comptabilisées. Au moment de clôturer le mois, consultez le bilan ou le relevé de TVA.",
      cta: "Consulter le compte de résultat",
    },
    crm: {
      title: "Relancez au bon moment",
      subline:
        "Suivez les ventes en cours et les dates auxquelles reprendre contact.",
      body: "Notez ce que souhaite chaque client et faites avancer la vente d’une étape à l’autre. Créez le devis directement depuis l’opportunité quand le client est prêt.",
      cta: "Examiner les ventes en cours",
    },
    pos: {
      title: "Retrouvez chaque vente en caisse",
      subline:
        "Ajoutez vos articles, encaissez et consultez les ventes déjà terminées.",
      body: "Ouvrez une session de caisse et saisissez les articles vendus. Après l’encaissement, retrouvez la vente dans l’historique à partir du numéro de ticket.",
      cta: "Voir les ventes encaissées",
    },
    projects: {
      title: "Voyez où passent les heures",
      subline:
        "Chaque tâche indique qui s’en occupe, l’échéance et les heures saisies par rapport au prévu.",
      body: "Organisez le travail sur un tableau de tâches et saisissez le temps au fil de l’eau. Une fois le chantier terminé, facturez les heures directement depuis le projet.",
      cta: "Voir la liste des tâches",
    },
    employees: {
      title: "Toute l’équipe sur une liste",
      subline:
        "Poste, service et type de contrat de chaque personne qui travaille pour vous.",
      body: "Ajoutez vos salariés, rangez-les par service et validez les demandes de congés. Seuls ceux qui en ont besoin reçoivent un accès.",
      cta: "Voir la liste de l’équipe",
    },
    salesOrders: {
      title: "Vendu, mais pas encore facturé ?",
      subline:
        "Chaque commande affiche sa date de livraison et indique si elle est facturée.",
      body: "Transformez un devis accepté en commande, livrez et facturez ce qui est parti. Aucune livraison ne reste sans facture.",
      cta: "Voir les commandes en cours",
    },
    contacts: {
      title: "Chaque client et fournisseur, une seule fois",
      subline:
        "Une liste avec adresse, numéro de TVA, délai de paiement et coordonnées bancaires.",
      body: "Clients et fournisseurs partagent la même liste : factures de vente et d’achat reprennent toujours les mêmes données. Un filtre n’affiche qu’un côté.",
      cta: "Parcourir les contacts",
    },
    purchasing: {
      title: "Commandez et suivez les livraisons",
      subline:
        "Chaque bon de commande indique le fournisseur, le montant et la date d’arrivée.",
      body: "Envoyez la commande, enregistrez la réception et rattachez la facture du fournisseur. Vous voyez d’un coup d’œil ce qui est encore en route.",
      cta: "Voir les bons de commande",
    },
    expenses: {
      title: "Les justificatifs entrent, l’argent revient",
      subline:
        "L’équipe remet ses justificatifs, vous validez, la compta et le remboursement suivent.",
      body: "Un salarié regroupe ses justificatifs dans une note de frais. Vous la validez ou la refusez, la comptabilisez et la marquez remboursée.",
      cta: "Voir les notes de frais",
    },
    tax: {
      title: "La déclaration de TVA, déjà calculée",
      subline:
        "TVA collectée, TVA déductible et montant dû, à partir de vos écritures.",
      body: "Choisissez la période, les chiffres sont là. Les pays dotés d’un profil intégré ont le formulaire officiel, les autres un récapitulatif clair par taux.",
      cta: "Vérifier les chiffres de TVA",
    },
    products: {
      title: "Une seule liste de prix",
      subline:
        "Produits, prestations et prix, identiques sur les factures et en caisse.",
      body: "Fixez le prix une fois et il apparaît sur le devis, la facture et au comptoir. Les prestations comme le montage se facturent à l’heure.",
      cta: "Voir les produits",
    },
    inventory: {
      title: "Vérifiez le stock avant de promettre",
      subline:
        "En stock, réservé, commandé et disponible pour chaque article, avec alerte de stock bas.",
      body: "Le stock bouge à chaque réception, vente ou transfert. Les articles sous leur seuil de réapprovisionnement ressortent tout de suite.",
      cta: "Voir les niveaux de stock",
    },
    documents: {
      title: "Chaque pièce à côté de son dossier",
      subline:
        "Commandes signées, bons de livraison et factures fournisseurs, classés avec le bon enregistrement.",
      body: "Joignez un fichier à une commande, une facture ou un contact et retrouvez-le dans une seule liste. Quand l’expert-comptable demande une pièce, filtrez par type.",
      cta: "Voir la liste des fichiers",
    },
    notifications: {
      title: "Un rappel avant l’échéance",
      subline:
        "Une alerte avant la fin d’un contrat client ou le début du préavis.",
      body: "Les notifications regroupent ce qui demande votre attention, les non lues en haut. Vous décidez à temps, pas après coup.",
      cta: "Voir les notifications",
    },
    newsletter: {
      title: "Qui reçoit votre newsletter ?",
      subline:
        "Retrouvez les personnes abonnées à la newsletter de votre entreprise.",
      body: "Avant de préparer une campagne, vérifiez le nombre de destinataires et leur langue.",
      cta: "Voir la liste des destinataires",
    },
    support: {
      title: "De l’aide quand ça coince",
      subline:
        "Posez votre question à notre équipe et suivez le ticket jusqu’à la solution.",
      body: "Chaque question devient un ticket avec tout son historique. Vous voyez tout de suite quand une réponse vous attend.",
      cta: "Voir la liste des tickets",
    },
    settings: {
      title: "Les infos de votre entreprise, au même endroit",
      subline:
        "Nom, numéro de TVA, pays, devise et coordonnées utilisés par vos documents.",
      body: "Renseignez le profil une fois et chaque facture et rapport s’en sert. Les membres de l’équipe et les champs personnalisés sont dans la même appli.",
      cta: "Voir le profil de l’entreprise",
    },
    chat: {
      title: "Demandez au lieu de cliquer",
      subline:
        "Posez votre question avec vos mots, l’IA lance le bon outil pour vous.",
      body: "Ici, quelqu’un demande quelles factures sont encore impayées et reçoit la vraie liste des factures. Choisissez des modèles grand public, ouverts ou non censurés, avec les limites que vous voulez.",
      cta: "Voir le chat",
    },
  },
  groups: {
    sell: {
      label: "Vente",
      title: "Décrochez le chantier, encaissez",
      intro:
        "Suivez chaque affaire, gardez tous vos clients dans une seule liste de contacts et transformez les commandes livrées en factures.",
    },
    buy: {
      label: "Achats",
      title: "Commander, réceptionner, payer",
      intro:
        "Envoyez vos commandes aux fournisseurs, enregistrez leurs factures et remboursez les notes de frais de l’équipe.",
    },
    books: {
      label: "Trésorerie et compta",
      title: "Des chiffres prêts pour les impôts",
      intro:
        "Rapprochez les paiements bancaires des factures, lisez votre compte de résultat et vérifiez la TVA à partir des mêmes écritures.",
    },
    shop: {
      label: "Boutique et stock",
      title: "Une caisse et un stock qui tombent juste",
      intro:
        "Encaissez au comptoir, gardez une seule liste de produits pour la boutique et les factures, et voyez ce qui reste en réserve.",
    },
    team: {
      label: "Équipe et projets",
      title: "Planifiez, tenez l’équipe informée",
      intro:
        "Tâches et heures par projet, fiches du personnel avec congés, tous les documents joints et les demandes clients en attente.",
    },
    workspace: {
      label: "Toujours sous la main",
      title: "Chat et réglages inclus",
      intro:
        "Interrogez un modèle d’IA quand vous bloquez, et gérez profil, connexion et facturation au même endroit.",
    },
  },
  coverage: {
    title: "Disponibilité selon le pays",
    tax: {
      title: "Profils fiscaux locaux",
      body: "Des profils prévoient les règles de TVA et les modèles de rapports de ces pays : {{countries}}. Un profil général s’applique ailleurs.",
    },
    einvoice: {
      title: "Factures électroniques",
      body: "Exportez vos fichiers XML au format Peppol ou XRechnung. L’envoi Peppol peut être testé en local. Pour envoyer une vraie facture sur le réseau Peppol, il faut un prestataire actif.",
    },
    banks: {
      title: "Connexions bancaires",
      body: "Enable Banking affiche les banques disponibles selon le pays et le type de compte. Consultez le menu de connexion pour votre compte professionnel ou personnel. Si votre banque n’y figure pas, importez un relevé.",
    },
  },
  start: {
    title: "Installez la suite pour votre entreprise",
    intro:
      "La suite de gestion s’installe sur votre serveur. Si vous voulez aussi le chat et les outils d’IA d’unbottled.ai, ils ont leurs propres offres de crédits.",
    selfHostTitle: "Le logiciel sur votre serveur",
    selfHostBody:
      "L’installation sur votre serveur est sans frais de licence. L’hébergement et les services externes peuvent entraîner des frais distincts.",
    selfHostCta: "Voir le guide d’installation",
    plansTitle: "Offres d’IA facultatives",
    plansBody:
      "L’offre d’IA {{plan}} coûte {{price}} par mois. La page des tarifs indique les crédits inclus et les options de facturation.",
    plansCta: "Comparer les offres d’IA",
  },
  help: {
    title: "Une question sur l’installation ?",
    body: "Indiquez le pays où vous exercez et les factures, relevés bancaires ou rapports dont vous avez besoin.",
  },
  sample: {
    account: "Compte professionnel",
    sales: "Vente de meubles",
    materials: "Matériaux et fournitures",
    stage: "Devis envoyé",
    opportunity: "Mobilier de salle à manger",
    terminal: "Caisse du magasin",
    project: "Showroom Casa Riva",
    taskTable: "Fabriquer la table en chêne",
    taskDelivery: "Livrer et monter",
    carpenter: "Menuisier",
    shopAssistant: "Vendeuse",
    workshop: "Atelier",
    shop: "Boutique",
    expenseTrip: "Salon du bois, train et hôtel",
    expenseSupplies: "Colle et papier de verre",
    productTable: "Table de salle à manger en chêne",
    productBench: "Banc en chêne",
    unitPiece: "pièce",
    unitHour: "heure",
    stockBoards: "Planches de chêne, 27 mm",
    warehouse: "Réserve de l’atelier",
    documentSigned: "Signé par le client",
    documentDelivery: "Bon de livraison joint",
    notifyEndingTitle: "Le contrat de service Casa Riva se termine bientôt",
    notifyEndingBody:
      "Il prend fin le 31 janvier. Renouvelez-le ou laissez-le expirer.",
    notifyNoticeTitle: "Le préavis pour Atelier Nora commence",
    notifyNoticeBody:
      "Résiliez avant le 15 janvier si vous ne voulez pas le reconduire.",
    ticketTitle: "Comment ajouter un deuxième entrepôt ?",
    ticketReply:
      "Ouvrez Inventaire, puis Paramètres et Entrepôts, et ajoutez-y le nouveau.",
    chatQuestion: "Quelles factures clients sont encore impayées ?",
  },
};
