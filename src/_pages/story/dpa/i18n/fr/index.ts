import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Accord de traitement des données : {{appName}}",
    category: "Juridique",
    description:
      "Accord de traitement des données selon l'article 28 du RGPD pour les clients professionnels de {{appName}} : hébergement en Allemagne, sous-traitants ultérieurs, mesures de sécurité, suppression.",
    imageAlt: "Accord de traitement des données",
    keywords:
      "accord de traitement des données, DPA, contrat de sous-traitance, article 28 RGPD, sous-traitants ultérieurs, {{appName}} RGPD",
  },
  printAriaLabel: "Imprimer l'accord de traitement des données",
  onThisPage: "Sur cette page",
  printButton: "Imprimer",
  title: "Accord de traitement des données",
  lastUpdated: "Version 1.0, 30 novembre 2026",
  bindingVersionNotice:
    "Cette traduction est fournie à titre informatif. Seule la version allemande de ce document fait foi.",
  template: {
    title: "Modèle pour les clients professionnels",
    body: "Ceci est notre accord type au titre de l'article 28 du RGPD pour les clients qui utilisent {{appName}} à des fins professionnelles et traitent ainsi des données personnelles d'autres personnes, par exemple de salariés, de clients ou de contacts. Il devient contraignant dès sa signature par les deux parties.",
    howTo:
      "Pour le conclure, envoyez-nous la raison sociale, l'adresse et l'interlocuteur de votre entreprise. Vous recevez un exemplaire contresigné par nous :",
  },
  sections: {
    parties: {
      title: "Parties",
      intro: "Le présent accord est conclu entre :",
      controllerLabel: "Responsable du traitement (Client)",
      controllerValue:
        "Raison sociale, adresse et interlocuteur tels qu'indiqués dans l'exemplaire signé.",
      processorLabel: "Sous-traitant (Prestataire)",
      processorService: "Exploitant de {{appName}}",
    },
    subject: {
      title: "Objet et durée",
      matter:
        "Le Prestataire exploite pour le Client la plateforme d'IA {{appName}} conformément aux conditions d'utilisation (contrat principal). Ce faisant, le Prestataire traite des données personnelles pour le compte du Client. Le présent accord fixe les obligations des deux parties en matière de protection des données pour ce traitement.",
      duration:
        "L'accord s'applique tant que le Client utilise la plateforme au titre du contrat principal. Il prend fin à la suppression du compte du Client. Les obligations relatives à la suppression et à la confidentialité perdurent au-delà.",
    },
    scope: {
      title: "Nature, finalité, données et personnes concernées",
      purposeTitle: "Nature et finalité du traitement",
      purpose: {
        storage:
          "Stockage du compte, des conversations, des souvenirs ainsi que des fichiers envoyés et générés du Client sur les serveurs du Prestataire en Allemagne.",
        ai: "Transmission du contenu de chaque requête IA au fournisseur du modèle choisi par le Client, et renvoi de la réponse.",
        media:
          "Génération, stockage et mise à disposition d'images, de vidéos, de musique et de voix, et transcription d'enregistrements vocaux.",
        search:
          "Exécution de recherches web et chargement de pages web lorsque l'IA est chargée d'effectuer une recherche.",
        email:
          "Envoi des e-mails nécessaires au fonctionnement de la plateforme, par exemple les codes d'inscription et les reçus.",
      },
      dataTitle: "Catégories de données personnelles",
      data: {
        account:
          "Données de compte des utilisateurs du Client : nom, adresse e-mail, paramètres.",
        content:
          "Contenus saisis par le Client : messages, prompts, notes, souvenirs, ainsi que toutes les données personnelles qu'ils contiennent.",
        files:
          "Fichiers envoyés ainsi qu'images, vidéos et fichiers audio générés.",
        voice: "Enregistrements vocaux soumis pour transcription.",
        usage:
          "Données d'utilisation : consommation de crédits, horodatages, journaux techniques et adresses IP.",
        billing: "Données de facturation : formule, paiements, factures.",
      },
      specialCategories:
        "La plateforme n'est pas conçue pour les catégories particulières de données personnelles (article 9 du RGPD). Si le Client saisit de telles données, il lui incombe de disposer d'une base juridique et de choisir un fournisseur de modèle adapté.",
      subjectsTitle: "Catégories de personnes concernées",
      subjects: {
        users:
          "Les utilisateurs de la plateforme côté Client, par exemple ses salariés.",
        mentioned:
          "Les personnes dont le Client saisit les données dans la plateforme, par exemple des clients, des contacts ou des candidats.",
      },
    },
    instructions: {
      title: "Instructions",
      documented:
        "Le Prestataire ne traite les données que sur instruction documentée du Client. Les instructions sont définies dans le contrat principal et dans le présent accord, et sont données par l'utilisation que le Client fait de la plateforme, par exemple en choisissant un modèle, en lançant une requête IA, en partageant un dossier ou en supprimant des données. Toute autre instruction doit être donnée sous forme écrite (texte).",
      unlawful:
        "Si le Prestataire estime qu'une instruction constitue une violation du droit de la protection des données, il en informe le Client dans les meilleurs délais et peut suspendre son exécution jusqu'à ce que le Client la confirme ou la modifie.",
      noOwnUse:
        "Le Prestataire n'utilise pas les données du Client à ses propres fins. En particulier, il n'entraîne ni n'affine aucun modèle d'IA sur ces données et ne les vend ni ne les concède sous licence à des tiers. Un traitement en dehors des instructions n'a lieu que si le droit de l'Union ou le droit allemand l'exige ; le Prestataire en informe alors le Client au préalable, sauf si la loi l'interdit.",
    },
    confidentiality: {
      title: "Confidentialité",
      content:
        "Le Prestataire veille à ce que toute personne ayant accès aux données soit soumise à une obligation de confidentialité, contractuelle ou légale. Cette obligation perdure après la fin de leurs fonctions.",
    },
    security: {
      title: "Sécurité du traitement",
      intro:
        "Le Prestataire prend les mesures techniques et organisationnelles requises par l'article 32 du RGPD. Les mesures en place à la date de signature figurent dans l'annexe à la fin du présent accord.",
      changes:
        "Le Prestataire peut adapter les mesures à l'évolution technique, à condition que le niveau de protection ne soit pas inférieur à celui décrit dans l'annexe.",
    },
    subprocessors: {
      title: "Sous-traitants ultérieurs",
      authorisation:
        "Le Client accorde une autorisation générale pour les sous-traitants ultérieurs figurant dans la politique de confidentialité. La liste indique pour chaque sous-traitant ultérieur la finalité, les données, le pays et un lien vers sa politique de confidentialité.",
      listLink: "Liste actuelle des sous-traitants ultérieurs",
      changes:
        "Le Prestataire informe le Client de tout ajout ou remplacement envisagé d'un sous-traitant ultérieur en mettant à jour la liste et en le notifiant au Client par e-mail au moins 14 jours à l'avance. Le Client peut s'y opposer dans ce délai pour un motif important lié à la protection des données. À défaut de solution, chaque partie peut résilier la partie du service concernée.",
      obligations:
        "Le Prestataire ne fait appel qu'à des sous-traitants ultérieurs présentant des garanties suffisantes quant à la protection des données et les soumet contractuellement à des obligations en matière de protection des données. De nombreux fournisseurs d'IA ne proposent que leurs conditions standard ; lorsqu'aucun accord individuel n'est possible, leurs conditions publiées et leurs conditions de traitement des données s'appliquent. La politique de confidentialité indique pour chaque fournisseur ce qu'il publie sur la conservation des requêtes et leur utilisation pour l'entraînement.",
      choice:
        "Les fournisseurs de modèles d'IA ne reçoivent des données que lorsque le Client choisit l'un de leurs modèles. Le Client décide, par le choix du modèle, quels fournisseurs reçoivent une requête.",
    },
    transfers: {
      title: "Transferts vers des pays tiers",
      content:
        "La plateforme et ses données sont hébergées en Allemagne. Certains fournisseurs d'IA, de recherche et de paiement sont établis hors de l'UE, principalement aux États-Unis. Un transfert vers eux n'a lieu que lorsque le Client utilise une fonction qui y recourt, et pour les modèles d'IA uniquement lorsque le Client choisit un modèle de ce fournisseur. Lorsque le fournisseur les propose, le transfert repose sur les clauses contractuelles types de la Commission européenne. Certains fournisseurs d'IA n'offrent aucune garantie de ce type ; la politique de confidentialité les désigne, avec le pays de chaque fournisseur, afin que le Client puisse éviter leurs modèles.",
    },
    assistance: {
      title: "Assistance au Client",
      rights:
        "Le Prestataire aide le Client à répondre aux demandes des personnes concernées. L'essentiel se fait en libre-service : les utilisateurs peuvent exporter leurs données et supprimer leur compte dans les paramètres. Pour toute autre demande, le Prestataire apporte son aide sur demande.",
      breach:
        "Le Prestataire notifie au Client, dans les meilleurs délais après en avoir pris connaissance, toute violation de données à caractère personnel concernant les données du Client, et lui fournit les informations dont il a besoin pour remplir ses propres obligations de notification.",
      dpia: "Sur demande, le Prestataire assiste le Client dans la réalisation d'analyses d'impact relatives à la protection des données et lors de la consultation des autorités de contrôle, dans la mesure où cela concerne le traitement au titre du présent accord.",
    },
    deletion: {
      title: "Suppression et restitution des données",
      export:
        "Le Client peut à tout moment exporter depuis les paramètres ses données de compte, ses conversations et ses souvenirs sous forme de fichier JSON, avec des liens de téléchargement vers ses fichiers envoyés et générés.",
      erase:
        "À la suppression du compte, le Prestataire efface immédiatement du système en production les données de compte, les conversations et les souvenirs du Client. Les fichiers envoyés et générés sont supprimés automatiquement dans un délai d'une heure. Les copies de sauvegarde sont écrasées par rotation et disparaissent au plus tard au bout de 35 jours.",
      retained:
        "Les données que le Prestataire est légalement tenu de conserver, par exemple les factures et les données de paiement en vertu du droit fiscal et commercial allemand (8 ans), sont conservées pendant la durée légale sans lien avec le compte puis supprimées.",
    },
    audits: {
      title: "Preuves et audits",
      content:
        "Le Prestataire met à la disposition du Client les informations nécessaires pour démontrer le respect du présent accord. Le Prestataire ne détient actuellement aucune certification propre, telle que l'ISO 27001. Le Client peut réaliser un audit, ou le faire réaliser par un auditeur tenu à la confidentialité, moyennant un préavis raisonnable, pendant les heures ouvrables habituelles et sans perturber l'exploitation. Le Client supporte ses propres frais.",
    },
    final: {
      title: "Responsabilité et dispositions finales",
      liability: "La responsabilité est régie par l'article 82 du RGPD.",
      precedence:
        "En cas de contradiction entre le présent accord et le contrat principal en matière de protection des données, le présent accord prévaut. Toute modification doit être faite sous forme écrite (texte).",
      law: "Le présent accord est régi par le droit allemand. Si une disposition est invalide, le reste de l'accord demeure en vigueur.",
    },
    toms: {
      title: "Annexe : mesures techniques et organisationnelles",
      intro: "Mesures en place au 30 novembre 2026 :",
      items: {
        location:
          "Localisation : toutes les données de la plateforme sont stockées sur des serveurs virtuels loués à Hostinger dans des centres de données situés en Allemagne. Le contrôle de l'accès physique est assuré par l'exploitant du centre de données.",
        serverAccess:
          "Accès aux serveurs : connexion administrateur uniquement par clés SSH, connexion par mot de passe bloquée sauf depuis une adresse fixe unique, blocage automatique en cas d'échecs de connexion répétés.",
        network:
          "Réseau : un pare-feu hôte n'expose que les ports web et SSH. La base de données, le stockage de fichiers et le cache ne sont pas accessibles depuis internet.",
        transport:
          "Chiffrement en transit : toutes les connexions à la plateforme utilisent HTTPS (TLS). Les connexions entre nos systèmes sont chiffrées.",
        passwords:
          "Les mots de passe sont stockés uniquement sous forme de hachages Argon2id.",
        appAccess:
          "Contrôle d'accès dans l'application : autorisations fondées sur les rôles ; les dossiers privés ne sont visibles que par leur propriétaire ; les fonctions d'administration sont réservées à l'exploitant.",
        separation:
          "Cloisonnement : chaque enregistrement est rattaché à son compte, et l'accès est vérifié à chaque requête.",
        minimisation:
          "Minimisation des données : les fournisseurs d'IA et de recherche reçoivent le contenu de la requête, mais pas l'adresse e-mail ni l'identifiant de compte de l'utilisateur.",
        availability:
          "Disponibilité : la base de données et le stockage de fichiers sont copiés en continu afin que la plateforme continue de fonctionner si un composant tombe en panne.",
        backups:
          "Sauvegardes : une sauvegarde quotidienne est conservée sur du matériel contrôlé par l'exploitant en Allemagne, avec 7 versions quotidiennes et 4 versions hebdomadaires.",
        certificates:
          "Certifications : le Prestataire ne détient aucune certification propre. Les certifications de l'hébergeur sont indiquées sur son site web.",
      },
    },
    signatures: {
      title: "Signatures",
      intro: "Signé par les deux parties :",
      place: "Lieu, date : ____________________",
      name: "Nom : ____________________",
      signature: "Signature : ____________________",
    },
  },
};
