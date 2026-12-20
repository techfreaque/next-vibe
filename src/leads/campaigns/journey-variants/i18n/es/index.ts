import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Variantes de recorrido",
  description: "Gestiona los registros de variantes de recorridos de correo",
  enums: {
    campaignType: {
      leadCampaign: "Campaña de leads",
      newsletter: "Newsletter",
      signupNurture: "Bienvenida tras registro",
      retention: "Retención",
      winback: "Recuperación",
      transactional: "Transaccional",
      notification: "Notificación",
      system: "Sistema",
    },
  },
  get: {
    title: "Variantes de recorrido",
    titleShort: "Variantes",
    description: "Lista todas las variantes de recorrido de correo registradas",
    response: {
      id: "ID",
      variantKey: "Clave de variante",
      displayName: "Nombre visible",
      description: "Descripción",
      weight: "Peso",
      active: "Activa",
      campaignType: "Tipo de campaña",
      sourceFilePath: "Ruta del archivo fuente",
      senderName: "Nombre del remitente",
      companyName: "Nombre de la empresa",
      companyEmail: "Correo de la empresa",
      checkErrors: "Errores de validación",
      createdAt: "Creado el",
      updatedAt: "Actualizado el",
      items: "Variantes",
      total: "Total de variantes",
    },
    errors: {
      unauthorized: {
        title: "No autorizado",
        description: "Se requieren permisos de administrador",
      },
      forbidden: { title: "Prohibido", description: "Sin permiso" },
      server: {
        title: "Error del servidor",
        description: "No se pudieron cargar las variantes de recorrido",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ha ocurrido un error desconocido",
      },
      validation: {
        title: "Error de validación",
        description: "Parámetros de solicitud no válidos",
      },
      notFound: { title: "No encontrado", description: "No encontrado" },
      conflict: { title: "Conflicto", description: "Conflicto" },
      network: { title: "Error de red", description: "Error de red" },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Cambios sin guardar",
      },
    },
    success: {
      title: "Variantes cargadas",
      description: "Variantes de recorrido cargadas correctamente",
    },
  },
  post: {
    title: "Registrar variante de recorrido",
    titleShort: "Nueva variante",
    description: "Registra una nueva variante de recorrido de correo",
    fields: {
      variantKey: {
        label: "Clave de variante",
        description:
          "Identificador único (p. ej. MY_VARIANT). Debe coincidir con una clave del enum EmailJourneyVariant.",
      },
      displayName: {
        label: "Nombre visible",
        description: "Nombre legible para esta variante",
      },
      description: {
        label: "Descripción",
        description: "De qué trata este recorrido",
      },
      weight: {
        label: "Peso",
        description:
          "Peso para pruebas A/B (1-100). Solo se usa en campañas de leads fríos.",
      },
      campaignType: {
        label: "Tipo de campaña",
        description: "Tipo de campaña al que aplica esta variante (opcional)",
      },
      sourceFilePath: {
        label: "Ruta del archivo fuente",
        description:
          "Ruta relativa al archivo .email.tsx (p. ej. journeys/my-variant.email)",
      },
      senderName: {
        label: "Nombre del remitente",
        description:
          "Nombre que aparece en el cliente de correo (p. ej. Alex de Unbottled)",
      },
      companyName: {
        label: "Nombre de la empresa",
        description:
          "Nombre de la empresa mostrado en el pie o plantilla del correo",
      },
      companyEmail: {
        label: "Correo de la empresa",
        description:
          "Correo de contacto de la empresa mostrado en el pie o plantilla",
      },
    },
    errors: {
      unauthorized: {
        title: "No autorizado",
        description: "Se requieren permisos de administrador",
      },
      forbidden: { title: "Prohibido", description: "Sin permiso" },
      server: {
        title: "Error del servidor",
        description: "No se pudo registrar la variante de recorrido",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ha ocurrido un error desconocido",
      },
      validation: {
        title: "Error de validación",
        description: "Clave o datos de variante no válidos",
      },
      notFound: {
        title: "No encontrado",
        description: "Clave de variante no encontrada en el enum",
      },
      conflict: {
        title: "Conflicto",
        description: "Esta clave de variante ya está registrada",
      },
      network: { title: "Error de red", description: "Error de red" },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Cambios sin guardar",
      },
    },
    success: {
      title: "Variante registrada",
      description: "Variante de recorrido registrada correctamente",
    },
  },
  patch: {
    title: "Actualizar variante de recorrido",
    titleShort: "Editar variante",
    description: "Actualiza una variante de recorrido de correo registrada",
    fields: {
      id: {
        label: "ID de variante",
        description: "ID de la variante a actualizar",
      },
      active: {
        label: "Activa",
        description: "Activa o desactiva esta variante",
      },
      weight: {
        label: "Peso",
        description: "Peso para pruebas A/B (1-100)",
      },
      displayName: {
        label: "Nombre visible",
        description: "Nombre legible para esta variante",
      },
      description: {
        label: "Descripción",
        description: "De qué trata este recorrido",
      },
      senderName: {
        label: "Nombre del remitente",
        description: "Nombre mostrado en el cliente de correo",
      },
      companyName: {
        label: "Nombre de la empresa",
        description:
          "Nombre de la empresa mostrado en el pie o plantilla del correo",
      },
      companyEmail: {
        label: "Correo de la empresa",
        description:
          "Correo de contacto de la empresa mostrado en el pie o plantilla",
      },
    },
    errors: {
      unauthorized: {
        title: "No autorizado",
        description: "Se requieren permisos de administrador",
      },
      forbidden: { title: "Prohibido", description: "Sin permiso" },
      server: {
        title: "Error del servidor",
        description: "No se pudo actualizar la variante de recorrido",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ha ocurrido un error desconocido",
      },
      validation: {
        title: "Error de validación",
        description: "Datos de actualización no válidos",
      },
      notFound: {
        title: "No encontrado",
        description: "Variante no encontrada",
      },
      conflict: { title: "Conflicto", description: "Conflicto" },
      network: { title: "Error de red", description: "Error de red" },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Cambios sin guardar",
      },
    },
    success: {
      title: "Variante actualizada",
      description: "Variante de recorrido actualizada correctamente",
    },
  },
  widget: {
    title: "Variantes de recorrido",
    refresh: "Actualizar",
    register: "Registrar variante",
    noVariants: "Todavía no hay variantes registradas",
    activeLabel: "Activa",
    inactiveLabel: "Inactiva",
    weightLabel: "Peso",
    campaignTypeLabel: "Tipo de campaña",
    sourceFileLabel: "Archivo fuente",
    toggleActivate: "Activar",
    toggleDeactivate: "Desactivar",
    checkErrorsLabel: "Errores detectados:",
    unsavedChanges: "cambios sin guardar",
    saving: "Guardando…",
    saveChanges: "Guardar cambios",
  },
};
