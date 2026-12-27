import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Modules",
  change: "Modifier le module",
  description: "Choisissez les modules disponibles dans cette installation.",
  loading: "Chargement des modules…",
  enabled: "Activé",
  disabled: "Désactivé",
  locked: "Tous les modules sont disponibles dans cette installation.",
  requiredBy: "Utilisé par {{names}}.",
  requires: "Nécessite {{names}}.",
  background:
    "Les paiements, les écritures automatiques et les tâches obligatoires se poursuivent en arrière-plan.",
  changeOn: "Cette action active aussi les modules suivants : {{names}}.",
  changeOff: "Cette action désactive aussi les modules suivants : {{names}}.",
  apply: "Appliquer la modification",
  cancel: "Annuler",
  reviewFirst: "Vérifiez les modules concernés et confirmez la modification.",
  changed: "Les paramètres ont changé. Vérifiez-les et réessayez.",
  unavailable: "Les paramètres des modules sont indisponibles.",
  denied:
    "Le module {{module}} est désactivé. Un administrateur peut le réactiver dans Paramètres > Modules.",
  preview: "Vérifier la modification",
  modules: {
    invoicing: {
      name: "Clients et factures",
      description:
        "Gérez les fiches clients, envoyez vos factures et suivez les impayés.",
    },
    purchasing: {
      name: "Achats et dépenses",
      description:
        "Créez des bons de commande, saisissez les factures fournisseurs et suivez les dépenses.",
    },
    accounting: {
      name: "Comptabilité et fiscalité",
      description:
        "Tenez vos comptes, examinez les états financiers et préparez vos déclarations fiscales.",
    },
    bank: {
      name: "Banque",
      description:
        "Importez des opérations, rapprochez vos comptes bancaires et tenez la caisse.",
    },
    stock: {
      name: "Stocks et produits",
      description:
        "Organisez les produits, surveillez les stocks et enregistrez leurs mouvements.",
    },
    pointOfSale: {
      name: "Point de vente",
      description:
        "Encaissez les paiements et enregistrez les ventes en caisse.",
    },
    projects: {
      name: "Projets",
      description:
        "Planifiez vos projets, attribuez les tâches et suivez le temps passé.",
    },
    people: {
      name: "Personnel",
      description:
        "Gérez les dossiers du personnel, les absences et les horaires.",
    },
    assets: {
      name: "Immobilisations",
      description:
        "Tenez votre registre des immobilisations et suivez les amortissements.",
    },
    sales: {
      name: "Ventes et contrats",
      description:
        "Suivez les opportunités commerciales, les contrats clients et les commissions.",
    },
    marketing: {
      name: "Infolettres et prospects",
      description:
        "Gérez vos listes de diffusion, envoyez des infolettres et relancez vos prospects.",
    },
    support: {
      name: "Assistance et messagerie",
      description:
        "Répondez aux demandes d’assistance et gérez les boîtes de réception partagées.",
    },
    documents: {
      name: "Documents",
      description: "Classez et retrouvez les documents de l’entreprise.",
    },
    ai: {
      name: "Chat IA",
      description:
        "Discutez avec l’IA, configurez des assistants et créez des contenus multimédias.",
    },
    reports: {
      name: "Rapports",
      description:
        "Consultez les résultats, les budgets et les tendances financières.",
    },
  },
};
