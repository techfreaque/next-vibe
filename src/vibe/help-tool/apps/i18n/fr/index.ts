import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Applications",
  description: "Ajoutez les applications utiles et retirez les autres.",
  search: "Une application ou votre métier, par exemple : boulangerie",
  noMatch: "Rien ne correspond à ces mots. Voici tout :",
  setsTitle: "Ensembles prêts",
  setsHelp:
    "Un ensemble coche les applications utiles à votre métier. Vous décidez pour chacune avant tout changement.",
  firstDayLabel: "Le premier jour :",
  onlyYou:
    "Retirer une application la masque pour vous seulement. Ses données restent et vous pouvez la remettre à tout moment.",
  forEveryone:
    "Pour la retirer à tout le monde, ouvrez sa fiche et désactivez-la.",
  open: "Ouvrir",
  add: "Ajouter",
  remove: "Retirer pour moi",
  more: "En savoir plus : {{app}}",
  hidden: "Masquée pour vous",
  off: "Désactivée pour tous",
  contains: "Ce qu'elle contient",
  installation: "Pour toute l'installation",
  switchOff: "Désactiver pour tous",
  switchOffHelp:
    "Plus personne ici ne pourra l'ouvrir. Ses données restent et reviennent dès que vous la réactivez.",
  switchOffAlso: "Seront aussi désactivés : {{names}}",
  switchOnHelp:
    "L'ajouter l'active pour tout le monde ici. Les anciennes données reviennent aussitôt.",
  switchOnAlso: "Activé aussi pour tous : {{names}}",
  belongs:
    "Cette application fait partie de toute installation. Vous pouvez la masquer pour vous.",
  locked:
    "Sur ce serveur, personne ne peut désactiver une application pour tous.",
  marked: "{{count}} sélection(s) : {{names}}",
  markedNone: "Rien de sélectionné.",
  yours: "Déjà ajoutée",
  haveAll: "Vous avez déjà toutes les applications choisies.",
  adds: "{{count}} applications seront ajoutées : {{names}}",
  addsOne: "1 application sera ajoutée : {{name}}",
  addCount: "Ajouter {{count}} applications",
  addOne: "Ajouter 1 application",
  clear: "Tout décocher",
  cancel: "Annuler",
  save: "Enregistrer mes applications",
  error: "Enregistrement impossible. Réessayez.",
  unavailable: "Impossible de charger les applications.",
  retry: "Réessayer",
  step: {
    title: "Que voulez-vous gérer ?",
    body: "Prenez l'ensemble le plus proche, ou plusieurs, puis cochez ou décochez chaque application. Tout se change plus tard dans Paramètres, Applications.",
    next: "Continuer",
    skip: "Passer pour l'instant",
  },
  sets: {
    shop: {
      name: "Boutique ou café",
      sentence: "Vous vendez au comptoir.",
      firstDay: "Ajoutez un article, ouvrez la caisse, vendez-le.",
      words:
        "boutique, magasin, boulangerie, café, restaurant, bar, kiosque, caisse, comptoir, stock, coiffeur",
    },
    freelancer: {
      name: "Indépendant",
      sentence:
        "Vous travaillez pour des clients et gérez vous-même la paperasse.",
      firstDay: "Écrivez votre première facture.",
      words:
        "indépendant, freelance, facture, factures, clients, designer, photographe, rédacteur, coach, traducteur, auto-entrepreneur",
    },
    trades: {
      name: "Artisan et dépannage",
      sentence:
        "Vous faites un devis, travaillez chez le client et envoyez la facture.",
      firstDay: "Rédigez votre premier devis.",
      words:
        "plombier, électricien, menuisier, peintre, maçon, couvreur, garage, mécanicien, réparation, artisan, bâtiment, jardinier",
    },
    agency: {
      name: "Agence",
      sentence: "Une équipe travaille sur des projets et facture ses heures.",
      firstDay: "Créez un projet et saisissez vos premières heures.",
      words:
        "agence, marketing, design, studio, web, conseil, consultants, projets, heures, équipe, architectes, ingénieurs, publicité",
    },
    wholesale: {
      name: "Commerce de gros et en ligne",
      sentence: "Vous achetez, stockez et expédiez des commandes.",
      firstDay: "Saisissez votre première commande.",
      words:
        "grossiste, distributeur, négoce, entrepôt, expédition, boutique en ligne, import, export, fournisseur, commandes, logistique",
    },
    practice: {
      name: "Cabinet",
      sentence:
        "Vous recevez des patients ou des clients, gardez leurs dossiers et facturez.",
      firstDay: "Créez la fiche de votre premier patient ou client.",
      words:
        "médecin, dentiste, cabinet, thérapeute, kiné, psychologue, vétérinaire, avocat, notaire, patients, clinique",
    },
    townHall: {
      name: "Mairie",
      sentence:
        "Les habitants demandent, la mairie répond et classe chaque dossier.",
      firstDay: "Répondez à la première demande.",
      words:
        "mairie, ville, commune, municipalité, habitants, citoyens, administration, collectivité, maire, école",
    },
    club: {
      name: "Association",
      sentence:
        "Vous suivez les adhérents, encaissez les cotisations et donnez des nouvelles.",
      firstDay: "Ajoutez votre premier adhérent.",
      words:
        "association, club, adhérents, membres, cotisations, dons, sport, église, fondation, bénévoles",
    },
    creator: {
      name: "Créateur",
      sentence: "Vous publiez, fidélisez un public et vivez de votre travail.",
      firstDay: "Regardez qui vous lit et écrivez-leur.",
      words:
        "créateur, blogueur, youtube, podcast, influenceur, auteur, newsletter, vidéo, streamer, artiste, musicien, contenu",
    },
    privateAi: {
      name: "IA privée",
      sentence:
        "Un chat IA pour vous et votre équipe, qui connaît vos fichiers.",
      firstDay: "Posez des questions sur vos propres fichiers.",
      words: "chat, chatgpt, assistant, équipe, fichiers, privé, ia",
    },
    developer: {
      name: "Développeur",
      sentence:
        "Vous créez votre propre application et n'avez besoin que de l'IA.",
      firstDay: "Faites créer un outil : il devient page, commande et API.",
      words:
        "développeur, code, programmer, app, api, logiciel, créer, framework",
    },
    wholeCompany: {
      name: "Toute l'entreprise",
      sentence:
        "Ventes, achats, stock, projets, personnel et comptabilité au même endroit.",
      firstDay: "Écrivez une facture et retrouvez-la dans vos comptes.",
      words:
        "entreprise, société, erp, tout, comptabilité, personnel, salariés, entrepôt",
    },
  },
};
