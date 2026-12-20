import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Facturación",
  tags: {
    payment: "pago",
    invoice: "factura",
    transactions: "transacciones",
  },
  defaultItem: "Concepto de factura",
  success: {
    created: "Factura creada con éxito",
  },
  post: {
    title: "Crear factura de Stripe",
    titleShort: "Factura de Stripe",
    description: "Crear una factura de Stripe para un cliente",
    form: {
      title: "Detalles de la factura",
      description: "Introduce el importe, la divisa y la fecha de vencimiento",
    },
    response: {
      success: "Factura creada correctamente",
      message: "Mensaje de estado",
      invoice: {
        title: "Detalles de la factura",
        description: "Información de la factura generada",
        id: "ID de factura",
        userId: "ID de usuario",
        stripeInvoiceId: "ID de factura de Stripe",
        invoiceNumber: "Número de factura",
        amount: "Importe",
        currency: "Moneda",
        status: "Estado",
        invoiceUrl: "URL de la factura",
        invoicePdf: "PDF de la factura",
        dueDate: "Fecha de vencimiento",
        paidAt: "Pagada el",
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
        description: "Parámetros de solicitud no válidos",
      },
      server: {
        detail: "No se pudo crear la factura: {{error}}",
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
        noStripeCustomer:
          "No existe registro de cliente de Stripe para tu cuenta",
        title: "No encontrado",
        description: "No se encontró el recurso",
      },
      conflict: {
        title: "Conflicto",
        description: "Hay un conflicto entre los datos",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Hay cambios sin guardar",
      },
    },
    success: {
      title: "Operación completada",
      description: "La operación se completó correctamente",
    },
    widget: {
      back: "Atrás",
    },
  },
  customerId: {
    label: "Cliente",
    description: "Elige la cuenta vinculada al cliente en Stripe.",
    placeholder: "Buscar un cliente",
  },
  amount: {
    label: "Importe",
    description: "Importe de la factura",
    placeholder: "Introduce el importe",
  },
  currency: {
    label: "Moneda",
    description: "Código de moneda",
    placeholder: "Selecciona la moneda",
    usd: "Dólar estadounidense (USD)",
    eur: "Euro (EUR)",
    pln: "Esloti polaco (PLN)",
    gbp: "Libra esterlina (GBP)",
  },
  description: {
    label: "Descripción",
    description: "Descripción de la factura",
    placeholder: "Escribe una descripción",
  },
  dueDate: {
    label: "Fecha de vencimiento",
    description: "Fecha límite de pago",
    placeholder: "Selecciona la fecha de vencimiento",
  },
  metadata: {
    label: "Metadatos",
    description: "Metadatos adicionales",
    placeholder: "Introduce metadatos en JSON",
  },
};
