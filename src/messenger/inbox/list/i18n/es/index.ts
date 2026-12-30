import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Listar bandeja de entrada",
  titleShort: "Bandeja",
  description:
    "Lista mensajes de la bandeja de entrada o de una carpeta concreta",
  tag: "Bandeja de entrada",

  container: {
    title: "Mensajes de la bandeja de entrada",
    description: "Mensajes de la cuenta y carpeta seleccionadas",
  },

  accountId: {
    label: "Cuenta",
    description: "Cuenta de mensajería de la que leer la bandeja",
    placeholder: "UUID de la cuenta",
  },
  folderPath: {
    label: "Carpeta",
    description: "Ruta de la carpeta a listar (por defecto INBOX)",
    placeholder: "INBOX",
  },

  widget: {
    linkSuggested: "Vincular a {{name}}",
    findOtherCustomer: "Buscar otro cliente",
    linkedCustomerName: "Cliente vinculado: {{name}}",
    allMessages: "Todos los mensajes",
    onlyUnread: "Solo sin leer",
    writeReply: "Escribe una respuesta",
    sendReply: "Enviar respuesta",
    shortReply: "Escribe al menos dos caracteres.",
    replyStored: "La respuesta se guardó aquí. No se envió ningún correo.",
    findAgain:
      "Encuentra la conversación por el nombre del cliente o el asunto.",
    linkNext: "Elige al cliente para encontrar fácilmente la conversación.",
    linkCustomer: "Vincular cliente",
    customerLinked: "Cliente vinculado",
    customerUnlinked: "Se quitó el vínculo con el cliente",
    readSaved: "Marcado como leído",
    unreadSaved: "Marcado como no leído",
    moved: "Mensaje movido",
    noUnread: "No hay mensajes sin leer",
    page: "Página",
    allAccounts: "Todas las cuentas",
    search: "Buscar en el correo",
    back: "Volver a la bandeja de entrada",
    previousMessage: "Mensaje anterior",
    nextMessage: "Mensaje siguiente",
    previousPage: "Mensajes más recientes",
    nextPage: "Mensajes anteriores",
    selectMessage: "Selecciona un mensaje para leerlo",
    reply: "Responder",
    replyPlaceholder: "Escribe tu respuesta",
    replySent: "Respuesta enviada",
    download: "Descargar",
    attachments: "Archivos adjuntos",
    noMatches: "No hay mensajes que coincidan",
    allFolders: "Todas las carpetas",
    empty: "Esta carpeta no tiene mensajes",
    noSubject: "Sin asunto",
    unread: "Sin leer",
    markRead: "Marcar como leído",
    markUnread: "Marcar como no leído",
    moveTo: "Mover a otra carpeta",
  },

  messages: {
    label: "Mensajes",
    uid: { label: "UID" },
    messageId: { label: "ID del mensaje" },
    subject: { label: "Asunto" },
    from: { label: "De" },
    to: { label: "Para" },
    date: { label: "Fecha" },
    isRead: { label: "Leído" },
    isFlagged: { label: "Destacado" },
    folderPath: { label: "Carpeta" },
    bodyText: { label: "Cuerpo" },
  },

  errors: {
    validation: {
      title: "Error de validación",
      description: "Revisa los datos introducidos",
    },
    unauthorized: {
      title: "No autorizado",
      description: "Debes iniciar sesión",
    },
    server: {
      linkCustomer: "No se pudo vincular al cliente. Inténtalo de nuevo.",
      title: "Error del servidor",
      description: "Error interno del servidor",
      detail: "No se pudo cargar la bandeja de entrada: {{error}}",
    },
    unknown: { title: "Error desconocido", description: "Error inesperado" },
    forbidden: { title: "Prohibido", description: "Acceso denegado" },
    network: { title: "Error de red", description: "Error de red" },
    notFound: {
      customer: "Este cliente ya no está disponible. Elige otro.",
      message:
        "Este mensaje ya no está disponible. Vuelve a abrirlo desde la bandeja de entrada.",
      title: "Cuenta no encontrada",
      description: "No se encontró la cuenta de mensajería",
    },
    conflict: {
      title: "Conflicto",
      description: "La solicitud entra en conflicto con datos existentes",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes cambios sin guardar",
    },
  },

  success: {
    title: "Bandeja cargada",
    description: "Mensajes obtenidos correctamente",
  },
};
