import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Google Sheets",
  titleShort: "Google Sheets",
  description:
    "Añade automáticamente cada nuevo contacto como fila en tu hoja de Google. Conecta tu cuenta de Google sin necesidad de claves API.",
  connect: {
    label: "Conectar cuenta de Google",
    description:
      "Inicia sesión con Google para autorizar el acceso a tus hojas de cálculo",
  },
  connected: {
    label: "Conectado",
    description: "Tu cuenta de Google está conectada",
  },
  spreadsheetId: {
    label: "Hoja de cálculo",
    description:
      "Selecciona la hoja de cálculo donde se añadirán los contactos",
    placeholder: "Selecciona una hoja de cálculo...",
  },
  sheetTab: {
    label: "Pestaña de la hoja (opcional)",
    description:
      "El nombre de la pestaña dentro de la hoja de cálculo. Déjalo vacío para usar la primera pestaña.",
    placeholder: "p. ej. Contactos",
  },
  saveTag: "lead-magnet-google-sheets",
  saveTitle: "Guardar configuración de Google Sheets",
  saveDescription: "Conecta tu hoja de Google para registrar contactos",
  saveSuccess: {
    title: "Conectado",
    description: "Los nuevos contactos aparecerán como filas en tu hoja.",
  },
  oauthStart: {
    title: "Conectar Google Sheets",
    description:
      "Inicia el flujo OAuth de Google para autorizar el acceso a tus hojas de cálculo",
  },
  oauthCallback: {
    title: "Callback OAuth de Google Sheets",
    description:
      "Gestiona el intercambio de código OAuth tras la redirección de Google",
  },
  sheetsList: {
    title: "Lista de hojas de cálculo",
    titleShort: "Hojas de cálculo",
    description:
      "Devuelve la lista de hojas de cálculo accesibles para la cuenta de Google conectada",
  },
  errors: {
    validation: {
      title: "Error de validación",
      description: "Revisa los datos introducidos",
    },
    unauthorized: {
      title: "Se requiere autenticación",
      description: "Inicia sesión para continuar",
    },
    forbidden: { title: "Acceso denegado", description: "Acceso denegado" },
    notFound: {
      title: "No encontrado",
      description: "No se encontró el recurso",
    },
    conflict: { title: "Conflicto", description: "Se produjo un conflicto" },
    network: {
      title: "Error de red",
      description: "Se produjo un error de red",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes cambios sin guardar",
    },
    internal: {
      title: "Error del servidor",
      description: "Se produjo un error interno",
    },
    unknown: {
      title: "Error desconocido",
      description: "Se produjo un error desconocido",
    },
    oauthFailed: "La autorización con Google falló. Inténtalo de nuevo.",
    noRefreshToken:
      "Google no devolvió un token de actualización. Desconecta y vuelve a conectar tu cuenta.",
    sheetsApiFailed:
      "No se pudieron cargar las hojas de cálculo. Revisa tu conexión con Google.",
    appendFailed:
      "No se pudo escribir en la hoja de Google. Puede que el token haya caducado.",
  },
  response: {
    provider: "Proveedor",
    isActive: "Activo",
    spreadsheetId: "ID de la hoja de cálculo",
    sheetTab: "Pestaña de la hoja",
    sheets: "Hojas de cálculo",
    connected: "Conectado",
  },
  widget: {
    connectTitle: "Conectar Google Sheets",
    connectDescription:
      "Inicia sesión con Google para añadir automáticamente cada nuevo contacto como fila en tu hoja de cálculo.",
    redirectNote:
      "Te redirigiremos a Google para autorizar el acceso a tus hojas de cálculo.",
    reconnect: "Reconectar",
    loading: "Cargando hojas de cálculo...",
    noSheets: "No se encontraron hojas de cálculo",
    refresh: "Actualizar lista",
    selectRequired: "Selecciona una hoja de cálculo",
    saveFailed: "No se pudo guardar. Inténtalo de nuevo.",
    saving: "Guardando...",
  },
};
