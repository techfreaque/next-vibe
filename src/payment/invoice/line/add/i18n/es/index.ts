import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  lineShape: {
    positionNumber: "Posición",
    positionNumberHelp: "Número de la posición, por ejemplo 01.020.",
    section: "Apartado",
    sectionHelp: "Apartado bajo el que va la línea.",
    unit: "Unidad",
    unitHelp:
      "Unidad de la cantidad como código UN/ECE: H87 unidad, HUR hora, DAY día, MTR metro, MTK metro cuadrado, MTQ metro cúbico, KGM kg, TNE tonelada, LTR litro, KMT km, SET juego, LS alzado, C62 uno.",
  },
  category: "Facturación",
  tags: {
    payment: "pago",
    invoice: "factura",
    lines: "líneas",
  },
  post: {
    title: "Añadir línea a la factura",
    titleShort: "Añadir línea",
    description: "Añade una línea al borrador de la factura.",
    form: {
      title: "Nueva línea",
      description: "Introduce los datos del concepto que quieres facturar.",
    },
    response: {
      success: "Línea añadida",
      message: "Mensaje de estado",
      line: {
        currency: "Divisa",
        title: "Detalles de la línea",
        subtitle: "Línea creada",
        id: "ID de línea",
        invoiceId: "ID de factura",
        lineDescription: "Descripción",
        productId: "ID de producto",
        quantity: "Cantidad",
        unitPrice: "Precio unitario",
        taxRate: "Tipo impositivo",
        taxAmount: "Importe del impuesto",
        lineTotal: "Total",
        sortOrder: "Orden",
        createdAt: "Fecha de creación",
        updatedAt: "Última actualización",
      },
    },
    errors: {
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Inicia sesión para continuar",
      },
      validation: {
        title: "Error de validación",
        description: "Revisa los datos de la línea",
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
        description: "Solo puedes añadir líneas a un borrador",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Hay cambios sin guardar",
      },
    },
    success: {
      title: "Operación completada",
      description: "Línea añadida a la factura",
    },
  },
  invoiceId: {
    label: "ID de factura",
    description: "Borrador de factura al que quieres añadir la línea",
    placeholder: "Introduce el ID de la factura",
  },
  description: {
    label: "Descripción",
    description: "Concepto que quieres facturar",
    placeholder: "Ejemplo: desarrollo web, 10 horas",
  },
  productId: {
    label: "ID de producto",
    description: "Referencia del producto opcional",
    placeholder: "Introduce el ID del producto",
  },
  quantity: {
    label: "Cantidad",
    description: "Número de unidades",
    placeholder: "1",
  },
  unitPrice: {
    label: "Precio unitario",
    description:
      "Precio neto por unidad. Si eliges un producto, deja el campo vacío para usar la tarifa del cliente.",
    placeholder: "0.00",
  },
  taxRate: {
    label: "Tipo impositivo",
    description: "Tipo impositivo en formato decimal (0,23 para el 23 %).",
    placeholder: "0.00",
  },
  revenueAccountId: {
    label: "Cuenta de ingresos",
    description:
      "Contabiliza la base imponible de esta línea en esta cuenta. Vacío: cuenta de ingresos por defecto de la empresa.",
    placeholder: "Cuenta de ingresos por defecto",
  },
  dimensionId: {
    label: "Centro de coste / proyecto",
    description:
      "Centro de coste, proyecto o departamento al que se imputa esta línea en la cuenta de resultados por dimensión.",
    placeholder: "Sin imputación",
  },
  widget: {
    accounting: "Contabilización",
    accountingHint:
      "Opcional. Rellénalo solo si la línea va a otra cuenta o pertenece a un centro de coste o proyecto.",
    searchProduct: "Buscar en el catálogo",
    searchPlaceholder: "Nombre o SKU...",
    searchButton: "Buscar",
    clearProduct: "Limpiar",
    noProductResults:
      "No hay coincidencias. Introduce los datos del artículo abajo.",
    orManual: "O introduce los datos a mano",
    multiplier: "×",
    taxLabel: "impuesto",
    manualTaxRate: "Otro tipo",
    linePreview: "Total de la línea",
    lineAdded: "Línea añadida",
    addAnotherLine: "Añadir otra línea",
    viewInvoice: "Ver factura",
    submit: "Añadir línea",
  },
};
