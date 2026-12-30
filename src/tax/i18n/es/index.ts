import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Impuestos",
  endpointCategories: {
    tax: "Impuestos",
    taxRates: "Tipos impositivos",
    taxReports: "Informes fiscales",
  },

  rate: {
    details: "Datos del tipo impositivo",
    create: {
      title: "Crear tipo impositivo",
      titleShort: "Crear tipo",
      description: "Añade un tipo impositivo para tu empresa",
      widget: {
        save: "Crear tipo impositivo",
        backToList: "Volver a los tipos impositivos",
      },
      companyId: {
        label: "Empresa",
        description: "Empresa a la que pertenece el tipo impositivo",
        placeholder: "Elegir empresa",
      },
      name: {
        label: "Nombre",
        description: "Nombre descriptivo del tipo impositivo",
        placeholder: "P. ej., IVA 20 %",
      },
      code: {
        label: "Código",
        description: "Identificador corto del tipo impositivo",
        placeholder: "P. ej., AT-VAT20",
      },
      type: {
        label: "Tipo de impuesto",
        description: "La categoría de impuestos",
        placeholder: "Elige el tipo de impuesto",
      },
      rate: {
        label: "Tipo impositivo",
        description: "Tipo impositivo en formato decimal (0,2 = 20%)",
        placeholder: "0.2000",
      },
      country: {
        label: "País",
        description: "País donde se aplica este tipo impositivo (opcional)",
        placeholder: "P. ej., AT",
      },
      region: {
        label: "Región",
        description:
          "Región o estado donde se aplica este tipo impositivo (opcional)",
        placeholder: "P. ej., Viena",
      },
      isDefault: {
        label: "Tipo predeterminado",
        description: "Usa este tipo por defecto en los nuevos artículos",
      },
      response: {
        id: "ID del tipo impositivo",
        code: "Código del tipo impositivo",
        name: "Nombre del tipo impositivo",
      },
      success: {
        title: "Tipo impositivo creado",
        description: "El tipo impositivo se ha añadido a tu empresa",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Revisa los datos e inténtalo de nuevo",
        },
        unauthorized: {
          title: "Se requiere autenticación",
          description: "Debes estar conectado.",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No tienes permiso para gestionar los tipos impositivos",
        },
        notFound: {
          title: "No encontrado",
          description: "No se encontró la empresa",
        },
        conflict: {
          title: "Código duplicado",
          description: "Ya existe un tipo impositivo con este código",
        },
        server: {
          title: "Error del servidor",
          description: "Se produjo un error interno",
        },
        network: {
          title: "Error de red",
          description: "Se produjo un error de red",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
    },
    list: {
      title: "Tipos impositivos",
      titleShort: "Tipos impositivos",
      description: "Todos los tipos impositivos configurados para tu empresa",
      widget: {
        actions: "Acciones",
        retry: "Volver a intentar",
        previous: "Anterior",
        next: "Siguiente",
        addRate: "Añadir tipo impositivo",
        labelDefault: "Predeterminado",
        labelActive: "Activo",
        labelInactive: "Inactivo",
        labelEdit: "Editar",
        labelDelete: "Desactivar",
        anyCountry: "Cualquier país",
        labelCompound: "Compuesto",
        empty: "Aún no hay tipos impositivos",
        emptySetup:
          "Configura los tipos impositivos que aplica tu empresa en sus facturas.",
        columnRate: "Tipo impositivo",
        columnTypeRateActions: "Impuesto / Tipo impositivo / Estado",
        backToCatalog: "← Productos",
      },
      companyId: {
        label: "Empresa",
        description: "Empresa cuyos tipos impositivos quieres consultar",
        placeholder: "Elegir empresa",
      },
      country: {
        label: "Filtro del país",
        description: "Filtro por código de país (opcional)",
        placeholder: "P. ej., AT",
      },
      type: {
        label: "Filtro por tipo de impuesto",
        description: "Filtro por tipo de impuesto (opcional)",
        placeholder: "Elige el tipo de impuesto",
      },
      page: {
        label: "Página",
        description: "Número de página (empieza en 1)",
      },
      pageSize: {
        label: "Por página",
        description: "Resultados por página (max 100)",
      },
      response: {
        total: "Total",
        rates: "Tipos impositivos",
        rate: {
          id: "ID",
          company: "Empresa",
          name: "Nombre",
          code: "Código",
          type: "Tipo",
          rate: "Tipo impositivo",
          country: "País",
          region: "Región",
          isDefault: "Predeterminado",
          isActive: "Activo",
          isCompound: "Compuesto",
          createdAt: "Creado",
          updatedAt: "Actualizado",
          validFrom: "Vigente desde",
          validTo: "Vigente hasta",
        },
      },
      success: {
        title: "Tipos impositivos cargados",
        description: "Se han cargado los tipos impositivos",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Revisa los datos e inténtalo de nuevo",
        },
        unauthorized: {
          title: "Se requiere autenticación",
          description: "Debes estar conectado.",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No tienes permiso para consultar los tipos impositivos",
        },
        notFound: {
          title: "No encontrado",
          description: "No se encontró la empresa",
        },
        conflict: {
          title: "Conflicto",
          description: "Se produjo un conflicto",
        },
        server: {
          title: "Error del servidor",
          description: "Se produjo un error interno",
        },
        network: {
          title: "Error de red",
          description: "Se produjo un error de red",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      validOn: {
        label: "Vigente el",
        description: "Mostrar solo los tipos vigentes por ley ese día",
      },
    },
    update: {
      title: "Editar tipo impositivo",
      titleShort: "Editar tipo",
      description: "Cambia un tipo impositivo",
      widget: {
        save: "Guardar tipo impositivo",
        backToList: "Volver a los tipos impositivos",
        failed: "No se guardó el tipo",
        subtitle: "{{company}} · {{code}}",
        notFoundTitle: "Este tipo impositivo ya no existe",
        notFoundMessage:
          "Se eliminó o pertenece a una empresa a la que no tienes acceso. Elige un tipo de la lista.",
        loadErrorTitle: "No se pudo cargar el tipo impositivo",
      },
      rateId: {
        label: "ID del tipo impositivo",
        description: "ID del tipo impositivo que quieres actualizar",
        placeholder: "Elegir tipo impositivo",
      },
      name: {
        label: "Nombre",
        description: "Nombre actualizado del tipo impositivo",
        placeholder: "P. ej., IVA 20 %",
      },
      rate: {
        label: "Tipo impositivo",
        description:
          "Tipo impositivo actualizado en formato decimal (0.2 = 20%)",
        placeholder: "0.2000",
      },
      isDefault: {
        label: "Tipo predeterminado",
        description: "Usa este tipo por defecto en los nuevos artículos",
      },
      isActive: {
        label: "Activo",
        description: "Indica si el tipo impositivo está activo",
      },
      response: {
        updated: "Actualizado",
      },
      success: {
        title: "Tipo impositivo actualizado",
        description: "Se ha actualizado el tipo impositivo",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Revisa los datos e inténtalo de nuevo",
        },
        unauthorized: {
          title: "Se requiere autenticación",
          description: "Debes estar conectado.",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No tienes permiso para gestionar los tipos impositivos",
        },
        notFound: {
          title: "No encontrado",
          description: "No se encontró el tipo impositivo",
        },
        conflict: {
          title: "Conflicto",
          description: "Se produjo un conflicto",
        },
        server: {
          title: "Error del servidor",
          description: "Se produjo un error interno",
        },
        network: {
          title: "Error de red",
          description: "Se produjo un error de red",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
    },
    delete: {
      title: "Desactivar tipo impositivo",
      titleShort: "Desactivar tipo",
      description:
        "Deja de usar un tipo impositivo. Los documentos existentes lo conservan.",
      widget: {
        backToList: "Volver a los tipos impositivos",
        warning:
          "Vas a desactivar este tipo impositivo. No puedes deshacer esta acción.",
        confirmTitle: "¿Quieres desactivar este tipo impositivo?",
        confirmDescription:
          "Los tipos desactivados ya no se pueden aplicar a las facturas. Las líneas de las facturas existentes conservan el tipo.",
        confirmButton: "Sí, desactivar",
        cancelButton: "Cancelar",
      },
      rateId: {
        label: "ID del tipo impositivo",
        description: "ID del tipo impositivo que quieres desactivar",
        placeholder: "Elegir tipo impositivo",
      },
      response: {
        deleted: "Desactivado",
      },
      success: {
        title: "Tipo impositivo desactivado",
        description: "Se ha desactivado el tipo impositivo",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Revisa los datos e inténtalo de nuevo",
        },
        unauthorized: {
          title: "Se requiere autenticación",
          description: "Debes estar conectado.",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No tienes permiso para gestionar los tipos impositivos",
        },
        notFound: {
          title: "No encontrado",
          description: "No se encontró el tipo impositivo",
        },
        conflict: {
          title: "Conflicto",
          description: "Se produjo un conflicto",
        },
        server: {
          title: "Error del servidor",
          description: "Se produjo un error interno",
        },
        network: {
          title: "Error de red",
          description: "Se produjo un error de red",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
    },
  },

  figures: {
    title: "Indicadores fiscales",
    description:
      "Indicadores para paneles: IVA a pagar, impuestos sobre ventas y compras y desglose por tipo impositivo.",
    only: "Solo estas cifras",
    vatDue: {
      label: "IVA a pagar",
      description: "De la declaración de IVA del período o del mes pasado",
    },
    byRate: "Impuesto contabilizado por tipo de impuesto y porcentaje",
  },
  report: {
    documents: { title: "Justificantes de origen" },
    title: "Impuestos por tipo impositivo",
    titleShort: "Impuestos por tipo impositivo",
    description:
      "Consulta los impuestos registrados en facturas de venta, notas de crédito, facturas de proveedor y ventas en caja.",
    widget: {
      retry: "Volver a cargar el informe",
      scope:
        "Las facturas de venta usan la fecha del asiento asociado o la fecha de creación. Las compras usan la fecha de la factura. Las ventas en caja usan su fecha de cierre (UTC) e incluyen las líneas con un tipo positivo o un importe de impuesto registrado. Si una factura emitida comparte el asiento, representa esa venta.",
      empty:
        "Aquí aparecen las facturas emitidas, las notas de crédito, las facturas de proveedor y las ventas en caja sujetas a impuestos, agrupadas por tipo impositivo.",
      range: "Del {{from}} al {{to}}",
      total: "Total",
      previousMonth: "Ver el mes anterior",
      unknownRate: "Tipo impositivo sin determinar",
      run: "Generar informe",
      running: "Generando informe…",
      scopeHint:
        "Compara el IVA de ventas y compras por tipo impositivo para una empresa y un periodo.",
      selectCompany: "Selecciona la empresa para este informe.",
      subtitle: "{{company}} · del {{from}} al {{to}}",
      errorTitle: "No se pudo cargar el informe de impuestos",
      emptyTitle: "No hay documentos con impuestos en este periodo",
      back: "Volver",
      openVatReturn: "Abrir borrador de IVA",
      period: {
        label: "Periodo",
        thisMonth: "Este mes",
        lastMonth: "Mes pasado",
        thisQuarter: "Este trimestre",
        thisYear: "Este año",
        custom: "Personalizado",
      },
      kpi: {
        salesTax: "IVA repercutido",
        salesBase: "Ventas sujetas a IVA",
        purchaseTax: "IVA soportado",
        purchaseBase: "Compras sujetas a IVA",
      },
    },
    currency: {
      label: "Moneda",
      placeholder: "Moneda de la empresa",
      description: "Por defecto se usa la moneda de la empresa.",
    },
    currencies: { EUR: "EUR", PLN: "PLN", USD: "USD", GBP: "GBP" },
    companyId: {
      label: "Empresa",
      description: "Empresa para la que quieres generar el informe fiscal",
      placeholder: "ID de la empresa",
    },
    dateFrom: {
      label: "Desde",
      description: "Fecha de inicio para el período del informe",
      placeholder: "Inicio de este mes",
    },
    dateTo: {
      label: "A",
      description: "Fecha final del período del informe",
      placeholder: "Hoy",
    },
    response: {
      rows: "Líneas del informe",
      row: {
        direction: "Tipo de documento",
        rate: "Tipo impositivo",
        taxableAmount: "Base imponible",
        taxAmount: "Importe del impuesto",
      },
    },
    success: {
      title: "Informe fiscal generado",
      description: "Ya puedes consultar el informe fiscal",
    },
    errors: {
      validation: {
        title: "Error de validación",
        description:
          "La fecha final debe ser igual o posterior a la fecha inicial.",
      },
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Debes estar conectado.",
      },
      forbidden: {
        title: "Se requiere acceso al informe fiscal",
        description:
          "No tienes permiso para consultar el informe fiscal de esta empresa.",
      },
      notFound: {
        title: "No encontrado",
        description: "No se encontró la empresa",
      },
      conflict: { title: "Conflicto", description: "Se produjo un conflicto" },
      server: {
        title: "Error del servidor",
        description: "Se produjo un error interno",
      },
      network: {
        title: "Error de red",
        description: "Se produjo un error de red",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
  },

  enums: {
    reportDirection: {
      nonDeductible: "IVA soportado no deducible",
      reverseCharge: "IVA devengado por inversión del sujeto pasivo",
      posSales: "Ventas en caja",
      sales: "Facturas de venta",
      creditNotes: "Notas de crédito de ventas",
      purchases: "Facturas de proveedor",
    },
    taxType: {
      vat: "IVA",
      gst: "GST",
      sales: "Impuesto sobre las ventas",
      withholding: "Retención fiscal",
      none: "Sin impuesto o exento",
    },
  },

  tags: {
    tax: "impuesto fiscal",
    rate: "tipo impositivo",
    create: "crear",
    list: "lista",
    update: "actualización",
    delete: "desactivar",
    report: "informe",
  },
};
