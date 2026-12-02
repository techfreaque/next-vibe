import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Politique de confidentialité : {{appName}}",
    category: "Juridique",
    description:
      "Comment {{appName}} protège votre vie privée, gère vos discussions, le mode incognito et détaille chaque fournisseur d'IA et de paiement.",
    imageAlt: "Politique de confidentialité",
    keywords:
      "politique de confidentialité, protection des données, vie privée, confidentialité {{appName}}",
    ogTitle: "Politique de confidentialité : {{appName}}",
    ogDescription:
      "Comment {{appName}} protège votre vie privée, gère vos discussions, le mode incognito et détaille chaque fournisseur d'IA et de paiement.",
    twitterTitle: "Politique de confidentialité : {{appName}}",
    twitterDescription:
      "Comment {{appName}} protège votre vie privée, gère vos discussions, le mode incognito et détaille chaque fournisseur d'IA et de paiement.",
  },
  printAriaLabel: "Imprimer la politique de confidentialité",
  onThisPage: "Sur cette page",
  printButton: "Imprimer",
  title: "Politique de confidentialité",
  lastUpdated: "Dernière mise à jour : 2 décembre 2026",
  bindingVersionNotice:
    "Cette traduction est fournie à titre informatif. Seule la version allemande de ce document fait foi.",
  introduction:
    "Chez {{appName}}, nous prenons votre vie privée au sérieux. La présente politique de confidentialité explique comment nous collectons, utilisons et protégeons vos données personnelles lorsque vous utilisez notre plateforme de chat IA non censurée.",
  sections: {
    informationCollect: {
      title: "Informations que nous collectons",
      description:
        "Nous collectons les informations que vous nous fournissez directement ainsi que des informations recueillies automatiquement lorsque vous utilisez notre service.",
    },
    personalData: {
      title: "Données personnelles",
      description:
        "Nous pouvons collecter les données personnelles suivantes :",
      items: {
        name: "Nom et coordonnées",
        email: "Adresse e-mail",
        phone: "Numéro de téléphone (facultatif)",
        company: "Nom de l'entreprise (facultatif)",
        billing: "Informations de facturation et de paiement",
        payment: "Moyen de paiement et détails des transactions",
      },
    },
    socialMediaData: {
      title: "Données des réseaux sociaux",
      description:
        "Si vous connectez des comptes de réseaux sociaux, nous pouvons collecter les informations de profil et les données associées, dans la mesure permise par ces plateformes.",
    },
    derivativeData: {
      title: "Données dérivées",
      description:
        "Nous pouvons produire, à partir de votre utilisation, des données anonymisées et agrégées afin d'améliorer nos services.",
    },
    useOfInformation: {
      title: "Utilisation de vos informations",
      description:
        "Nous utilisons les informations collectées à diverses fins, notamment :",
      items: {
        provide: "Fournir et maintenir nos services de chat IA",
        process: "Traiter vos transactions et gérer votre compte",
        send: "Vous envoyer des mises à jour, des newsletters et des communications marketing",
        respond: "Répondre à vos demandes et assurer le support client",
        monitor:
          "Surveiller et analyser les usages afin d'améliorer notre plateforme",
        personalize:
          "Personnaliser votre expérience et vous proposer des contenus pertinents",
      },
    },
    hosting: {
      title: "Où vos données sont stockées",
      servers:
        "Votre compte, vos conversations, vos souvenirs, vos fichiers et vos données de paiement sont stockés sur des serveurs virtuels que nous louons à Hostinger dans des centres de données situés en Allemagne. La base de données (PostgreSQL), le stockage de fichiers (MinIO) et le cache (Redis) tournent sur ces serveurs et sont exploités par nous. Nous n'utilisons aucun autre stockage cloud.",
      replica:
        "Une sauvegarde quotidienne est conservée sur du matériel contrôlé par l'exploitant en Allemagne.",
      email:
        "Notre serveur de messagerie tourne sur un serveur virtuel en Suisse. La Commission européenne reconnaît que la Suisse assure un niveau de protection des données adéquat.",
    },
    disclosure: {
      title: "Divulgation des informations",
      description:
        "Nous pouvons divulguer vos informations lorsque la loi l'exige ou pour protéger nos droits et notre sécurité.",
    },
    businessTransfers: {
      title: "Changement d'exploitant",
      description:
        "Si le service est transféré à un nouvel exploitant, vos données peuvent lui être transmises.",
    },
    thirdParty: {
      title: "Services tiers",
      description:
        "Nous ne transmettons des données personnelles qu'aux prestataires listés ci-dessous, et seulement dans la mesure où chacun en a besoin pour sa mission. Votre compte, vos conversations et vos fichiers sont stockés sur nos propres serveurs en Allemagne.",
      aiNotice:
        "Quand vous discutez ou générez des médias, la requête part chez le fournisseur du modèle choisi. Elle contient ce dont le modèle a besoin pour répondre : votre message, les messages précédents de la conversation, les pièces jointes, les instructions et souvenirs utilisés par l'IA, ainsi que le nom d'affichage de votre profil. Nous n'envoyons ni votre adresse e-mail ni l'identifiant de votre compte. Des intermédiaires comme OpenRouter, NanoGPT et Venice transmettent la requête à l'entreprise qui exploite le modèle, par exemple OpenAI, Anthropic, Google, xAI, DeepSeek ou Mistral. La durée de conservation d'une requête et l'usage qu'un fournisseur peut en faire relèvent de ses propres conditions. Nous n'entraînons aucun modèle d'IA sur vos conversations (voir la section consacrée à l'entraînement de l'IA).",
      transfers:
        "Plusieurs prestataires sont établis hors de l'UE, principalement aux États-Unis. Lorsqu'un prestataire propose les clauses contractuelles types de la Commission européenne, comme Stripe, Whop, OpenRouter et Eden AI, le transfert repose sur celles-ci. Certains prestataires n'offrent aucune garantie de ce type ; NanoGPT, par exemple, indique ne proposer ni accord de traitement des données ni clauses contractuelles types. Une requête n'est envoyée à un tel prestataire que si vous choisissez l'un de ses modèles, et le transfert est alors nécessaire à l'exécution de votre demande (article 49, paragraphe 1, point b), du RGPD).",
      labels: {
        purpose: "Finalité",
        data: "Données transmises",
        privacyPolicy: "Politique de confidentialité",
        training: "Conservation et entraînement",
      },
      groups: {
        hosting: "Hébergement et stockage",
        email: "E-mail",
        payments: "Paiements",
        ai: "Modèles d'IA",
        web: "Recherche web et chargement de pages",
      },
      providers: {
        hostinger: {
          purpose:
            "Nous loue les serveurs virtuels qui font tourner la plateforme. Nous exploitons nous-mêmes la base de données, le stockage de fichiers (MinIO) et le cache (Redis) sur ces serveurs. Aucun service de stockage cloud séparé n'intervient.",
          data: "Tout ce qui est stocké sur la plateforme : données de compte, conversations, souvenirs, fichiers envoyés et générés, historique des paiements.",
          location: "Serveurs en Allemagne, société en Lituanie (UE)",
        },
        hosttech: {
          purpose:
            "Nous loue le serveur virtuel sur lequel nous exploitons notre propre serveur de messagerie (mailcow). Celui-ci envoie les codes d'inscription, reçus et newsletters, et reçoit les e-mails que vous nous écrivez.",
          data: "Adresse e-mail, nom, contenu des e-mails.",
          location: "Suisse (décision d'adéquation de l'UE)",
        },
        whop: {
          purpose:
            "Paiements par carte des abonnements et des packs de crédits, et factures correspondantes.",
          data: "Nom, adresse e-mail, adresse de facturation, données de paiement, montants, l'identifiant de votre compte. Nous ne voyons jamais votre numéro de carte complet.",
          location: "États-Unis",
        },
        stripe: {
          purpose:
            "Paiements par carte des abonnements souscrits via Stripe. Les nouveaux paiements passent actuellement par Whop.",
          data: "Nom, adresse e-mail, adresse de facturation, données de paiement, montants, l'identifiant de votre compte. Nous ne voyons jamais votre numéro de carte complet.",
          location:
            "Stripe Payments Europe, Ltd., Irlande (UE) ; société mère aux États-Unis",
        },
        paypal: {
          purpose:
            "Uniquement si vous avez payé avec PayPal lors du paiement Stripe.",
          data: "Nom, adresse e-mail, données de paiement, montants.",
          location: "PayPal (Europe) S.à r.l. et Cie, S.C.A., Luxembourg (UE)",
        },
        nowpayments: {
          purpose: "Paiements en cryptomonnaies.",
          data: "L'identifiant de votre compte dans le numéro de commande, produit et montant, données de portefeuille et de transaction. Pour les paiements crypto récurrents, aussi votre adresse e-mail.",
          location: "Saint-Vincent-et-les-Grenadines",
        },
        openrouter: {
          purpose:
            "Achemine la plupart des modèles de chat (par exemple d'OpenAI, Anthropic, Google, xAI, DeepSeek, Mistral et Qwen) et certains modèles d'image et de vidéo vers l'entreprise qui les exploite.",
          data: "Contenu de la requête IA décrit ci-dessus. L'entreprise qui exploite le modèle reçoit le même contenu.",
          location: "États-Unis",
          training:
            "OpenRouter indique ne pas entraîner de modèles sur les requêtes. L'entreprise qui exploite le modèle peut conserver les requêtes et, pour certains modèles, les utiliser pour l'entraînement selon ses propres conditions. Nous ne limitons pas actuellement l'acheminement aux fournisseurs qui excluent la conservation ou l'entraînement.",
        },
        nanogpt: {
          purpose: "Modèles de chat, d'image et de vidéo, synthèse vocale.",
          data: "Contenu de la requête IA, texte que vous faites lire à voix haute.",
          location: "États-Unis",
          training:
            "NanoGPT indique ne pas entraîner de modèles sur les requêtes et ne conserver par défaut aucun contenu des prompts. Selon NanoGPT, quelques modèles et routes spécialement signalés font exception.",
        },
        venice: {
          purpose: "Modèles de chat, d'image et de vidéo non censurés.",
          data: "Contenu de la requête IA.",
          location: "États-Unis",
          training:
            "Venice indique ne pas conserver le contenu des prompts ni des réponses. Pour certains modèles, elle transmet les requêtes à d'autres fournisseurs, qui peuvent les conserver selon leurs propres conditions.",
        },
        uncensoredAi: {
          purpose: "Modèle de chat UncensoredLM.",
          data: "Contenu de la requête IA.",
          location: "États-Unis",
          training:
            "uncensored.ai indique que vos données ne sont pas utilisées pour entraîner des modèles d'IA. Elle transmet les requêtes à son fournisseur de calcul Parasail AI, qui peut conserver des données temporairement.",
        },
        openuncensored: {
          purpose: "Modèles de chat abliterated et non censurés.",
          data: "Contenu de la requête IA.",
          location: "États-Unis",
          training:
            "OpenUncensored indique ne pas journaliser le texte des prompts ni des réponses, mais uniquement les métadonnées des requêtes, comme l'heure, le modèle et le nombre de tokens. Sa politique ne traite pas de l'entraînement ; les hébergeurs vers lesquels il achemine les requêtes appliquent leurs propres conditions.",
        },
        freedomgpt: {
          purpose: "Modèles de chat FreedomGPT.",
          data: "Contenu de la requête IA.",
          location: "États-Unis",
          training:
            "La politique de FreedomGPT ne précise pas si les requêtes API sont conservées ou utilisées pour l'entraînement. Elle indique utiliser les données pour améliorer son service.",
        },
        gabAi: {
          purpose: "Modèles de chat Gab AI.",
          data: "Contenu de la requête IA.",
          location: "États-Unis",
          training:
            "La politique de Gab AI ne traite pas de la conservation des requêtes IA ni de leur utilisation pour l'entraînement.",
        },
        modelslab: {
          purpose: "Modèles d'image, de vidéo et de musique.",
          data: "Votre prompt et les images jointes.",
          location: "Inde",
          training:
            "La politique de ModelsLab ne traite pas de la conservation des requêtes ni de leur utilisation pour l'entraînement.",
        },
        edenAi: {
          purpose:
            "Transcription vocale et synthèse vocale. Transmet l'audio ou le texte au moteur vocal utilisé.",
          data: "Enregistrements vocaux que vous transcrivez, texte que vous faites lire à voix haute.",
          location: "France (UE)",
          training:
            "Eden AI indique que les données des clients ne sont jamais utilisées pour entraîner des modèles d'IA et que le contenu des requêtes n'est pas conservé par défaut. Elle est certifiée ISO/IEC 27001.",
        },
        braveSearch: {
          purpose: "Recherche web quand l'IA cherche sur internet.",
          data: "La requête de recherche rédigée par l'IA. Aucune donnée de compte.",
          location: "États-Unis",
          training:
            "Brave conserve les requêtes de recherche pendant 90 jours au maximum. Sa politique ne traite pas de l'entraînement.",
        },
        mojeekSearch: {
          purpose: "Recherche web quand l'IA cherche sur internet.",
          data: "La requête de recherche rédigée par l'IA. Aucune donnée de compte.",
          location: "Royaume-Uni",
          training:
            "Mojeek indique ne pas utiliser les requêtes API à ses propres fins et les conserver pendant 90 jours au maximum pour corriger des erreurs.",
        },
        yepSearch: {
          purpose: "Recherche web quand l'IA cherche sur internet.",
          data: "La requête de recherche rédigée par l'IA. Aucune donnée de compte.",
          location: "Singapour",
          training:
            "Nous n'avons pas pu vérifier ce que Yep publie sur la conservation des requêtes ; ses propres conditions s'appliquent.",
        },
        kagi: {
          purpose:
            "Recherche web et réponses web courtes quand l'IA cherche sur internet.",
          data: "La requête de recherche rédigée par l'IA. Aucune donnée de compte.",
          location: "États-Unis",
          training:
            "Kagi indique n'enregistrer les requêtes API que temporairement et sans les rattacher à un compte. Sa politique ne traite pas de l'entraînement.",
        },
        scrappey: {
          purpose: "Charge une page web quand l'IA lit un lien.",
          data: "L'adresse de la page. Aucune donnée de compte.",
          location: "UE",
          training:
            "Scrappey traite l'adresse de la page en tant que sous-traitant dans l'UE. Sa politique ne traite pas de l'entraînement.",
        },
      },
    },
    training: {
      title: "Entraînement de l'IA sur vos contenus",
      ours: "Nous n'entraînons ni n'affinons aucun modèle d'IA sur vos conversations, fichiers, enregistrements vocaux ou tout autre contenu, et nous ne vendons ni ne concédons sous licence vos contenus à quiconque à des fins d'entraînement. Vos contenus servent uniquement à répondre à vos demandes.",
      providers:
        "Chaque requête est envoyée au fournisseur du modèle que vous choisissez. Ce que ce fournisseur peut conserver ou utiliser pour l'entraînement relève de ses propres conditions. La liste des prestataires ci-dessus indique, pour chaque fournisseur d'IA et de recherche, ce qu'il publie sur la conservation des requêtes et leur utilisation pour l'entraînement, avec un lien vers sa politique.",
      optOut:
        "Il n'y a rien à refuser de notre côté, car nous n'entraînons aucun modèle. Pour qu'une requête ne parvienne pas à un fournisseur, choisissez un modèle d'un autre fournisseur : le sélecteur de modèles indique qui exploite chaque modèle. N'entrez pas de données que vous ne partageriez pas avec le fournisseur du modèle que vous utilisez.",
    },
    retention: {
      title: "Durées de conservation et suppression",
      description: "Combien de temps nous conservons quoi :",
      items: {
        account:
          "Données de compte, conversations, souvenirs et fichiers : tant que votre compte existe. Vous pouvez supprimer à tout moment des conversations, dossiers et souvenirs individuels.",
        deletion:
          "La suppression du compte dans les paramètres prend effet immédiatement. Votre profil, vos conversations, vos souvenirs, vos adresses, votre abonnement, vos données de parrainage et votre abonnement à la newsletter sont supprimés. Les fichiers que vous avez envoyés ou générés sont supprimés automatiquement dans un délai d'une heure. Les données personnelles figurant dans les enregistrements de visiteur associés et dans les demandes de contact sont effacées. Le registre des crédits est conservé sans aucun lien avec vous. Les factures et les données de paiement sont conservées 8 ans sans lien avec votre compte, comme l'exige le droit fiscal.",
        backups:
          "Sauvegardes : les données supprimées disparaissent de toutes les sauvegardes dans un délai de 35 jours.",
        guestMedia:
          "Médias créés sans compte : supprimés 4 mois après leur création si vous ne créez jamais de compte.",
        leads:
          "Enregistrements des visiteurs sans compte (identifiant du navigateur, langue, mode d'arrivée et, si vous avez utilisé le formulaire de contact, vos coordonnées) : aucune durée de suppression automatique n'est encore prévue. Écrivez-nous et nous les supprimons.",
        logs: "Journaux d'erreurs, qui peuvent contenir l'identifiant de votre compte : 180 jours. Quand vous supprimez votre compte, votre identifiant y est remplacé par un pseudonyme aléatoire.",
        billing:
          "Factures et données de paiement : conservées par nos prestataires de paiement et dans notre comptabilité pendant la durée imposée par le droit fiscal et commercial. Nous les conservons 8 ans, après la suppression du compte sans aucun lien avec celui-ci.",
      },
    },
    legal: {
      title: "Base juridique du traitement",
      description:
        "Nous traitons vos données personnelles sur les bases juridiques suivantes du RGPD :",
      items: {
        contract:
          "Contrat (art. 6.1.b RGPD) : votre compte, vos conversations, fichiers et souvenirs, la transmission de vos requêtes au fournisseur du modèle choisi, les paiements, le support client et la conservation de votre confirmation de majorité pour les modèles non censurés.",
        consent:
          "Consentement (art. 6.1.a RGPD) : la newsletter. Vous pouvez retirer votre consentement à tout moment pour l'avenir.",
        legalObligation:
          "Obligation légale (art. 6.1.c RGPD) : la conservation des factures et justificatifs de paiement exigée par le droit fiscal et commercial, et les communications aux autorités lorsque la loi l'exige.",
        legitimateInterests:
          "Intérêts légitimes (art. 6.1.f RGPD) : la sécurité de la plateforme, la prévention des abus et de la fraude, les journaux d'erreurs, l'amélioration du service à partir de données d'utilisation agrégées et l'analyse agrégée des canaux par lesquels les gens nous trouvent.",
      },
    },
    security: {
      title: "Mesures de sécurité",
      description:
        "Nous mettons en œuvre des mesures de sécurité techniques et organisationnelles appropriées pour protéger vos données personnelles contre tout accès, toute modification, toute divulgation ou toute destruction non autorisés. Toutefois, aucune méthode de transmission sur Internet n'est sûre à 100 %.",
      certificates:
        "Nos mesures comprennent notamment : un accès administrateur aux serveurs uniquement par clés SSH, une base de données et un stockage de fichiers inaccessibles depuis internet, HTTPS pour toutes les connexions et des mots de passe stockés uniquement sous forme de hachages Argon2id. Nous ne détenons aucune certification propre, telle que l'ISO 27001. Notre hébergeur indique que Hostinger Operations, UAB est certifiée ISO/IEC 27001:2022.",
    },
    rights: {
      title: "Vos droits en matière de protection des données",
      description:
        "En vertu de la législation sur la protection des données, vous disposez de certains droits concernant vos données personnelles :",
      items: {
        access: "Droit d'accès à vos données personnelles",
        correction:
          "Droit de rectification des données inexactes ou incomplètes",
        deletion:
          "Droit à l'effacement : supprimez votre compte depuis les paramètres et vos données personnelles sont effacées",
        objection: "Droit d'opposition au traitement de vos données",
        portability:
          "Droit à la portabilité des données : exportez vos données au format JSON depuis les paramètres, avec des liens de téléchargement vers vos fichiers envoyés et générés",
        complaint:
          "Droit d'introduire une réclamation auprès d'une autorité de contrôle. L'autorité compétente à notre égard est l'Office bavarois de contrôle de la protection des données (BayLDA), à Ansbach.",
      },
      request:
        "Utilisez les paramètres pour exporter vos données ou supprimer votre compte. Pour toute autre demande, ou si vous préférez l'e-mail, écrivez-nous. Nous répondons dans un délai d'un mois.",
    },
    business: {
      title: "Clients professionnels",
      description:
        "Si vous utilisez {{appName}} à des fins professionnelles et traitez ainsi des données personnelles d'autres personnes, nous concluons avec vous un accord de traitement des données conformément à l'article 28 du RGPD. Il décrit notre hébergement, nos sous-traitants ultérieurs et nos mesures de sécurité.",
      link: "Accord de traitement des données (modèle)",
    },
    cookies: {
      title: "Cookies et suivi",
      description:
        "Aucun traceur tiers, aucun pixel publicitaire, aucune empreinte numérique (fingerprinting). Un cookie interne (first-party) permet d'identifier votre navigateur auprès de nous. Pour savoir quels canaux amènent des personnes qui restent, nous enregistrons comment vous êtes arrivé la première fois et la dernière fois via un lien balisé : les balises de campagne du lien (utm_source, utm_medium, utm_campaign, utm_content, utm_term), le domaine du site référent (jamais l'adresse complète), la page d'arrivée (sans sa chaîne de requête) et un éventuel code de parrainage. Nous notons ensuite la date de votre premier chat, de votre inscription, de la confirmation de la newsletter, de votre paiement et de vos renouvellements. Ces données sont associées à votre compte lors de votre inscription, utilisées uniquement de manière agrégée pour évaluer les canaux marketing, jamais vendues ni partagées, et supprimées avec votre compte.",
    },
    guestMedia: {
      title: "Médias créés sans compte",
      description:
        "Les images, fichiers audio et vidéos générés sans compte, y compris en mode incognito, sont stockés sur nos serveurs afin de pouvoir être affichés et téléchargés. Si vous ne créez jamais de compte, ces fichiers sont automatiquement supprimés au bout de 4 mois.",
    },
    thirdPartySites: {
      title: "Sites web tiers",
      description:
        "Notre service peut contenir des liens vers des sites web tiers. Nous ne sommes pas responsables des pratiques de ces sites externes en matière de confidentialité. Nous vous invitons à consulter leurs politiques de confidentialité.",
    },
    children: {
      title: "Enfants et adolescents",
      description:
        "Notre service s'adresse aux personnes âgées de 13 ans et plus. Nous ne collectons pas sciemment de données concernant des enfants de moins de 13 ans. Si nous apprenons que cela s'est produit, nous supprimons ces données.",
      consent:
        "Lorsque nous traitons des données sur la base du consentement, par exemple pour la newsletter, le consentement d'une personne de moins de 16 ans n'est valable que s'il est donné ou autorisé par le titulaire de l'autorité parentale (article 8 du RGPD).",
      adult:
        "Les modèles non censurés sont réservés aux adultes. Avant la première utilisation, vous confirmez une seule fois que vous avez au moins 18 ans. Nous enregistrons que vous l'avez confirmé, à quelle date et quelle version du texte de confirmation vous avez acceptée, avec votre compte ou, si vous n'en avez pas, avec la session de votre navigateur. Vous pouvez retirer cette confirmation dans les paramètres.",
    },
    changes: {
      title: "Modifications de la présente politique",
      description:
        "Nous pouvons mettre à jour la présente politique de confidentialité de temps à autre. Nous vous informerons de toute modification importante.",
    },
    controller: {
      description:
        "Le responsable du traitement de vos données au sens du RGPD est {{operator}}, {{address}}.",
    },
    gdpr: {
      title: "Conformité au RGPD",
      description:
        "Pour les utilisateurs situés dans l'Union européenne, nous respectons les droits que vous confère le RGPD. Exportez vos données à tout moment depuis les paramètres. Ce qui se passe lorsque vous supprimez votre compte et la durée de conservation des autres données sont décrits dans la section Durées de conservation et suppression. Les statistiques agrégées anonymes sont conservées. Contactez-nous pour toute demande que les paramètres ne couvrent pas.",
    },
  },
  post: {
    title: "Politique de confidentialité",
    description: "Endpoint de la politique de confidentialité",
    form: {
      title: "Configuration de la politique de confidentialité",
      description:
        "Configurer les paramètres de la politique de confidentialité",
    },
    response: {
      title: "Réponse",
      description: "Données de réponse de la politique de confidentialité",
    },
    errors: {
      unauthorized: {
        title: "Non autorisé",
        description: "Authentification requise",
      },
      validation: {
        title: "Erreur de validation",
        description: "Paramètres de requête invalides",
      },
      server: {
        title: "Erreur serveur",
        description: "Une erreur interne du serveur s'est produite",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Une erreur inconnue s'est produite",
      },
      network: {
        title: "Erreur réseau",
        description: "Une erreur réseau s'est produite",
      },
      forbidden: {
        title: "Accès interdit",
        description: "Accès refusé",
      },
      notFound: {
        title: "Introuvable",
        description: "Ressource introuvable",
      },
      conflict: {
        title: "Conflit",
        description: "Un conflit de données s'est produit",
      },
    },
    success: {
      title: "Succès",
      description: "Opération réussie",
    },
  },
};
