// oxlint-disable boilerplate/i18n-pattern -- replaces texts of other scopes, is none itself
import type { OwnScopeTexts } from "next-vibe/core/site/site-texts";

import type { SharedScopes } from "../../scopes";

/** The shared French texts in the words of this site: "vous", and nothing about chat or
 * credits. */
export const translations = {
  env: {
    appDescription:
      "Plateforme d’IA pour les entreprises et les administrations. Créez vos propres outils avec vos mots, sur votre serveur ou sur le nôtre.",
    group: {
      name: "Vibewerk",
    },
  },
  "chart-of-accounts/datev": {
    numbersTitle: "Les numéros de votre cabinet comptable",
    numbersHint:
      "Demandez ces deux numéros à votre cabinet comptable. Vous ne les saisissez qu’une fois.",
    accountLengthHint:
      "4 en général. N’en choisissez plus que si votre cabinet le demande.",
    accountsTitle: "Comptes inconnus de votre cabinet",
    accountsHint:
      "Votre comptabilité a quelques comptes à elle. Indiquez une fois le compte DATEV de chacun. En cas de doute, demandez à votre cabinet.",
    missingNumbers: "Les deux numéros de votre cabinet manquent.",
    billsWithoutFile:
      "Factures fournisseurs sans justificatif : {{count}}. Votre cabinet les demandera.",
    separateTax:
      "Écritures dont la taxe ne correspond pas aux montants : {{count}}. Elles sont transmises ligne par ligne. Prévenez votre cabinet.",
    ready: "Le fichier est prêt. Enregistrez-le et envoyez-le à votre cabinet.",
  },
  "messenger/providers/email/smtp-client": {
    components: {
      email: {
        tagline: "Dites ce qu’il vous faut. L’IA construit l’outil.",
        footer: {
          feedbackBody:
            "Vous avez trouvé une erreur, il vous manque une fonction ou vous avez une idée ? Écrivez-nous.",
        },
      },
    },
  },
  "vibe/agent/chat/threads/[threadId]/messages": {
    widget: {
      steps: {
        usedTools_one: "Vérifié dans le programme",
        usedTools_other: "Vérifié dans le programme",
        usedToolsIn_one: "Vérifié dans le programme",
        usedToolsIn_other: "Vérifié dans le programme",
      },
    },
  },
  "vibe/unified-ui/hooks": {
    widgets: { toolCall: { status: { complete: "Terminé" } } },
  },
  "messenger/greeting": {
    hey: "Bonjour,",
    heyNamed: "Bonjour {{fullName}},",
    hi: "Bonjour,",
    hiNamed: "Bonjour {{fullName}},",
    hello: "Bonjour,",
    helloNamed: "Bonjour {{fullName}},",
  },
  "user/public/login": {
    title: "Se connecter",
    description:
      "Votre compte montre où en est votre installation, et vos factures s’y trouvent.",
    actions: {
      submit: "Se connecter",
      submitting: "Connexion…",
    },
    fields: {
      email: {
        label: "Adresse e-mail",
        description: "L’adresse avec laquelle vous avez créé votre compte.",
        validation: {
          required: "Saisissez votre adresse e-mail.",
          invalid: "Saisissez une adresse e-mail valide.",
        },
      },
      password: {
        label: "Mot de passe",
        description: "Le mot de passe choisi à la création du compte.",
        validation: {
          required: "Saisissez votre mot de passe.",
        },
      },
      rememberMe: {
        label: "Rester connecté",
      },
    },
    footer: {
      createAccount: "Pas encore de compte ? Créez-en un",
    },
    twoFactorStep: {
      helper:
        "Saisissez le code à 6 chiffres de votre application d’authentification.",
      recoveryHelper:
        "Saisissez l’un de vos codes de secours. Chacun ne sert qu’une fois.",
    },
    errors: {
      pendingEmail:
        "Confirmez d’abord votre adresse e-mail, puis connectez-vous.",
      validation: {
        description: "Vérifiez vos informations et réessayez.",
      },
      unsaved: {
        description: "Vos modifications ne sont pas enregistrées.",
      },
    },
    success: {
      description: "Vous êtes connecté.",
      message: "Vous êtes connecté.",
    },
  },
  "user/public/signup": {
    form: {
      title: "Créer un compte",
      description:
        "Un seul compte pour votre commande, vos factures et votre installation.",
    },
    fields: {
      privateName: {
        label: "Votre nom",
        description: "C’est ainsi que nous nous adressons à vous.",
        placeholder: "Prénom et nom",
        validation: {
          required: "Indiquez votre nom.",
          maxLength: "100 caractères au maximum.",
        },
      },
      email: {
        label: "Adresse e-mail",
        description:
          "Elle sert à vous connecter. Nous vous envoyons un code pour la confirmer.",
        placeholder: "nom@exemple.fr",
        validation: {
          required: "Saisissez votre adresse e-mail.",
          invalid: "Saisissez une adresse e-mail valide.",
        },
      },
      password: {
        description:
          "Au moins 8 caractères, avec majuscule, minuscule et chiffre.",
        placeholder: "Choisissez un mot de passe",
        validation: {
          required: "Saisissez votre mot de passe.",
        },
      },
      confirmPassword: {
        validation: {
          required: "Répétez votre mot de passe.",
        },
      },
      acceptTerms: {
        descriptionPrefix: "Veuillez lire les",
        validation: {
          required:
            "Acceptez les conditions d’utilisation et confirmez que vous avez au moins 13 ans.",
        },
      },
    },
    confirmation: {
      title: "Regardez dans votre boîte de réception",
      description:
        "Terminez la création du compte avec le code ou le lien reçu par e-mail.",
      microsoftDelay:
        "Outlook et Hotmail distribuent nos e-mails avec du retard en ce moment. Regardez dans les indésirables ou prenez une autre adresse. Un nouveau code remplace l’ancien.",
      invalid:
        "Le code ou le lien n’est pas valide ou a expiré. Demandez un nouveau code.",
      expired:
        "Cette inscription a expiré. Recommencez pour recevoir un nouveau code.",
    },
    reminder: {
      subject: "Confirmez votre adresse e-mail pour {{appName}}",
      hint: "Vous avez commencé à créer un compte chez {{appName}}. Il ne manque que la confirmation de votre adresse e-mail. Ensuite vous pourrez commander et voir où en est votre installation.",
      button: "Confirmer l’adresse e-mail",
    },
    errors: {
      validation: {
        description: "Vérifiez vos informations et réessayez.",
      },
      unsaved: {
        description: "Vos modifications ne sont pas enregistrées.",
      },
    },
  },
  "user/public/verify-email": {
    creditsPrompt: {
      description:
        "Ouvrez le lien reçu par e-mail. En attendant, votre compte reste utilisable.",
    },
    email: {
      body: "Confirmez cette adresse. C’est là que nous envoyons vos factures et les nouvelles de votre installation.",
      reminder: {
        body: "Confirmez l’adresse de votre compte {{appName}} avec le lien ci-dessous.",
      },
    },
  },
  contacts: {
    widget: {
      openBalance: "Ce que le client vous doit",
      toBill: "Montant qu’il vous reste à facturer",
      nextFirstSale:
        "Le contact est créé. Vous pouvez maintenant préparer son devis.",
    },
  },
  contracts: {
    figures: {
      monthlyScope:
        "Les totaux portent sur toute votre entreprise. La recherche et les filtres ne les modifient pas.",
    },
  },
  expenses: {
    enums: {
      reportScope: {
        toApprove: "En attente de votre validation",
      },
    },
    widget: {
      unnamedApprover:
        "Une personne habilitée peut vérifier cette dépense. Demandez dans votre entreprise qui valide les frais.",
    },
    repayment: {
      explain:
        "Marquez le montant une fois le paiement effectué. La date est enregistrée. Vous pouvez ensuite saisir le paiement dans les comptes.",
    },
  },
  inventory: {
    stockList: {
      get: {
        widget: {
          valueMissing:
            "Indiquez ce que vous avez payé par pièce. La valeur de votre stock s’affiche alors ici.",
        },
      },
    },
  },
  "payment/estimate/[estimateId]/get": {
    widget: {
      nextSend:
        "Le devis est enregistré. Envoyez-le par e-mail, ou indiquez que vous l’avez déjà envoyé autrement.",
      nextAcceptDraft:
        "Le devis est enregistré. Si le client a déjà accepté, vous pouvez créer la commande.",
    },
  },
  "payment/invoice/[invoiceId]/get": {
    widget: {
      cancelledSummary: "Votre client n’a plus à régler cette facture.",
    },
  },
  projects: {
    widget: {
      taskAdded:
        "« {{title}} » a été ajoutée. Vous pouvez saisir la tâche suivante.",
      emptyTasksHint:
        "Donnez un nom à la première tâche. Vous pouvez lui fixer sa propre échéance dans les autres informations.",
    },
    projectCreate: {
      description:
        "Donnez un nom à votre projet. Si vous connaissez la date de fin, indiquez-la tout de suite.",
      success: {
        description: "Vous pouvez maintenant ajouter les tâches du projet.",
      },
    },
  },
  purchasing: {
    deliveryProgress: {
      draftSaved:
        "Brouillon enregistré. Passez la commande auprès du fournisseur, puis indiquez ici qu’elle est partie.",
    },
  },
  "vibe/ui/locale-picker": {
    description:
      "Choisissez votre langue, et votre pays pour la TVA et les factures.",
    regionHint: "Affiche ce qui vaut dans votre pays.",
    noResults: "Aucun pays trouvé. Essayez un autre nom.",
  },
  "products/catalog/[productId]/update": {
    patch: {
      productDescription: {
        placeholder: "Ce que le client doit savoir",
      },
      purchasePrice: {
        description:
          "Saisissez ce que vous payez par unité hors taxes. Le classement s’en sert pour estimer les coûts d’achat manquants.",
      },
    },
  },
  "payment/bill/[billId]/get": {
    widget: {
      creditNext:
        "Votre paiement est enregistré. Si le fournisseur vous a envoyé un avoir, saisissez-le ici.",
      draftNext:
        "Votre brouillon est enregistré. Comparez-le à la facture d’origine, puis validez-le.",
    },
  },
} satisfies OwnScopeTexts<SharedScopes>;
