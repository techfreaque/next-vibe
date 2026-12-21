import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Prise de contact",
  pacing: {
    title: "Limites d’envoi des prises de contact",
    titleShort: "Limites d’envoi",
    description:
      "Consultez les envois par jour UTC, les retours sur la période et la capacité restante.",
  },
  verify: {
    title: "Vérifier une adresse de contact",
    titleShort: "Vérifier une adresse",
    description:
      "Vérifiez les désabonnements et les retours antérieurs. Le contrôle en direct interroge le serveur du destinataire.",
  },
  cold: {
    title: "Envoyer les premiers messages",
    titleShort: "Envoyer un lot",
    description:
      "Prévisualisez la file ou envoyez la liste relue après vérification en direct.",
  },
  followup: {
    title: "Envoyer les relances",
    titleShort: "Envoyer les relances",
    description:
      "Prévisualisez la file ou envoyez les relances après avoir vérifié les premiers messages et les réponses.",
  },
  run: "Exécuter",
  configMissing:
    "Configurez le dossier privé et la boîte mail sur la machine d’envoi.",
  queueMissing:
    "Vérifiez le nom de la file et, s’il est renseigné, le chemin du cache.",
  fields: {
    address: "Adresse e-mail",
    live: "Interroger le serveur de messagerie",
    source: "Nom du fichier ou du dossier de la file",
    execute: "Envoyer la file relue",
    skip: "Identifiants à ignorer, séparés par des espaces ou des virgules",
    scheduled: "Exécuter uniquement à la date UTC de la file",
    strictWindow: "Appliquer le délai strict de relance",
    stopFile:
      "Chemins des fichiers d’arrêt dans le dossier de prise de contact, séparés par des virgules",
    overdueFirstTouch: "Date supplémentaire de premier contact autorisée (UTC)",
    verificationCache:
      "Chemin du cache de vérification dans le dossier de prise de contact",
    coldSent: "Premiers messages envoyés aujourd’hui",
    followupsSent: "Relances envoyées aujourd’hui",
    coldReserved: "Premiers messages dont l’envoi reste à confirmer",
    followupsReserved: "Relances dont l’envoi reste à confirmer",
    bounced: "Retours enregistrés aujourd’hui",
    verified: "Adresses vérifiées sur la période",
    verifiedBounced: "Retours sur des adresses vérifiées",
    allSent: "Adresses contactées sur la période",
    allBounced: "Adresses en retour sur la période",
    coldMode: "État des premiers envois",
    coldCap: "Plafond quotidien des premiers messages",
    followupCap: "Plafond quotidien des relances",
    followupOpen: "Capacité disponible pour les relances",
    status: "État de la vérification",
    reason: "Motif",
    result: "Résultat du lot",
    queued: "Entrées de la file",
    ready: "Admissibles dans l’aperçu",
    skipped: "Ignorées",
    sent: "Envoyées",
    held: "En attente de vérification ou bloquées par le fournisseur",
    deferred: "Reportées",
    sentCopyFailures: "Copies absentes des messages envoyés",
    crmFailures: "Interactions absentes du CRM",
  },
  status: {
    verified: "Vérifiée",
    unverified: "Non vérifiée",
    fail: "Rejetée",
  },
  reason: {
    syntax: "Adresse e-mail invalide",
    optOut: "Destinataire désabonné",
    junk: "Adresse fictive ou automatique",
    bounced: "Retour antérieur pour l’adresse ou le domaine",
    cache: "Résultat du cache de vérification",
    offline: "Aucun résultat récent en cache",
    dnsUnavailable: "Recherche DNS indisponible",
    noMx: "Le domaine n’a pas de serveur de messagerie",
    parked: "Serveur de messagerie de parking ou de redirection",
    confirmed: "Le serveur confirme l’adresse",
    nonexistent: "Le serveur refuse la boîte",
    catchAll: "Domaine qui accepte toutes les adresses",
    inconclusive: "Le serveur n’a pas donné de réponse concluante",
    domainHold: "Envois suspendus pour ce fournisseur",
  },
  mode: {
    open: "Ouvert",
    verifiedOnly: "Adresses vérifiées uniquement",
    trickle: "Lot limité aux adresses vérifiées",
    coldCap: "Plafond quotidien des premiers messages atteint",
    hardStop: "Premiers messages suspendus en raison des retours",
    trickleCap: "Limite du lot atteinte",
  },
  result: {
    complete: "Terminé",
    stopped: "Arrêté",
    sendLockBusy:
      "Un envoi tient le verrou ou un ancien lot Python est encore en cours.",
    followupCap: "Plafond quotidien des relances atteint",
    hourlyCap: "Plafond horaire de la boîte atteint",
    mailboxUnavailable: "Boîte ou vérification des exclusions indisponible",
    deliveryUncertain:
      "Remise incertaine. Consultez le journal d’envoi avant de reprendre.",
    ledgerUncertain: "Message accepté. Le journal d’envoi doit être rapproché.",
  },
  errors: {
    validation: {
      title: "Saisie invalide",
      description: "Vérifiez les champs signalés",
    },
    unauthorized: {
      title: "Non connecté",
      description: "Connectez-vous en tant qu'administrateur",
    },
    forbidden: {
      title: "Réservé aux administrateurs",
      description: "Les outils de prospection exigent le rôle administrateur",
    },
    notFound: {
      title: "Introuvable",
      description: "Cette entrée n'existe pas",
    },
    conflict: {
      title: "Conflit",
      description: "L'entrée a changé entre-temps, rechargez et réessayez",
    },
    server: {
      title: "Erreur serveur",
      description: "Impossible de traiter la requête",
    },
    network: {
      title: "Erreur réseau",
      description: "La requête n'a pas atteint le serveur",
    },
    unknown: {
      title: "Erreur inconnue",
      description: "Une erreur inattendue s'est produite",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Enregistrez ou annulez d'abord vos modifications",
    },
  },
  success: {
    title: "Terminé",
    description: "Enregistré",
  },
};
