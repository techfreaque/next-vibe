import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "pago", bill: "factura", ap: "cuentas pagaderas" },
  post: {
    title: "Añadir línea a la factura",
    titleShort: "Añadir línea",
    description:
      "Añade una línea de gasto al borrador de una factura de proveedor.",
    form: {
      title: "Nueva línea de factura",
      description: "Introduce los datos del gasto",
    },
    errors: {
      evidenceReview:
        "Revisa la factura original del proveedor antes de cambiar las cuentas asignadas.",
      validation: {
        title: "Error de validación",
        description: "Revisa los campos",
      },
      unauthorized: {
        title: "Inicia sesión",
        description: "Inicia sesión para añadir líneas a la factura",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Necesitas permisos de contabilidad o administración",
      },
      conflict: {
        title: "Factura no editable",
        description: "Solo puedes añadir líneas a un borrador",
      },
      server: {
        title: "Error del servidor",
        description: "No se pudo añadir la línea",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      network: { title: "Error de red", description: "Comprueba tu conexión" },
      notFound: {
        title: "Factura no encontrada",
        description: "Esta factura no existe",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Línea añadida",
      description: "Línea de gasto añadida a la factura",
    },
    response: {
      success: "Operación completada",
      message: "Mensaje",
      line: {
        currency: "Divisa",
        title: "Detalles de la línea",
        subtitle: "Línea añadida",
        id: "ID de línea",
        billId: "ID de factura",
        lineDescription: "Descripción",
        productId: "ID de producto",
        quantity: "Cantidad",
        unitPrice: "Precio unitario",
        taxRate: "Tipo impositivo",
        taxAmount: "Importe del impuesto",
        lineTotal: "Total",
        expenseAccountId: "Cuenta de gastos",
        sortOrder: "Orden",
        createdAt: "Creado",
        updatedAt: "Actualizado",
      },
    },
  },
  billId: {
    label: "ID de factura",
    description: "Factura a la que quieres añadir la línea",
    placeholder: "UUID de la factura",
  },
  description: {
    label: "Descripción",
    description: "Lo que se compró",
    placeholder: "Suministros de oficina",
  },
  productId: {
    label: "ID de producto",
    description: "Referencia del producto opcional",
    placeholder: "UUID del producto",
  },
  quantity: {
    label: "Cantidad",
    description: "Número de unidades",
    placeholder: "1",
  },
  unitPrice: {
    label: "Precio unitario",
    description: "Precio por unidad",
    placeholder: "100.00",
  },
  taxRate: {
    label: "Tipo impositivo",
    description:
      "Tipo de IVA o de otro impuesto en formato decimal (0,19 para el 19 %).",
    placeholder: "0.19",
  },
  expenseAccountId: {
    label: "¿Para qué fue el gasto?",
    description: "Cuenta de gastos en la que se contabiliza esta línea",
    placeholder: "Elige una cuenta de gastos",
  },
  dimensionId: {
    label: "Centro de coste / proyecto",
    description:
      "Centro de coste, proyecto o departamento que asume este gasto en la cuenta de resultados por dimensión.",
    placeholder: "Sin imputación",
  },
  widget: {
    accounting: "Contabilización",
    accountingHint:
      "Opcional. Rellénalo solo si la línea va a otra cuenta o pertenece a un centro de coste o proyecto.",
    submit: "Añadir línea",
    searchProduct: "Buscar producto",
    searchPlaceholder: "Nombre del producto o SKU...",
    searchButton: "Buscar",
    clearProduct: "Limpiar",
    noProductResults: "No se han encontrado productos.",
    orManual: "O introduce los datos a mano",
    multiplier: "×",
    taxLabel: "impuesto",
    linePreview: "Total de la línea (vista previa)",
    addAnotherLine: "Añadir otra línea",
    viewBill: "Ver factura",
  },
};
