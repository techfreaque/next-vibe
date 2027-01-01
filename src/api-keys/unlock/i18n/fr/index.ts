import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  reviewMail: {
    appealCooldown:
      "Le compte reste limité. Un nouveau recours sera possible après {{days}} jours.",
    appeal: "Recours pour déverrouiller l’API {{id}}",
    check: "Contrôle d’identité pour déverrouiller l’API {{id}}",
    person:
      "Contrôle d’identité par une personne pour déverrouiller l’API {{id}}",
    refund: "Recours contre un remboursement préventif {{id}}",
    instructions:
      "Pour prévenir les achats par carte volée, comparez le nom sur la pièce à celui du titulaire, vérifiez le visage et le code manuscrit, puis lisez tout recours avant de décider.",
    personInstructions:
      "Une personne doit vérifier le nom, les données de la carte, le visage sur le selfie et le code avant de décider. Ce contrôle ne peut pas être confié à une IA.",
    rejectReason: "Motif du refus précédent",
    message: "Message de l’utilisateur",
    document: "Pièce d’identité",
    absent: "Aucune pièce jointe",
    selfie: "Selfie avec pièce d’identité et code en pièce jointe",
    noSelfie: "Selfie manquant",
    code: "Code manuscrit attendu : {{code}}. Refusez si le visage, la pièce ou le code exact manque.",
    duplicates:
      "Autres comptes ayant transmis le même fichier : {{count}}. Vérifiez s’il a été réutilisé.",
    unique: "Aucun autre compte n’a transmis le même fichier.",
    cards: "Paiements par carte, les plus récents d’abord",
    noCards: "Aucun paiement trouvé",
    holder: "Titulaire de la carte",
    approve: "Approuver",
    reject: "Refuser",
    keep: "Conservez les pièces jointes dans la boîte de contrôle jusqu’à la fin du contrôle.",
    cleanup:
      "La décision déclenche le nettoyage de la boîte. En cas d’échec, supprimez le message et les pièces jointes manuellement.",
    personTime:
      "Répondez dans les {{hours}} h suivant la demande, comme promis.",
    open: "Ouvrir le contrôle sur le web",
    database:
      "Les photos sont conservées en base et supprimées après la décision.",
    refundDetails:
      "Examinez le recours {{id}} dans les recours pour risque de paiement. La pièce d’identité et le selfie y sont disponibles jusqu’à la décision.",
  },
  lockedCase: {
    refundSubject: "API bloquée après un remboursement ou une contestation",
    capSubject: "Un compte bloqué a atteint le plafond API",
    insufficientSubject:
      "Requête API au-delà du quota restant d’un compte bloqué",
    refundIntro:
      "Une requête /v1 a été refusée parce que le paiement par carte de ce compte a fait l’objet d’un remboursement ou d’une contestation.",
    capIntro:
      "Un compte alimenté par carte a épuisé son quota /v1 pendant le délai d’attente.",
    insufficientIntro:
      "Cette requête /v1 exigeait plus de crédits que le compte bloqué n’en avait encore.",
    lockedSince: "Bloqué depuis",
    user: "Compte",
    unlockCondition:
      "Un nouveau paiement par carte ouvre un nouveau délai d’attente. Une vérification d’identité approuvée débloque également l’API.",
    allowance: "Quota restant",
    window: "Quota pendant le délai d’attente",
    unlockAt: "Déblocage automatique",
    rejected:
      "Après un refus de vérification d’identité, seul un recours accepté débloque l’API.",
    waiting:
      "Après un remboursement ou une contestation, le prochain paiement par carte ouvre un nouveau délai d’attente.",
    cause:
      "Les nouveaux clients par carte ont {{window}} crédits pour l’API jusqu’à la fin du délai. La limite fonctionne comme prévu.",
    ifNothing:
      "Rien ne casse. L’API refuse ce compte jusqu’au déblocage, et le chat continue de fonctionner.",
    step: "Regarder les paiements de ce compte",
    stepEffect: "Utile seulement si la personne nous écrit. Ne change rien.",
    stepLink: "Ouvrir les paiements",
    over: "Terminé : {{subject}}",
  },
  tag: "Accès API",
  enums: {
    unlockSource: {
      noCardPayment: "Aucun paiement par carte",
      waitingPeriod: "Délai d’attente écoulé",
      verified: "Identité vérifiée",
      admin: "Compte administrateur",
      locked: "Limité",
    },
    verificationStatus: {
      pending: "En attente d’examen",
      approved: "Approuvée",
      rejected: "Refusée",
    },
    verificationKind: {
      idCheck: "Vérification d’identité",
      appeal: "Demande de réexamen",
      refundAppeal: "Réexamen du remboursement",
    },
    unlockHold: {
      cardVerification: "Vérification des paiements par carte",
      paymentRisk:
        "Vérification d’identité requise après un paiement par carte",
      rejectedCheck: "Vérification refusée",
      awaitingCardPayment:
        "Après un remboursement : en attente d’un nouveau paiement par carte",
    },
    documentType: {
      passport: "Passeport",
      idCard: "Carte d’identité",
      drivingLicence: "Permis de conduire",
    },
    rejectReason: {
      nameMismatch: "le nom ne correspond pas à celui du paiement par carte",
      unreadable: "la photo est trop floue ou coupée pour être lue",
      notAnId:
        "le fichier n’est ni un passeport, ni une carte d’identité, ni un permis de conduire",
      expired: "le document a expiré",
      other: "cette photo ne nous permet pas de le confirmer",
    },
    decision: {
      approve: "Approuver",
      reject: "Refuser",
    },
    reviewer: {
      ai: "Notre assistante IA Thea vérifie ma pièce d’identité",
      person:
        "Faire vérifier ma pièce d’identité par une personne plutôt que par l’IA",
    },
  },
  errors: {
    validation: {
      title: "Vérifiez votre saisie",
      description: "Certains champs manquent ou sont invalides.",
    },
    unauthorized: {
      title: "Connectez-vous d’abord",
      description: "Connectez-vous pour voir ou débloquer votre accès API.",
    },
    server: {
      title: "Un problème de notre côté",
      description: "Nous n’avons pas pu terminer. Réessayez dans une minute.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Un problème est survenu. Réessayez.",
    },
    network: {
      title: "Pas de connexion",
      description: "Vérifiez votre connexion et réessayez.",
    },
    forbidden: {
      title: "Action non autorisée",
      description: "Votre compte ne peut pas faire cela.",
    },
    notFound: {
      title: "Introuvable",
      description: "Nous ne trouvons pas ce compte ou cette vérification.",
    },
    conflict: {
      title: "Impossible pour le moment",
      description:
        "Cela entre en conflit avec l’état actuel. Rechargez la page et réessayez.",
    },
    unsaved: {
      title: "Modifications non enregistrées",
      description: "Envoyez ou annulez d’abord vos modifications.",
    },
  },
  status: {
    title: "Déblocage de l’API",
    titleShort: "Déblocage de l’API",
    description:
      "Pourquoi votre usage de l’API est limité, quand il se débloque tout seul et comment une vérification d’identité facultative accélère les choses.",
    response: {
      status: "Statut du déblocage",
    },
    success: {
      title: "Statut chargé",
      description: "Votre statut de déblocage API est à jour.",
    },
    widget: {
      paymentRiskTitle: "Vérifiez votre identité pour accéder à l’API",
      cardVerificationError:
        "Votre banque n’a pas pu confirmer l’adresse de facturation de vos deux premiers paiements par carte. Cette demande dépasse les {{remaining}} crédits API dont vous disposez encore. La limite prend fin le {{date}} (UTC). Un paiement vérifié via 3D Secure ou la validation de votre identité peut lever cette limite plus tôt. Consultez {{url}} pour les détails.",
      cardVerificationWhy:
        "Votre banque n’a pas pu confirmer l’adresse de facturation de vos deux premiers paiements par carte. Votre limite de crédits API reste en vigueur jusqu’à la date indiquée. Elle peut être levée plus tôt après un paiement confirmé par votre banque via 3D Secure ou après validation de votre identité.",
      paymentRiskWhy:
        "Cela protège contre la fraude par carte volée. En attendant la validation de votre identité, l’API ne peut utiliser que les crédits payés en cryptomonnaie. Vos autres crédits restent disponibles dans le chat.",
      paymentRiskError:
        "Vos crédits payés en cryptomonnaie ne suffisent pas pour cet appel API. Payez en cryptomonnaie ou vérifiez votre identité sur {{url}} pour utiliser vos crédits payés par carte.",
      cryptoCredits:
        "{{credits}} crédits payés en cryptomonnaie disponibles pour l’API.",
      paymentRiskVerify: "Lancer la vérification d’identité",
      paymentRiskSupport: "Contacter l’assistance au sujet de la vérification",
      lockedTitle: "Votre usage de l’API est limité pour l’instant",
      why: "Un paiement par carte peut provenir d’une carte volée, et ce genre de fraude n’apparaît souvent que plusieurs jours plus tard. L’accès complet à l’API s’ouvre donc automatiquement {{days}} jours après votre premier paiement par carte. Les crédits payés en crypto fonctionnent tout de suite avec l’API. La vérification d’identité facultative ouvre plus tôt l’accès complet.",
      meanwhile:
        "Pendant l’attente, l’API et les instances connectées se partagent un quota de {{cap}} crédits. Vos crédits restent utilisables ici dans le chat.",
      usedInWindow:
        "{{spent}} crédits utilisés sur {{cap}} via l’API et les instances connectées",
      trusted:
        "En plus, {{credits}} crédits issus de paiements crypto ou de cadeaux, que l’API peut utiliser sans limite.",
      unlocksAt: "Déblocage automatique le {{date}} (encore {{remaining}}).",
      remainingDays: "{{count}} jours",
      remainingHours: "{{count}} h",
      whyNoId:
        "Un paiement par carte peut provenir d’une carte volée, et ce genre de fraude n’apparaît souvent que plusieurs jours plus tard. L’accès complet à l’API s’ouvre donc {{days}} jours après votre premier paiement par carte. Les paiements en crypto fonctionnent tout de suite sur l’API.",
      afterRefund:
        "Un paiement sur ce compte a été remboursé ou contesté. L’API complète se débloque {{days}} jours après votre prochain paiement par carte. Les paiements en crypto fonctionnent tout de suite sur l’API.",
      rejectedHold:
        "Votre vérification a été refusée, ce compte ne se débloque donc pas tout seul. Vous pouvez nous demander de réexaminer cette décision.",
      appealPending:
        "Vous avez demandé un réexamen le {{date}}. Une personne de notre équipe lira votre demande et vous écrira pour vous donner le résultat.",
      appealRejected:
        "Nous avons examiné votre demande et ne pouvons pas débloquer l’API.",
      appealHint:
        "Un élément nous a échappé ? Dites-nous ce qu’il faut prendre en compte et quelqu’un de notre équipe reprendra votre dossier.",
      appealCta: "Demander un réexamen",
      appealLater:
        "Vous pourrez demander un nouveau réexamen à partir du {{date}}.",
      idCheckSoon: "La vérification d’identité arrive bientôt.",
      code: "Votre code pour le selfie :",
      codeHow:
        "Écrivez ce code à la main sur un papier. Prenez ensuite un selfie en tenant votre pièce d’identité et le papier, avec votre visage, le document et le code lisibles. Exemple : un papier portant {{example}} à côté de votre passeport.",
      codeExpires:
        "Valable jusqu’au {{date}}. Ensuite, vous recevez un nouveau code.",
      pending:
        "Vous avez envoyé votre demande de vérification le {{date}}. Notre assistante IA Thea l’examine et nous vous écrirons pour vous donner le résultat.",
      pendingPerson:
        "Vous avez envoyé votre demande de vérification le {{date}}. Une personne de notre équipe l’examine, ce qui peut prendre jusqu’à {{hours}} heures. Nous vous écrirons pour vous donner le résultat.",
      rejected:
        "Nous n’avons pas pu confirmer l’identité du titulaire de la carte.",
      verifyCta: "Débloquer plus tôt (vérification facultative)",
      waitingTitle: "Accès complet à l’API le {{date}}",
      idCheckOptional:
        "La vérification d’identité est facultative. Sans elle, l’API se débloque automatiquement à cette date.",
      unlockedTitle: "Accès API complet",
      source: {
        noCardPayment:
          "Aucun paiement par carte sur ce compte, il n’y a donc rien à débloquer.",
        waitingPeriod:
          "Débloqué : votre premier paiement par carte date de plus de {{days}} jours.",
        verified: "Débloqué grâce à votre vérification d’identité approuvée.",
        appeal: "Débloqué après examen de votre demande.",
        admin: "Compte administrateur : jamais limité.",
      },
      loading: "Chargement de votre statut API…",
      remoteRiskError:
        "Vos crédits payés en cryptomonnaie ne suffisent pas pour cet appel API. Payez en cryptomonnaie ou vérifiez votre identité sur {{url}} pour utiliser vos crédits payés par carte.",
      remoteAllowanceError:
        "Le fournisseur connecté limite l’utilisation des crédits pour éviter les achats par carte volée, et il vous reste {{remaining}} crédits, ce qui ne suffit pas pour cette demande ({{url}}).",
      remoteWaitingError:
        "Le fournisseur connecté limite l’utilisation des crédits pendant {{days}} jours après un paiement par carte, car la fraude par carte volée n’apparaît souvent que plusieurs jours plus tard. Les {{remaining}} crédits restants ne suffisent pas pour cette demande. L’accès complet s’ouvre automatiquement le {{date}} UTC. Les crédits payés en crypto fonctionnent tout de suite, et la vérification d’identité facultative ouvre plus tôt l’accès complet : {{url}}",
      remoteVerify: "Ouvrir la vérification d’identité",
      remoteReviewPrivacy:
        "L’assistante IA Thea vérifie votre pièce d’identité et votre selfie à partir du paiement par carte et du code à usage unique, puis la décision lance la suppression des photos de la boîte de vérification.",
      reviewPrivacy:
        "Notre assistante IA Thea vérifie votre pièce d’identité et votre selfie à partir du paiement par carte et de votre code à usage unique. La décision lance la suppression des photos de notre boîte de vérification, et vous pouvez demander l’avis d’une personne.",
      remoteErrorWithPrivacy: "{{reason}} {{privacy}}",
    },
  },
  submit: {
    title: "Débloquer l’API avec une vérification d’identité",
    titleShort: "Vérification d’identité",
    description:
      "Nous vérifions les pièces d’identité parce que des cartes volées ont servi à acheter des crédits. Notre assistante IA Thea vérifie votre pièce d’identité et votre selfie à partir du paiement et du code, puis la décision lance la suppression des photos de notre boîte de vérification.",
    intro:
      "Nous vérifions les pièces d’identité parce que des cartes volées ont servi à acheter des crédits. Envoyez une photo de votre passeport, de votre carte d’identité ou de votre permis de conduire, ainsi qu’un selfie où vous tenez la pièce et le code.",
    privacy: {
      title: "Ce que devient votre photo",
      aiReview:
        "Notre assistante IA Thea compare le nom sur la pièce d’identité à celui du paiement par carte, compare votre visage à la photo de la pièce et vérifie le code manuscrit. Elle décide ensuite si la vérification peut être validée.",
      provider:
        "Anthropic (États-Unis) traite les photos et les éléments du dossier pour la vérification par IA, directement ou via OpenRouter.",
      human:
        "Si Thea rejette votre vérification, vous pouvez demander ici à une personne de réexaminer la décision.",
      noStorage:
        "Les photos arrivent dans notre boîte de vérification et le dossier de vérification est conservé dans notre base de données.",
      deletion:
        "La décision lance la suppression de l’e-mail contenant vos photos de notre boîte de vérification. Nous gardons le dossier et une empreinte numérique du fichier pour repérer les envois du même document par plusieurs comptes.",
      redact:
        "Vous pouvez masquer le numéro du document. Laissez visibles le nom, la photo, le type de pièce et sa date d’expiration.",
      personReview:
        "Une personne de notre équipe, l’exploitant du service, compare le nom sur la pièce d’identité à celui du paiement par carte, votre visage à la photo de la pièce, vérifie le code manuscrit, puis décide.",
      personNoAi:
        "Vos photos ne sont envoyées à aucun fournisseur d’IA. Elles restent dans notre base de données, sur nos serveurs en Allemagne, et seul l’exploitant les voit dans notre espace d’administration.",
      personDeletion:
        "La décision supprime vos photos de notre base de données. Nous gardons le dossier et une empreinte numérique du fichier pour repérer les envois du même document par plusieurs comptes.",
      linkPrefix: "Tous les détails :",
      link: "Politique de confidentialité, vérification d’identité pour l’API",
    },
    fields: {
      reviewer: {
        label: "Qui vérifie votre pièce d’identité",
        description:
          "Par défaut, notre assistante IA Thea s’en charge. Si vous choisissez une personne, vos photos ne sont envoyées à aucun fournisseur d’IA.",
      },
      documentType: {
        label: "Document",
        description: "Le document visible sur la photo.",
      },
      document: {
        label: "Photo du document",
        description:
          "JPG, PNG, WebP, HEIC ou PDF, 8 Mo maximum. La face avec votre nom et votre photo.",
        validation: {
          required: "Ajoutez une photo de votre document.",
          tooLarge: "Le fichier dépasse 8 Mo.",
        },
      },
      selfie: {
        label: "Selfie avec votre pièce d’identité et le code",
        description:
          "Vous, tenant le document à côté d’un papier où votre code à usage unique de la page des clés API est écrit à la main. JPG, PNG, WebP ou HEIC, jusqu’à 8 Mo.",
        validation: {
          required: "Ajoutez le selfie avec votre pièce d’identité et le code.",
        },
      },
      consent: {
        label:
          "J’accepte que l’assistante IA Thea examine la photo de ma pièce d’identité et les informations du paiement, puis décide de mon accès à l’API. Anthropic (États-Unis) traite les photos et les éléments du dossier, et je peux demander le réexamen de la décision par une personne.",
        description:
          "Consentement requis (articles 6, paragraphe 1, point a, et 22, paragraphe 2, point c, du RGPD). Vous pouvez le retirer à tout moment.",
        validation: {
          required:
            "Cochez la case pour que Thea puisse examiner votre document.",
        },
      },
      biometricConsent: {
        label:
          "J’accepte que Thea compare mon visage sur le selfie à la photo de ma pièce d’identité. Cette comparaison peut impliquer des données biométriques.",
        personLabel:
          "J’accepte qu’une personne de l’équipe unbottled.ai compare mon visage sur le selfie à la photo de ma pièce d’identité. Cette comparaison peut impliquer des données biométriques.",
        description:
          "Consentement distinct requis (article 9, paragraphe 2, point a, du RGPD). La décision lance la suppression du selfie de la boîte de vérification.",
        validation: {
          required:
            "Cochez la case pour que Thea puisse comparer votre selfie avec le document.",
        },
      },
    },
    response: {
      verificationId: "Vérification d’identité",
      status: "Statut",
    },
    backButton: "Retour",
    submitButton: {
      label: "Envoyer pour vérification",
      loading: "Envoi…",
    },
    success: {
      title: "Vérification envoyée",
      description:
        "Notre assistante IA Thea vérifie vos photos à partir du paiement et du code. Nous vous enverrons le résultat par e-mail.",
    },
    done: "Merci pour vos photos. Notre assistante IA Thea les vérifie à partir du paiement et du code, puis nous vous enverrons le résultat par e-mail.",
    donePerson:
      "Merci pour vos photos. Une personne de notre équipe les vérifie à partir du paiement et du code. Comptez jusqu’à {{hours}} heures, puis nous vous enverrons le résultat par e-mail.",
    personTiming: "Si une personne vérifie, comptez jusqu’à {{hours}} heures.",
    errors: {
      alreadyUnlocked:
        "Votre accès API est déjà débloqué. Aucune vérification nécessaire.",
      alreadyPending:
        "Vous avez déjà envoyé une vérification. Attendez le résultat avant d’en envoyer une autre.",
      badDocument:
        "Nous n’arrivons pas à lire ce fichier. Envoyez un JPG, PNG, WebP, HEIC ou PDF de 8 Mo maximum.",
      badSelfie:
        "Nous n’arrivons pas à lire le selfie. Envoyez un JPG, PNG, WebP ou HEIC de 8 Mo maximum.",
      mailFailed:
        "Vos photos n’ont pas pu être envoyées à la boîte de vérification. Réessayez dans quelques minutes.",
      disabled:
        "L’envoi de justificatifs d’identité est temporairement indisponible. Consultez la marche à suivre dans « Clés API ».",
      useAppeal:
        "Votre vérification a été refusée. Demandez un réexamen au lieu d’envoyer une nouvelle vérification.",
      selfieRequired:
        "Ajoutez le selfie avec votre pièce d’identité et le code écrit à la main. Il nous faut les deux photos.",
      codeExpired:
        "Votre code a expiré. Rechargez la page pour en obtenir un nouveau et reprenez le selfie.",
    },
  },
  appeal: {
    title: "Demander le réexamen de votre vérification",
    titleShort: "Demander un réexamen",
    description:
      "Nous vérifions les pièces d’identité parce que des cartes volées ont servi à acheter des crédits. Si votre vérification a été rejetée, vous pouvez demander à une personne de notre équipe de revoir la décision.",
    intro:
      "Nous vérifions les pièces d’identité parce que des cartes volées ont servi à acheter des crédits. Dites-nous ce qu’il faut prendre en compte et une personne de notre équipe examinera votre demande.",
    privacy: {
      decision:
        "Une personne de notre équipe statue sur votre recours. Si vous envoyez de nouvelles photos, elles servent à vérifier le paiement par carte et notre assistante IA Thea peut aider à la comparaison.",
      deletion:
        "La décision lance la suppression des nouvelles photos de notre boîte de vérification. Nous gardons votre message et le dossier, avec une empreinte numérique du fichier si vous avez envoyé une nouvelle pièce.",
    },
    fields: {
      message: {
        label: "Votre message",
        description: "De 10 à 1 000 caractères. Que devons-nous savoir ?",
        placeholder:
          "La carte est celle de ma compagne, nous partageons ce compte.",
        validation: {
          tooShort: "Écrivez au moins 10 caractères.",
          tooLong: "Restez sous 1 000 caractères.",
        },
      },
      documentType: {
        label: "Document (facultatif)",
        description: "Le document visible sur la nouvelle photo.",
      },
      document: {
        label: "Nouvelle photo d’un document (facultatif)",
        description:
          "JPG, PNG, WebP, HEIC ou PDF, jusqu’à 8 Mo. Seulement si une nouvelle photo aide.",
      },
      consent: {
        label:
          "J’accepte qu’unbottled.ai examine mes nouvelles photos et les informations de paiement pour mon recours. Une personne prend la décision et l’assistante IA Thea peut aider à la comparaison via Anthropic (États-Unis).",
        description: "Obligatoire uniquement si vous ajoutez une photo.",
      },
    },
    response: {
      verificationId: "Demande de réexamen",
      status: "Statut",
    },
    backButton: "Retour",
    submitButton: {
      label: "Envoyer la demande",
      loading: "Envoi…",
    },
    success: {
      title: "Demande envoyée",
      description:
        "Une personne de notre équipe lira votre demande et vous enverra le résultat par e-mail.",
    },
    done: "Merci de nous avoir expliqué la situation. Une personne de notre équipe examinera votre recours et vous écrira pour vous donner le résultat.",
    errors: {
      notRejected:
        "Un réexamen n’est possible qu’après une vérification refusée.",
      alreadyPending:
        "Une demande est déjà en attente. Attendez le résultat avant d’en envoyer une autre.",
      cooldown:
        "Vous pourrez demander un nouveau réexamen à partir du {{date}}.",
      documentDisabled:
        "L’envoi de photos n’est pas encore disponible. Envoyez votre message sans photo.",
      documentTypeRequired: "Choisissez le document visible sur la photo.",
      mailFailed:
        "Votre demande n’a pas pu être envoyée à la boîte de vérification. Réessayez dans quelques minutes.",
    },
  },
  review: {
    list: {
      title: "Vérifications à examiner",
      titleShort: "Vérifications",
      description:
        "Les vérifications d’identité et les recours aident à empêcher les achats par carte volée. Les photos des vérifications de Thea sont dans la boîte de vérification. Celles des vérifications que l’utilisateur a confiées à une personne s’ouvrent ici.",
      response: {
        pending: "En attente de décision",
      },
      success: {
        title: "Liste chargée",
        description: "Ces vérifications attendent une décision.",
      },
      widget: {
        cardHolderNames: "Titulaires des cartes : {{names}}",
        empty: "Aucune vérification en attente.",
        submitted: "Envoyée : {{date}}",
        selfie: "selfie joint",
        sameDocument:
          "Fichier identique envoyé par d’autres comptes : {{count}}",
        approve: "Approuver",
        reject: "Refuser",
        noDocument: "aucun document",
        message: "Message : {{message}}",
        code: "code {{code}}",
        person: "vérification humaine",
        viewPhotos: "Voir les photos",
      },
    },
    decide: {
      title: "Statuer sur une vérification",
      titleShort: "Statuer",
      description:
        "Validez ou rejetez la vérification ou le recours. Lorsque vous enregistrez la décision, le système essaie de supprimer le message et ses pièces jointes de la boîte de vérification.",
      fields: {
        verificationId: {
          label: "Vérification d’identité",
          description:
            "L’identifiant indiqué dans l’objet de l’e-mail de vérification.",
        },
        decision: {
          label: "Décision",
          description: "Approuver débloque l’API immédiatement.",
        },
        rejectReason: {
          label: "Motif (en cas de refus)",
          description:
            "Obligatoire pour une vérification, facultatif pour une demande de réexamen. Affiché à l’utilisateur dans l’e-mail de résultat.",
        },
      },
      response: {
        status: "Statut",
        decidedAt: "Décidé le",
        documentDeleted: "E-mail de vérification supprimé",
      },
      backButton: "Retour",
      submitButton: {
        label: "Enregistrer la décision",
        loading: "Enregistrement…",
      },
      success: {
        title: "Décision enregistrée",
        description: "L’utilisateur reçoit un e-mail avec le résultat.",
      },
      widget: {
        deleted:
          "Le message de vérification et ses pièces jointes ont été supprimés de la boîte de vérification.",
        notDeleted:
          "La suppression du message de la boîte de vérification reste à confirmer. Supprimez-le manuellement dans cette boîte.",
      },
      errors: {
        reasonRequired: "Choisissez un motif de refus.",
        notPending: "Cette vérification n’existe pas ou a déjà été traitée.",
        personOnly:
          "L’utilisateur a demandé une vérification humaine de sa pièce d’identité. Enregistrez la décision dans l’interface d’administration web.",
      },
    },
    files: {
      title: "Photos de la vérification",
      titleShort: "Photos",
      description:
        "Photos et informations de paiement d’une vérification d’identité en attente confiée à une personne.",
      fields: {
        verificationId: {
          label: "Vérification",
          description:
            "L’identifiant indiqué dans l’e-mail de notification ou dans la liste à examiner.",
        },
      },
      response: {
        accountName: "Nom sur le compte",
        selfieCode: "Code attendu sur le selfie",
        cardHolderNames: "Noms des titulaires des cartes",
        document: "Pièce d’identité",
        selfie: "Selfie",
        details: "Compte et paiements par carte",
      },
      backButton: "Retour",
      success: {
        title: "Photos chargées",
        description: "Comparez-les, puis validez ou refusez.",
      },
      widget: {
        unavailable: "Indisponible",
        personOnly:
          "L’utilisateur a demandé une personne plutôt que l’IA. Décidez vous-même et ne transmettez jamais ces photos à une IA.",
        missing: "Aucune photo enregistrée.",
        openFile: "Ouvrir le fichier",
      },
      errors: {
        viewerOnly: "Seul un administrateur peut ouvrir ces fichiers.",
        notFound:
          "Aucune vérification en attente d’une personne avec cet identifiant. Elle est peut-être déjà tranchée ou examinée par Thea.",
      },
    },
  },
  waitOverride: {
    get: {
      title: "Délai d’attente API d’un compte",
      titleShort: "Délai d’attente",
      description:
        "Montre quel délai après paiement par carte s’applique à un compte : sa valeur propre ou la valeur globale.",
      success: {
        title: "Délai chargé",
        description: "Voici le délai qui s’applique à ce compte.",
      },
    },
    post: {
      title: "Définir le délai d’attente API d’un compte",
      titleShort: "Définir le délai",
      description:
        "Attribuez à un compte un autre délai après paiement par carte, ou supprimez-le pour revenir à la valeur globale.",
      submitButton: {
        label: "Enregistrer",
        loading: "Enregistrement…",
      },
      success: {
        title: "Délai enregistré",
        description: "L’API de ce compte suit désormais le nouveau délai.",
      },
    },
    fields: {
      userId: {
        label: "ID utilisateur",
        description: "Le compte à modifier.",
      },
      days: {
        label: "Délai en jours",
        description:
          "Nombre de jours après le premier paiement par carte avant l’ouverture complète de l’API. 0 l’ouvre tout de suite.",
      },
      clear: {
        label: "Utiliser le délai global",
        description: "Supprime la valeur propre de ce compte.",
      },
    },
    response: {
      overrideDays: "Valeur propre de ce compte",
      globalDays: "Délai global",
      effectiveDays: "Délai appliqué",
    },
    widget: {
      days: "{{count}} jours",
      none: "aucune",
      change: "Modifier",
      explain:
        "La fraude à la carte n’apparaît souvent que plusieurs jours après le paiement. Un délai plus court pour un compte signifie que vous lui faites davantage confiance.",
    },
    errors: {
      daysRequired:
        "Saisissez un nombre de jours, ou cochez la case pour supprimer la valeur.",
    },
  },
  mail: {
    approved: {
      subject: "Votre accès API est débloqué",
      body: "Votre vérification d’identité est validée. L’API tourne maintenant avec tous vos crédits : les mêmes modèles sans censure que dans le chat, avec votre propre clé.",
    },
    rejected: {
      subject: "Vérification non validée. Votre chat continue.",
      body: "Nous n’avons pas pu confirmer que la carte est la vôtre, l’API reste donc bloquée pour l’instant. Le chat et vos crédits ne changent pas : vous discutez toujours sans censure.",
      next: "Deux options : faites appel si la carte était la vôtre, ou utilisez l’API tout de suite avec des crédits payés en crypto.",
    },
    appealApproved: {
      subject: "Votre accès API est débloqué",
      body: "Votre recours a été accepté. Vous pouvez utiliser tous vos crédits via l’API.",
    },
    appealRejected: {
      subject: "Votre demande de réexamen n’a pas abouti",
      body: "Nous avons examiné votre recours et n’avons pas pu ouvrir votre accès à l’API.",
      next: "À partir du {{date}}, vous pouvez envoyer une nouvelle demande depuis votre page de clés API. Les crédits payés en crypto fonctionnent tout de suite avec l’API. Le chat et vos crédits continuent de fonctionner.",
    },
    deleted:
      "Après la décision, nous avons supprimé la photo de votre pièce d’identité et votre selfie de notre boîte de vérification.",
    cta: {
      keys: "Ouvrir vos clés API",
      appeal: "Faire appel",
      crypto: "Payer en crypto",
    },
    idReview:
      "Nous demandons une vérification d’identité parce que des cartes volées ont servi à acheter des crédits. Notre assistante IA Thea a vérifié votre pièce d’identité et votre selfie à partir du paiement par carte et du code à usage unique.",
    appealReview:
      "Nous vérifions les pièces d’identité parce que des cartes volées ont servi à acheter des crédits. Une personne de notre équipe a examiné votre recours.",
    appealPhotoReview:
      "Les nouvelles photos que vous avez envoyées ont servi à vérifier le paiement par carte.",
    deletionUnconfirmed:
      "Nous n’avons pas pu confirmer la suppression de la photo de votre pièce d’identité et de votre selfie de notre boîte de vérification.",
    idReviewPerson:
      "Nous demandons une vérification d’identité parce que des cartes volées ont servi à acheter des crédits. Une personne de notre équipe a comparé votre pièce d’identité et votre selfie au paiement par carte et au code à usage unique.",
    deletedPerson:
      "Après la décision, nous avons supprimé la photo de votre pièce d’identité et votre selfie de notre base de données.",
    deletionUnconfirmedPerson:
      "Nous n’avons pas pu confirmer la suppression de la photo de votre pièce d’identité et de votre selfie de notre base de données. Nous les supprimerons manuellement.",
  },
};
