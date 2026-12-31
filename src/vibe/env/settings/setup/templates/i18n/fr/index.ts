import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  step: {
    title: "Que voulez-vous faire tourner ?",
    body: "Prenez ce qui convient le mieux, ou plusieurs choix. Vous pourrez tout changer à l'étape suivante.",
    search:
      "Dites-le avec vos mots, par exemple : une boulangerie avec deux boutiques",
    noMatch: "Rien ne correspond. Voici tout :",
    firstDayLabel: "Le premier jour :",
    picked: "Active : {{names}}",
    pickedNothing: "N'active rien. Vous choisissez à l'étape suivante.",
    needs: "{{name}} s'ajoute, car {{by}} en a besoin.",
    continueLabel: "Continuer",
    self: "Choisir les modules moi-même",
  },
  privateAi: {
    name: "IA privée",
    sentence: "Votre équipe a son propre chat IA, sur votre serveur.",
    firstDay: "Posez des questions sur vos propres fichiers.",
    words: "chat, chatgpt, assistant, équipe, fichiers, privé, ia",
  },
  freelancer: {
    name: "Indépendant",
    sentence:
      "Vous travaillez pour des clients et gérez vous-même la paperasse.",
    firstDay: "Écrivez votre première facture.",
    words:
      "indépendant, freelance, facture, factures, clients, designer, photographe, rédacteur, coach, traducteur, auto-entrepreneur",
  },
  shop: {
    name: "Boutique ou café",
    sentence: "Vous vendez au comptoir.",
    firstDay: "Ajoutez un article, ouvrez la caisse, vendez-le.",
    words:
      "boutique, magasin, boulangerie, café, restaurant, bar, kiosque, caisse, comptoir, stock, coiffeur",
  },
  wholeCompany: {
    name: "Toute l'entreprise",
    sentence:
      "Ventes, achats, stock, projets, personnel et comptabilité au même endroit.",
    firstDay: "Écrivez une facture et retrouvez-la dans vos comptes.",
    words:
      "entreprise, société, erp, tout, comptabilité, personnel, salariés, entrepôt",
  },
  developer: {
    name: "Développeur",
    sentence: "Vous créez votre propre app. Seule l'IA est activée.",
    firstDay: "Faites créer un outil : il devient page, commande et API.",
    words:
      "développeur, code, programmer, app, api, logiciel, créer, framework",
  },
  empty: {
    name: "Vide",
    sentence: "Vous savez ce que vous voulez. Tout est désactivé.",
    firstDay: "Activez le premier module.",
    words: "vide, rien, propre, minimal, zéro",
  },
};
