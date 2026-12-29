import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Facturación",
  tags: {
    payment: "pago",
    invoice: "factura",
    ar: "ar",
  },
  post: {
    title: "Duplicar factura",
    titleShort: "Duplicar factura",
    description:
      "Crea un borrador con las mismas líneas, cliente, empresa y moneda. La copia lleva la fecha de hoy y recibe su propio número al emitirla.",
    form: {
      title: "Duplicar factura",
      description: "Crea un borrador a partir de esta factura.",
    },
    response: {
      success: "Factura duplicada",
      message: "Mensaje de estado",
      invoice: {
        title: "Nueva factura",
        subtitle: "Copia en borrador",
        id: "Factura",
        companyId: "Empresa",
        customerId: "Cliente",
        invoiceSequenceNumber: "Número de factura",
        currency: "Moneda",
        status: "Estado",
        dueDate: "Vencimiento",
        notes: "Notas",
        amount: "Importe",
        createdAt: "Creada el",
        updatedAt: "Actualizada el",
      },
    },
    errors: {
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Inicia sesión para continuar",
      },
      validation: {
        title: "Error de validación",
        description: "Parámetros inválidos",
      },
      server: {
        title: "Error del servidor",
        description: "Ocurrió un error interno del servidor",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error desconocido",
      },
      network: {
        title: "Error de red",
        description: "Ocurrió un error de red",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes acceso",
      },
      notFound: {
        title: "No encontrado",
        description: "Factura no encontrada",
      },
      conflict: {
        title: "Conflicto",
        description: "Se produjo un conflicto",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Hay cambios sin guardar",
      },
    },
    success: {
      title: "Operación completada",
      description: "Factura duplicada como borrador",
    },
  },
  invoiceId: {
    label: "Factura",
    description: "ID de la factura que quieres duplicar",
    placeholder: "Introduce el ID de la factura",
  },
  widget: {
    duplicate: "Duplicar",
    cancel: "Cancelar",
    loading: "Cargando factura",
    total: "Total",
    duplicateNote:
      "Se crea un borrador nuevo con el mismo cliente, moneda y líneas. Recibe su número al emitirlo.",
    back: "Atrás",
    submit: "Duplicar factura",
    duplicated: "Factura duplicada",
    invoiceNumber: "N.º de factura",
    viewDuplicate: "Abrir copia",
  },
};
