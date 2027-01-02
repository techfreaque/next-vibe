import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  boolean: { yes: "Oui", no: "Non" },
  error: {
    title: "Erreur",
    message: "Une erreur s'est produite. Veuillez réessayer.",
    general: {
      unknown_validation_error:
        "Une erreur de validation inconnue s'est produite.",
    },
  },
  errorTypes: {
    too_many_requests:
      "Trop de requêtes. Patientez un instant, puis réessayez.",
    auth_error: "Erreur d'authentification",
    script_use_public_api:
      "Cette adresse sert l'application web et exige son cookie de session. Pour un script, passez par l'API avec une clé API : {{docsUrl}}",
    script_refusal_public_api:
      "{{reason}}. Cette adresse sert l'application web. Pour un script, passez par l'API avec une clé API : {{docsUrl}}",
    bad_request: "Requête incorrecte",
    conflict: "Conflit",
    purchased_model_required:
      "Ce modèle nécessite des crédits payants. Choisissez un modèle gratuit ou achetez des crédits.",
    shared_allowance_reached:
      "Les crédits gratuits partagés sont épuisés. Achetez des crédits ou attendez le renouvellement du quota.",
    spend_limit_reached:
      "Votre limite de crédits est atteinte. Elle se renouvelle au début de la prochaine période.",
    public_rules_consent_required:
      "Accord requis pour ouvrir le dossier public",
    approval_required: "Ton accord est nécessaire",
    consent_required: "Consentement requis",
    database_error: "Erreur de base de données",
    email_error: "Erreur d'e-mail",
    external_service_error: "Erreur d'un service externe",
    content_refused: "Filtre de contenu du fournisseur",
    forbidden: "Accès interdit",
    http_error: "Erreur HTTP",
    internal_error: "Erreur interne",
    invalid_credentials_error: "Identifiants invalides",
    invalid_data_error: "Données invalides",
    invalid_format_error: "Format invalide",
    invalid_input_error: "Saisie invalide",
    invalid_method_error: "Méthode invalide",
    invalid_parameter_error: "Paramètre invalide",
    invalid_path_error: "Chemin invalide",
    invalid_payload_error: "Contenu de requête invalide",
    invalid_query_error: "Requête de recherche invalide",
    invalid_request_error: "Requête invalide",
    invalid_response_error: "Réponse invalide",
    invalid_status_error: "Statut invalide",
    invalid_token_error: "Jeton invalide",
    invalid_url_error: "URL invalide",
    no_response_data: "Aucune donnée de réponse",
    not_found: "Introuvable",
    partial_failure: "Échec partiel",
    payment_failed: "Échec du paiement",
    payment_required: "Paiement requis",
    permission_denied: "Autorisation refusée",
    permission_error: "Erreur d'autorisation",
    sms_error: "Erreur SMS",
    token_expired_error: "Jeton expiré",
    email_confirmation_required: "Code reçu par e-mail",
    two_factor_required: "Authentification à deux facteurs requise",
    still_running: "Toujours en cours",
    unauthorized: "Non autorisé",
    unknown_error: "Erreur inconnue",
    validation_error: "Erreur de validation",
  },
  stats: {
    chartType: {
      area: "Aires",
      bar: "Barres",
      donut: "Anneau",
      line: "Courbe",
      pie: "Secteurs",
    },
    dateRange: {
      custom: "Personnalisé",
      last30Days: "30 derniers jours",
      last7Days: "7 derniers jours",
      last90Days: "90 derniers jours",
      lastMonth: "Mois dernier",
      lastQuarter: "Trimestre dernier",
      lastWeek: "Semaine dernière",
      lastYear: "Année dernière",
      thisMonth: "Ce mois-ci",
      thisQuarter: "Ce trimestre",
      thisWeek: "Cette semaine",
      thisYear: "Cette année",
      today: "Aujourd'hui",
      yesterday: "Hier",
    },
    timePeriod: {
      day: "Jour",
      month: "Mois",
      quarter: "Trimestre",
      week: "Semaine",
      year: "Année",
    },
  },
  errors: {
    serverError: {
      description: "Une erreur serveur s'est produite. Veuillez réessayer.",
    },
    validationFailed: {
      description: "La validation a échoué. Vérifiez votre saisie.",
    },
    invalid_request_data: "Données de requête invalides",
    invalidLocaleDetail: "Langue invalide « {{locale}} »",
    invalidRequestDataDetail: "Données de requête invalides : {{error}}",
    invalidResponseDetail: "Données de réponse invalides : {{error}}",
    invalidErrorResponseDetail: "Réponse d'erreur mal formée : {{error}}",
    csrfFailedDetail: "Requête bloquée par la protection CSRF : {{reason}}",
    csrfReasonUnknown: "La validation du jeton CSRF a échoué",
    uploadTooLargeDetail:
      "Envoi trop lourd : {{size}} Mo. Un message accepte jusqu'à {{limit}} Mo de photos et de documents. Retirez ou réduisez un fichier, puis renvoyez.",
    mediaUploadTooLargeDetail:
      "Ce fichier pèse {{size}} Mo. Chaque vidéo ou audio peut peser jusqu'à {{limit}} Mo.",
    mediaUploadCountLimitDetail:
      "Vous avez sélectionné {{count}} fichiers multimédias volumineux. Un message peut en inclure jusqu'à {{limit}}.",
    streamBodyTooLargeDetail:
      "Cette requête pèse {{size}} Mo. La limite est de {{limit}} Mo. Raccourcissez votre message, retirez une pièce jointe ou démarrez une nouvelle conversation.",
    handlerDeadlineDetail:
      "Aucun résultat au bout de {{seconds}} secondes : l'appel s'est terminé sans réponse. Le travail est peut-être encore en cours : vérifiez avant de le relancer.",
    internalDetail: "Erreur interne : {{error}}",
    idempotentRequestStillRunning:
      "Votre demande précédente est encore en cours. Consultez vos résultats dans quelques minutes avant de la relancer.",
    idempotentClaimUnavailable:
      "Impossible d'enregistrer pour l'instant. Rien n'a été modifié. Réessayez dans un instant.",
    idempotentRequestAlreadyRan:
      "C'est déjà fait. Rechargez la page pour voir le résultat.",
    authenticationFailed: "L'authentification de l'utilisateur a échoué",
  },
  validation: {
    invalidEmail: "Saisis une adresse e-mail valide.",
    missingFields: "Champs obligatoires manquants ({{count}}) :",
    failedOne: "Échec de la validation (1 erreur) :",
    failedMany: "Échec de la validation ({{count}} erreurs) :",
    cliHints:
      "\n\nExemple :\n  {{example}}\n\nOu en mode interactif :\n  {{interactive}}\n\nPlus d'infos :\n  {{help}}",
    report: "{{header}}{{fields}}{{hints}}",
    unexpected: "La validation a échoué de façon inattendue : {{error}}",
  },
  cli: {
    vibe: {
      errors: {
        routeUnavailableOnServer:
          "{{toolName}} ne fonctionne que dans le CLI vibe. Ce serveur ne le propose pas.",
        executionFailed: "Échec de l'exécution",
        unknownErrorDetail: "Une erreur inconnue s'est produite : {{error}}",
      },
    },
  },
  shared: {
    permissions: {
      errors: {
        definitionError: "Erreur de définition de l'endpoint : {{reason}}",
        allowedRolesMissing:
          "Erreur de définition de l'endpoint : allowedRoles est absent ou n'est pas une liste",
        platformAccessDenied: {
          productionDisabled:
            "Accès refusé sur {{platform}} : cet endpoint est désactivé en production",
          platformExcluded:
            "Accès refusé sur {{platform}} : cet endpoint n'est pas exposé sur cette plateforme",
          cliPackageAuthRequired:
            "Accès refusé sur {{platform}} : cet endpoint exige une authentification que le paquet CLI ne peut pas fournir",
          mcpNotListed:
            "Accès refusé sur {{platform}} : cet endpoint n'est pas listé sur MCP",
        },
        insufficientRoles:
          "Il manque à l'utilisateur {{userId}} les rôles requis : {{requiredRoles}} (rôles actuels : {{userRoles}}). Le même appel recevra la même réponse.",
        insufficientRolesNoRoles:
          "Il manque à l'utilisateur {{userId}} les rôles requis : {{requiredRoles}} (rôles actuels : aucun). Le même appel recevra la même réponse.",
        insufficientRolesPublic:
          "Il manque à l'utilisateur public les rôles requis : {{requiredRoles}} (rôles actuels : {{userRoles}})",
        insufficientRolesPublicNoRoles:
          "Il manque à l'utilisateur public les rôles requis : {{requiredRoles}} (rôles actuels : aucun)",
      },
    },
    endpoints: {
      definition: {
        loader: {
          errors: {
            endpointNotFound: "Endpoint introuvable : {{identifier}}",
            loadFailed:
              "Impossible de charger l'endpoint {{identifier}} : {{error}}",
            batchLoadFailed:
              "Impossible de charger {{failedCount}} endpoints sur {{totalCount}}",
            batchLoadError:
              "Impossible de charger {{failedCount}} endpoints sur {{totalCount}} : {{error}}",
          },
        },
      },
    },
  },
  regions: {
    global: "International",
  },
};
