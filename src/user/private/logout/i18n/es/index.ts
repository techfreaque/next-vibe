import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Cerrar sesión",
  titleShort: "Cerrar sesión",
  description: "Cierra la sesión del usuario actual y la invalida",
  category: "Gestión de usuarios",
  tag: "cerrar sesión",
  logoutButton: "Cerrar sesión",
  loggingOut: "Cerrando sesión…",
  retry: {
    title: "No pudimos cerrar tu sesión",
    description:
      "Sigues con la sesión iniciada. Lo intentaremos de nuevo en cuanto vuelvas a tener conexión.",
    action: "Reintentar",
  },
  response: {
    title: "Resultado del cierre de sesión",
    description: "Confirma que la sesión se cerró",
    success: "Completado",
    message: "Mensaje",
    sessionsCleaned: "Sesiones cerradas",
    nextSteps: "Qué hacer después de cerrar sesión",
  },
  errors: {
    validation: {
      title: "Datos no válidos",
      description: "La solicitud para cerrar sesión contiene datos no válidos",
    },
    unauthorized: {
      title: "No has iniciado sesión",
      description: "Para cerrar sesión, primero tienes que iniciarla",
    },
    internal: {
      title: "Error interno del servidor",
      description: "Algo falló en el servidor al cerrar la sesión",
      detail: "No se pudo cerrar la sesión: {{error}} (usuario {{userId}})",
    },
    unknown: {
      title: "Error desconocido",
      description: "Algo salió mal al cerrar la sesión",
    },
    session_deletion_failed: {
      title: "No se pudo eliminar la sesión",
      description: "La sesión del usuario no se pudo eliminar",
    },
    conflict: {
      title: "Conflicto al cerrar sesión",
      description: "Otra operación chocó con el cierre de sesión",
    },
    forbidden: {
      title: "Acceso denegado",
      description: "No tienes permiso para cerrar esta sesión",
    },
    network_error: {
      title: "Error de conexión",
      description: "Se perdió la conexión al cerrar la sesión",
    },
    not_found: {
      title: "Sesión no encontrada",
      description: "No existe ninguna sesión activa que cerrar",
    },
    server_error: {
      title: "Error del servidor",
      description: "El servidor falló al cerrar la sesión",
    },
    unsaved_changes: {
      title: "Cambios sin guardar",
      description: "Tienes cambios sin guardar",
    },
    invalid_user: {
      title: "Usuario no válido",
      description: "El usuario no es válido o no existe",
    },
  },
  success: {
    title: "Sesión cerrada",
    description: "Has cerrado sesión correctamente",
    message: "La sesión del usuario se cerró correctamente",
  },
};
