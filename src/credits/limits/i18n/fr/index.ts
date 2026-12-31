import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  own: {
    add: "Ajouter une personne",
    hint: "Les personnes pour qui d’autres montants s’appliquent.",
    title: "Limites individuelles",
  },
  tag: "Limites",
  enums: {
    window: { day: "Jour", week: "Semaine", month: "Mois" },
    mode: { buy: "Acheter des crédits", ask: "Demander à un administrateur" },
    source: {
      default: "Par défaut",
      own: "Limite propre",
      none: "Sans limite",
    },
    requestStatus: {
      open: "En attente",
      approved: "Acceptée",
      declined: "Refusée",
    },
  },
  refused: {
    day: {
      reached:
        "Votre limite de {{limit}} crédits par jour est atteinte. Elle repart à zéro : {{resetsAt}}.",
      tooLittle:
        "Il faut au moins {{needed}} crédits. Il vous en reste {{left}} sur votre limite de {{limit}} par jour. Elle repart à zéro : {{resetsAt}}.",
    },
    week: {
      reached:
        "Votre limite de {{limit}} crédits par semaine est atteinte. Elle repart à zéro : {{resetsAt}}.",
      tooLittle:
        "Il faut au moins {{needed}} crédits. Il vous en reste {{left}} sur votre limite de {{limit}} par semaine. Elle repart à zéro : {{resetsAt}}.",
    },
    month: {
      reached:
        "Votre limite de {{limit}} crédits par mois est atteinte. Elle repart à zéro : {{resetsAt}}.",
      tooLittle:
        "Il faut au moins {{needed}} crédits. Il vous en reste {{left}} sur votre limite de {{limit}} par mois. Elle repart à zéro : {{resetsAt}}.",
    },
    ask: "Besoin de plus tout de suite ? Demandez une limite plus haute : {{url}}",
    contact: "Un administrateur peut relever votre limite.",
    message: "{{reason}} {{next}}",
  },
  errors: {
    validation: "Vérifiez les champs signalés et réessayez.",
    network: "Pas de connexion. Réessayez.",
    unauthorized: "Connectez-vous pour continuer.",
    forbidden: "Seuls les administrateurs peuvent le faire.",
    notFound: "Cette personne ou cette demande n'existe plus.",
    server: "Cela n'a pas marché. Rien n'a changé. Réessayez.",
    unsaved: "Enregistrez ou annulez d'abord vos modifications.",
    conflict: "Cela a changé entre-temps. Rechargez la page.",
    amountMissing:
      "Indiquez un montant pour la limite propre ou choisissez une autre option.",
    alreadyOpen:
      "Vous avez déjà une demande en attente. Vous recevrez un e-mail dès la décision.",
    alreadyDecided: "Cette demande est déjà traitée.",
    notHigher: "Indiquez plus que votre limite actuelle de {{limit}} crédits.",
    noLimitSet: "Vous n'avez pas de limite pour cette période.",
    onlyAsk:
      "Sur cette plateforme, on achète des crédits. Il n'y a rien à demander.",
    locked:
      "Cette plateforme vend des crédits. Il n'y a pas de limites à régler.",
  },
  fields: {
    mode: "Quand quelqu'un atteint sa limite",
    timeZone: "Fuseau horaire",
    day: "Crédits par jour",
    week: "Crédits par semaine",
    month: "Crédits par mois",
    limits: "Limites",
    locked: "Fixe",
    openRequests: "Demandes en attente",
    user: "Personne",
    userId: "Personne",
    userIdHint: "De qui voulez-vous voir les limites",
    daySource: "Limite par jour",
    weekSource: "Limite par semaine",
    monthSource: "Limite par mois",
    decision: "Décision",
    requestId: "Demande",
    note: "Réponse à la personne (facultatif)",
    window: "Quelle limite ?",
    amount: "Nouvelle limite en crédits",
    reason: "Pour quoi en avez-vous besoin ?",
    request: "Demande",
    exempt: "Sans limite",
    applied: "Appliqué",
  },
  settings: {
    title: "Limites",
    description:
      "Combien de crédits chacun peut utiliser par jour, par semaine et par mois, et ce qui se passe à la limite.",
    changeTitle: "Modifier les limites",
    changeDescription:
      "Réglez les limites de départ pour tout le monde. Un montant omis ne change pas, null signifie sans limite.",
    buyHint:
      "Tout le monde voit les prix et les offres et achète ses crédits. Une limite réglée ici s'applique quand même.",
    askHint:
      "Les prix et les offres disparaissent. Chacun utilise les crédits de ses limites et vous en demande plus. Vous recevez un e-mail.",
    changeMode: "Changer dans Modules",
    everybody: "Limites pour tous",
    everybodyHint:
      "Réglez-en une, deux ou les trois. Un champ vide signifie sans limite. La première atteinte arrête la demande suivante, une réponse en cours va toujours au bout. 1 crédit vaut {{creditValue}}.",
    openEnd: "Sans limite, chacun peut utiliser à vos frais autant qu'il veut.",
    startsDay: "Commence chaque jour à 00:00",
    startsWeek: "Commence le lundi à 00:00",
    startsMonth: "Commence le 1er à 00:00",
    timeZoneUnset:
      "Tant que rien n’est enregistré, UTC s’applique : la journée commence à 00:00 UTC.",
    timeZoneHint:
      "À minuit dans ce fuseau commencent un nouveau jour, une nouvelle semaine et un nouveau mois.",
    save: "Enregistrer les limites",
    saveNext: "Enregistrer et continuer",
    back: "Retour",
    chooseTimeZone: "Choisir un fuseau horaire",
    saved: "Enregistré. Les limites valent dès la prochaine demande.",
  },
  user: {
    change: "Modifier la limite",
    account: "Ouvrir le compte",
    title: "Limites",
    description: "Ce que cette personne a utilisé et ce qu'elle peut utiliser.",
    changeTitle: "Modifier les limites d'une personne",
    changeDescription:
      "Donnez à une personne sa propre limite par jour, semaine ou mois, ou traitez sa demande en attente.",
    used: "{{used}} crédits utilisés sur {{limit}}",
    usedNoLimit: "{{used}} crédits utilisés, sans limite",
    resets: "Repart à zéro : {{at}}",
    defaultOf: "Par défaut : {{limit}}",
    defaultNone: "Par défaut : sans limite",
    exempt: "Les administrateurs n'ont pas de limite.",
    save: "Enregistrer les limites",
    saved: "Enregistré. Les limites valent dès la prochaine demande.",
  },
  request: {
    asksDay: "{{name}} demande {{amount}} crédits par jour",
    asksWeek: "{{name}} demande {{amount}} crédits par semaine",
    asksMonth: "{{name}} demande {{amount}} crédits par mois",
    approve: "Fixer cette limite",
    decline: "Refuser",
    decided: "C'est décidé. {{name}} reçoit un e-mail.",
  },
  requests: {
    title: "Demandes de limite",
    description:
      "Qui demande une limite plus haute. La demande la plus ancienne vient en premier.",
    empty: "Aucune demande en attente",
    emptyHint: "Les nouvelles s'affichent ici et arrivent par e-mail.",
    open: "Décider",
  },
  mine: {
    title: "Vos limites",
    description: "Ce que vous avez utilisé et quand cela repart à zéro.",
    unlimited: "Vous n'avez pas de limite.",
    exempt: "Vous êtes administrateur. Rien ne vous limite.",
    notEnough: "Il faut plus de crédits qu'il n'en reste dans vos limites.",
    formTitle: "Demander une limite plus haute",
    postDescription: "Demandez une limite plus haute aux administrateurs.",
    submit: "Envoyer la demande",
    waitingDay:
      "Vous avez demandé {{amount}} crédits par jour. Vous recevrez un e-mail dès la décision.",
    waitingWeek:
      "Vous avez demandé {{amount}} crédits par semaine. Vous recevrez un e-mail dès la décision.",
    waitingMonth:
      "Vous avez demandé {{amount}} crédits par mois. Vous recevrez un e-mail dès la décision.",
    lastDeclined: "Votre dernière demande a été refusée.",
    lastApproved: "Votre dernière demande a été acceptée.",
    contact: "Un administrateur peut relever vos limites.",
  },
  success: {
    title: "C'est fait",
    description: "Les limites sont à jour.",
    sent: "Demande envoyée",
    sentHint: "Vous recevrez un e-mail dès la décision.",
  },
  mail: {
    requestSubject: "{{name}} demande une limite plus haute",
    reason: "Raison",
    usage: "Utilisation et limites",
    window: "Période",
    used: "Utilisé",
    limit: "Limite",
    requestButton: "Fixer la limite ou refuser",
    approvedSubjectDay:
      "Vous disposez maintenant de {{amount}} crédits par jour",
    approvedSubjectWeek:
      "Vous disposez maintenant de {{amount}} crédits par semaine",
    approvedSubjectMonth:
      "Vous disposez maintenant de {{amount}} crédits par mois",
    approvedNone: "Vous n'avez plus de limite",
    declinedSubject: "Votre limite reste la même",
    greeting: "Bonjour {{name}},",
    approvedBody: "Votre nouvelle limite est déjà active.",
    declinedBody: "Un administrateur a refusé votre demande.",
    noteTitle: "Sa réponse :",
    answerButton: "Voir vos limites",
  },
};
