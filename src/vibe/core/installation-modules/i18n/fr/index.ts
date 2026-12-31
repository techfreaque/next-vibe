import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Modules",
  change: "Modifier le module",
  description: "Choisissez les modules disponibles dans cette installation.",
  loading: "Chargement des modules…",
  enabled: "Activé",
  disabled: "Désactivé",
  locked: "Tous les modules sont disponibles dans cette installation.",
  requiredBy: "Utilisé par {{names}}",
  requires: "Nécessite {{names}}",
  background:
    "Les paiements, les écritures automatiques et les tâches essentielles continuent même si vous désactivez des modules.",
  changeOn: "Cette action active aussi les modules suivants : {{names}}.",
  changeOff: "Cette action désactive aussi les modules suivants : {{names}}.",
  apply: "Appliquer la modification",
  cancel: "Annuler",
  reviewFirst: "Vérifiez les modules concernés et confirmez la modification.",
  changed: "Les paramètres ont changé. Vérifiez-les et réessayez.",
  unavailable: "Les paramètres des modules sont indisponibles.",
  denied:
    "Le module {{module}} est désactivé. Un administrateur peut le réactiver dans Paramètres > Modules.",
  signInRequired: "Connectez-vous pour utiliser cette fonction.",
  preview: "Vérifier la modification",
  back: "Retour",
  continue: "Continuer",
  skip: "Passer pour l’instant",
  retry: "Réessayer",
  modules: {
    website: {
      name: "Site web",
      description:
        "Pages publiques, inscription et utilisation sans compte. Désactivé, toutes les adresses mènent à la connexion et vous créez les utilisateurs.",
    },
    creditSales: {
      name: "Vente de crédits",
      description:
        "Chacun voit les prix et les offres et achète des crédits. Désactivée, chacun utilise les limites que vous fixez et vous en demande plus.",
    },
    invoicing: {
      name: "Clients et factures",
      description:
        "La facturation récurrente et les relances de paiement continuent.",
    },
    purchasing: {
      name: "Achats et dépenses",
      description: "Suivez vos achats, factures fournisseurs et dépenses.",
    },
    accounting: {
      name: "Comptabilité et fiscalité",
      description: "Tenez vos comptes et préparez vos déclarations fiscales.",
    },
    bank: {
      name: "Banque",
      description: "Importez et rapprochez vos opérations bancaires.",
    },
    stock: {
      name: "Stocks et produits",
      description: "Gérez vos produits et suivez vos stocks.",
    },
    pointOfSale: {
      name: "Point de vente",
      description: "Encaissez et enregistrez les ventes en caisse.",
    },
    projects: {
      name: "Projets",
      description: "Planifiez vos projets et suivez le temps passé.",
    },
    people: {
      name: "Personnel",
      description: "Gérez le personnel, les absences et les horaires.",
    },
    assets: {
      name: "Immobilisations",
      description: "Suivez vos immobilisations et leurs amortissements.",
    },
    sales: {
      name: "Ventes et contrats",
      description: "Suivez vos opportunités de vente et vos contrats.",
    },
    marketing: {
      name: "Prospects et parrainage",
      description: "Relancez vos prospects et récompensez le parrainage.",
    },
    newsletter: {
      name: "Newsletter",
      description:
        "Newsletters et séries d'e-mails, avec inscription et désinscription.",
    },
    support: {
      name: "Assistance et messagerie",
      description: "Traitez les demandes d’assistance et le courrier partagé.",
    },
    documents: {
      name: "Documents",
      description: "Classez et retrouvez vos documents professionnels.",
    },
    ai: {
      name: "Chat IA",
      description: "Discutez avec l’IA et créez des médias.",
    },
    reports: {
      name: "Rapports",
      description: "Suivez vos budgets et les résultats de l’entreprise.",
    },
    browser: {
      name: "Contrôle du navigateur",
      description:
        "L'IA ouvre des pages dans un vrai navigateur, clique et remplit des formulaires.",
      danger:
        "Elle agit avec toutes les connexions enregistrées dans ce navigateur. Réservé aux administrateurs.",
    },
    desktop: {
      name: "Contrôle de l'ordinateur",
      description:
        "L'IA voit l'écran de cet ordinateur et utilise sa souris et son clavier.",
      danger:
        "Elle peut tout ouvrir, lire et modifier sur cet ordinateur, qui doit avoir un écran. Réservé aux administrateurs.",
    },
    vibewerkCloud: {
      name: "Vibewerk Cloud",
      description:
        "Commandes et installations de Vibewerk Cloud. Uniquement sur le site Vibewerk.",
    },
  },
};
