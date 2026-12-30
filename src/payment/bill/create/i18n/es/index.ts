import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "pago",
    bill: "factura",
    ap: "cuentas pagaderas",
  },
  post: {
    title: "Nueva factura de proveedor",
    titleShort: "Nueva factura de proveedor",
    description: "Añade el archivo, elige el proveedor y revisa el total.",
    form: {
      title: "Nueva factura de proveedor",
      description: "Introduce los datos de la factura que recibiste",
    },
    errors: {
      purchaseOrder:
        "El pedido pertenece a otra empresa, proveedor o moneda, o aún no está confirmado.",
      purchaseOrderLine:
        "Una línea de la factura apunta a una línea de otro pedido.",
      vendor: "Elige un proveedor activo de esta empresa.",
      supplier: "Escribe un nombre o elige un proveedor.",
      dates: "Introduce fechas válidas de factura y vencimiento.",
      amounts:
        "Revisa las líneas y mantén el total dentro del límite permitido.",
      expenseAccount: "Elige una cuenta de gastos activa de esta empresa.",

      validation: {
        title: "Error de validación",
        description: "Revisa todos los campos y vuelve a intentarlo",
      },
      unauthorized: {
        title: "Inicia sesión",
        description: "Inicia sesión para crear facturas",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Necesitas permisos de contabilidad o administración",
      },
      conflict: {
        title: "Conflicto",
        description:
          "Ya existe una factura con este proveedor y número. Revisa la factura existente antes de crear otra.",
      },
      server: {
        title: "Error del servidor",
        description: "No se pudo crear la factura. Inténtalo de nuevo.",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      network: {
        title: "Error de red",
        description: "Revisa tu conexión y vuelve a intentarlo",
      },
      notFound: {
        title: "No encontrado",
        description: "No se encontró el recurso",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Factura creada",
      description: "Factura de proveedor registrada",
    },
    widget: {
      more: "Más",
      original: "Archivo de la factura (opcional)",
      chooseOriginal: "Elige un archivo o una foto",
      replaceOriginal: "Elige otro archivo",
      viewOriginal: "Ver archivo de la factura",
      originalHint:
        "Arrastra un PDF, XML, JPG o PNG de hasta {{size}} MB o introduce la factura abajo.",
      originalError:
        "Elige un PDF, XML, JPG o PNG de hasta {{size}} MB con un nombre de archivo válido.",
      removeOriginal: "Quitar archivo",
      originalNumber:
        "Introduce el número de factura para guardar el archivo con la factura.",
      linePlaceholder: "¿Qué compraste?",
      supplierMissing: "Elige quién te envió esta factura.",
      supplier: "Proveedor",
      dates: "Fechas y moneda",
      items: "Líneas de factura",
      itemsDescription:
        "Líneas opcionales. Introduce el IVA como decimal entre 0 y 1.",
      itemsHint: "Añade los bienes o servicios de la factura.",
      item: "Descripción",
      quantity: "Cantidad",
      unitPrice: "Precio por unidad sin impuestos",
      category: "¿Para qué fue?",
      categoryPlaceholder: "Elige una categoría (opcional)",
      manualTaxRate: "Otro tipo",
      taxRate: "IVA %",
      lineTotal: "Total de la línea",
      addItem: "Añadir línea",
      removeItem: "Eliminar línea",
      supplierTotalReview:
        "Compara el total con la factura del proveedor. Si no coincide, revisa el documento original antes de guardar.",
      summary: "Resumen de la factura",
      net: "Base imponible",
      tax: "IVA",
      total: "Total",
      chooseVendor: "Elegir proveedor",
      vendorSource: "Del directorio de proveedores",
      terms: "Aplicar plazo del proveedor",
      manualVendor: "Introducir proveedor manualmente",
      selectCompanyFirst: "Selecciona primero una empresa.",

      back: "Atrás",
      submit: "Guardar borrador",
      viewButton: "Ver factura",
      addAnotherButton: "Añadir otra",
    },
    response: {
      id: "ID de factura",
      companyId: "ID de empresa",
      supplierName: "Proveedor",
      billNumber: "Número de factura",
      billDate: "Fecha de factura",
      dueDate: "Vencimiento",
      currency: "Moneda",
      subtotal: "Subtotal",
      taxAmount: "Impuestos",
      total: "Total",
      status: "Estado",
      createdAt: "Creado",
      updatedAt: "Actualizado",
    },
  },
  enums: {
    billStatus: {
      DRAFT: "Borrador",
      RECEIVED: "Recibida",
      APPROVED: "Aprobada",
      PAID: "Pagada",
      DISPUTED: "Controversias",
      VOIDED: "Anulada",
    },
  },
  companyId: {
    label: "Empresa",
    description: "Empresa que recibe la factura",
    placeholder: "UUID de la empresa",
  },
  purchaseOrderId: {
    label: "Pedido de compra",
    description:
      "Vincula la factura a un pedido para cotejarla con la mercancía recibida.",
  },
  vendorId: {
    label: "Elegir proveedor",
    description: "Del directorio de proveedores",
  },
  supplierName: {
    label: "Nombre del proveedor",
    description: "Nombre del proveedor que envió esta factura",
    placeholder: "Acme GmbH",
  },
  supplierVatNumber: {
    label: "NIF-IVA del proveedor",
    description: "Número de identificación fiscal del proveedor",
    placeholder: "DE123456789",
  },
  billNumber: {
    label: "Número de factura",
    description: "Número que figura en la factura del proveedor",
    placeholder: "INV-2024-001",
  },
  billDate: {
    label: "Fecha de factura",
    description: "Fecha de emisión de la factura",
    placeholder: "Elegir fecha de factura",
  },
  dueDate: {
    label: "Vencimiento",
    description: "Fecha límite de pago",
    placeholder: "Elegir fecha",
  },
  currency: {
    code: "{{code}}",
    label: "Moneda",
    description: "Moneda de facturación",
    placeholder: "EUR",
  },
  notes: {
    label: "Notas",
    description: "Notas internas sobre este proyecto",
    placeholder: "Notas opcionales",
  },
};
