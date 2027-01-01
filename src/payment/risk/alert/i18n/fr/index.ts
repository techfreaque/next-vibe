import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  event: {
    fraudRule: "Une règle antifraude s’est déclenchée",
    flagged: "Un paiement a été signalé",
    manyMethods: "Plusieurs moyens de paiement essayés",
    refunded: "Paiement remboursé",
    disputed: "Litige carte",
    held: "Paiement réservé sans décision",
  },
  flaggedBy: {
    issuer: "La banque de la carte",
    resolutionCenter: "Le client, dans le Resolution Center de Whop,",
  },
  trigger: {
    manual: "Un admin a lancé le remboursement.",
    blockedCard:
      "La carte appartient à un compte dont les paiements par carte sont bloqués, l’app a donc remboursé.",
    riskRule: "Une règle antifraude a remboursé.",
    flagged:
      "La banque ou le client a signalé un paiement de ce compte, l’app a donc remboursé.",
    issuerAlert:
      "La banque a signalé une fraude et le prestataire de paiement a remboursé.",
    provider: "Le prestataire de paiement a remboursé de lui-même.",
    admin: "Un admin a remboursé.",
    duplicate:
      "Le client a payé deux fois en changeant de carte, l’app a donc remboursé un des paiements.",
    standard: "Le prestataire de paiement a annoncé le remboursement.",
  },
  deleted: "compte supprimé",
  noAmount: "montant inconnu",
  noDeadline: "aucun délai indiqué",
  steps: {
    dossier: {
      title: "Voir tous les essais par carte du compte",
      effect:
        "Montre les cartes, les noms, les adresses et les comptes liés. Ne change rien.",
      link: "Ouvrir les paiements du compte",
    },
    refund: {
      title: "Rembourser {{amount}}",
      effect:
        "À choisir si les essais ci-dessous ne ressemblent pas à une seule vraie personne. L’argent retourne sur la carte, l’abonnement s’arrête, les crédits non utilisés sont repris, le compte ne peut plus payer par carte et le client reçoit un mail. Impossible à annuler.",
      link: "Ouvrir le remboursement",
    },
    keep: {
      title: "Garder l’argent",
      effect:
        "À choisir si cela ressemble à une vraie personne. Clôt le dossier et ne change rien d’autre.",
      link: "Clore le dossier",
      note: "Vérifié : une vraie personne, on garde les paiements.",
    },
    block: {
      undoReason: "Vérifié : une vraie personne.",
      title: "Bloquer les paiements par carte de ce compte",
      effect:
        "À choisir si les essais ci-dessous ressemblent à des cartes volées. Le compte garde ses crédits et peut toujours payer en crypto.",
      link: "Ouvrir le blocage",
      reason:
        "Plusieurs moyens de paiement en quelques minutes, on dirait des cartes volées.",
    },
    sweep: {
      title: "Trancher le paiement réservé maintenant",
      effect:
        "Revérifie tous les paiements réservés, puis les débite ou les libère. Un paiement débité peut être remboursé plus tard.",
      link: "Ouvrir la vérification",
    },
    dispute: {
      title: "Répondre au litige avant : {{deadline}}",
      effect:
        "Montre le litige, son motif et nos preuves. La réponse se donne chez le prestataire de paiement.",
      link: "Ouvrir le litige",
    },
    told: {
      title: "Vérifier si le client a reçu le mail",
      effect:
        "Montre nos mails envoyés à {{email}}. Si aucun ne parle du remboursement, écris-lui. Un second mail ne fait pas de mal.",
      link: "Ouvrir les mails envoyés",
      close: "Clore le dossier quand le client est au courant",
      closeEffect: "Clôt ce dossier et ne change rien d'autre.",
      closeNote: "Le client est au courant du remboursement.",
    },
  },
  figures: {
    attempts: "Tentatives par carte",
    amount: "Montant",
    paid: "Payé par ce compte jusqu’ici",
    score: "Score de risque",
    fee: "Frais gardés par le prestataire",
    told: "Client prévenu",
    yes: "oui",
    no: "non",
    deadline: "Répondre avant",
    account: "Compte",
    payments: "Paiements",
  },
  cases: {
    decided: {
      subject: "Réglé : compte {{account}}",
      summary: "Il n’y a plus rien à décider pour le compte {{account}}.",
    },
    fraudRule: {
      subject:
        "{{amount}} à trancher : règle antifraude sur le compte {{account}}",
      summary:
        "Une règle antifraude s’est déclenchée sur un paiement par carte du compte {{account}}. L’argent est encore chez nous. On garde ou on rembourse ?",
      ifNothing:
        "On garde l’argent. Si le titulaire signale le paiement, la banque le reprend et nous facture des frais.",
    },
    flagged: {
      subject: "{{amount}} à trancher : compte {{account}} signalé",
      summary:
        "{{who}} a signalé un paiement du compte {{account}}. Paiements remboursés par l’app : {{returning}}. Paiements qui attendent ta décision : {{count}}.",
      ifNothing:
        "On garde l’argent. Si le titulaire signale le paiement, la banque le reprend et nous facture des frais.",
    },
    flaggedReturned: {
      subject: "Compte {{account}} signalé, rien à décider",
      summary:
        "{{who}} a signalé un paiement du compte {{account}}. Aucun autre paiement n’attend ta décision. Paiements remboursés par l’app : {{returning}}.",
      ifNothing: "Rien. Un mail arrive pour chaque remboursement.",
    },
    methodsPaid: {
      subject:
        "{{amount}} à trancher : le compte {{account}} a essayé plusieurs moyens de paiement",
      summary:
        "Le compte {{account}} a essayé plusieurs moyens de paiement en quelques minutes et {{amount}} ont été débités. On garde ou on rembourse ?",
      ifNothing:
        "On garde l’argent. Si le titulaire signale le paiement, la banque le reprend et nous facture des frais.",
    },
    methodsUnpaid: {
      subject:
        "Le compte {{account}} a essayé plusieurs moyens de paiement, rien n’a été débité",
      summary:
        "Le compte {{account}} a essayé plusieurs moyens de paiement en quelques minutes. Aucun essai n’a abouti, il n’y a donc rien à rembourser.",
      ifNothing:
        "Le compte peut réessayer. Chaque paiement par carte abouti reçoit un score de risque. Le dossier se clôt après un jour sans nouvel essai.",
    },
    refunded: {
      subject: "{{amount}} remboursés au compte {{account}}",
      summary:
        "{{amount}} sont repartis vers le compte {{account}}. Il ne reste rien à faire.",
      ifNothing: "Rien. Le remboursement est enregistré.",
    },
    refundedUntold: {
      subject:
        "{{amount}} remboursés au compte {{account}}, le client ne le sait peut-être pas",
      summary:
        "{{amount}} sont repartis vers le compte {{account}}, mais rien ne confirme que le client a reçu notre mail.",
      ifNothing: "Le remboursement peut surprendre le client, qui nous écrira.",
    },
    disputed: {
      subject: "Litige carte de {{amount}}, compte {{account}}",
      summary:
        "La banque du compte {{account}} conteste {{amount}}. Répondre avant : {{deadline}}.",
      ifNothing:
        "Sans réponse, la banque donne en général raison au titulaire et l’argent est perdu.",
    },
    disputeClosed: {
      subject: "Litige de {{amount}} clos, compte {{account}}",
      summary:
        "Le litige de {{amount}} du compte {{account}} est clos. Il n’y a plus rien à répondre.",
      ifNothing: "Rien.",
    },
    held: {
      subject: "{{amount}} réservés depuis {{minutes}} minutes, sans décision",
      summary:
        "Un paiement par carte du compte {{account}} est réservé, mais ni débité ni libéré.",
      ifNothing:
        "L’app réessaie toute seule. Au bout de {{hours}} heures, Whop débite la carte, décision ou pas.",
    },
  },
};
