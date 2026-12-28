import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  nav: {
    home: "Accueil",
  },
  breadcrumb: "Aide",
  meta: {
    contact: {
      title: "Aide {{appName}} : crédits, chat et API",
      description:
        "Comment utiliser vos crédits, lancer un chat sans censure ou retrouver votre clé API ? Si vous êtes bloqué, contactez l’assistance.",
      category: "Support",
      imageAlt: "Centre d'aide {{appName}}",
      keywords:
        "aide {{appName}}, FAQ {{appName}}, support chat IA, aide IA non censurée, crédits IA, accès API IA",
      ogTitle: "Centre d'aide IA sans censure | {{appName}}",
      ogDescription:
        "Réponses rapides sur les modèles IA sans censure, crédits gratuits, confidentialité, clés API et auto-hébergement.",
      twitterTitle: "Centre d'aide IA sans censure | {{appName}}",
      twitterDescription:
        "Réponses sur les modèles IA sans censure, crédits gratuits, API et support direct.",
    },
  },
  pages: {
    help: {
      title: "Comment pouvons-nous vous aider ?",
      subtitle:
        "D'abord les réponses rapides. Des guides pour aller plus loin. Un humain quand il le faut.",
      guide: {
        title: "Demandez au guide du site",
        body: "Ouvrez une conversation avec le plan du site. Demandez où aller ou par quoi commencer.",
        open: "Ouvrir le chat du guide",
        apiKeys: "Clés API",
        prompt:
          "Aide-moi à utiliser {{appName}}. Demande-moi d’abord ce que je veux faire. Explique ensuite brièvement la prochaine étape et donne un lien vers la page pertinente en utilisant uniquement le répertoire ci-dessous. Dis-moi quand contacter l’assistance.",
      },
      topics: {
        title: "Trouvez votre chemin",
        models: {
          title: "Modèles",
          body: "Comparez {{modelCount}} modèles de chat par prix, contexte et niveau de censure.",
        },
        uncensored: {
          title: "Chat IA non censuré",
          body: "Quels modèles sans censure répondent sans détour, et comment démarrer.",
        },
        skills: {
          title: "Skills",
          body: "Des spécialistes et des personnages prêts à l'emploi. Ou créez le vôtre.",
        },
        studio: {
          title: "Media Studio",
          body: "Images, vidéo, musique, voix et transcription au même endroit.",
        },
        pricing: {
          title: "Formules et crédits",
          body: "Ce que contient une formule, le fonctionnement des crédits et la recharge.",
        },
        api: {
          title: "Documentation API",
          body: "Endpoints compatibles OpenAI et Anthropic, avec des exemples à copier.",
        },
        selfHost: {
          title: "Auto-hébergement",
          body: "Faites tourner votre propre instance à partir du code open source.",
        },
        security: {
          title: "Sécurité et données",
          body: "Hébergement en Allemagne, chiffrement en transit, statut au repos et DPA.",
        },
      },
      directSupport: {
        title: "Support direct",
        footerLabel: "Aide et support",
        note: "Le formulaire et l'e-mail arrivent directement à notre équipe, en plus de Discord pour la communauté. Nous ne proposons pas de chat en direct ni de support téléphonique.",
        formCta: "Envoyer un message",
        statusCta: "Statut du service",
      },
      info: {
        title: "Toujours bloqué ? Écrivez-nous",
        intro:
          "Envoyez un message ci-dessous ou contactez-nous directement. Nous lisons chaque demande.",
        discord: "Discord",
      },
      notAllowed: {
        title: "Ce qui est interdit",
        intro:
          "Nous n'ajoutons aucun filtre maison, et un contenu choquant mais légal est autorisé. Ce qui suit est illégal quel que soit le modèle utilisé, et interdit sur {{appName}} :",
        items: {
          csam: "Tout contenu sexuel impliquant des mineurs, sous n'importe quelle forme, y compris dessins, fiction ou images générées par IA.",
          intimate:
            "Images, vidéos ou sons intimes ou sexuels d'une personne réelle sans son consentement, deepfakes compris.",
          deepfakes:
            "Fausses images ou clones vocaux de personnes réelles présentés comme authentiques pour tromper, diffamer, harceler ou faire chanter.",
          impersonation:
            "Se faire passer pour une personne, une entreprise ou une autorité réelle pour escroquer ou hameçonner.",
          otherLaw:
            "Tout autre usage contraire à la loi, par exemple l'appel à la violence.",
        },
        consequences:
          "Si nous en avons connaissance, nous pouvons supprimer le contenu et fermer le compte sans préavis. Lorsque la loi l'impose, notamment pour les contenus pédocriminels, nous le signalons aux autorités.",
        link: "Toutes les règles dans nos Conditions d'utilisation",
      },
      guides: {
        title: "Guides populaires",
      },
      faq: {
        title: "Questions fréquentes",
        more: "En savoir plus",
        questions: {
          q1: {
            question: "Qu'est-ce que {{appName}} ?",
            answer:
              "{{appName}} est une plateforme de chat IA avec {{modelCount}} modèles : grand public, ouverts et non censurés. Vous choisissez le modèle, et avec lui le niveau de filtrage. Skills, dossiers, génération de médias et API en plus.",
          },
          q2: {
            question: "Quels moyens de paiement acceptez-vous ?",
            answer:
              "Carte via Whop, plus les cryptomonnaies (Bitcoin, Ethereum, stablecoins) via NOWPayments. Formules dès {{subscriptionPrice}} par mois. Les packs de crédits servent de recharge aux abonnés.",
          },
          q3: {
            question: "Comment fonctionne le système de crédits ?",
            answer:
              "Chaque modèle coûte des crédits à l'usage. Des crédits gratuits pour démarrer. Avec la facturation mensuelle, chaque paiement ajoute des crédits : {{subscriptionPrice}} pour {{subscriptionCredits}}, {{plusPrice}} pour {{plusCredits}}, {{proPrice}} pour {{proCredits}}, {{ultraPrice}} pour {{ultraCredits}}. Besoin de plus ? Les abonnés rechargent avec des packs de crédits ({{packPrice}} pour {{packCredits}} crédits). Les crédits des packs n'expirent jamais et fonctionnent sur les {{modelCount}} modèles d'IA.",
          },
          q4: {
            question: "Mes données sont-elles privées et sécurisées ?",
            answer:
              "Les dossiers privés ne sont visibles que par vous. Le mode incognito garde l'historique des conversations hors de nos serveurs, mais les fichiers médias générés y restent stockés. Depuis les paramètres, exportez toutes vos données ou supprimez votre compte et les données personnelles associées. Nous ne vendons jamais vos données.",
          },
          q5: {
            question: "Puis-je essayer sans compte ?",
            answer:
              "Oui. Les invités reçoivent jusqu'à {{freeCreditsGuest}} crédits gratuits par mois. Un compte gratuit et vérifié passe à {{freeCreditsSignedIn}}, et un abonnement confirmé à la newsletter à {{freeCreditsMax}}.",
          },
          q6: {
            question:
              "Quelle différence entre modèles ablitérés et non censurés ?",
            answer:
              "Les modèles ablitérés sont des modèles grand public dont on a retiré le réflexe de refus : ils répondent au lieu d'esquiver. Uncensored LM est différent : il est entraîné sur des livres et des documents bannis de l'internet grand public, ce qui donne un modèle aux opinions politiques à contre-courant.",
          },
          longChats: {
            question:
              "Comment conserver une longue conversation ou une campagne ?",
            answer:
              "Démarrez dans le dossier Privé pour enregistrer la conversation dans votre compte. Les conversations en mode incognito restent dans le navigateur utilisé. Téléchargez une copie avant d’effacer les données du site ou de changer de navigateur. Dans le menu de la conversation, choisissez Exporter, puis Markdown (lisible) ou JSON (toutes les données). Quand l’IA résume les anciens messages, vous pouvez toujours lire les originaux dans la conversation. Tenez un journal de campagne dans Documents, dans Cortex. Demandez à l’IA de le lire au début de chaque session et de le mettre à jour à la fin. Vous pouvez augmenter le budget de mémoire du contexte d’un favori ou d’une compétence personnalisée dans la limite du modèle. Envoyer un historique plus long peut augmenter le coût de chaque réponse.",
          },
          q7: {
            question: "Comment obtenir l'accès à l'API ?",
            answer:
              "Les clés API se débloquent avec votre premier achat, une formule ou un pack de crédits. Les crédits gratuits ne débloquent pas l'API. Créez ensuite une clé dans votre compte et pointez n'importe quel client OpenAI ou Anthropic vers notre URL de base.",
          },
          q8: {
            question:
              "Puis-je faire tourner {{appName}} sur mon propre serveur ?",
            answer:
              "Oui. Le code est open source. Clonez le dépôt, lancez bun i puis vibe dev, et terminez la configuration dans le navigateur. Vous pouvez relier votre instance à votre compte {{appName}}.",
          },
          q9: {
            question: "L'IA peut-elle travailler seule, comme Codex ?",
            answer:
              "Oui. Dans le chat, elle enchaîne jusqu'à {{steps}} étapes d'outils par réponse sans vous redemander : elle cherche sur le web, lit des pages, enregistre dans vos mémoires et documents, et génère des images ou des vidéos. Réglez la limite entre {{minSteps}} et {{maxSteps}} dans les paramètres du chat. Autopilot fait avancer vos tâches en cours à heures fixes pendant votre absence. Pour le code, une instance auto-hébergée confie les tâches à Claude Code, Codex ou OpenCode sur votre propre machine.",
          },
          q10: {
            question: "Pourquoi une réponse prend-elle parfois du temps ?",
            answer:
              "Certains modèles réfléchissent avant d'écrire, et les gros modèles chez des fournisseurs saturés répondent plus lentement. Tant que le modèle travaille, le chat affiche « Réflexion en cours… » ou « Réponse en cours de réception… » : vous savez que ça avance. Si un fournisseur est surchargé ou a épuisé son quota, nous relançons automatiquement. Si la connexion au fournisseur coupe, un message clair s'affiche aussitôt et vous pouvez réessayer ou changer de modèle. Le travail déjà fait est conservé. Besoin de vitesse ? Prenez un modèle plus léger.",
          },
          q11: {
            question: "Existe-t-il une application mobile ?",
            answer:
              "{{appName}} fonctionne dans tout navigateur mobile sur iOS et Android, avec le même chat, Media Studio et les outils de compte. Il n'existe actuellement aucune application publiée sur l'App Store ou Google Play. Le dépôt open source next-vibe inclut une cible mobile Expo / React Native en bêta que les développeurs peuvent compiler depuis les sources.",
          },
        },
      },
    },
  },
};
