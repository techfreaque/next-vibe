import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Choisissez la quantité qu’il vous faut",
  subtitle:
    "Chaque offre comprend les {{count}} modèles de chat, plus les images, la vidéo et la musique. Seule la quantité change.",
  creditsMonthly: "{{credits}} crédits par mois",
  forWhom: {
    starter: "Pour quelques chats par semaine",
    plus: "Pour discuter tous les jours",
    pro: "Pour de longs chats, des images et des vidéos chaque jour",
    ultra: "Pour travailler avec toute la journée",
  },
  usageHint:
    "Vous avez utilisé {{count}} crédits ces 30 derniers jours. {{plan}} suffit.",
  perMonth: "par mois",
  perYear: "par an",
  perMonthPrice: "{{price}} par mois",
  paysNow: "Vous payez actuellement {{price}}",
  yearly: "Par an : {{price}} au lieu de {{regular}}",
  buyMonth: "{{plan}} à {{price}} par mois",
  buyYear: "{{plan}} à {{price}} par an",
  opening: "Ouverture de la page de paiement",
  next: "Ensuite, la page de paiement de Whop. Visa, Mastercard et d’autres.",
  nextGuest:
    "Créez d’abord un compte gratuit, puis payez sur la page de Whop. Votre choix est gardé.",
  renewsMonth:
    "Renouvelé chaque mois jusqu’à résiliation. Moins de 18 ans : accord d’un parent ou du représentant légal obligatoire.",
  renewsYear:
    "Renouvelé chaque année jusqu’à résiliation. Moins de 18 ans : accord d’un parent ou du représentant légal obligatoire.",
  crypto: "Payer en crypto",
  upi: "Payer par UPI ou en crypto",
  login: "Se connecter",
  startFree: "Commencer gratuitement avec {{credits}} crédits",
  upgradeMonth: "Passer à {{plan}} pour {{price}} par mois",
  upgradeYear: "Passer à {{plan}} pour {{price}} par an",
  switchOn: "Passer à {{plan}} le {{date}}",
  switchYear: "Payer {{plan}} à l’année : {{price}}",
  switchMonth: "Payer {{plan}} au mois : {{price}}",
  afterPaidOnce:
    "Vous pourrez choisir une nouvelle offre quand elle se terminera.",
  yourPlan: "Votre offre",
  yourPlanUntil: "Votre offre jusqu’au {{date}}",
  startsOn: "À partir du {{date}}",
  packNote: "Des crédits en plus de votre offre. Ils n’expirent jamais.",
  packBuy: "Acheter {{credits}} crédits pour {{price}}",
  packBuyShort: "Acheter pour {{price}}",
  tryAgain: "Réessayer",
  cryptoFrom: "En crypto, à partir de {{credits}} crédits.",
  method: "Comment voulez-vous payer ?",
  cryptoPacks: "Payer en crypto : {{credits}} crédits pour {{price}}",
  cryptoPlan: "Payer en crypto : {{plan}} pour {{price}}",
  cryptoPlanMin:
    "Le paiement en crypto commence à {{price}}. Prends une offre plus grande ou paie à l'année.",
  changeNeedsCard:
    "Changer d’offre demande une carte. Les packs de crédits se paient aussi en crypto.",
  member: {
    endsOn: "{{plan}} se termine le {{date}}",
    keep: "Garder {{plan}}",
    cantKeep:
      "Cette résiliation est définitive. Une fois {{plan}} terminé, vous pourrez le reprendre dans l’onglet Offres.",
    cantKeepHere:
      "C’est définitif. Une fois {{plan}} terminé, vous pourrez le reprendre ici.",
    keepNote:
      "Si vous la gardez, rien à payer aujourd’hui. Elle se renouvellera le {{date}}.",
    keepNotePrice:
      "Si vous la gardez, rien à payer aujourd’hui, puis {{price}} le {{date}}.",
    kept: "Vous gardez {{plan}}. Renouvellement le {{date}}.",
    keepFailed:
      "Cela n’a pas marché. {{plan}} se termine toujours à la date indiquée. Réessayez.",
    endedOn: "{{plan}} s’est terminé le {{date}}",
    endedNote:
      "Les crédits restants de l’offre ont pris fin avec elle. Les crédits de packs et vos crédits gratuits restent utilisables.",
    again: "Reprendre {{plan}}",
    failed: "Le dernier paiement a échoué",
    cancelTitle: "Résilier {{plan}} ?",
    cancelBody:
      "Vous gardez {{plan}} et ses crédits jusqu’au {{date}}. Plus rien ne sera débité.",
  },
  faq: {
    title: "Avant de payer",
    unusedQ: "Que deviennent les crédits non utilisés ?",
    unusedA:
      "Ceux de l’offre s’arrêtent avec le mois payé. Ceux des lots n’expirent jamais.",
    runOutQ: "Et si je n’en ai plus avant la fin ?",
    runOutA:
      "Ajoutez {{packCredits}} crédits pour {{packPrice}}, autant de fois que vous voulez. Il faut une offre en cours.",
    cancelQ: "Comment résilier ?",
    cancelA:
      "Dans l’onglet Vue d’ensemble : touchez « Résilier l’offre », puis confirmez. L’offre court jusqu’à la fin du mois ou de l’année payés.",
    addsQ: "Qu’apporte une offre par rapport au compte gratuit ?",
    addsA:
      "Plus de crédits, rien que pour vous. Les comptes gratuits partagent une réserve commune, et elle se vide. Vous avez aussi des clés API pour vos applications et des lots qui n’expirent jamais. Les modèles sont les mêmes.",
    chatsQ: "Qui voit mes discussions ?",
    chatsA:
      "Le fournisseur du modèle choisi reçoit ce qu’il lui faut pour répondre, selon ses propres conditions. Votre adresse e-mail et l’identifiant de votre compte ne sont pas transmis. Nous n’entraînons aucune IA avec vos discussions et ne les vendons pas.",
    payCryptoA:
      "En crypto via NOWPayments. Le paiement par carte est désactivé pour ce compte.",
    freeQ: "Qu’est-ce qui reste gratuit ?",
    freeA:
      "{{freeCreditsSignedIn}} crédits par mois avec un compte, {{freeCreditsMax}} avec la newsletter.",
  },
  links: {
    prices: "Prix de chaque modèle",
  },
};
