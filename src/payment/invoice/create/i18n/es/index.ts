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
      description: "Rellene los detalles de la factura",
    },
    response: {
      success: "Factura creada",
      message: "Mensaje de Estado",
      invoice: {
        title: "Factura",
        subtitle: "Factura creada",
        id: "Factura ID",
        companyId: "Company ID",
        customerId: "Cliente ID",
        invoiceSequenceNumber: "Número de facturación",
        currency: "Moneda",
        status: "Situación",
        dueDate: "Fecha prevista",
        notes: "Notas",
        amount: "Monto",
        createdAt: "Creado en",
        updatedAt: "Actualizado en",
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
        description: "Debe ser un administrador o contador de esta empresa",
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
        description: "Hay cambios sin salvar",
      },
    },
    success: {
      title: "Factura Creada",
      description: "Factura creada en el proyecto de estatuto",
    },
    widget: {
      linePlaceholder: "¿Qué facturas?",
      sendNow: "Enviar al cliente",
      customerMissing: "Elige quién recibe esta factura.",
      closeDefaults: "Listo",
      changeDefaults: "Cambiar",
      suppliedOn: "entregado el {{date}}",
      suppliedToday: "entregado hoy",
      ownDate: "Fecha propia",
      termsCustomerNamed: "Acordado con el cliente: {{name}}",
      termsCustomer: "Acordado con el cliente: {{days}} días",
      termsStandard: "{{days}} días",
      draftSaved: "Borrador de factura guardado",
      draftSavedNumber: "Borrador de factura n.º {{number}} guardado",
      details: "Datos de la factura",
      draftHint: "Guarda un borrador para revisarlo antes de emitirlo.",
      items: "Líneas",
      itemsDescription:
        "Líneas opcionales del borrador. Usa un tipo de IVA decimal entre 0 y 1.",
      itemsHint:
        "Añade bienes o servicios para calcular el total de la factura.",
      item: "Descripción",
      quantity: "Cantidad",
      unitPrice: "Precio unitario",
      manualTaxRate: "Otro tipo",
      taxRate: "IVA %",
      addItem: "Añadir línea",
      removeItem: "Eliminar línea",
      itemError:
        "Introduce una descripción, una cantidad positiva, un precio y un tipo de IVA entre el 0 y el 100 %.",
      itemsTotalError: "El total es demasiado alto para una sola factura.",
      summary: "Resumen",
      net: "Base imponible",
      tax: "IVA",
      total: "Total",
      customerSelected: "Cliente seleccionado",
      clearCustomer: "Quitar cliente",
      lineTotal: "Total de la línea",
      companyCurrencyValue: "Moneda de la empresa: {{currency}}",
      companyCurrency: "Si no eliges una moneda, se usa la de la empresa.",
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
  companyId: {
    label: "Empresa",
    description: "La empresa que emite esta factura",
    placeholder: "Entrar en la empresa ID",
  },
  partnerId: {
    label: "Cliente",
    description:
      "Elija el cliente de sus contactos. Se copian el nombre, el correo y el plazo de pago.",
  },
  paymentTermsId: {
    label: "Condiciones de pago",
    description:
      "Vencimientos y descuento por pronto pago. Déjelo vacío para usar las condiciones del cliente.",
  },
  customerId: {
    label: "Cuenta de cliente (registrada en línea)",
    description: "Busca al cliente por su nombre.",
    placeholder: "Ingrese al cliente ID",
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
      EXEMPT: "Operación exenta de IVA",
    },
  },
};
