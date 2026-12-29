import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Presupuesto",
  tags: {
    payment: "pago",
    estimate: "presupuesto",
    ar: "cuentas por cobrar",
  },
  post: {
    title: "Nuevo presupuesto",
    titleShort: "Nuevo presupuesto",
    description:
      "Qué ofreces y a qué precio. Queda como borrador hasta que lo envíes.",
    form: {
      title: "Nuevo presupuesto",
      description: "Rellena los datos del presupuesto",
    },
    response: {
      success: "Presupuesto creado",
      message: "Mensaje de estado",
      estimate: {
        title: "Presupuesto",
        subtitle: "Datos del presupuesto",
        id: "ID del presupuesto",
        companyId: "ID de la empresa",
        estimateNumber: "Número de presupuesto",
        status: "Estado",
        customerId: "ID del cliente",
        customerEmail: "Email del cliente",
        customerName: "Nombre del cliente",
        currency: "Moneda",
        validUntil: "Válido hasta",
        title_field: "Título",
        notes: "Notas",
        terms: "Condiciones",
        subtotal: "Subtotal",
        taxAmount: "Importe del IVA",
        total: "Total",
        invoiceId: "ID de la factura",
        createdAt: "Fecha de creación",
        updatedAt: "Última modificación",
      },
    },
    errors: {
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Inicia sesión para continuar",
      },
      validation: {
        title: "Error de validación",
        description: "Revisa los datos del presupuesto.",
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
        description:
          "Tienes que ser administrador o llevar la contabilidad de esta empresa",
      },
      notFound: {
        title: "No encontrado",
        description: "Compañía no encontrada",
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
      description: "Presupuesto guardado como borrador.",
    },
    widget: {
      send: "Enviar al cliente",
      more: "Notas y condiciones",
      linePlaceholder: "¿Qué ofreces?",
      otherRate: "Otro tipo",
      item: "Descripción",
      quantity: "Cantidad",
      price: "Precio unitario",
      vatRate: "IVA %",
      add: "Añadir línea",
      remove: "Quitar línea",
      empty: "Añade los productos o servicios presupuestados.",
      summary: "Resumen",

      back: "Atrás",
      submit: "Guardar presupuesto",
      viewButton: "Ver presupuesto",
    },
  },
  companyId: {
    label: "ID de la empresa",
    description: "Empresa que emite el presupuesto.",
    placeholder: "Introduce el ID de la empresa",
  },
  opportunityId: {
    label: "Oportunidad",
    description:
      "La oportunidad de este presupuesto. Avanza cuando lo envías y queda ganada cuando el cliente acepta.",
  },
  update: {
    title: "Editar presupuesto",
    titleShort: "Editar",
    description:
      "Cambia cliente, conceptos, precios y notas. Puedes hacerlo hasta que lo envíes.",
    linesDescription:
      "Todos los conceptos del presupuesto. Lo que no incluyas se elimina.",
    success: "Presupuesto guardado",
    submit: "Guardar presupuesto",
    notFound: "Este presupuesto ya no existe.",
    onlyDrafts:
      "Este presupuesto ya está enviado. Duplícalo si quieres cambiar algo.",
  },
  partnerId: {
    label: "Cliente",
    description:
      "Elige al cliente en tus contactos. Se copiarán su nombre y su correo.",
  },
  customerId: {
    label: "ID del cliente",
    description: "Opcional: UUID del cliente",
    placeholder: "Introduce el ID del cliente",
  },
  customerEmail: {
    label: "Email del cliente",
    description: "Dirección de correo electrónico del cliente.",
    placeholder: "customer@example.com",
  },
  customerName: {
    label: "Nombre del cliente",
    description: "Nombre del cliente",
    placeholder: "Introduce el nombre del cliente",
  },
  currency: {
    code: "{{code}}",
    label: "Moneda",
    description: "Moneda del presupuesto.",
    placeholder: "Moneda de la empresa",
  },
  validUntil: {
    label: "Válido hasta",
    description: "Último día de validez del presupuesto.",
    placeholder: "Elige la fecha de validez",
  },
  title: {
    label: "Título",
    description: "Título breve para el presupuesto.",
    placeholder: "Por ejemplo, renovación de la tienda en línea",
  },
  notes: {
    label: "Notas",
    description: "Notas opcionales visibles en el presupuesto.",
    placeholder: "Por ejemplo, precios válidos durante 30 días",
  },
  terms: {
    label: "Condiciones",
    description: "Condiciones de pago o entrega",
    placeholder: "Por ejemplo, 50% por adelantado y 50% a la entrega",
  },
  lines: {
    label: "Líneas",
    description: "Productos o servicios incluidos en el presupuesto.",
  },
};
