import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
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
      "Pourquoi votre usage de l’API est limité, quand il se débloque et comment le débloquer tout de suite grâce à une vérification d’identité.",
    response: {
      status: "Statut du déblocage",
    },
    success: {
      title: "Statut chargé",
      description: "Votre statut de déblocage API est à jour.",
    },
    widget: {
      lockedTitle: "Votre usage de l’API est limité pour l’instant",
      why: "Des cartes volées servent à vider des crédits d’IA via l’API, et chaque rétrofacturation nous coûte des frais en plus. C’est pourquoi les crédits payés par carte débloquent l’API complète {{days}} jours après votre premier paiement par carte, ou immédiatement une fois votre identité vérifiée.",
      meanwhile:
        "Vos crédits fonctionnent normalement dans le chat. L’API peut facturer jusqu’à {{cap}} crédits par jour, de quoi tester votre intégration.",
      usedToday: "Crédits API utilisés aujourd’hui : {{spent}} sur {{cap}}",
      resets: "Le quota quotidien repart de zéro à minuit UTC.",
      trusted:
        "En plus, {{credits}} crédits issus de paiements crypto ou de cadeaux, que l’API peut utiliser sans limite.",
      unlocksAt: "Déblocage automatique le {{date}} (encore {{remaining}}).",
      remainingDays: "{{count}} jours",
      remainingHours: "{{count}} h",
      verifyOnly:
        "Suite à un remboursement, un litige ou une vérification refusée, ce compte ne se débloque qu’avec une vérification d’identité approuvée.",
      pending:
        "Vérification envoyée le {{date}}. Une personne de notre équipe l’examine, en général sous un jour ouvré. Nous vous envoyons le résultat par e-mail.",
      rejected:
        "Votre dernière vérification a été refusée : {{reason}}. Vous pouvez en envoyer une nouvelle.",
      verifyCta: "Débloquer maintenant avec une pièce d’identité",
      unlockedTitle: "Accès API complet",
      source: {
        noCardPayment:
          "Aucun paiement par carte sur ce compte, il n’y a donc rien à débloquer.",
        waitingPeriod:
          "Débloqué : votre premier paiement par carte date de plus de {{days}} jours.",
        verified: "Débloqué grâce à votre vérification d’identité approuvée.",
        admin: "Compte administrateur : jamais limité.",
      },
      loading: "Chargement de votre statut API…",
    },
  },
  submit: {
    title: "Débloquer l’API avec une vérification d’identité",
    titleShort: "Vérification d’identité",
    description:
      "Envoyez une photo de votre passeport, carte d’identité ou permis de conduire. Nous comparons le nom avec celui de votre paiement par carte, puis débloquons l’API.",
    intro:
      "Envoyez une photo de votre passeport, carte d’identité ou permis de conduire. Nous comparons le nom avec celui de votre paiement par carte. S’ils correspondent, l’API complète se débloque aussitôt.",
    privacy: {
      title: "Ce que devient votre photo",
      manual:
        "Une personne de notre équipe la vérifie à la main. Pas de reconnaissance faciale automatique, pas de service d’identité externe.",
      noStorage:
        "La photo n’est jamais enregistrée dans notre application ni dans notre base de données. Elle reste uniquement dans notre boîte de vérification jusqu’à notre décision.",
      deletion:
        "Nous la supprimons dès notre décision, favorable ou non. Nous ne gardons que la décision et sa date.",
      redact:
        "Vous pouvez masquer le numéro du document. Seuls votre nom et votre photo doivent être lisibles.",
    },
    fields: {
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
        label: "Selfie avec le document en main (facultatif)",
        description:
          "Accélère la vérification. Sur téléphone, vous pouvez le prendre ici même avec l’appareil photo.",
      },
      consent: {
        label:
          "J’accepte que unbottled.ai vérifie ce document pour débloquer mon accès API et le supprime après la décision.",
        description:
          "Obligatoire. Sans cet accord, nous ne pouvons pas consulter le document.",
        validation: {
          required:
            "Cochez la case pour nous autoriser à vérifier le document.",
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
        "Une personne de notre équipe l’examine, en général sous un jour ouvré. Nous vous envoyons le résultat par e-mail.",
    },
    done: "C’est noté. Nous vérifions à la main, en général sous un jour ouvré, et vous envoyons le résultat par e-mail. Votre photo est supprimée dès notre décision.",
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
        "Impossible de transmettre votre vérification pour examen. Rien n’a été conservé. Réessayez dans quelques minutes.",
    },
  },
  review: {
    list: {
      title: "Vérifications à examiner",
      titleShort: "Vérifications",
      description:
        "Vérifications d’identité d’acheteurs par carte qui veulent l’API complète avant la fin du délai d’attente. Les images sont dans l’e-mail de vérification.",
      response: {
        pending: "En attente de décision",
      },
      success: {
        title: "Liste chargée",
        description: "Ces vérifications attendent une décision.",
      },
      widget: {
        empty: "Aucune vérification en attente.",
        submitted: "Envoyée : {{date}}",
        selfie: "selfie joint",
        sameDocument:
          "Fichier identique envoyé par d’autres comptes : {{count}}",
        approve: "Approuver",
        reject: "Refuser",
      },
    },
    decide: {
      title: "Statuer sur une vérification",
      titleShort: "Statuer",
      description:
        "Approuvez ou refusez une vérification. L’e-mail de vérification avec les images est supprimé juste après.",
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
          description: "Affiché à l’utilisateur dans l’e-mail de résultat.",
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
        deleted: "L’e-mail de vérification avec les images est supprimé.",
        notDeleted:
          "Impossible de supprimer l’e-mail de vérification. Supprimez-le vous-même de la boîte dès maintenant.",
      },
      errors: {
        reasonRequired: "Choisissez un motif de refus.",
        notPending: "Cette vérification n’existe pas ou a déjà été traitée.",
      },
    },
  },
  mail: {
    approved: {
      subject: "Votre accès API est débloqué",
      greeting: "Bonjour {{name}},",
      body: "Nous avons vérifié votre pièce d’identité. Votre accès API est débloqué : plus de limite quotidienne, vos crédits fonctionnent pleinement sur l’API.",
    },
    rejected: {
      subject: "Votre vérification d’identité n’a pas abouti",
      greeting: "Bonjour {{name}},",
      body: "Nous n’avons pas pu valider votre vérification d’identité : {{reason}}.",
      next: "Vous pouvez envoyer une nouvelle photo depuis votre page de clés API. Vos crédits continuent de fonctionner dans le chat, et l’API garde son quota quotidien.",
    },
    deleted:
      "Nous avons supprimé la photo de votre document après cette décision.",
    link: "Vos clés API : {{url}}",
  },
};
