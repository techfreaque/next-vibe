import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Stripe a suspendu nos paiements par carte. Rétablis à 01h19",
    description:
      "Stripe a suspendu nos paiements par carte pour « contenu adulte ». Nos agents IA ont lancé Whop la nuit même, sans retirer un seul modèle. Le journal complet.",
    category: "Coulisses",
    imageAlt:
      "Comment l'équipe d'exploitation IA de {{appName}} a remplacé son prestataire de paiement par carte en une nuit",
    keywords:
      "compte Stripe suspendu, Stripe contenu adulte, prestataire de paiement, paiements Whop, IA non censurée, agent IA d'exploitation, NOWPayments, paiement crypto, {{appName}}",
  },
  hero: {
    backToBlog: "Retour au blog",
    category: "Coulisses",
    readTime: "6 min de lecture",
    title:
      "Stripe a suspendu nos paiements par carte. À 01h19, mes agents IA avaient un nouveau prestataire en ligne.",
    subtitle:
      "Aucun modèle retiré, aucune page édulcorée. Comment Thea et ses agents de code ont remplacé notre prestataire de paiement en une nuit, et ce qui a cassé en route.",
  },
  intro: {
    lead: "Le 27 novembre au soir, Stripe a suspendu tous les paiements par carte entrants d'unbottled.ai. Motif : contenu adulte, une catégorie interdite. Le lendemain à 01h19 UTC, les cartes fonctionnaient de nouveau via un autre prestataire. Je n'ai pas écrit une ligne de ce code.",
    p2: "Thea, notre IA d'exploitation, a piloté la riposte. Elle a découpé le travail en tâches et confié chacune à des agents de code : étudier les prestataires, garder le paiement crypto ouvert, construire la nouvelle intégration carte, transférer les abonnés existants. J'ai pris une décision, vérifié mon identité auprès du nouveau prestataire et testé le résultat le matin. Voici le journal de ces cinq jours, avec les chiffres et les erreurs.",
  },
  pause: {
    title: "Ce qui s'est passé",
    p1: "Stripe a classé unbottled.ai dans le contenu adulte et a cessé d'accepter les paiements. Nouveaux abonnements, packs de crédits, renouvellements par carte : tout s'est arrêté d'un coup. La crypto via NOWPayments a continué de fonctionner, puisqu'elle ne passait jamais par Stripe.",
    p2: "C'est la décision de Stripe. Ses règles sont ses règles, et je ne vais pas les contester dans un article de blog. Ce que nous sommes : une plateforme d'IA généraliste avec bien plus d'une centaine de modèles pour le chat, l'image, la vidéo, la musique et la voix, plus une API. Certains de ces modèles sont non censurés. Les adultes choisissent eux-mêmes leur niveau de filtrage, et chaque modèle non censuré exige une confirmation unique de majorité (18+).",
    callout:
      "Nous n'avons retiré aucun modèle, aucun réglage de filtrage, aucune page pour récupérer les paiements par carte. Le non censuré reste non censuré.",
  },
  decision: {
    title: "La seule décision qui exigeait un humain",
    p1: "Ce soir-là, un agent de recherche a passé 26 prestataires de paiement au crible de leurs propres règles publiées. Le verdict était sans appel. La plupart des prestataires grand public ne nous accepteraient qu'en supprimant les modèles d'images explicites et en réécrivant nos textes. Certains interdisent purement et simplement les « chatbots NSFW » ou les « compagnons IA ». L'un d'eux interdit le mot « non censuré » dans votre marketing.",
    p2: "Ce mot, c'est le produit. Le choix tenait donc en une ligne : changer ce qu'est unbottled.ai, ou trouver un prestataire qui l'accepte tel quel. J'ai choisi la seconde option. Une phrase, et la seule décision de cette histoire que je peux revendiquer.",
    p3: "Nous avons choisi Whop. Il pouvait être configuré la nuit même, il offrait un environnement de test, et son API couvrait abonnements, packs, remboursements et litiges. Des sociétés de facturation qui acceptent les contenus adultes restent sur la liste comme solution de secours.",
  },
  timeline: {
    title: "Une nuit, du début à la fin",
    intro: "Heures en UTC, tirées du journal d'exploitation.",
    pause: {
      time: "27 nov., 20h46",
      title: "Suspension consignée",
      body: "Les paiements par carte échouent au niveau du compte. Thea ouvre un incident et lance trois agents : recherche de prestataires, solution de repli crypto et brouillon de recours.",
    },
    fallback: {
      time: "27 nov., 21h02",
      title: "Repli crypto prêt",
      body: "Tant que les cartes sont en panne, le paiement met la crypto en avant et explique pourquoi, dans les 8 langues. Dans l'heure, les minimums par cryptomonnaie arrivent en direct de NOWPayments : personne ne choisit une monnaie qui ne peut pas payer.",
    },
    move: {
      time: "27 nov., 21h24",
      title: "Une porte de sortie pour les abonnés existants",
      body: "Une carte sur la page d'abonnement qui transfère un forfait Stripe vers le nouveau prestataire sans perdre de jours payés. Construite et testée. Pas encore envoyée.",
    },
    sandbox: {
      time: "27 nov., 22h52",
      title: "Whop fonctionne en environnement de test",
      body: "Un forfait et un pack de crédits payés avec une carte de test. Chaque webhook de paiement rejoué deux fois, crédits attribués une seule fois. Webhooks signés, synchronisation du catalogue pour les 27 forfaits et packs, résiliation en fin de période.",
    },
    outage: {
      time: "28 nov., 00h39",
      title: "Notre propre panne",
      body: "Un déploiement a recréé le conteneur de la base de données à partir de la mauvaise image. Le site a renvoyé des erreurs pendant une dizaine de minutes. Restauré, cause identifiée et garde-fou posé la nuit même. Un déploiement précédent avait échoué au démarrage et avait été annulé.",
    },
    live: {
      time: "28 nov., 01h19",
      title: "Les cartes sont de retour",
      body: "Whop en ligne sur les deux serveurs, Stripe masqué au paiement, les 27 forfaits synchronisés. Environ quatre heures et demie après l'entrée de la suspension dans le journal.",
    },
  },
  move: {
    title: "Transférer ceux qui avaient déjà payé",
    p1: "Les nouveaux clients, c'était la partie facile. Treize abonnés payaient encore via Stripe, et Stripe n'allait pas les renouveler. Les agents ont donc construit « Transférer mon forfait ». Vous payez le même forfait via Whop ou en crypto, et vous gardez chaque jour déjà payé. Aucun jour n'est facturé deux fois. L'ancien abonnement Stripe n'est résilié qu'une fois le nouveau enregistré.",
    p2: "Je l'ai testé le lendemain matin et j'ai trouvé deux bugs. Mon achat de pack de crédits est passé sans souci, mais la carte de transfert manquait sur la vraie page d'abonnement. Elle n'apparaissait que dans un outil d'administration. Corrigé et en ligne 37 minutes après mon signalement. Ensuite, mon transfert de test a attribué tout de suite les crédits du mois suivant au lieu d'attendre le début de la nouvelle période. Thea a retenu l'e-mail d'annonce jusqu'à ce que ce soit corrigé aussi.",
    p3: "L'e-mail est parti aux 13 abonnés par carte le 28 novembre à 15h19 UTC : ce qui s'est passé, ce qu'il faut faire, et avant quand.",
    callout:
      "Chiffre honnête : au 1er décembre, un seul des 13 avait fait le transfert. Un rappel trois jours avant chaque renouvellement est prêt et attend mon feu vert. Un renouvellement échoué ouvre un délai de grâce de sept jours, avec un lien direct pour transférer.",
  },
  numbers: {
    title: "Les chiffres",
    intro:
      "Chiffre d'affaires carte via Whop du 28 novembre au 1er décembre à midi UTC, d'après notre rattrapage comptable.",
    stats: {
      charges: { value: "21", label: "paiements par carte" },
      gross: { value: "486,52 $", label: "brut, avant frais et taxes" },
      refund: { value: "8 $", label: "remboursés, une vente" },
      subs: {
        value: "24",
        label: "abonnements payants au 1er déc., contre 11 le 28 nov.",
      },
    },
    p1: "La crypto a ajouté 18 $ sur la même période, en deux paiements. Par carte, les crédits arrivent 5 à 11 secondes après la validation du paiement.",
    p2: "Deux autres bugs sont apparus en route. Rembourser un abonnement Whop ne reprenait pas les crédits accordés par ce forfait. Un vrai remboursement le 30 novembre l'a révélé, et le correctif est parti le jour même. Et nos rapports financiers affichaient zéro revenu carte pendant quatre jours, parce que les paiements Whop n'atteignaient jamais les tables de chiffre d'affaires. Un rattrapage le 1er décembre y a inscrit les 21 paiements. Depuis le 2 décembre, une tâche quotidienne compare chaque abonnement Stripe et Whop aux registres du prestataire.",
    p3: "Entre la suspension et le 2 décembre, 30 commits liés aux paiements ont été livrés. Les nouveaux abonnements par carte continuent d'arriver : trois le 2 décembre en milieu d'après-midi.",
  },
  lesson: {
    title: "Ce que cela dit d'unbottled",
    p1: "Un seul prestataire peut couper vos revenus en une soirée. La crypto nous a portés pendant quatre heures et demie. Désormais, je traite les paiements comme les serveurs : la deuxième voie est prête avant qu'on en ait besoin.",
    p2: "L'essentiel, c'est ce que nous n'avons pas fait. Le moyen facile de revenir chez un prestataire grand public, c'était de supprimer des modèles et d'édulcorer des pages. Nous ne l'avons pas fait. Non censuré, sur unbottled, signifie que nous n'ajoutons aucun filtre de contenu ni aucune couche de refus de notre cru. Cela ne change pas parce qu'un prestataire de paiement le préférerait.",
    p3Before: "Si vous vous êtes abonné par carte avant le 28 novembre, votre",
    subscriptionLink: "page d'abonnement",
    p3After:
      "affiche la carte de transfert. Nouveau ici ? Carte et crypto fonctionnent toutes les deux.",
    p4Before:
      "Et si vous voulez voir ce que nous avons refusé de changer, commencez par",
    uncensoredLink: "les modèles non censurés",
    p4After:
      ". Les agents ont assuré l'équipe de nuit. Moi, j'ai fait l'achat test le matin.",
  },
  cta: {
    title: "Mêmes modèles. Nouveau paiement.",
    subtitle:
      "Modèles non censurés et grand public côte à côte. Payez par carte ou en crypto.",
    chat: "Lancer un chat",
    plans: "Voir les forfaits",
  },
};
