import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Autenticación",
  search: {
    tag: "Autenticación",
  },
  authClient: {
    errors: {
      status_save_failed: "No se pudo guardar el estado de autenticación",
      status_remove_failed: "No se pudo eliminar el estado de autenticación",
      status_check_failed: "No se pudo comprobar el estado de autenticación",
      token_save_failed: "No se pudo guardar el token de autenticación",
      token_get_failed: "No se pudo recuperar el token de autenticación",
      token_remove_failed: "No se pudo eliminar el token de autenticación",
      token_save_failed_detail:
        "No se pudo guardar el token de autenticación: {{error}}",
      token_get_failed_detail:
        "No se pudo recuperar el token de autenticación: {{error}}",
      token_remove_failed_detail:
        "No se pudo eliminar el token de autenticación: {{error}}",
    },
  },
  debug: {
    getAuthMinimalUserNext: {
      start: "getAuthMinimalUserNext: comprobando autenticación primero",
      result: "getAuthMinimalUserNext: resultado de getCurrentUserNext",
      authenticated:
        "getAuthMinimalUserNext: usuario autenticado, obteniendo leadId",
      returningAuth: "getAuthMinimalUserNext: devolviendo usuario autenticado",
      notAuthenticated:
        "getAuthMinimalUserNext: usuario no autenticado, devolviendo usuario público",
    },
    signingJwt: "Firmando JWT",
    jwtSignedSuccessfully: "JWT firmado correctamente",
    errorSigningJwt: "Error al firmar JWT",
    verifyingJwt: "Verificando JWT",
    invalidTokenPayload: "Carga útil del token no válida",
    jwtVerifiedSuccessfully: "JWT verificado correctamente",
    errorVerifyingJwt: "Error al verificar JWT",
    userIdNotExistsInDb: "El ID de usuario no existe en la base de datos",
    sessionNotFound: "Sesión no encontrada",
    sessionExpired: "Sesión caducada",
    errorValidatingUserSession: "Error al validar la sesión del usuario",
    errorGettingUserRoles: "Error al obtener los roles del usuario",
    errorCheckingUserAuth: "Error al comprobar la autenticación del usuario",
    authenticatingCliUserWithPayload: "Autenticando usuario CLI con carga útil",
    errorAuthenticatingCliUserWithPayload:
      "Error al autenticar usuario CLI con carga útil",
    creatingCliToken: "Creando token CLI",
    errorCreatingCliToken: "Error al crear token CLI",
    validatingCliToken: "Validando token CLI",
    errorValidatingCliToken: "Error al validar token CLI",
    gettingCurrentUserFromNextjs: "Obteniendo usuario actual desde Next.js",
    errorGettingAuthUserForNextjs:
      "Error al obtener usuario autenticado para Next.js",
    settingNextjsAuthCookies:
      "Configurando cookies de autenticación de Next.js",
    clearingNextjsAuthCookies: "Limpiando cookies de autenticación de Next.js",
    gettingCurrentUserFromToken: "Obteniendo usuario actual desde token",
    errorGettingCurrentUserFromCli: "Error al obtener usuario actual desde CLI",
    errorGettingAuthUserForCli: "Error al obtener usuario autenticado para CLI",
    errorGettingUserRolesForCli: "Error al obtener roles de usuario para CLI",
    tokenFromAuthHeader: "Token desde cabecera de autorización",
    tokenFromCookie: "Token desde cookie",
    noTokenFound: "No se encontró ningún token",
    errorExtractingToken: "Error al extraer el token",
    errorParsingCookies: "Error al analizar las cookies",
  },
  errors: {
    token_generation_failed: "No se pudo generar el token de autenticación",
    idleSession:
      "Tu sesión caducó por inactividad. Vuelve a iniciar sesión para continuar.",
    invalid_session: "La sesión no es válida o ha caducado",
    missing_request_context: "Falta el contexto de la solicitud",
    missing_locale: "Falta el idioma en la solicitud",
    unsupported_platform: "Plataforma no compatible",
    session_retrieval_failed: "No se pudo recuperar la sesión",
    missing_token: "Falta el token de autenticación",
    invalid_token_signature: "La firma del token no es válida",
    invalid_token_signature_detail:
      "Falló la verificación de la firma del token: {{error}}",
    jwt_payload_missing_id: "Al payload JWT le falta el ID de usuario",
    cookie_set_failed:
      "No se pudo guardar la cookie de autenticación: {{error}}",
    cookie_clear_failed:
      "No se pudo borrar la cookie de autenticación: {{error}}",
    publicPayloadNotSupported:
      "El payload JWT público no es compatible con la autenticación CLI",
    jwt_signing_failed: "No se pudo firmar el token JWT: {{error}}",
    authentication_failed: "Error de autenticación: {{error}}",
    user_not_authenticated: "Usuario no autenticado: {{email}}",
    publicUserNotAllowed:
      "El usuario público no está permitido en este endpoint",
    validation_failed: "Error de validación",
    failed_to_create_lead: "No se pudo crear el contacto",
    native: {
      unsupported:
        "Este método de autenticación no es compatible con React Native",
      storage_failed:
        "No se pudieron guardar los datos de autenticación: {{error}}",
      clear_failed:
        "No se pudieron borrar los datos de autenticación: {{error}}",
    },
    not_implemented_native:
      "Esta función aún no está implementada para React Native",
    unknownError: "Se produjo un error desconocido durante la autenticación",
  },
  post: {
    title: "Autenticación",
    description: "Endpoint de autenticación",
    form: {
      title: "Configuración de autenticación",
      description: "Configura los parámetros de autenticación",
    },
    response: {
      title: "Respuesta",
      description: "Datos de respuesta de autenticación",
    },
    errors: {
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Inicia sesión para continuar",
      },
      validation: {
        title: "Error de validación",
        description: "Parámetros de solicitud no válidos",
      },
      missing_locale: {
        title: "Falta el idioma",
        description: "El parámetro de idioma es obligatorio",
      },
      server: {
        title: "Error del servidor",
        description: "Se produjo un error interno en el servidor",
      },
      unknown: {
        title: "Error desconocido",
        description: "Se produjo un error desconocido",
      },
      network: {
        title: "Error de red",
        description: "Se produjo un error de red",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes acceso",
      },
      notFound: {
        title: "No encontrado",
        description: "No se encontró el recurso",
      },
      conflict: {
        title: "Conflicto",
        description: "Hay un conflicto entre los datos",
      },
      token_generation_failed: {
        title: "Error al generar token",
        description: "No se pudo generar el token de autenticación",
      },
      invalid_session: {
        title: "Sesión no válida",
        description: "La sesión no es válida o ha caducado",
      },
      missing_request_context: {
        title: "Falta el contexto de la solicitud",
        description: "Falta el contexto de la solicitud",
      },
      unsupported_platform: {
        title: "Plataforma no compatible",
        description: "La plataforma no es compatible",
      },
      session_retrieval_failed: {
        title: "Error al recuperar la sesión",
        description: "No se pudo recuperar la sesión",
      },
      missing_token: {
        title: "Falta el token",
        description: "Falta el token de autenticación",
      },
      invalid_token_signature: {
        title: "Firma de token no válida",
        description: "La firma del token no es válida",
      },
      jwt_payload_missing_id: {
        title: "Falta el ID en el payload JWT",
        description: "Al payload JWT le falta el ID de usuario",
      },
      cookie_set_failed: {
        title: "Error al guardar cookie",
        description: "No se pudo guardar la cookie de autenticación",
      },
      cookie_clear_failed: {
        title: "Error al borrar cookie",
        description: "No se pudo borrar la cookie de autenticación",
      },
    },
    success: {
      title: "Operación completada",
      description: "La operación se completó correctamente",
    },
  },
  check: {
    get: {
      title: "Comprobar autenticación",
      description: "Comprueba el estado actual de autenticación",
      response: {
        title: "Estado de autenticación",
        description: "Estado actual de autenticación",
        authenticated: "Autenticado",
        tokenValid: "Token válido",
      },
    },
  },
  enums: {
    webSocketErrorCode: {
      unauthorized: "Se requiere autenticación",
      forbidden: "Acceso denegado",
      invalidToken: "Token no válido",
      tokenExpired: "Token caducado",
      serverError: "Error del servidor",
    },
  },
};
