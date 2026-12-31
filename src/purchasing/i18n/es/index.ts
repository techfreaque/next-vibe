import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    orderTotalsByCurrency: "Pedidos de compra por moneda",
    overdueOrders: "Pedidos de compra con la entrega vencida",
  },
  spend: {
    paidYear: "Pagado en {{year}}",
    paid: "Pagado en el año",
    billsYear: "Facturas en {{year}}",
    withoutBill: "Pagos sin factura",
    colBills: "Facturas",
    colMissing: "Sin factura",
    colDate: "Fecha",
    colNumber: "Número",
    colTotal: "Importe",
    colStatus: "Estado",
    colText: "Concepto bancario",
    colAmount: "Importe",
    year: "Año",
    yearHint:
      "Año natural para gastos y facturas. Vacío significa el año en curso.",
    billCount: "Facturas",
    billTotals: "Facturado",
    paidFromBank: "Pagado desde el banco",
    lastBillDate: "Última factura",
    bills: "Facturas",
    bankPayments: "Pagos bancarios",
    sortName: "Nombre",
    sortSpend: "Gasto",
    noBills: "Aún no hay facturas de este proveedor.",
    noPayments: "Ningún pago bancario coincide con este proveedor.",
    noPaymentsHint:
      "Los pagos se asignan por los nombres de extracto bancario guardados en el proveedor.",
    billLinked: "Factura adjunta",
    billMissing: "Sin factura",
    openBill: "Abrir factura",
    billStatus: {
      DRAFT: "Borrador",
      RECEIVED: "Recibida",
      APPROVED: "Aprobada",
      PAID: "Pagada",
      DISPUTED: "En disputa",
      VOIDED: "Anulada",
    },
  },
  reverseChargeServices:
    "Autoliquidar el IVA alemán por los servicios de este proveedor al tipo general",
  bankCounterpartyNames: {
    label: "Nombres en el extracto bancario",
    description:
      "Cómo aparece este proveedor como contraparte en tus movimientos bancarios. Un movimiento con uno de estos nombres pertenece a este proveedor.",
    placeholder: "p. ej. OPENROUTER INC",
  },
  defaultTaxRate: {
    label: "IVA que cobra el proveedor",
    description:
      "El IVA que el proveedor incluye en sus facturas y que ya va dentro de lo que le pagas. Déjalo vacío si no cobra IVA.",
    placeholder: "Sin IVA",
  },
  category: "Compras",
  orderAction: {
    backToOrder: "Volver al pedido",
    keepOrder: "Mantener pedido",
    openOrder: "Abrir pedido",
    expected: "Previsto",
    total: "Total del pedido",
    notAvailable: "No disponible para este pedido",
  },
  tags: {
    purchasing: "Compras",
    vendor: "Proveedor",
    order: "Pedido de compra",
    receipt: "Recepción de mercancía",
    create: "Crear",
    list: "Lista",
    get: "Consultar",
    update: "Actualización",
    deactivate: "Desactivar",
    send: "Enviar",
    confirm: "Confirmar",
    receive: "Recibido",
    cancel: "Cancelar",
    convertToBill: "Crear factura de proveedor",
    addLine: "Añadir línea",
    removeLine: "Quitar la línea",
  },
  endpointCategories: {
    purchasing: "Compras",
    vendors: "Proveedores",
    purchaseOrders: "Pedidos de compra",
    purchasingOrders: "Pedidos de compra",
    purchasingVendors: "Proveedores",
  },
  enums: {
    poStatus: {
      draft: "Borrador",
      sent: "Enviado",
      confirmed: "Confirmado",
      partiallyReceived: "Recibido parcialmente",
      received: "Recibido",
      billed: "Facturado",
      cancelled: "Cancelada",
    },
  },

  // Vendor create
  vendorCreate: {
    post: {
      title: "Crear proveedor",
      titleShort: "Crear proveedor",
      description: "Registra un proveedor para tu empresa.",
      widget: {
        back: "Atrás",
        viewVendor: "Vendedor abierto",
        createAnother: "Crear otro",
        subtitle:
          "Da de alta al proveedor para seleccionarlo por nombre en pedidos y facturas de proveedor.",
        cancel: "Cancelar",
        allVendors: "Todos los proveedores",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Revisa los campos e inténtalo de nuevo.",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para crear proveedores.",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "Necesitas un Miembro o un rol superior",
        },
        conflict: {
          title: "Código ya existe",
          description: "Un vendedor con este código ya existe",
        },
        server: {
          title: "Error del servidor",
          description: "Failed to create vendedor. try again",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        network: {
          title: "Error de red",
          description: "Revisa tu conexión e inténtalo de nuevo.",
        },
        notFound: {
          title: "No encontrado",
          description: "Compañía no encontrada",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Proveedor creado",
        description: "Datos del proveedor guardados",
      },
      response: {
        id: "ID del proveedor",
        name: "Nombre",
        code: "Código",
        email: "Correo electrónico",
        isActive: "Activa",
        createdAt: "Creado",
      },
    },
    partnerId: {
      label: "Desde contacto",
      description:
        "Elige un contacto como proveedor. Se copiarán el nombre, la dirección y los números fiscales.",
      nameRequired: "Indica el nombre del proveedor o elige un contacto.",
    },
    companyId: {
      label: "Empresa",
      description: "Empresa este vendedor pertenece a",
      placeholder: "UUID de empresa",
    },
    name: {
      label: "Nombre del proveedor",
      description: "Nombre jurídico del proveedor",
      placeholder: "Acme GmbH",
    },
    code: {
      label: "Código",
      description: "Identificador interno corto (opcional)",
      placeholder: "ACM-001",
    },
    email: {
      label: "Correo electrónico",
      description: "Correo electrónico de contacto con el vendedor",
      placeholder: "orders@acme.com",
    },
    phone: {
      label: "Teléfono",
      description: "Teléfono del proveedor",
      placeholder: "+49 30 12345678",
    },
    website: {
      label: "Sitio web",
      description: "Sitio web de proveedores",
      placeholder: "https://acme.com",
    },
    vatNumber: {
      label: "Número de VAT",
      description: "NIF a efectos del IVA del proveedor",
      placeholder: "DE123456789",
    },
    taxId: {
      label: "Impuesto ID",
      description: "Número de identificación fiscal de proveedores",
      placeholder: "12345678",
    },
    addressLine1: {
      label: "Línea de dirección 1",
      description: "Calle y número",
      placeholder: "Calle Mayor, 123",
    },
    addressLine2: {
      label: "Línea de dirección 2",
      description: "Suite, piso, etc.",
      placeholder: "Planta 2",
    },
    city: { label: "Ciudad", description: "Ciudad", placeholder: "Berlin" },
    region: {
      label: "Región / Estado",
      description: "Región o estado",
      placeholder: "Berlin",
    },
    postalCode: {
      label: "Código postal",
      description: "Código postal o ZIP",
      placeholder: "10115",
    },
    country: {
      label: "País",
      description: "Código del país (ISO 3166 -1 alpha-2)",
      placeholder: "DE",
    },
    defaultCurrency: {
      label: "Moneda por defecto",
      description: "Moneda para pedidos de compra a este proveedor",
      placeholder: "EUR",
    },
    defaultPaymentTermsDays: {
      label: "Plazo de pago (días)",
      description: "Plazo de pago habitual, en días",
      placeholder: "30",
    },
    notes: {
      label: "Notas",
      description: "Notas internas sobre este proveedor",
      placeholder: "Preferente proveedor para electrónica",
    },
  },

  // Vendor list
  vendorList: {
    get: {
      title: "Proveedores",
      titleShort: "Proveedores",
      description: "Consulta los proveedores de una empresa.",
      widget: {
        back: "Atrás",
        active: "Activa",
        inactive: "Inactivo",
        total: "total",
        createVendor: "Nuevo proveedor",
        empty: "Aún no hay proveedores",
        vatLabel: "NIF-IVA",
        vatPrefix: "IVA:",
        paymentTerms: "Pago a {{days}} días",
        paymentTermsPrefix: "A",
        paymentTermsSuffix: "días",
        loading: "Cargando…",
        subtitle:
          "Los proveedores a los que compras, con condiciones y contacto.",
        filterAll: "Todos",
        statusFilter: "Estado del proveedor",
        search: "Nombre, código, correo, teléfono o NIF-IVA",
        colVendor: "Proveedor",
        colContact: "Email",
        colCurrency: "Moneda",
        colStatus: "Estado",
        emptyHint:
          "Da de alta a tus proveedores para seleccionarlos por nombre en pedidos y facturas.",
        noMatch: "Ningún proveedor coincide con el filtro",
        clearFilters: "Borrar filtros",
        count: "{{shown}} de {{total}} proveedores",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Revisa los campos obligatorios",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para ver la lista de proveedores.",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No hay acceso a esta empresa",
        },
        conflict: { title: "Conflicto", description: "Conflicto de datos" },
        server: {
          title: "Error del servidor",
          description: "Failed to list vendedores",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        network: {
          title: "Error de red",
          description: "Revisa tu conexión e inténtalo de nuevo.",
        },
        notFound: {
          title: "No encontrado",
          description: "Compañía no encontrada",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Vendedores cargados",
        description: "Lista de proveedores recuperada",
      },
      response: {
        id: "ID del proveedor",
        name: "Nombre",
        code: "Código",
        email: "Correo electrónico",
        vatNumber: "IVA",
        defaultCurrency: "Moneda",
        defaultPaymentTermsDays: "Condiciones de pago",
        isActive: "Activa",
        createdAt: "Creado",
      },
    },
    companyId: {
      label: "Empresa",
      description: "Empresa para listar proveedores",
    },
  },

  // Vendor get
  vendorGet: {
    get: {
      title: "Vendedor",
      titleShort: "Datos del proveedor",
      description: "Recuperar detalles completos para un vendedor.",
      widget: {
        companyName: "Empresa",
        orderCount: "Pedidos de compra",
        receivingCount: "Pendientes de recepción",
        details: "Datos del proveedor",
        related: "Gestionar proveedor",
        backToList: "Proveedores",
        back: "Atrás",
        edit: "Editar vendedor",
        createOrder: "Nuevo pedido de compra",
        uploadInvoice: "Subir factura",
        viewOrders: "Ver pedidos",
        deactivate: "Desactivar",
        select: "Elige el proveedor.",
        paymentTerms: "Condiciones de pago",
        dueOnReceipt: "Pago a la recepción",
        netDays: "{{days}} días netos",
        address: "Dirección",
        loadFailed: "No se pudo cargar este proveedor",
        retry: "Reintentar",
        loading: "Cargando proveedor",
      },
      vendorId: {
        label: "ID del proveedor",
        description: "Proveedor que quieres consultar",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Vendedor inválido ID",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para ver los proveedores.",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No hay acceso a este proveedor",
        },
        conflict: { title: "Conflicto", description: "Conflicto de datos" },
        server: {
          title: "Error del servidor",
          description: "No se pudo cargar el proveedor.",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        network: {
          title: "Error de red",
          description: "Revisa tu conexión e inténtalo de nuevo.",
        },
        notFound: {
          title: "Proveedor no encontrado",
          description: "El vendedor no existe",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Datos del proveedor cargados",
        description: "Datos del proveedor disponibles",
      },
      response: {
        id: "ID del proveedor",
        companyId: "ID de empresa",
        name: "Nombre",
        code: "Código",
        email: "Correo electrónico",
        phone: "Teléfono",
        website: "Sitio web",
        vatNumber: "Número de VAT",
        taxId: "Impuesto ID",
        addressLine1: "Dirección",
        addressLine2: "Línea de dirección 2",
        city: "Ciudad",
        region: "Región",
        postalCode: "Código postal",
        country: "País",
        defaultCurrency: "Moneda por defecto",
        defaultPaymentTermsDays: "Plazo de pago (días)",
        isActive: "Activa",
        notes: "Notas",
        createdAt: "Creado",
        updatedAt: "Actualizado",
      },
    },
  },

  // Vendor update
  vendorUpdate: {
    patch: {
      title: "Actualizar el proveedor",
      titleShort: "Actualizar el proveedor",
      description: "Edita los datos del proveedor.",
      isActive: {
        label: "Activo",
        description:
          "Los proveedores activos se pueden elegir en pedidos nuevos.",
      },
      widget: {
        backToVendor: "Regreso al vendedor",
        viewVendor: "Ver proveedor",
        sectionStatus: "Estado",
        title: "Editar proveedor",
        cancel: "Cancelar",
        save: "Guardar cambios",
        sectionCompany: "Empresa e impuestos",
        sectionContact: "Contacto",
        sectionAddress: "Dirección",
        sectionTerms: "Condiciones de compra",
      },
      vendorId: {
        label: "ID del proveedor",
        description: "Proveedor que quieres editar",
      },
      name: {
        label: "Nombre del proveedor",
        description: "Nombre jurídico del proveedor",
        placeholder: "Acme GmbH",
      },
      code: {
        label: "Código",
        description: "Identificador interno corto",
        placeholder: "ACM-001",
      },
      email: {
        label: "Correo electrónico",
        description: "Correo electrónico de contacto con el vendedor",
        placeholder: "orders@acme.com",
      },
      phone: {
        label: "Teléfono",
        description: "Teléfono del proveedor",
        placeholder: "+49 30 12345678",
      },
      website: {
        label: "Sitio web",
        description: "Sitio web de proveedores",
        placeholder: "https://acme.com",
      },
      vatNumber: {
        label: "Número de VAT",
        description: "NIF a efectos del IVA del proveedor",
        placeholder: "DE123456789",
      },
      taxId: {
        label: "Impuesto ID",
        description: "Número de identificación fiscal",
        placeholder: "12345678",
      },
      addressLine1: {
        label: "Línea de dirección 1",
        description: "Calle y número",
        placeholder: "Calle Mayor, 123",
      },
      addressLine2: {
        label: "Línea de dirección 2",
        description: "Suite, piso, etc.",
        placeholder: "Planta 2",
      },
      city: { label: "Ciudad", description: "Ciudad", placeholder: "Berlin" },
      region: {
        label: "Región / Estado",
        description: "Región o estado",
        placeholder: "Berlin",
      },
      postalCode: {
        label: "Código postal",
        description: "Código postal o ZIP",
        placeholder: "10115",
      },
      country: {
        label: "País",
        description: "Código del país (ISO 3166 -1 alpha-2)",
        placeholder: "DE",
      },
      defaultCurrency: {
        label: "Moneda por defecto",
        description: "Moneda para pedidos de compra a este proveedor",
        placeholder: "EUR",
      },
      defaultPaymentTermsDays: {
        label: "Plazo de pago (días)",
        description: "Plazo de pago habitual, en días",
        placeholder: "30",
      },
      notes: {
        label: "Notas",
        description: "Notas internas sobre este proveedor",
        placeholder: "Preferente proveedor",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Revisa los campos obligatorios",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para actualizar proveedores.",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No hay acceso a este proveedor",
        },
        conflict: {
          title: "Code Conflict",
          description: "Ese código de venta ya está tomado",
        },
        server: {
          title: "Error del servidor",
          description: "No se pudo actualizar el proveedor.",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        network: {
          title: "Error de red",
          description: "Revisa tu conexión e inténtalo de nuevo.",
        },
        notFound: {
          title: "Proveedor no encontrado",
          description: "El vendedor no existe",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Proveedor actualizado",
        description: "Cambios del proveedor guardados",
      },
      response: {
        id: "ID del proveedor",
        name: "Nombre",
        isActive: "Activa",
        updatedAt: "Actualizado",
      },
    },
  },

  // Vendor deactivate
  vendorDeactivate: {
    post: {
      title: "Deactivar el vendedor",
      titleShort: "Desactivar",
      description:
        "Desactiva el proveedor para que deje de estar disponible en pedidos nuevos. Podrás seguir consultando sus pedidos anteriores.",
      vendorId: {
        label: "ID del proveedor",
        description: "Proveedor que quieres desactivar",
      },
      widget: {
        warning:
          "Los nuevos pedidos ya no pueden elegir este proveedor. Los pedidos, recepciones y facturas existentes no cambian. Puedes reactivarlo más tarde desde Editar proveedor.",
        backToList: "Volver a los proveedores",
        backToVendor: "Volver al proveedor",
        subtitle: "Dejar de pedir a este proveedor.",
        cancel: "Cancelar",
        openVendor: "Abrir proveedor",
        alreadyInactive: "Este proveedor ya está inactivo",
        reactivateHint:
          "Para volver a pedirle, abre el proveedor, elige Editar proveedor y vuelve a activarlo.",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Vendedor inválido ID",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para desactivar proveedores.",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No hay acceso a este proveedor",
        },
        conflict: { title: "Conflicto", description: "Conflicto de datos" },
        server: {
          title: "Error del servidor",
          description: "No se pudo desactivar el proveedor",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        network: {
          title: "Error de red",
          description: "Revisa tu conexión e inténtalo de nuevo.",
        },
        notFound: {
          title: "Proveedor no encontrado",
          description: "El vendedor no existe",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Proveedor desactivado",
        description: "El vendedor está ahora inactivo",
      },
      response: {
        id: "ID del proveedor",
        isActive: "Activa",
      },
    },
  },

  // PO create
  deliveryProgress: {
    priceIncomplete:
      "El total aparece cuando todos los artículos tienen precio.",
    openItems: "Artículos pendientes",
    moreItems: "más artículos",
    openShort: "Pendientes",
    lateShort: "Con retraso",
    billShort: "Falta factura",
    prepareEmail: "Preparar correo",
    emailAddress: "Correo del proveedor",
    emailSubject: "Pedido {{order}}",
    emailIntro: "Hola, quisiera pedir los siguientes artículos ({{order}}):",
    emailItem:
      "{{quantity}} × {{description}} a {{unitPrice}} por unidad, sin impuestos",
    emailTotal: "Total con impuestos: {{total}}",
    emailDelivery: "Fecha de entrega solicitada: {{date}}",
    draftSaved:
      "Borrador guardado. Haz el pedido al proveedor y márcalo como enviado aquí.",
    supplierAccepted:
      "Se ha guardado la confirmación del proveedor. Anota la entrega cuando llegue la mercancía.",
    arrived: "{{quantity}} recibidas",
    stillComing: "Faltan {{quantity}} · {{amount}} con impuestos",
    allArrived: "Ya ha llegado todo.",
    openAmount: "Pendiente de entrega, con impuestos",
    saveReceipt: "Guardar entrega",
    quantityTooHigh: "Introduce una cantidad de 0 a {{maximum}}.",
    quantityPrecision: "Usa hasta cuatro decimales.",
    details: "Entrega, moneda y notas",
    sentRecorded:
      "Pedido marcado como enviado. Anota la entrega en cuanto llegue la mercancía.",
    saveDraft: "Guardar borrador",
    receiptQuantity: "Cantidad recibida hoy",
    openDeliveries: "Entregas pendientes",
  },

  orderCreate: {
    post: {
      title: "Nuevo pedido de compra",
      titleShort: "Nuevo pedido",
      description: "Crea un borrador de pedido de compra.",
      errors: {
        linePrice:
          "No hay precio de proveedor guardado para «{{line}}». Introduce un precio unitario.",
        lineAmount:
          "«{{line}}»: la cantidad o el precio tiene más de cuatro decimales o es demasiado alto.",
        validation: {
          title: "Error de validación",
          description: "Revisa los campos e inténtalo de nuevo.",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para crear pedidos de compra",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "Necesitas un Miembro o un rol superior",
        },
        conflict: { title: "Conflicto", description: "Conflicto de datos" },
        server: {
          title: "Error del servidor",
          description:
            "No se pudo crear el pedido de compra. Inténtalo de nuevo.",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        network: {
          title: "Error de red",
          description: "Revisa tu conexión e inténtalo de nuevo.",
        },
        notFound: {
          title: "No encontrado",
          description: "Vendedor o empresa no encontrada",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Pedido de compra creado",
        description: "El pedido se ha guardado como borrador",
      },
      widget: {
        submit: "Guardar pedido",
        browseVendors: "Explorar proveedores",
        browseWarehouses: "Navega los Almacenes",
        viewOrder: "Abrir pedido de compra",
        backToList: "Volver a la lista",
        subtitle:
          "A quién pides, qué y dónde se entrega. Es un borrador hasta que lo envíes.",
        cancel: "Cancelar",
        nextStep:
          "El borrador está guardado. Márcalo como enviado cuando lo tenga el proveedor.",
        sectionSupplier: "Proveedor",
        sectionDelivery: "Entrega",
      },
      response: {
        id: "ID del pedido de compra",
        poNumber: "Número de pedido de compra",
        status: "Situación",
        subtotal: "Subtotal",
        taxAmount: "Impuestos",
        total: "Total",
        createdAt: "Creado",
      },
    },
    companyId: {
      label: "Empresa",
      description: "Empresa que emite este pedido de compra",
      placeholder: "UUID de empresa",
    },
    vendorId: {
      label: "Proveedor",
      description: "Proveedor que recibe este pedido de compra",
      placeholder: "UUID del proveedor",
    },
    currency: {
      label: "Moneda",
      description: "Moneda del pedido de compra",
      placeholder: "EUR",
    },
    expectedDeliveryDate: {
      label: "Entrega esperada",
      description: "Cuándo debería llegar la mercancía.",
      placeholder: "Elegir fecha",
    },
    deliveryWarehouseId: {
      label: "Almacén de entrega",
      description: "Almacén para recibir bienes (opcional)",
      placeholder: "UUID del almacén",
    },
    notes: {
      label: "Notas",
      description: "Notas internas para esta orden de compra",
      placeholder: "Opcional",
    },
    lines: {
      label: "Líneas del pedido",
      description: "Productos y cantidades a pedido",
    },
    lineDescription: {
      label: "Descripción",
      description: "Descripción del artículo",
      placeholder: "Sillas de oficina",
    },
    lineProductId: {
      label: "Producto ID",
      description: "Producto de catálogo (opcional)",
      placeholder: "Producto UUID",
    },
    lineQuantity: {
      label: "Cantidad",
      description: "Número de unidades",
      placeholder: "10",
    },
    lineUnitPrice: {
      label: "Precio unitario",
      description: "Precio por unidad",
      placeholder: "99.00",
    },
    lineTaxRate: {
      label: "Tasa de impuestos",
      description: "Tasa de impuestos como decimal (por ejemplo 0.19 = 19%)",
      placeholder: "0.19",
    },
    lineSortOrder: {
      label: "Orden",
      description: "Orden de visualización de esta línea",
      placeholder: "0",
    },
  },

  // PO list
  orderList: {
    get: {
      title: "Pedidos de compra",
      titleShort: "Pedidos",
      description:
        "Listar pedidos de compra para una empresa con filtro de estado opcional.",
      lateDeliveries: "Entregas atrasadas",
      widget: {
        newOrder: "Nuevo pedido de compra",
        empty: "No se encontraron pedidos de compra.",
        statusAll: "Todos",
        orders: "pedidos de compra",
        order: "pedido de compra",
        colPoVendor: "Pedido de compra / proveedor",
        colDate: "Fecha",
        colAmount: "Monto",
        colStatus: "Situación",
        deliveryArrow: "→",
        overdue: "atrasado",
        readyToBill: "Recibidos, pendientes de facturar",
        openAttentionOrder: "Abrir el pedido {{reference}}",
        attentionTitle: "Pedidos de compra que te necesitan",
        actionNeeded: "pedidos de compra requieren atención",
        back: "Atrás",
        loading: "Cargando…",
      },
      companyId: {
        label: "Empresa",
        description: "Empresa cuyos pedidos de compra quieres ver",
      },
      search: {
        label: "Buscar",
        description: "Número de pedido o nombre del proveedor",
        placeholder: "Buscar pedido o proveedor",
      },
      status: {
        label: "Filtro de estado",
        description: "Filtro por estado del pedido de compra (opcional)",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Revisa los campos obligatorios",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para ver la lista de pedidos de compra.",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No hay acceso a esta empresa",
        },
        conflict: { title: "Conflicto", description: "Conflicto de datos" },
        server: {
          title: "Error del servidor",
          description: "No listar pedidos de compra",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        network: {
          title: "Error de red",
          description: "Revisa tu conexión e inténtalo de nuevo.",
        },
        notFound: {
          title: "No encontrado",
          description: "Compañía no encontrada",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Pedidos de compra cargados",
        description: "Lista de pedido de compra recuperada",
      },
      response: {
        id: "ID del pedido de compra",
        poNumber: "Número de pedido de compra",
        vendorId: "Proveedor",
        vendorName: "Proveedor",
        status: "Situación",
        currency: "Moneda",
        total: "Total",
        expectedDeliveryDate: "Entrega esperada",
        createdAt: "Creado",
      },
    },
  },

  // PO get
  orderGet: {
    get: {
      title: "Ver pedido de compra",
      titleShort: "Detalles del pedido",
      description:
        "Consulta el pedido de compra, sus líneas y las recepciones de mercancía.",
      widget: {
        vendorTierDifference:
          "El precio unitario del pedido ({{order}}) difiere del precio actual por tramo del proveedor ({{tier}}).",
        precision:
          "Los totales de las líneas usan el precio unitario del proveedor antes del redondeo.",
        back: "Atrás",
        send: "Marcar como enviado",
        confirm: "Mark confirmó",
        receive: "Recibir bienes",
        convertToBill: "Crear factura de proveedor",
        viewBill: "Ver factura de proveedor",
        addLine: "+ Agregar línea",
        cancel: "Cancela la orden",
        edit: "Editar",
        select: "Elige el pedido de compra.",
        linesHeader: "Líneas del pedido",
        receiptsHeader: "Historia de los recreos",
        noLines: "No hay líneas.",
        noReceipts: "Aún no se ha registrado ninguna recepción.",
        colDescription: "Descripción",
        colQtyPrice: "Cant. × precio",
        colLineTotal: "Total",
        delivery: "Entrega esperada:",
        overdue: "(entrega atrasada)",
        received: "recibidos",
        billCreated: "Este pedido ya tiene una factura de proveedor.",
        vendorLabel: "Proveedor:",
      },
      poId: {
        label: "ID del pedido de compra",
        description: "Orden de compra para recuperar",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Orden de compra inválido ID",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para ver los pedidos de compra.",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No tienes acceso a este pedido de compra",
        },
        conflict: { title: "Conflicto", description: "Conflicto de datos" },
        server: {
          title: "Error del servidor",
          description: "No se puede cargar el pedido de compra",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        network: {
          title: "Error de red",
          description: "Revisa tu conexión e inténtalo de nuevo.",
        },
        notFound: {
          title: "Pedido de compra no encontrado",
          description: "El pedido de compra no existe",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Pedido de compra cargado",
        description: "Detalles del pedido de compra recuperados",
      },
      response: {
        id: "ID del pedido de compra",
        companyId: "ID de empresa",
        vendorId: "ID del proveedor",
        poNumber: "Número de pedido de compra",
        status: "Situación",
        currency: "Moneda",
        expectedDeliveryDate: "Entrega esperada",
        deliveryWarehouseId: "Almacén de entrega",
        notes: "Notas",
        subtotal: "Subtotal",
        taxAmount: "Impuestos",
        total: "Total",
        billId: "ID de la factura de proveedor",
        confirmedAt: "Confirmado",
        receivedAt: "Recibido",
        createdAt: "Creado",
        updatedAt: "Actualizado",
        lines: "Líneas",
        lineId: "ID de línea",
        lineProductId: "Producto ID",
        lineDescription: "Descripción",
        lineQuantity: "Cantidad",
        lineUnitPrice: "Precio unitario",
        lineTaxRate: "Tasa de impuestos",
        lineTaxAmount: "Impuestos",
        lineTotal: "Total",
        lineQuantityReceived: "Recibido",
        receipts: "Recepciones de mercancía",
        receiptId: "ID de la recepción",
        receiptReceivedAt: "Recibido",
        receiptNotes: "Notas",
      },
    },
  },

  // PO update
  orderUpdate: {
    patch: {
      title: "Editar pedido de compra",
      titleShort: "Editar pedido",
      description:
        "Edita los campos y las líneas de un pedido de compra en borrador.",
      widget: {
        backToPO: "Volver a la orden de compra",
        title: "Editar pedido",
        cancel: "Cancelar",
        save: "Guardar cambios",
        lockedTitle: "Solo se pueden editar borradores",
        lockedMessage:
          "Este pedido ya se envió. Cancélalo y crea uno nuevo para cambiar proveedor, moneda o entrega.",
      },
      poId: {
        label: "ID del pedido de compra",
        description: "Orden de compra para actualizar",
      },
      vendorId: {
        label: "Proveedor",
        description: "Vendedor de cambio (opcional)",
        placeholder: "UUID del proveedor",
      },
      currency: {
        label: "Moneda",
        description: "Moneda del pedido de compra",
        placeholder: "EUR",
      },
      expectedDeliveryDate: {
        label: "Entrega esperada",
        description: "Cuándo debería llegar la mercancía.",
        placeholder: "Elegir fecha",
      },
      deliveryWarehouseId: {
        label: "Almacén de entrega",
        description: "Almacén para recibir mercancías",
        placeholder: "UUID del almacén",
      },
      notes: {
        label: "Notas",
        description: "Notas internas para esta orden de compra",
        placeholder: "Opcional",
      },
      lines: {
        label: "Líneas del pedido",
        description: "Sustitúyase todos los elementos de línea (opcional)",
      },
      lineDescription: {
        label: "Descripción",
        description: "Descripción del artículo",
        placeholder: "Sillas de oficina",
      },
      lineProductId: {
        label: "Producto ID",
        description: "Producto de catálogo (opcional)",
        placeholder: "Producto UUID",
      },
      lineQuantity: {
        label: "Cantidad",
        description: "Número de unidades",
        placeholder: "10",
      },
      lineUnitPrice: {
        label: "Precio unitario",
        description: "Precio por unidad",
        placeholder: "99.00",
      },
      lineTaxRate: {
        label: "Tasa de impuestos",
        description: "Tasa de impuestos como decimal",
        placeholder: "0.19",
      },
      lineSortOrder: {
        label: "Orden",
        description: "Orden de visualización de esta línea",
        placeholder: "0",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Revisa los campos obligatorios",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para actualizar pedidos de compra.",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No tienes acceso a este pedido de compra",
        },
        conflict: {
          title: "No es un borrador",
          description: "Sólo los pedidos de compra pueden ser editados",
        },
        server: {
          title: "Error del servidor",
          description: "No se ha actualizado el pedido de compra",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        network: {
          title: "Error de red",
          description: "Revisa tu conexión e inténtalo de nuevo.",
        },
        notFound: {
          title: "Pedido de compra no encontrado",
          description: "El pedido de compra no existe",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Orden de compra Actualizado",
        description: "Orden de compra actualizada",
      },
      response: {
        id: "ID del pedido de compra",
        status: "Situación",
        subtotal: "Subtotal",
        taxAmount: "Impuestos",
        total: "Total",
        updatedAt: "Actualizado",
      },
    },
  },

  // PO send
  orderSend: {
    post: {
      title: "Marcar pedido como enviado",
      titleShort: "Marcar como enviado",
      description: "Registra el envío del pedido de compra.",
      poId: {
        label: "ID del pedido de compra",
        description: "Orden de compra para enviar",
      },
      widget: {
        back: "Atrás",
        consequence:
          "El pedido pasa a enviado. Confírmalo cuando responda el proveedor y luego recibe la mercancía.",
        blocked: "Solo los borradores se pueden marcar como enviados.",
        noLines: "Añade al menos una línea antes de enviar el pedido.",
        backToPO: "Volver a la orden de compra",
        warning:
          "El estado del pedido cambia a Enviado en este espacio de trabajo.",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Orden de compra inválido ID",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para enviar pedidos de compra.",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No tienes acceso a este pedido de compra",
        },
        conflict: {
          title: "No es un borrador",
          description: "Sólo se pueden enviar órdenes de compra",
        },
        server: {
          title: "Error del servidor",
          description: "No se puede enviar el pedido de compra",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        network: {
          title: "Error de red",
          description: "Revisa tu conexión e inténtalo de nuevo.",
        },
        notFound: {
          title: "Pedido de compra no encontrado",
          description: "El pedido de compra no existe",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Pedido marcado como enviado",
        description: "El pedido está ahora en estado Enviado.",
      },
      response: {
        id: "ID del pedido de compra",
        status: "Situación",
      },
    },
  },

  // PO confirm
  orderConfirm: {
    post: {
      title: "Confirme la orden de compra",
      titleShort: "Confirmar pedido",
      description:
        "El vendedor ha confirmado la orden de compra - marca como Confirmado.",
      poId: {
        label: "ID del pedido de compra",
        description: "Orden de compra para confirmar",
      },
      widget: {
        back: "Atrás",
        consequence:
          "El proveedor aceptó el pedido. Sigue abierto para recepción hasta que llegue toda la mercancía.",
        blocked: "Solo los pedidos enviados se pueden confirmar.",
        backToPO: "Volver a la orden de compra",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Orden de compra inválido ID",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para confirmar pedidos de compra.",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No tienes acceso a este pedido de compra",
        },
        conflict: {
          title: "Estado inválido",
          description: "Sólo se pueden confirmar órdenes de compra enviadas",
        },
        server: {
          title: "Error del servidor",
          description: "No se pudo confirmar el pedido de compra",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        network: {
          title: "Error de red",
          description: "Revisa tu conexión e inténtalo de nuevo.",
        },
        notFound: {
          title: "Pedido de compra no encontrado",
          description: "El pedido de compra no existe",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Orden de compra confirmada",
        description: "Orden de compra marcada como confirmada",
      },
      response: {
        id: "ID del pedido de compra",
        status: "Situación",
        confirmedAt: "Confirmado en",
      },
    },
  },

  // PO receive
  orderReceive: {
    post: {
      title: "Recibir bienes",
      titleShort: "Recibir bienes",
      description:
        "Registra la mercancía que recibes de un pedido de compra. Se crean los movimientos de existencias.",
      widget: {
        retry: "Volver a intentar",
        loading: "Cargando pedido…",
        remaining: "Cantidad pendiente: {{quantity}}",
        noOpenLines: "Ya se recibieron todas las cantidades del pedido.",
        backToPO: "Volver a la orden de compra",
      },
      poId: {
        label: "ID del pedido de compra",
        description: "Orden de compra para recibir contra",
      },
      warehouseId: {
        label: "Almacén",
        description: "Almacén que recibe las mercancías (opcional)",
        placeholder: "UUID del almacén",
      },
      notes: {
        label: "Notas",
        description: "Notas sobre esta entrega",
        placeholder: "Nota de entrega #12345",
      },
      lines: {
        label: "Artículos recibidos",
        description: "Cuantidades recibidas para cada línea",
      },
      linePoLineId: {
        label: "ID de línea",
        description: "Línea de pedido de compra",
      },
      lineQuantityReceived: {
        label: "Cantidad recibida",
        description: "Cantidad recibida para esta línea",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Ver todos los campos y cantidades",
        },
        unauthorized: {
          title: "Inicia sesión",
          description:
            "Inicia sesión para registrar la recepción de mercancías.",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No tienes acceso a este pedido de compra",
        },
        conflict: {
          title: "Estado inválido",
          description:
            "La orden de compra debe ser confirmada o enviada para recibir mercancías",
        },
        server: {
          title: "Error del servidor",
          description: "No se pudo registrar la recepción.",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        network: {
          title: "Error de red",
          description: "Revisa tu conexión e inténtalo de nuevo.",
        },
        notFound: {
          title: "Pedido de compra no encontrado",
          description: "Orden de compra o línea no encontrada",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Mercancías recibidas",
        description: "Recepción registrada y existencias actualizadas",
      },
      response: {
        receiptId: "ID de la recepción",
        status: "Estado de la orden de compra",
        receivedAt: "Recibido",
        valuation: "Asiento contable",
      },
    },
  },

  // PO convert to bill
  orderConvertToBill: {
    post: {
      title: "Crear factura de proveedor",
      titleShort: "Crear factura de proveedor",
      description:
        "Crea una factura de proveedor por todo lo recibido y aún no facturado. La deuda se contabiliza al aprobarla.",
      widget: {
        back: "Atrás",
        consequence:
          "Crea una factura de proveedor sin contabilizar por las cantidades recibidas aún no facturadas. Revísala y apruébala en facturas.",
        blocked:
          "Para crear la factura, el pedido debe tener mercancía recibida pendiente de facturar.",
        viewBill: "Ver factura de proveedor",
      },
      poId: {
        label: "ID del pedido de compra",
        description: "Pedido del que quieres crear la factura",
      },
      errors: {
        validation: {
          title: "Revisa la moneda y las líneas del pedido",
          description:
            "La moneda de la factura debe estar admitida y cada línea del pedido debe tener importes coherentes.",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para crear facturas.",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No tienes acceso a este pedido de compra",
        },
        conflict: {
          title: "Nada que facturar",
          description:
            "Todas las cantidades recibidas de este pedido ya están facturadas, o aún no se ha recibido nada.",
        },
        server: {
          title: "Error del servidor",
          description: "No se pudo crear la factura de proveedor.",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        network: {
          title: "Error de red",
          description: "Revisa tu conexión e inténtalo de nuevo.",
        },
        notFound: {
          title: "Pedido de compra no encontrado",
          description: "El pedido de compra no existe",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Factura de proveedor creada",
        description:
          "Se creó la factura de proveedor a partir del pedido de compra",
      },
      response: {
        billId: "ID de la factura de proveedor",
        billNumber: "Número de factura",
        poId: "ID del pedido de compra",
        lineCount: "Líneas facturadas",
        fullyBilled: "Pedido facturado por completo",
      },
    },
  },

  // PO line add
  orderLineAdd: {
    post: {
      widget: {
        productSearch: "Buscar productos por nombre o SKU",
        clearProduct: "Quitar producto",
        backToOrder: "Regresar al orden",
        lineAdded: "Tema de línea añadido",
      },
      title: "Add Line Item",
      titleShort: "Añadir línea",
      description: "Añade una línea a un pedido de compra.",
      poId: {
        label: "ID del pedido de compra",
        description: "Orden de compra para añadir una línea a",
      },
      productId: {
        label: "Producto",
        description: "Producto de catálogo (opcional)",
        placeholder: "Producto UUID",
      },
      itemDescription: {
        label: "Descripción",
        description: "Descripción del artículo",
        placeholder: "Sillas de oficina",
      },
      quantity: {
        label: "Cantidad",
        description: "Número de unidades",
        placeholder: "10",
      },
      unitPrice: {
        label: "Precio unitario",
        description:
          "Precio por unidad. Deja el campo vacío para usar el precio del proveedor para este producto.",
        placeholder: "99.00",
      },
      taxRate: {
        label: "Tasa de impuestos",
        description: "Tasa de impuestos como decimal (por ejemplo 0.19 = 19%)",
        placeholder: "0.19",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Revisa los campos e inténtalo de nuevo.",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para añadir líneas al pedido.",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No tienes acceso a este pedido de compra",
        },
        conflict: {
          title: "No es un borrador",
          description:
            "Sólo se pueden modificar los pedidos de compra de proyectos",
        },
        server: {
          title: "Error del servidor",
          description: "No se pudo añadir la línea",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        network: {
          title: "Error de red",
          description: "Revisa tu conexión e inténtalo de nuevo.",
        },
        notFound: {
          title: "Pedido de compra no encontrado",
          description: "El pedido de compra no existe",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Línea añadida",
        description: "Línea añadida al pedido de compra",
      },
      response: {
        lineId: "ID de línea",
        subtotal: "Subtotal",
        taxAmount: "Impuestos",
        total: "Total",
      },
    },
  },

  // PO line remove
  orderLineRemove: {
    post: {
      title: "Quitar línea del pedido",
      titleShort: "Quitar la línea",
      description: "Quita una línea de un pedido de compra.",
      poId: {
        label: "ID del pedido de compra",
        description: "Orden de compra para eliminar una línea de",
      },
      lineId: {
        label: "ID de línea",
        description: "Línea que quieres quitar",
      },
      widget: {
        updatedOrderTotals: "Totales actualizados del pedido",
        cancel: "Cancelar",
        verifying: "Comprobando la línea seleccionada…",
        unavailable:
          "Vuelve a abrir el borrador del pedido y elige la línea que quieres quitar.",
        backToOrder: "Volver al pedido de compra",
        warning: "La línea se eliminará definitivamente del pedido de compra.",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "IDs inválidas",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para quitar líneas del pedido.",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No tienes acceso a este pedido de compra",
        },
        conflict: {
          title: "No es un borrador",
          description:
            "Sólo se pueden modificar los pedidos de compra de proyectos",
        },
        server: {
          title: "Error del servidor",
          description: "No se pudo quitar la línea",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        network: {
          title: "Error de red",
          description: "Revisa tu conexión e inténtalo de nuevo.",
        },
        notFound: {
          title: "No encontrado",
          description: "Orden de compra o artículo de línea no encontrado",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Línea eliminada",
        description: "Línea eliminada del pedido de compra",
      },
      response: {
        subtotal: "Subtotal",
        taxAmount: "Impuestos",
        total: "Total",
      },
    },
  },

  // Purchasing Dashboard

  // PO cancel
  orderCancel: {
    post: {
      title: "Cancelar Orden de compra",
      titleShort: "Cancela la orden",
      description:
        "Cancela un pedido de compra en borrador o que ya hayas enviado.",
      poId: {
        label: "ID del pedido de compra",
        description: "Orden de compra para cancelar",
      },
      widget: {
        back: "Atrás",
        blocked: "Solo los borradores y pedidos enviados se pueden cancelar.",
        warning:
          "El pedido se cierra definitivamente. Después no se podrá recibir mercancía ni facturar.",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Orden de compra inválido ID",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para cancelar pedidos de compra.",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No tienes acceso a este pedido de compra",
        },
        conflict: {
          title: "No puedo cancelar",
          description:
            "Sólo los pedidos de compra o pedidos enviados pueden ser cancelados",
        },
        server: {
          title: "Error del servidor",
          description: "No se cancela el pedido de compra",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        network: {
          title: "Error de red",
          description: "Revisa tu conexión e inténtalo de nuevo.",
        },
        notFound: {
          title: "Pedido de compra no encontrado",
          description: "El pedido de compra no existe",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Orden de compra cancelada",
        description: "Orden de compra cancelada",
      },
      response: {
        id: "ID del pedido de compra",
        status: "Situación",
      },
    },
  },
};
