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
  category: "Presupuesto",
  tags: { payment: "pago", estimate: "presupuesto", lines: "líneas" },
  post: {
    title: "Añadir línea al presupuesto",
    titleShort: "Añadir línea",
    description: "Añade un producto o servicio al presupuesto.",
    form: {
      title: "Añadir línea al presupuesto",
      description: "Añade un producto o servicio al presupuesto.",
    },
    response: {
      success: "Operación completada",
      message: "Mensaje de estado",
      line: {
        currency: "Divisa",
        title: "Línea",
        subtitle: "Detalles de la línea",
        id: "ID de la línea",
        estimateId: "ID del presupuesto",
        lineDescription: "Descripción",
        productId: "ID del producto",
        quantity: "Cantidad",
        unitPrice: "Precio unitario",
        taxRate: "Tipo de IVA",
        taxAmount: "Importe del IVA",
        lineTotal: "Total",
        sortOrder: "Posición",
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
        description: "Revisa los datos del artículo de esta línea",
      },
      server: {
        title: "Error del servidor",
        description: "Error del servidor interno",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error desconocido",
      },
      network: {
        title: "Error de red",
        description: "Ocurrió un error de red",
      },
      forbidden: { title: "Acceso denegado", description: "Acceso denegado" },
      notFound: {
        title: "No encontrado",
        description: "Presupuesto no encontrado",
      },
      conflict: {
        title: "Conflicto",
        description: "Solo puedes añadir líneas a un presupuesto en borrador.",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Hay cambios sin guardar",
      },
    },
    success: {
      title: "Línea añadida",
      description: "Línea añadida al presupuesto.",
    },
  },
  estimateId: {
    label: "ID del presupuesto",
    description: "Presupuesto al que quieres añadir la línea.",
    placeholder: "UUID del presupuesto",
  },
  description: {
    label: "Descripción",
    description: "Descripción del producto o servicio",
    placeholder: "Por ejemplo, 10 horas de desarrollo web",
  },
  productId: {
    label: "ID del producto",
    description: "Referencia opcional del producto",
    placeholder: "UUID del producto",
  },
  quantity: {
    label: "Cantidad",
    description: "Número de unidades",
    placeholder: "1",
  },
  unitPrice: {
    label: "Precio unitario",
    description:
      "Precio neto por unidad. Si eliges un producto, deja el campo vacío para aplicar la tarifa del cliente.",
    placeholder: "0.00",
  },
  taxRate: {
    label: "Tipo de IVA",
    description:
      "Tipo de IVA en formato decimal (por ejemplo, 0,23 para el 23%).",
    placeholder: "0.23",
  },
  widget: {
    searchProduct: "Buscar producto",
    searchPlaceholder: "Nombre del producto o SKU...",
    searchButton: "Buscar",
    clearProduct: "Limpiar",
    noProductResults: "No se han encontrado productos.",
    orManual: "o introdúcelo a mano",
    multiplier: "×",
    taxLabel: "IVA",
    linePreview: "Total de la línea",
    addAnotherLine: "Añadir otra línea",
    viewEstimate: "Volver al presupuesto",
    submit: "Añadir línea",
  },
};
