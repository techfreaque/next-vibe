import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Usuarios",

  widget: {
    intro:
      "Todos los dispositivos con sesión abierta en tu cuenta. Cierra cualquier sesión que no reconozcas.",
    revokeFailed:
      "No pudimos cerrar la sesión en ese dispositivo. Inténtalo de nuevo.",
    back: "Atrás",
    loading: "Cargando sesiones…",
    empty: "No hay sesiones activas",
    emptyHint: "Se crea una sesión cada vez que inicias sesión",
    browserSession: "Sesión del navegador",
    revoke: "Cerrar sesión",
    revoking: "Cerrando sesión…",
    currentSession: "Actual",
    created: "Creada",
    expires: "Vence",
    never: "Nunca",
  },

  list: {
    title: "Dispositivos conectados",
    titleShort: "Mis sesiones",
    description: "Lista todas las sesiones activas de tu cuenta",
    tag: "Sesiones",
    response: {
      sessions: "Sesiones",
    },
    success: {
      title: "Sesiones cargadas",
      description: "Se han cargado tus sesiones activas",
    },
    errors: {
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Inicia sesión para continuar",
      },
      validation: {
        title: "Error de validación",
        description: "Solicitud no válida",
      },
      server: {
        title: "Error del servidor",
        description: "Error interno del servidor",
        detail: "No pudimos cargar tus sesiones: {{error}}",
      },
      unknown: {
        title: "Error desconocido",
        description: "Se produjo un error desconocido",
      },
      network: {
        title: "Error de red",
        description: "Se produjo un error de red",
      },
      forbidden: { title: "Acceso denegado", description: "No tienes acceso" },
      notFound: {
        title: "No encontrado",
        description: "No se encontró el recurso",
      },
      conflict: { title: "Conflicto", description: "Conflicto de datos" },
    },
  },
  create: {
    title: "Crear token de sesión",
    titleShort: "Crear token",
    description: "Crea un token de sesión con nombre para acceso programático",
    tag: "Sesiones",
    form: {
      name: "Nombre del token",
      namePlaceholder: "p. ej. Mi bot agente",
    },
    response: {
      token: "Token",
      id: "ID de sesión",
      name: "Nombre",
      message: "Copia el token ahora. No volverá a mostrarse.",
    },
    success: {
      title: "Sesión creada",
      description: "Tu token de sesión está listo",
    },
    errors: {
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Inicia sesión para continuar",
      },
      validation: {
        title: "Error de validación",
        description: "Solicitud no válida",
      },
      server: {
        title: "Error del servidor",
        description: "Error interno del servidor",
        detail: "No se pudo crear el token de sesión: {{error}}",
      },
      unknown: {
        title: "Error desconocido",
        description: "Se produjo un error desconocido",
      },
      network: {
        title: "Error de red",
        description: "Se produjo un error de red",
      },
      forbidden: { title: "Acceso denegado", description: "No tienes acceso" },
      notFound: {
        title: "No encontrado",
        description: "No se encontró el recurso",
      },
      conflict: { title: "Conflicto", description: "Conflicto de datos" },
    },
  },
  revoke: {
    title: "Revocar sesión",
    titleShort: "Revocar sesión",
    description: "Revoca un token de sesión por su ID",
    tag: "Sesiones",
    response: {
      message: "Sesión revocada",
    },
    success: {
      title: "Sesión revocada",
      description: "La sesión se ha revocado",
    },
    errors: {
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Inicia sesión para continuar",
      },
      validation: {
        title: "Error de validación",
        description: "Solicitud no válida",
      },
      server: {
        title: "Error del servidor",
        description: "Error interno del servidor",
        detail: "No se pudo revocar la sesión: {{error}}",
      },
      unknown: {
        title: "Error desconocido",
        description: "Se produjo un error desconocido",
      },
      network: {
        title: "Error de red",
        description: "Se produjo un error de red",
      },
      forbidden: { title: "Acceso denegado", description: "No tienes acceso" },
      notFound: {
        title: "No encontrado",
        description: "Sesión no encontrada",
        detail: "Ninguna sesión con ID {{sessionId}} pertenece a tu cuenta",
      },
      conflict: { title: "Conflicto", description: "Conflicto de datos" },
    },
  },
};
