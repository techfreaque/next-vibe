import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  emailTemplate: {
    name: "Avis de facturation",
    description:
      "E-mails de paiement que nous envoyons nous-mêmes : reçu avec facture, remboursement avec avoir, échec du renouvellement, résiliation, fin de l'abonnement",
    category: "Paiements",
    preview: {
      kind: {
        planChangeScheduled: "Changement d’offre programmé",
        planChangeReminder: "Votre offre va bientôt changer",
        partialCryptoCredit: "Paiement en cryptomonnaie crédité",
        label: "Type",
        description: "L'événement de paiement dont parle l'e-mail",
        receipt: "Reçu",
        refund: "Remboursement",
        delayedPaymentFailed: "Échec d’un paiement en attente",
        paymentFailed: "Échec du paiement de renouvellement",
        cancelScheduled:
          "Abonnement résilié, actif jusqu'à la fin de la période",
        planEndsSoon: "Formule payée en une fois bientôt terminée",
        renewalReminder: "Rappel avant renouvellement",
        planEnded: "Abonnement terminé",
      },
      privateName: {
        label: "Nom",
        description: "Prénom du client",
      },
      itemName: {
        label: "Abonnement ou pack",
        description: "Ce que le client a payé",
      },
      amount: {
        label: "Montant",
        description: "Montant formaté (reçu et remboursement)",
      },
      date: {
        label: "Date",
        description:
          "Jour du paiement, du remboursement, fin du délai de grâce ou fin de l'accès",
      },
      processorName: {
        label: "Prestataire de paiement",
        description: "Nom sur le relevé de carte",
      },
      documentUrl: {
        label: "Lien du document",
        description: "Lien vers la facture ou l'avoir",
      },
      accountUrl: {
        label: "Lien du compte",
        description: "Lien vers la page d'abonnement du client",
      },
    },
  },

  email: {
    planChangeScheduled: {
      internalTitle: "Changement d’abonnement prévu",
      subject: "Changement d’offre programmé",
      headline: "Changement d’offre programmé",
      previewText:
        "Vous passerez à l’offre {{itemName}} le {{date}}. Vous serez débité de {{amount}} ce jour-là.",
      body: "Vous passerez à l’offre {{itemName}} le {{date}}. Vous serez débité de {{amount}} ce jour-là.",
      next: "Aucun paiement aujourd’hui. Vous gardez votre offre et vos crédits actuels jusqu’au changement. Vous pouvez annuler le changement depuis la page de votre abonnement avant sa prise d’effet.",
      cta: "Gérer mon abonnement",
    },
    planChangeReminder: {
      subject: "Votre offre va bientôt changer",
      headline: "Votre offre va bientôt changer",
      previewText:
        "Vous passerez à l’offre {{itemName}} le {{date}}. Vous serez débité de {{amount}} ce jour-là.",
      body: "Vous passerez à l’offre {{itemName}} le {{date}}. Vous serez débité de {{amount}} ce jour-là.",
      next: "Vous pouvez annuler le changement depuis la page de votre abonnement avant sa prise d’effet.",
      cta: "Gérer mon abonnement",
    },
    partialCryptoCredit: {
      reference: "Référence NOWPayments {{itemName}}.",
      details:
        "Nous avons reçu {{received}} sur {{expected}} {{currency}}. Il manque {{shortfall}} {{currency}}. Nous avons attribué {{amount}} crédits sur {{fullCredits}} à cet achat.",
      active:
        "Votre abonnement a été activé pour sa période de facturation habituelle. Le prochain renouvellement sera au plein tarif.",
      remainderHelp: "Contacter l’assistance pour payer le solde",
      subject: "Votre paiement en cryptomonnaie a été converti en crédits",
      previewText: "{{amount}} crédits ont été ajoutés à votre solde.",
      headline: "Paiement en cryptomonnaie crédité",
      body: "Nous avons reçu moins que le montant demandé. Veuillez nous excuser pour ce désagrément. Nous avons ajouté {{amount}} crédits pour le montant reçu.",
      next: "L’achat initial reste incomplet. Les crédits sont disponibles sur votre compte. Référence NOWPayments {{itemName}}.",
      cta: "Voir vos crédits",
    },
    greeting: "Bonjour {{privateName}},",
    greetingNoName: "Bonjour,",
    processor:
      "Nos paiements par carte passent par {{processorName}} : votre relevé affiche donc le débit au nom de {{processorName}}.",
    help: "Une question ? Répondez simplement à cet e-mail.",
    signoff: "L'équipe {{appName}}",
    receipt: {
      subject: "Votre reçu {{appName}}",
      previewText: "Nous avons bien reçu {{amount}} pour {{itemName}}.",
      headline: "Paiement reçu",
      body: "Le {{date}}, nous avons bien reçu {{amount}} pour {{itemName}}. Merci !",
      next: "Votre facture est prête. Votre abonnement et vos crédits vous attendent dans votre compte.",
      documentCta: "Voir la facture",
      cta: "Ouvrir mon compte",
    },
    refund: {
      subject: "Votre remboursement {{appName}}",
      previewText: "Nous vous avons remboursé {{amount}} pour {{itemName}}.",
      headline: "Remboursement effectué",
      body: "Le {{date}}, nous vous avons remboursé {{amount}} pour {{itemName}}.",
      next: "L'argent revient sur la carte utilisée pour le paiement. Votre banque peut mettre 5 à 10 jours ouvrés à l'afficher.",
      documentCta: "Voir l'avoir",
      cta: "Ouvrir mon compte",
    },
    delayedPaymentFailed: {
      subject: "Votre paiement {{appName}} a échoué",
      previewText:
        "Votre paiement a échoué. Vous pouvez choisir un autre moyen de paiement.",
      headline: "Votre paiement a échoué",
      body: "Le paiement en cours n’a pas abouti.",
      next: "Retrouvez votre abonnement et vos crédits dans votre compte, où vous pouvez choisir un autre moyen de paiement.",
      cta: "Voir mon compte",
    },
    paymentFailed: {
      subject: "Le renouvellement de votre abonnement {{appName}} a échoué",
      previewText: "Mettez à jour votre carte pour garder {{itemName}}.",
      headline: "Le paiement du renouvellement n'est pas passé",
      body: "Nous n'avons pas pu débiter votre carte pour {{itemName}}. Votre abonnement reste actif jusqu'au {{date}}.",
      next: "Mettez à jour votre moyen de paiement dans votre compte avant cette date pour garder votre abonnement et vos crédits mensuels.",
      cta: "Mettre à jour le moyen de paiement",
    },
    planCreditExpiry:
      "Les crédits inclus dans l’abonnement expirent à la fin de la période pour laquelle ils ont été accordés. Avec un abonnement annuel, les crédits de chaque mois expirent à la fin du mois d’abonnement correspondant. Les crédits d’abonnement inutilisés ne sont pas reportés. Vos crédits permanents, dont ceux des packs achetés séparément, restent sur votre compte et n’expirent jamais.",
    cancelScheduled: {
      subject: "Votre abonnement {{appName}} ne sera pas renouvelé",
      previewText: "{{itemName}} reste actif jusqu'au {{date}}.",
      headline: "Votre abonnement est résilié",
      body: "{{itemName}} ne sera pas renouvelé et plus rien ne sera prélevé. Votre abonnement reste actif jusqu’au {{date}}.",
      next: "Vous pouvez reprendre un abonnement à tout moment avec le même compte.",
      cta: "Ouvrir mon compte",
    },
    renewalReminder: {
      subject: "Votre formule {{appName}} se renouvelle le {{date}}",
      previewText:
        "{{itemName}} se renouvelle le {{date}}. Pour la garder, vous n'avez rien à faire.",
      headline: "Votre formule se renouvelle bientôt",
      body: "{{itemName}} se renouvelle le {{date}}. Ce jour-là, votre carte est débitée à nouveau et vos crédits mensuels sont rechargés.",
      bodyWithAmount:
        "{{itemName}} se renouvelle le {{date}}. Ce jour-là, votre carte est débitée de {{amount}} et vos crédits mensuels sont rechargés.",
      next: "Vous restez ? Rien à faire. Pour arrêter le renouvellement, ouvrez votre page d'abonnement avant le {{date}}.",
      cta: "Ouvrir mon abonnement",
    },
    planEndsSoon: {
      subject: "Votre formule {{appName}} se termine le {{date}}",
      previewText:
        "{{itemName}} reste active jusqu'au {{date}}. Un seul paiement suffit pour continuer.",
      headline: "Votre formule se termine bientôt",
      body: "{{itemName}} reste active jusqu'au {{date}}. Vous l'avez payée en une fois : rien ne sera débité automatiquement.",
      next: "Envie de continuer ? Payez dès maintenant les 30 prochains jours. Ils commencent à la fin des jours en cours. Sinon, laissez-la simplement se terminer.",
      cta: "Continuer",
    },
    planEnded: {
      subject: "Votre abonnement {{appName}} est terminé",
      previewText: "{{itemName}} est terminé.",
      headline: "Votre abonnement est terminé",
      body: "{{itemName}} a pris fin le {{date}}. Plus rien ne sera prélevé.",
      next: "Vous pouvez reprendre un abonnement à tout moment avec le même compte.",
      cta: "Voir les abonnements",
    },
  },
};
