import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  credits: "{{count}} crédits",
  unknown: "inconnu",
  more: "{{count}} de plus",
  open: "Ouvrir {{provider}}",
  nothingEarned: "aucun revenu",
  allModels: "Tous les modèles",
  allProviders: "Tous les fournisseurs",
  steps: {
    topUp: {
      title: "Recharger {{amount}} chez {{provider}}",
      effect:
        "Avec ce qui reste, cela tient environ {{covers}} au rythme actuel. Seul Max peut payer. L'argent versé reste là-bas.",
    },
    assign: {
      title: "Attribuer {{unassigned}} à la clé API chez {{provider}}",
      effect:
        "Les crédits sont achetés, mais les appels n'utilisent que ce qui est sur la clé. Ne coûte rien.",
    },
    reread: {
      title: "Relire les soldes",
      effect:
        "À faire après le paiement. Le cas se ferme tout seul en moins d'une heure dès que l'argent tient {{enough}}.",
      link: "Lire les soldes",
    },
    usage: {
      title: "Voir qui utilise {{provider}}",
      effect:
        "Affiche les personnes, les modèles et le coût des 7 derniers jours. Ne change rien.",
      link: "Ouvrir le rapport d'utilisation",
    },
    compare: {
      title: "Comparer les appels listés chez {{provider}} avec les nôtres",
      effect:
        "Cherche des heures et des modèles inconnus. S'il y en a, crée une nouvelle clé là-bas, place-la dans {{setting}} sur les deux serveurs et supprime l'ancienne. Une clé volée est alors bloquée aussitôt.",
    },
    key: {
      title: "Vérifier l'accès chez {{provider}}",
      effect:
        "Connecte-toi et regarde si la clé marche encore. Elle se trouve dans {{setting}}.",
    },
    write: {
      title: "Écrire à {{provider}}",
      effect:
        "Signale que leur crédit chez {{hosts}} est épuisé. Eux seuls peuvent le recharger.",
    },
    absorbed: {
      title: "Voir ce que nous avons payé sans le facturer à personne",
      effect:
        "Liste les réponses échouées ou arrêtées par fournisseur et par jour. Ne change rien.",
      link: "Ouvrir les coûts absorbés",
    },
    margins: {
      title: "Recalculer la marge de chaque modèle",
      effect:
        "Affiche coûts et revenus par fournisseur et modèle du dernier jour complet. Ne change rien.",
      link: "Ouvrir le contrôle des marges",
    },
    prices: {
      title: "Comparer nos prix à ceux des fournisseurs",
      effect:
        "Montre les prix de liste dépassés. Avec --write, les nouveaux entrent dans le code et s'appliquent à la prochaine version.",
    },
    reconcile: {
      title: "Comparer à nouveau les 3 derniers jours",
      effect:
        "Affiche les montants facturés et enregistrés par modèle. Les écritures tardives disparaissent de la liste. N'enregistre rien.",
      link: "Ouvrir la comparaison",
    },
    refunds: {
      title: "Regarder les remboursements des 7 derniers jours",
      effect:
        "Montre qui a été remboursé et pour quel paiement. Ne change rien.",
      link: "Ouvrir les remboursements",
    },
    disputes: {
      title: "Répondre aux litiges",
      effect:
        "Affiche chaque litige ouvert et le jour où la banque attend notre réponse.",
      link: "Ouvrir les litiges",
    },
    cancellations: {
      title: "Regarder les abonnements terminés",
      effect:
        "Montre qui est parti, avec quel abonnement et quel moyen de paiement. Ne change rien.",
      link: "Ouvrir les abonnements terminés",
    },
    supplier: {
      title: "Trouver les paiements de ces reçus",
      effect:
        "Affiche les reçus qui attendent la banque. Importe le dernier relevé ou associe le paiement à la main.",
      link: "Ouvrir les reçus",
    },
    checkout: {
      title: "Recompter les achats",
      effect:
        "Montre combien d'acheteurs ont essayé et combien ont payé. N'envoie rien.",
      link: "Recompter",
    },
    attempts: {
      title: "Regarder les derniers essais par carte",
      effect:
        "Affiche chaque essai avec la réponse de la banque. Ne change rien.",
      link: "Ouvrir les essais",
    },
    topUpOpen: {
      title: "Recharger chez {{provider}}",
      effect: "Seul Max peut payer. L'argent versé reste là-bas.",
    },
    freeLimit: {
      title: "Regarder la limite du jour pour les crédits gratuits",
      effect: "Montre ce qui est déjà utilisé et par qui. Ne change rien.",
      link: "Ouvrir la limite",
    },
  },
  cause: {
    unassigned:
      "{{unassigned}} de crédits achetés ne sont pas sur la clé API, les appels ne peuvent donc pas les utiliser.",
    autoTopUpFailed:
      "Sous {{trigger}}, la recharge automatique devait se lancer, mais elle a échoué.",
    autoTopUpDue:
      "Le solde est sous {{trigger}} et la recharge automatique n'est pas encore arrivée.",
    moreUse:
      "Plus d'utilisation que d'habitude : {{spend}} en 24 heures au lieu de {{normal}}.",
    normalUse: "Utilisation normale. La dernière recharge est presque épuisée.",
    unreadable: "Le fournisseur a répondu : {{reason}}",
    hosts:
      "{{provider}} transmet nos appels à d'autres hébergeurs et son propre crédit chez {{hosts}} est épuisé. Le nôtre va bien.",
    unexplained:
      "Des appels que nous n'avons pas enregistrés, ou quelqu'un d'autre utilise notre clé.",
    absorbed:
      "{{absorbed}} sont partis dans des réponses facturées à personne. Les prix ne sont pas en cause.",
    onePerson: "Un seul compte en représente {{share}}.",
    manyPeople:
      "Plusieurs personnes utilisent davantage en même temps. Comptes : {{accounts}}.",
    nothingBooked: "Nous n'avons rien enregistré pour ces modèles ce jour-là.",
    bookedLess:
      "Le fournisseur a facturé plus que ce que nous avons enregistré.",
    bookedMore:
      "Nous avons enregistré plus que ce que le fournisseur a facturé.",
    declined: "Les banques ont refusé {{declines}} essais.",
    notReached:
      "Aucun essai n'a atteint une banque. La page de paiement est peut-être en panne, ou les messages du prestataire de paiement n'arrivent pas.",
    usedUp: "Utilisation normale. La dernière recharge est épuisée.",
    free: "{{freeShare}} sont passés par des crédits gratuits, que nous payons.",
  },
  ifNothing: {
    bookedMore:
      "Personne ne perd d'argent. La marge affichée est inférieure de ce montant à la vraie.",
    stop: "Modèles qui ne répondent plus, car aucun autre fournisseur ne les propose ({{stopCount}}) : {{stopNames}}.",
    noStop:
      "Aucun modèle ne s'arrête, d'autres fournisseurs les proposent tous.",
    move: "Modèles qui passent chez un autre fournisseur, ce qui peut coûter plus cher : {{moveCount}}.",
    unreadable:
      "Nous ne verrions pas l'argent s'épuiser là-bas, et les appels échoueraient sans prévenir.",
    hosts:
      "Les modèles répondent toujours, mais chaque réponse nous coûte plus cher.",
    covered:
      "Rien ne casse, les revenus couvrent la dépense. Le solde de {{left}} s'épuise juste plus tôt.",
    loss: "Nous perdons de l'argent à chacune de ces réponses.",
    unexplained:
      "Si la clé est volée, cela continue jusqu'à ce qu'il n'y ait plus d'argent.",
    search:
      "La recherche web continue avec un autre moteur. Seuls ceux qui ont choisi {{provider}} voient une erreur.",
    searchStops:
      "La recherche web s'arrête, car aucun autre moteur n'est configuré.",
  },
  proof: {
    calls: "Appels : {{calls}}, comptes : {{accounts}}",
    split:
      "Expliqué par nos écritures : {{explained}}. En cours d'écriture : {{timing}}. Inexpliqué : {{unexplained}}",
    estimate:
      "Le coût est calculé à partir de nos écritures, car le fournisseur ne le publie pas",
    read: "Solde lu le {{time}} : {{left}}",
    prices: "Prix par million de jetons, entrée/sortie : {{prices}}",
    lastPaid: "Dernier paiement : {{time}}",
  },
  over: {
    money: {
      subject: "{{provider}} : {{left}} tiennent {{lasts}}",
      summary: "C'est suffisant au rythme actuel. Il n'y a plus rien à faire.",
    },
    subject: "{{provider}} : retour à la normale",
    named: "Terminé : {{subject}}",
    summary: "Les contrôles ne trouvent plus rien. Il n'y a plus rien à faire.",
  },
  figures: {
    left: "Reste",
    lasts: "Tient encore",
    daySpend: "Dépensé en 24 heures",
    stop: "Modèles qui s'arrêteraient",
    paid: "Payé par nos utilisateurs",
    loss: "Perte",
    unexplained: "Inexpliqué",
    limit: "Seuil d'alerte",
    topAccount: "Compte le plus actif",
    window: "Période",
    missing: "Manque pour l'objectif",
    margin: "Marge de {{name}}",
    billed: "Facturé par le fournisseur",
    booked: "Enregistré chez nous",
    refunded: "Remboursé aux clients",
    sales: "Ventes ce jour-là",
    protective: "Remboursements antifraude",
    disputes: "Litiges",
    atRisk: "Argent en jeu",
    ended: "Abonnements terminés",
    receipts: "Reçus sans paiement",
    buyers: "Acheteurs qui ont essayé",
    paying: "Acheteurs qui ont payé",
    cost: "Payé aux fournisseurs",
    earned: "Gagné",
  },
  tables: {
    below: "Sous l'objectif",
    gaps: "Facturé au-dessus de notre prix de liste",
    perModel: "Par modèle",
    margin: "Marge",
    cost: "Coût",
    earned: "Gagné",
    why: "Pourquoi",
    host: "Hébergeur",
    listed: "Au prix de liste",
    billed: "Facturé",
    answers: "Réponses",
    difference: "Écart",
  },
  cases: {
    low: {
      subject: "{{provider}} sera vide dans {{lasts}} : il reste {{left}}",
      summary:
        "Il reste {{left}} chez {{provider}}, pour une dépense de {{rate}}. Cela tient {{lasts}}.",
    },
    spent: {
      subject: "{{provider}} est vide",
      summary:
        "Le solde chez {{provider}} est de {{left}}. Les appels échouent jusqu'à la prochaine recharge.",
    },
    empty: {
      subject: "{{provider}} refuse nos appels : il n'y a plus d'argent",
      summary:
        "{{provider}} refuse des appels depuis le {{since}}, car notre argent y est épuisé. Reste : {{left}}.",
    },
    unreadable: {
      subject: "{{provider}} : solde illisible depuis {{stale}}",
      summary:
        "Nous ne pouvons plus lire le solde chez {{provider}} depuis {{stale}}.",
    },
    hosts: {
      subject:
        "{{provider}} n'a plus de crédit chez un hébergeur : les réponses coûtent plus cher",
      summary:
        "{{provider}} n'a plus de crédit chez {{hosts}} et passe par des hébergeurs plus chers pour nos appels.",
    },
    covered: {
      subject: "{{provider}} : {{ratio}} fois la dépense habituelle, couverte",
      summary:
        "{{provider}} a coûté {{spend}} en {{hours}}, contre {{normal}} d'habitude. Nos utilisateurs ont payé {{billed}}, nous ne perdons donc rien.",
    },
    coveredNew: {
      subject: "{{provider}} : {{spend}} en {{hours}}, couvert",
      summary:
        "{{provider}} a coûté {{spend}} en {{hours}}. La semaine précédente, personne ne l'a utilisé. Nos utilisateurs ont payé {{billed}}, nous ne perdons donc rien.",
    },
    loss: {
      subject: "{{provider}} : {{loss}} perdus en {{hours}}",
      summary:
        "{{provider}} a coûté {{spend}} en {{hours}}, mais nos utilisateurs n'ont payé que {{billed}}.",
    },
    unexplained: {
      subject: "{{provider}} : {{unexplained}} dépensés sans explication",
      summary:
        "{{provider}} a débité {{spend}} de notre solde en {{hours}}. Nos écritures n'expliquent pas {{unexplained}}.",
    },
    margin: {
      subject: "{{name}} rapporte {{margin}} au lieu de {{target}}",
      summary:
        "Le {{day}}, il manque {{missing}} pour l'objectif de {{target}}. Fournisseurs ou modèles en dessous : {{count}}.",
      cause: "Les prix ne couvrent pas le coût.",
      ifNothing:
        "La même perte revient chaque jour où ces modèles sont utilisés.",
    },
    listPrice: {
      subject:
        "{{name}} coûte plus que notre prix de liste, {{missing}} par jour",
      summary:
        "Hébergeurs qui ont facturé plus que le prix affiché le {{day}} : {{count}}. Les utilisateurs paient le prix affiché, nous avons donc payé {{missing}}.",
      cause: "Le fournisseur a changé son prix et notre liste garde l'ancien.",
      ifNothing: "Nous payons l'écart à chaque réponse.",
    },
    dayMargin: {
      subject: "{{day}} : marge de {{margin}}",
      summary:
        "Le {{day}}, les fournisseurs ont coûté une plus grande part de nos revenus que prévu. Il est resté {{amount}}.",
      cause:
        "Utilisation gratuite, réponses facturées à personne ou prix trop bas.",
      ifNothing: "La même chose peut se reproduire demain.",
    },
    billingGap: {
      subject: "{{provider}} et nos écritures diffèrent de {{amount}}",
      summary:
        "La facture de {{provider}} du {{day}} et nos écritures diffèrent. Modèles : {{count}}. Plus gros écart : {{name}}.",
      cause: "Certains appels ont été facturés mais pas enregistrés.",
      ifNothing:
        "La marge affichée est fausse de ce montant et ces appels restent impayés.",
    },
    refunds: {
      subject: "{{rate}} des paiements du {{day}} ont été remboursés",
      summary:
        "{{refunded}} paiements sur {{paid}} du {{day}} ont été remboursés, {{amount}} au total. Les remboursements antifraude ne sont pas comptés.",
      cause: "Pas encore connu. Les raisons figurent dans les remboursements.",
      ifNothing:
        "Rien ne casse. S'il y a une cause commune, d'autres personnes demanderont leur argent.",
    },
    disputes: {
      subject: "{{count}} litiges carte le {{day}} : {{amount}}",
      summary:
        "Le {{day}}, {{count}} titulaires ont contesté un paiement, {{amount}} au total.",
      cause: "Cartes volées, ou clients qui n'ont pas reconnu le débit.",
      ifNothing:
        "Sans réponse, la banque donne en général raison au titulaire. Trop de litiges peuvent nous priver du paiement par carte.",
    },
    cancellations: {
      subject:
        "{{count}} abonnements payants terminés le {{day}}, contre {{normal}} d'habitude",
      summary:
        "Le {{day}}, {{count}} clients ont perdu leur abonnement payant. D'habitude, c'est {{normal}} par jour.",
      cause:
        "Abonnements résiliés arrivés à leur dernier jour et renouvellements échoués.",
      ifNothing: "Les clients sont partis et nous ne savons pas pourquoi.",
    },
    supplier: {
      subject: "{{supplier}} : {{count}} reçus sans paiement",
      summary:
        "{{count}} reçus de {{supplier}} n'ont pas de paiement en banque, le plus ancien du {{since}}.",
      cause:
        "Le relevé bancaire n'est pas encore importé, ou le paiement vient d'un autre compte.",
      ifNothing:
        "Les comptes restent ouverts pour ces reçus et les coûts manquent dans le rapprochement bancaire.",
    },
    checkout: {
      subject: "Personne n'a payé avec {{provider}} depuis {{lasts}}",
      summary:
        "{{buyers}} acheteurs ont essayé de payer avec {{provider}} et aucun n'a abouti. D'habitude, {{normal}} paient.",
      cause: "L'achat n'arrive pas au bout.",
      ifNothing: "Nous perdons chaque vente tant que le paiement est en panne.",
    },
    lowUnknown: {
      subject: "{{provider}} s'épuise : il reste {{left}}",
      summary:
        "Il reste {{left}} chez {{provider}}. Le seuil d'alerte est de {{threshold}}.",
    },
  },
  marginCauses: {
    shownPrice: "Coût supérieur au prix affiché",
    paidPrice: "Le prix de l’usage payant ne couvre pas la marge cible",
    ledgerMargin: "Usage comptabilisé sous la marge cible",
    absorbed: "Requêtes échouées ou non facturées",
    unsettled: "Justificatifs du fournisseur absents du registre",
    unexplained: "Débits inexpliqués du portefeuille",
  },
  perHour: "{{amount}} par heure",
  perDay: "{{amount}} par jour",
};
