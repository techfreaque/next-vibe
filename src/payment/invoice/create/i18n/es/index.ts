import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Facturación",
  tags: {
    payment: "pago",
    invoice: "factura",
    ar: "contabilidad-receptible",
  },
  post: {
    title: "Nueva factura",
    titleShort: "Nueva factura",
    description: "Prepara una factura para tu cliente.",
    form: {
      title: "Nueva factura",
      description: "Rellena los datos de la factura",
    },
    response: {
      success: "Factura creada",
      message: "Mensaje de estado",
      invoice: {
        title: "Factura",
        subtitle: "Factura creada",
        id: "ID de factura",
        companyId: "ID de empresa",
        customerId: "ID de cliente",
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
        description: "Parámetros de factura inválidos",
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
        description: "Empresa no encontrada",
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
      title: "Factura creada",
      description: "Se ha guardado la factura como borrador",
    },
    widget: {
      issueOnly: "Emitir sin enviar correo",
      issuedNumber: "Factura {{number}} emitida",
      issuedWithoutEmail:
        "Quedan {{amount}} por pagar. No se ha enviado ningún correo.",
      taxHelp: "Introduce los precios sin IVA. El total incluye el impuesto.",
      sendNow: "Emitir factura",
      customerMissing: "Elige quién recibe esta factura.",
      closeDefaults: "Listo",
      changeDefaults: "Cambiar",
      suppliedOn: "entregado el {{date}}",
      suppliedToday: "entregado hoy",
      ownDate: "Fecha propia",
      termsCustomerNamed: "Acordado con el cliente: {{name}}",
      termsCustomer: "Acordado con el cliente: {{days}} días",
      termsStandard: "{{days}} días",
      draftNext:
        "El total es de {{amount}}. Ahora puedes revisar, emitir o enviar la factura.",
      draftSaved: "Borrador de factura guardado",
      draftSavedNumber: "Borrador de factura n.º {{number}} guardado",
      draftHint: "Guarda un borrador para revisarlo antes de emitirlo.",
      items: "Líneas",
      itemsDescription:
        "Líneas opcionales del borrador. Usa un tipo de IVA decimal entre 0 y 1.",
      itemsTotalError: "El total es demasiado alto para una sola factura.",
      customerSelected: "Cliente seleccionado",
      clearCustomer: "Quitar cliente",
      back: "Atrás",
      submit: "Guardar borrador",
      saving: "Guardando el borrador…",
      retrySave: "Volver a guardar el borrador",
      saveFailed: "No se ha podido guardar el borrador de la factura",
      saveFailedHint:
        "Los datos siguen en el formulario. Revísalos y vuelve a guardar el borrador.",
      viewButton: "Ver factura",
    },
  },
  update: {
    title: "Editar borrador",
    titleShort: "Editar",
    description:
      "Cambia el cliente, las fechas, las líneas o las notas antes de enviar la factura.",
    submit: "Guardar cambios",
    notFound: "Esta factura no existe.",
    onlyDrafts:
      "Esta factura ya está emitida. Anúlala o crea una nota de crédito para corregirla.",
    invoiceId: {
      label: "Factura",
      description: "El borrador que quieres cambiar",
    },
    linesDescription:
      "La lista completa de líneas. Una línea con id se cambia, sin id se añade y la que falta se elimina.",
    success: {
      title: "Borrador guardado",
      description: "La factura ya muestra tus cambios.",
    },
  },
  companyId: {
    label: "Empresa",
    description: "La empresa que emite esta factura",
    placeholder: "Introduce el ID de empresa",
  },
  partnerId: {
    label: "Cliente",
    description:
      "Elige al cliente en tus contactos. Se copiarán su nombre, su correo y su plazo de pago.",
  },
  paymentTermsId: {
    label: "Condiciones de pago",
    description:
      "Vencimientos y descuento por pronto pago. Déjelo vacío para usar las condiciones del cliente.",
  },
  customerId: {
    label: "Cuenta de cliente (registrada en línea)",
    description: "Busca al cliente por su nombre.",
    placeholder: "Introduce el ID del cliente",
  },
  dueDate: {
    label: "Fecha de vencimiento",
    description:
      "Déjalo vacío para usar las condiciones de pago del cliente o, si no tiene, 30 días.",
    placeholder: "Fecha de vencimiento",
  },
  currency: {
    code: "{{code}}",
    label: "Moneda",
    description: "Moneda de facturación",
    placeholder: "Moneda de la empresa",
  },
  notes: {
    label: "Notas",
    description: "Notas opcionales visibles en la factura",
    placeholder: "Por ejemplo. Condiciones de pago: 30 días",
  },
  supplyDate: {
    label: "Fecha de entrega",
    description:
      "Día de entrega de los bienes o de prestación del servicio. Por defecto, la fecha de emisión.",
  },
  vatTreatment: {
    label: "Tratamiento del IVA",
    description:
      "IVA nacional, inversión del sujeto pasivo o exención. La inversión y las operaciones en la UE requieren el NIF-IVA del cliente.",
    options: {
      DOMESTIC: "Venta nacional con IVA",
      REVERSE_CHARGE_DOMESTIC: "Inversión del sujeto pasivo nacional",
      EU_SERVICES_REVERSE_CHARGE:
        "Servicios a una empresa de la UE (inversión)",
      EU_GOODS_EXEMPT: "Bienes a una empresa de la UE (exento)",
      EU_TRIANGULAR: "Operación triangular intracomunitaria (intermediario)",
      EXPORT_EXEMPT: "Exportación fuera de la UE (exenta)",
      SERVICES_OUTSIDE_EU:
        "Servicios a clientes fuera de la UE (sin IVA del vendedor)",
      EXEMPT: "Operación exenta de IVA",
    },
  },
};
