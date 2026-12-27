import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Autenticazione",
  search: {
    tag: "Autenticazione",
  },
  authClient: {
    errors: {
      status_save_failed: "Impossibile salvare lo stato di autenticazione",
      status_remove_failed: "Impossibile rimuovere lo stato di autenticazione",
      status_check_failed: "Impossibile verificare lo stato di autenticazione",
      token_save_failed: "Impossibile salvare il token di autenticazione",
      token_get_failed: "Impossibile recuperare il token di autenticazione",
      token_remove_failed: "Impossibile rimuovere il token di autenticazione",
      token_save_failed_detail:
        "Impossibile salvare il token di autenticazione: {{error}}",
      token_get_failed_detail:
        "Impossibile recuperare il token di autenticazione: {{error}}",
      token_remove_failed_detail:
        "Impossibile rimuovere il token di autenticazione: {{error}}",
    },
  },
  debug: {
    getAuthMinimalUserNext: {
      start: "getAuthMinimalUserNext: verifica autenticazione iniziale",
      result: "getAuthMinimalUserNext: risultato di getCurrentUserNext",
      authenticated:
        "getAuthMinimalUserNext: utente autenticato, recupero leadId",
      returningAuth: "getAuthMinimalUserNext: restituzione utente autenticato",
      notAuthenticated:
        "getAuthMinimalUserNext: utente non autenticato, restituzione utente pubblico",
    },
    signingJwt: "Firma JWT",
    jwtSignedSuccessfully: "JWT firmato con successo",
    errorSigningJwt: "Errore nella firma JWT",
    verifyingJwt: "Verifica JWT",
    invalidTokenPayload: "Payload del token non valido",
    jwtVerifiedSuccessfully: "JWT verificato con successo",
    errorVerifyingJwt: "Errore nella verifica JWT",
    userIdNotExistsInDb: "L'ID utente non esiste nel database",
    sessionNotFound: "Sessione non trovata",
    sessionExpired: "Sessione scaduta",
    errorValidatingUserSession: "Errore nella convalida della sessione utente",
    errorGettingUserRoles: "Errore nel recupero dei ruoli utente",
    errorCheckingUserAuth: "Errore nella verifica dell'autenticazione utente",
    authenticatingCliUserWithPayload: "Autenticazione utente CLI con payload",
    errorAuthenticatingCliUserWithPayload:
      "Errore nell'autenticazione utente CLI con payload",
    creatingCliToken: "Creazione token CLI",
    errorCreatingCliToken: "Errore nella creazione del token CLI",
    validatingCliToken: "Convalida token CLI",
    errorValidatingCliToken: "Errore nella convalida del token CLI",
    gettingCurrentUserFromNextjs: "Recupero utente corrente da Next.js",
    errorGettingAuthUserForNextjs:
      "Errore nel recupero dell'utente autenticato per Next.js",
    settingNextjsAuthCookies: "Impostazione cookie di autenticazione Next.js",
    clearingNextjsAuthCookies: "Rimozione cookie di autenticazione Next.js",
    gettingCurrentUserFromToken: "Recupero utente corrente dal token",
    errorGettingCurrentUserFromCli:
      "Errore nel recupero dell'utente corrente da CLI",
    errorGettingAuthUserForCli:
      "Errore nel recupero dell'utente autenticato per CLI",
    errorGettingUserRolesForCli: "Errore nel recupero dei ruoli utente per CLI",
    tokenFromAuthHeader: "Token dall'intestazione di autorizzazione",
    tokenFromCookie: "Token dal cookie",
    noTokenFound: "Nessun token trovato",
    errorExtractingToken: "Errore nell'estrazione del token",
    errorParsingCookies: "Errore nell'analisi dei cookie",
  },
  errors: {
    token_generation_failed: "Impossibile generare il token di autenticazione",
    idleSession:
      "La sessione è scaduta per inattività. Accedi di nuovo per continuare.",
    invalid_session: "La sessione non è valida o è scaduta",
    missing_request_context: "Contesto della richiesta mancante",
    missing_locale: "Lingua mancante nella richiesta",
    unsupported_platform: "Piattaforma non supportata",
    session_retrieval_failed: "Impossibile recuperare la sessione",
    missing_token: "Token di autenticazione mancante",
    invalid_token_signature: "La firma del token non è valida",
    invalid_token_signature_detail:
      "Verifica della firma del token non riuscita: {{error}}",
    jwt_payload_missing_id: "ID utente mancante nel payload JWT",
    cookie_set_failed:
      "Impossibile impostare il cookie di autenticazione: {{error}}",
    cookie_clear_failed:
      "Impossibile rimuovere il cookie di autenticazione: {{error}}",
    publicPayloadNotSupported:
      "Il payload JWT pubblico non è supportato per l'autenticazione CLI",
    jwt_signing_failed: "Impossibile firmare il token JWT: {{error}}",
    authentication_failed: "Autenticazione non riuscita: {{error}}",
    user_not_authenticated: "Utente non autenticato: {{email}}",
    publicUserNotAllowed: "L'utente pubblico non è ammesso per questo endpoint",
    validation_failed: "Convalida non riuscita",
    failed_to_create_lead: "Impossibile creare il contatto",
    native: {
      unsupported:
        "Questo metodo di autenticazione non è supportato su React Native",
      storage_failed: "Impossibile salvare i dati di autenticazione: {{error}}",
      clear_failed: "Impossibile rimuovere i dati di autenticazione: {{error}}",
    },
    not_implemented_native:
      "Questa funzione non è ancora implementata per React Native",
    unknownError:
      "Si è verificato un errore sconosciuto durante l'autenticazione",
  },
  post: {
    title: "Autenticazione",
    description: "Endpoint di autenticazione",
    form: {
      title: "Configurazione autenticazione",
      description: "Configura i parametri di autenticazione",
    },
    response: {
      title: "Risposta",
      description: "Dati di risposta dell'autenticazione",
    },
    errors: {
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Accedi per continuare",
      },
      validation: {
        title: "Errore di convalida",
        description: "Parametri della richiesta non validi",
      },
      missing_locale: {
        title: "Lingua mancante",
        description: "Il parametro lingua è obbligatorio",
      },
      server: {
        title: "Errore del server",
        description: "Si è verificato un errore interno del server",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore sconosciuto",
      },
      network: {
        title: "Errore di rete",
        description: "Si è verificato un errore di rete",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Accesso non consentito",
      },
      notFound: {
        title: "Non trovato",
        description: "Risorsa non trovata",
      },
      conflict: {
        title: "Conflitto",
        description: "I dati sono in conflitto",
      },
      token_generation_failed: {
        title: "Generazione token non riuscita",
        description: "Impossibile generare il token di autenticazione",
      },
      invalid_session: {
        title: "Sessione non valida",
        description: "La sessione non è valida o è scaduta",
      },
      missing_request_context: {
        title: "Contesto della richiesta mancante",
        description: "Contesto della richiesta mancante",
      },
      unsupported_platform: {
        title: "Piattaforma non supportata",
        description: "La piattaforma non è supportata",
      },
      session_retrieval_failed: {
        title: "Recupero sessione non riuscito",
        description: "Impossibile recuperare la sessione",
      },
      missing_token: {
        title: "Token mancante",
        description: "Token di autenticazione mancante",
      },
      invalid_token_signature: {
        title: "Firma del token non valida",
        description: "La firma del token non è valida",
      },
      jwt_payload_missing_id: {
        title: "ID mancante nel payload JWT",
        description: "ID utente mancante nel payload JWT",
      },
      cookie_set_failed: {
        title: "Impostazione cookie non riuscita",
        description: "Impossibile impostare il cookie di autenticazione",
      },
      cookie_clear_failed: {
        title: "Rimozione cookie non riuscita",
        description: "Impossibile rimuovere il cookie di autenticazione",
      },
    },
    success: {
      title: "Operazione riuscita",
      description: "Operazione completata",
    },
  },
  check: {
    get: {
      title: "Verifica autenticazione",
      description: "Verifica lo stato attuale di autenticazione",
      response: {
        title: "Stato di autenticazione",
        description: "Stato attuale di autenticazione",
        authenticated: "Autenticato",
        tokenValid: "Token valido",
      },
    },
  },
  enums: {
    webSocketErrorCode: {
      unauthorized: "Autenticazione richiesta",
      forbidden: "Accesso negato",
      invalidToken: "Token non valido",
      tokenExpired: "Token scaduto",
      serverError: "Errore del server",
    },
  },
};
