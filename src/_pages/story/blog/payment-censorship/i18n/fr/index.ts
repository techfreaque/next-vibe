import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Censure par le paiement : ils ont coupé, on n'a pas plié",
    description:
      "Notre processeur de cartes a classé une IA de libre expression en contenu adulte. On a refusé de brider nos modèles. Les cartes sont revenues en environ {{hours}} h.",
    category: "Coulisses",
    imageAlt:
      "Censure par le paiement : comment {{appName}} a gardé ses modèles non censurés après la coupure de ses paiements par carte",
    keywords:
      "censure par le paiement, censure financière, censure des processeurs de paiement, déplateformisation, IA libre expression, IA non censurée, paiements crypto, {{appName}}",
  },
  hero: {
    backToBlog: "Retour au blog",
    category: "Coulisses",
    readTime: "5 min de lecture",
    title: "Pas besoin de loi. Ils ont juste coupé nos cartes.",
    subtitle:
      "Notre processeur de cartes a décidé qu'une IA de libre expression, c'est du contenu adulte. On a refusé de brider nos modèles pour récupérer le bouton de paiement. Environ {{hours}} heures plus tard, les cartes passaient de nouveau.",
  },
  intro: {
    lead: "Le soir du 27 novembre, notre processeur de cartes a coupé tous les paiements par carte vers unbottled.ai. Pas de juge. Pas de loi. Aucun avertissement auquel répondre. Juste une étiquette : contenu adulte. Environ {{hours}} heures plus tard, les cartes fonctionnaient de nouveau. Sans toucher à un seul modèle.",
    p2: "Ce n'est pas une complainte. C'est un avertissement. Si vous construisez quoi que ce soit qui permet à des adultes de penser, d'écrire ou de poser des questions sans chaperon, ça vous arrivera aussi.",
  },
  verdict: {
    title: "Contenu adulte, parce qu'elle ne refuse pas",
    p1: "unbottled.ai est une plateforme d'IA généraliste. Chat, images, vidéo, musique, voix, une API. Des modèles grand public à côté de modèles non censurés. Les adultes choisissent eux-mêmes leur niveau de filtrage, et les modèles non censurés sont derrière une confirmation unique +18. Voilà tout notre crime.",
    p2: "D'après ce qu'on comprend, ce qui nous a valu ce signalement, ce n'est pas ce qu'on publie. C'est ce que notre IA refuse de refuser. Un modèle qui répond à une question difficile au lieu de vous faire la morale finit, aux yeux de l'industrie du paiement, dans le même sac que le porno. Prenez le temps de digérer ça.",
    callout:
      "Un chatbot qui vous répond, c'est désormais du contenu adulte. Ce n'est pas une règle de sécurité. C'est une règle sur la parole.",
  },
  killswitch: {
    title: "La censure par les circuits de paiement",
    p1: "Voilà comment fonctionne la censure en ligne aujourd'hui. Personne n'interdit votre site. Personne ne vous traîne devant un tribunal. Personne n'a à défendre sa décision en public. Une entreprise de paiement appuie sur un bouton, et vos utilisateurs ne peuvent plus vous payer. Vous pouvez continuer à publier. Vous ne pouvez juste plus survivre.",
    p2: "Ils n'ont pas besoin de loi. Ils ont l'interrupteur. Une poignée de géants du paiement se tiennent entre chaque adulte et chaque produit qu'il veut acheter, et ils décident quelles idées ont le droit de gagner de l'argent. Pas de vote. Pas de recours digne de ce nom. Aucune transparence. Juste un code de catégorie.",
    p3: "C'est mon opinion, et depuis le 27 novembre, c'est aussi mon vécu. Les processeurs de paiement sont les vrais modérateurs de contenu d'internet. Ils n'ont simplement jamais à appeler ça de la modération.",
  },
  offer: {
    title: "Le marché sur la table",
    p1: "Le soir même, notre agent IA d'exploitation a chargé un agent de recherche de lire les règles publiées de 26 prestataires de paiement. Le constat était brutal. La plupart des processeurs grand public nous accepteraient si on supprimait nos modèles d'images explicites et qu'on réécrivait nos pages pour paraître inoffensifs. Certains bannissent purement et simplement les compagnons IA. L'un d'eux interdit le mot « non censuré » dans votre marketing.",
    p2: "Non censuré, ce n'est pas notre marketing. C'est le produit. Le choix tenait donc en une ligne : brider unbottled pour récupérer le bouton de paiement, ou trouver un processeur qui nous accepte tels que nous sommes.",
    p3: "On a choisi la deuxième option. Personne n'a supprimé de modèle, ajouté de couche de refus ni adouci une seule phrase. On est passés à un nouveau processeur qui nous accepte tels que nous sommes, et on garde des solutions de secours prêtes pour qu'aucune entreprise ne puisse plus jamais nous faire ça seule.",
  },
  timeline: {
    title: "Une nuit, du début à la fin",
    intro:
      "Heures en UTC, tirées de notre journal d'exploitation. Les agents IA ont assuré l'équipe de nuit.",
    pause: {
      time: "27 nov., {{firstRefusalTime}}",
      title: "Cartes coupées",
      body: "Les paiements par carte échouent au niveau du compte. Notre agent IA d'exploitation ouvre un incident et lance trois agents : trouver un nouveau processeur, garder la crypto ouverte, rédiger le recours.",
    },
    fallback: {
      time: "27 nov., 21:02",
      title: "La crypto prend le relais",
      body: "Le paiement passe en priorité à la crypto et explique pourquoi, dans chaque langue. La crypto n'est jamais passée par le processeur de cartes, elle ne s'est donc pas arrêtée une seconde.",
    },
    move: {
      time: "27 nov., 21:24",
      title: "Une porte de sortie pour les abonnés",
      body: "Un transfert en un clic pour les abonnés existants : même formule, chaque jour payé conservé, rien facturé deux fois.",
    },
    sandbox: {
      time: "27 nov., 22:52",
      title: "Le nouveau processeur fonctionne",
      body: "Une formule de test et un pack de crédits de test payés de bout en bout. Chaque événement de paiement rejoué deux fois, crédits accordés une seule fois.",
    },
    live: {
      time: "28 nov., {{restoredTime}}",
      title: "Les cartes sont de retour",
      body: "En production sur les deux serveurs. Environ {{hours}} heures après qu'on nous a coupé le courant.",
    },
  },
  stats: {
    title: "Ce que leur interrupteur leur a rapporté",
    intro: "Rien de ce qu'ils voulaient.",
    items: {
      hours: {
        value: "≈{{hours}} h",
        label: "entre la coupure et le retour des cartes",
      },
      models: { value: "0", label: "modèle supprimé ou édulcoré" },
      move: {
        value: "1 clic",
        label: "pour que les abonnés transfèrent leur formule",
      },
      credits: {
        value: "Quelques secondes",
        label: "entre le paiement et les crédits sur votre compte",
      },
    },
  },
  refuse: {
    title: "Non censuré, ça reste non censuré",
    p1: "Non censuré, sur unbottled, ça veut dire qu'on n'ajoute aucun filtre de contenu ni aucune couche de refus de notre cru. Ça n'a pas changé pour un bouton de paiement, et ça ne changera pas pour le prochain. Une plateforme qui lâche ses principes dès que son argent est menacé n'a jamais eu de principes. Elle avait une stratégie tarifaire.",
    p2Before: "Abonné par carte avant le 28 novembre ? Votre",
    subscriptionLink: "page d'abonnement",
    p2After: "propose le transfert en un clic. Vos jours payés vous suivent.",
    p3Before:
      "Envie de voir ce qu'ils voulaient faire disparaître ? Commencez par",
    uncensoredLink: "les modèles non censurés",
    p3After: ". Posez la question que les autres chatbots esquivent.",
  },
  cta: {
    title: "Ça, ils ne peuvent pas le couper.",
    subtitle:
      "Carte ou crypto, crédits en quelques secondes. Modèles non censurés et grand public côte à côte. Votre filtre, votre choix.",
    chat: "Posez une vraie question",
    plans: "Choisir une formule",
  },
};
