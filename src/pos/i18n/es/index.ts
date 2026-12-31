import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    collectionSummary: "Ventas en caja de esta lista",
  },
  category: "Punto de venta",
  tags: {
    pos: "POS",
    terminal: "Terminal",
    session: "Sesión",
    order: "Pedido",
    payment: "Pago",
    create: "Crear",
    list: "Lista",
    get: "Consultar",
    open: "Abierto",
    close: "Cerrar",
    complete: "Completado",
    void: "Anulado",
    addItem: "Añadir artículo",
    removeItem: "Quitar el artículo",
    addPayment: "Registrar pago",
  },
  endpointCategories: {
    pos: "Punto de venta",
    terminals: "Terminales",
    sessions: "Sesiones",
    orders: "Pedidos",
  },
  enums: {
    sessionStatus: {
      open: "Abierto",
      closed: "Cerrado",
    },
    orderStatus: {
      open: "Abierto",
      completed: "Completado",
      voided: "Anulado",
    },
    paymentMethod: {
      cash: "Efectivo",
      card: "Tarjeta",
      transfer: "Transferencia",
      other: "Otro",
    },
  },

  // POS Dashboard
  workflow: {
    amountDue: "Importe pendiente",
    ledgerCurrencyMismatch:
      "La moneda del pedido difiere de la moneda contable. Usa una caja o un pedido en la moneda contable antes de cobrar.",
    postingUnavailable:
      "No se pudo contabilizar la venta. Comprueba la moneda de la empresa, el periodo abierto y las cuentas.",
    cashCurrencyMismatch:
      "El efectivo debe usar la moneda de la caja. Elige otro método de pago para este pedido.",
    tenderMinorUnits: "Introduce importes en céntimos enteros.",
    legacyTenderReview:
      "Un pago anterior incluye una fracción de céntimo. Revisa el pago antes de cobrar otro importe.",
    legacyTenderRecorded:
      "Este pedido conserva los importes originales con cuatro decimales.",
    legacyPostingReview:
      "No se pueden contabilizar los importes con fracciones de céntimo. Revisa el pago original antes de cerrar la venta.",
    viewReceipt: "Ver recibo",
    openDrawer: "Abrir caja",
    warehouse: "Almacén de venta",
    noWarehouse: "Sin almacén asignado",
    chooseCompanyFirst: "Selecciona primero una empresa.",
    warehouseInstruction: "Elige un almacén activo de la empresa seleccionada.",
    stockUnavailable:
      "No hay stock disponible suficiente en el almacén de esta caja. Revisa las cantidades antes de cerrar la venta.",
  },
  shared: {
    currency: "Moneda",
    salesDate: "Fecha de venta",
    salesOfDay: "Ventas del {{date}} (UTC)",
    openTill: "Abrir caja",
    openRegister: "Abrir pantalla de caja",
    reviewShift: "Revisar turno",
  },

  // Terminal create
  terminalCreate: {
    post: {
      title: "Nueva caja",
      titleShort: "Nueva caja",
      description:
        "Añade una caja a una empresa: nombre, moneda, cuenta de caja y almacén.",
      widget: {
        title: "Nueva caja",
        subtitle:
          "Una caja vende en una moneda, contabiliza el efectivo en una cuenta y saca stock de un almacén.",
        subtitleCompany:
          "Nueva caja para {{company}}. Vende en una moneda y contabiliza el efectivo en una cuenta.",
        back: "Volver",
        backToList: "Todas las cajas",
        openTill: "Abrir caja",
        cancel: "Cancelar",
        submit: "Crear caja",
        none: "Ninguno",
        sectionTill: "Caja",
        sectionMoney: "Dinero",
        sectionMoneyHint:
          "La moneda de venta y la cuenta que recibe el efectivo.",
        sectionStock: "Stock",
        sectionStockHint:
          "Las ventas cerradas descuentan stock de este almacén. Déjalo vacío si solo vendes servicios.",
        defaultCashAccount: "Cuenta de caja predeterminada de la empresa",
        noWarehouse: "Sin control de stock",
        chooseCompanyFirst: "Elige primero una empresa.",
      },
      companyId: {
        label: "Empresa",
        description: "La empresa dueña de la caja",
      },
      name: {
        label: "Nombre",
        description: "Aparece en la tarjeta de la caja y en los tickets",
        placeholder: "Mostrador principal",
      },
      location: {
        label: "Ubicación",
        description: "Dónde está la caja. Opcional.",
        placeholder: "Planta baja",
      },
      currency: {
        label: "Moneda",
        description: "Cada venta en esta caja usa esta moneda",
        placeholder: "Elige una moneda",
      },
      cashAccountNodeId: {
        label: "Cuenta de caja",
        description: "El efectivo cobrado aquí se contabiliza en esta cuenta.",
        invalid: "Elige una cuenta de caja o banco imputable de esta empresa.",
      },
      warehouseId: {
        label: "Almacén",
        description: "Al cerrar una venta, el stock sale de este almacén.",
      },
      errors: {
        validation: {
          title: "Revisa la caja",
          description: "Pon un nombre y elige una moneda.",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para añadir cajas.",
        },
        forbidden: {
          title: "Solo administradores",
          description: "Solo los administradores de la empresa añaden cajas.",
        },
        conflict: {
          title: "Nombre en uso",
          description: "Ya existe una caja con este nombre.",
        },
        server: {
          title: "Caja no creada",
          description: "Algo salió mal. Inténtalo de nuevo.",
        },
        unknown: {
          title: "Caja no creada",
          description: "Algo salió mal. Inténtalo de nuevo.",
        },
        network: {
          title: "Sin conexión",
          description: "Revisa tu conexión e inténtalo de nuevo.",
        },
        notFound: {
          title: "No encontrado",
          description: "La empresa o el almacén no existe.",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Termina o descarta tus cambios primero.",
        },
      },
      success: {
        title: "Caja creada",
        description: "Cuenta el fondo y ábrela para empezar a vender.",
      },
      response: {
        id: "Caja",
        name: "Nombre",
        companyId: "Empresa",
        currency: "Moneda",
        isActive: "Activa",
      },
    },
  },

  // Terminal list
  terminalList: {
    get: {
      title: "Cajas",
      titleShort: "Cajas",
      description:
        "Todas las cajas de tus empresas y cuáles están vendiendo ahora.",
      widget: {
        title: "Cajas",
        pickTitle: "Elige una caja",
        subtitle: "Cada caja de tu mostrador y si está vendiendo ahora.",
        summary: "Cajas: {{total}} · Vendiendo: {{selling}}",
        newTill: "Nueva caja",
        createTill: "Añadir una caja",
        emptyTitle: "Aún no hay cajas",
        emptyMessage: "Añade una caja para vender en el mostrador.",
        selling: "Vendiendo",
        ready: "Lista",
        inactive: "Inactiva",
        openRegister: "Abrir pantalla de caja",
        openTill: "Abrir caja",
        loading: "Cargando cajas",
        back: "Volver",
      },
      companyId: {
        label: "Empresa",
        description: "Solo las cajas de esta empresa",
      },
      terminalId: {
        label: "Caja",
        description: "Solo esta caja",
      },
      errors: {
        validation: {
          title: "Revisa el filtro",
          description: "La empresa o la caja no es válida.",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para ver las cajas.",
        },
        forbidden: {
          title: "Sin acceso",
          description: "No eres miembro de esta empresa.",
        },
        conflict: {
          title: "Conflicto",
          description: "Los datos cambiaron. Recarga e inténtalo de nuevo.",
        },
        server: {
          title: "Cajas no cargadas",
          description: "Algo salió mal. Inténtalo de nuevo.",
        },
        unknown: {
          title: "Cajas no cargadas",
          description: "Algo salió mal. Inténtalo de nuevo.",
        },
        network: {
          title: "Sin conexión",
          description: "Revisa tu conexión e inténtalo de nuevo.",
        },
        notFound: {
          title: "No encontrado",
          description: "Esta empresa no existe.",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Termina o descarta tus cambios primero.",
        },
      },
      success: {
        title: "Cajas cargadas",
        description: "Tus cajas están al día.",
      },
      response: {
        id: "Caja",
        name: "Nombre",
        location: "Ubicación",
        currency: "Moneda",
        isActive: "Activa",
        companyName: "Empresa",
        openSessionId: "Turno abierto",
        createdAt: "Creada",
      },
    },
  },

  terminalUpdate: {
    title: "Editar caja",
    description:
      "Cambia el nombre, la ubicación, la cuenta de efectivo o el almacén, o desactiva la caja.",
    active: "En uso",
    activeHint:
      "Nadie puede abrir una caja desactivada. Sus ventas y turnos se conservan.",
    save: "Guardar caja",
    saved: "Caja guardada",
    openShift: "Cierra primero el turno abierto de esta caja.",
    switchedOff: "Esta caja está desactivada.",
    notSaved: "No se guardó la caja",
    adminsOnly:
      "Solo los administradores de la empresa pueden cambiar las cajas.",
  },

  shiftList: {
    title: "Turnos",
    description:
      "Cada turno de caja: quién vendió, cuánto y si cuadró el efectivo.",
    salesTotal: "Ventas",
    difference: "Diferencia de caja",
    empty: "Todavía no hay turnos",
    emptyHint: "Abre una caja y verás aquí su turno.",
  },

  // Session open
  sessionOpen: {
    post: {
      title: "Abrir caja",
      titleShort: "Abrir caja",
      description:
        "Empieza un turno en una caja con el fondo contado en el cajón.",
      widget: {
        title: "Abrir caja",
        subtitle: "Cuenta el efectivo del cajón y empieza el turno.",
        back: "Volver",
        cancel: "Cancelar",
        loadingTill: "Cargando caja",
        selling: "Vendiendo",
        ready: "Lista",
        inactive: "Inactiva",
        alreadyOpen: "Esta caja ya está abierta. Sigue vendiendo.",
        openRegister: "Abrir pantalla de caja",
        floatHint:
          "El fondo de caja es el cambio con el que empiezas. Al cerrar, el recuento se compara con él.",
        till: "Caja",
        chooseTill: "Elige una caja",
        noTillTitle: "No hay ninguna caja por abrir",
        noTillBody: "Todas las cajas ya están abiertas o desactivadas.",
        goToTills: "Ir a las cajas",
      },
      terminalId: {
        label: "Caja",
        description: "La caja que se abre",
      },
      openingFloat: {
        label: "Fondo inicial",
        description: "Efectivo en el cajón al empezar el turno",
        placeholder: "0,00",
      },
      errors: {
        validation: {
          title: "Revisa el fondo inicial",
          description: "Indica el efectivo del cajón, cero o más.",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para abrir una caja.",
        },
        forbidden: {
          title: "Sin acceso",
          description: "No eres miembro de la empresa de esta caja.",
        },
        conflict: {
          title: "Caja ya abierta",
          description: "Esta caja ya tiene un turno abierto.",
        },
        server: {
          title: "Caja no abierta",
          description: "Algo salió mal. Inténtalo de nuevo.",
        },
        unknown: {
          title: "Caja no abierta",
          description: "Algo salió mal. Inténtalo de nuevo.",
        },
        network: {
          title: "Sin conexión",
          description: "Revisa tu conexión e inténtalo de nuevo.",
        },
        notFound: {
          title: "Caja no encontrada",
          description: "Esta caja no existe.",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Termina o descarta tus cambios primero.",
        },
      },
      success: {
        title: "Caja abierta",
        description: "El turno ha empezado. Cobra la primera venta.",
      },
      response: {
        id: "Turno",
        terminalId: "Caja",
        openedAt: "Abierta",
        status: "Estado",
        openingFloat: "Fondo inicial",
      },
    },
  },

  // Session close
  sessionClose: {
    post: {
      cashDifferenceUnposted:
        "No se pudo contabilizar el descuadre de caja. Revisa el periodo contable abierto, la cuenta de caja del cajón y una cuenta de gastos y otra de ingresos para descuadres.",
      mixedCash:
        "Concilia los cobros en efectivo en otras divisas antes de cerrar la caja.",
      title: "Cerrar caja",
      titleShort: "Cerrar caja",
      description:
        "Cierra el turno de caja y registra el efectivo que has contado.",
      widget: {
        openCashDifference: "Abrir el asiento del descuadre de caja",
        backToTerminals: "Volver",
        sessionSummary: "Resumen del turno de caja",
        terminal: "Terminal",
        openedAt: "Abierto en",
        orderCount: "Pedidos: {{count}}",
        sessionRevenue: "Ingresos generados",
        floatHint: "Cuenta todos los billetes y monedas que hay en la caja.",
        reconciliation: "Arqueo de caja",
        sessionReady: "Sesión",
        active: "Activa",
        openingFloat: "Fondo inicial",
        cashSales: "Ventas en efectivo",
        expectedClosingFloat: "Efectivo que debe haber en caja",
        actualClosingFloat: "Efectivo contado",
        variance: "Diferencia",
        reconciliationTitle: "Arqueo de caja",
        title: "Cerrar caja",
        subtitle: "{{terminal}} · abierta desde las {{time}}",
        cashRefunds: "Reembolsos en efectivo",
        balanced: "Caja cuadrada",
        over: "Sobran {{amount}}",
        short: "Faltan {{amount}}",
        openSaleBlocks:
          "Tienes una venta abierta en esta caja. Termínala o anúlala antes de cerrar la caja.",
        noOpenTills: "Todas las cajas están cerradas",
        backToPos: "Volver al TPV",
      },
      sessionId: {
        label: "ID del turno de caja",
        description: "Turno de caja que quieres cerrar",
      },
      closingFloat: {
        label: "Efectivo contado",
        description: "Efectivo contado en cajón al cierre",
        placeholder: "0.00",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Revisa los campos obligatorios",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para cerrar el turno de caja",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "Sólo puedes cerrar tu propia sesión",
        },
        conflict: {
          title: "Período de sesiones ya cerrado",
          description: "Este turno de caja ya está cerrado",
        },
        server: {
          title: "Error del servidor",
          description: "No se pudo cerrar el turno de caja",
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
          title: "Sesión no encontrada",
          description: "No existe la sesión",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Caja cerrada",
        description: "La caja se ha cerrado",
      },
      response: {
        cashDifferenceEntry: "Asiento del descuadre de caja",
        id: "ID del turno de caja",
        status: "Situación",
        closedAt: "Cerrado",
        closingFloat: "Closing Float",
        expectedFloat: "Flota esperada",
        cashSalesTotal: "Ventas en efectivo",
        cashRefundsTotal: "Reembolsos en efectivo",
        openingFloat: "Flota de apertura",
        variance: "Diferencia",
        orderCount: "Número de pedidos",
      },
    },
  },

  // Session get
  sessionGet: {
    get: {
      title: "Resumen del turno",
      titleShort: "Turno",
      description:
        "Un turno en una caja: cuándo empezó, quién vendió y cuánto debe haber en el cajón.",
      widget: {
        title: "Turno",
        back: "Volver",
        loading: "Cargando turno",
        selling: "Vendiendo",
        closed: "Cerrada",
        subtitleOpen: "Abierta desde {{time}}",
        subtitleClosed: "Cerrada el {{time}}",
        sales: "Ventas",
        closeTill: "Contar el efectivo",
        openRegister: "Abrir pantalla de caja",
        drawerTitle: "Cajón",
        variance: "Diferencia",
        closeSession: "Cerrar caja",
        newOrder: "Nuevo pedido",
      },
      sessionId: {
        label: "Turno",
        description: "El turno que se muestra",
      },
      errors: {
        validation: {
          title: "Revisa el turno",
          description: "Este enlace de turno no es válido.",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para ver los turnos.",
        },
        forbidden: {
          title: "Sin acceso",
          description: "No eres miembro de la empresa de esta caja.",
        },
        conflict: {
          title: "Conflicto",
          description: "Los datos cambiaron. Recarga e inténtalo de nuevo.",
        },
        server: {
          title: "Turno no cargado",
          description: "Algo salió mal. Inténtalo de nuevo.",
        },
        unknown: {
          title: "Turno no cargado",
          description: "Algo salió mal. Inténtalo de nuevo.",
        },
        network: {
          title: "Sin conexión",
          description: "Revisa tu conexión e inténtalo de nuevo.",
        },
        notFound: {
          title: "Turno no encontrado",
          description: "Este turno no existe.",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Termina o descarta tus cambios primero.",
        },
      },
      success: {
        title: "Turno cargado",
        description: "Las cifras del cajón están al día.",
      },
      response: {
        cashDifferenceEntry: "Asiento del descuadre de caja",
        id: "Turno",
        terminalId: "Caja",
        terminalName: "Caja",
        companyName: "Empresa",
        cashierUserId: "Cajero",
        cashierName: "Cajero",
        status: "Estado",
        openedAt: "Abierta",
        closedAt: "Cerrada",
        openingFloat: "Fondo inicial",
        closingFloat: "Contado al cerrar",
        cashSalesTotal: "Ventas en efectivo",
        cashRefundsTotal: "Reembolsos en efectivo",
        expectedCash: "Efectivo que debe haber en caja",
      },
    },
  },

  // Order create
  orderCreate: {
    post: {
      title: "Nuevo pedido",
      titleShort: "Nuevo pedido",
      description:
        "Empieza un pedido en una caja abierta y añade los artículos.",
      widget: {
        addItem: "Añadir artículo",
        viewOrder: "Ver pedido",
        creating: "Abriendo pedido…",
        back: "Atrás",
        chooseTill: "Elige una caja",
        noTillTitle: "No hay ninguna caja abierta",
        noTillBody: "Abre primero una caja. Cada pedido pertenece a su turno.",
        goToTills: "Ir a las cajas",
      },
      sessionId: {
        label: "Caja",
        description: "Turno de caja en el que se abrirá el pedido",
      },
      customerId: {
        label: "Cliente",
        description: "Referencia del cliente opcional",
      },
      currency: {
        label: "Moneda",
        description: "Moneda del pedido",
        placeholder: "EUR",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Revisa los campos obligatorios",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para crear pedidos",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No tienes acceso a este turno de caja",
        },
        conflict: {
          title: "Caja cerrada",
          description: "Abre un turno de caja para poder crear pedidos.",
        },
        server: {
          title: "Error del servidor",
          description: "No se pudo crear el pedido",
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
          title: "Sesión no encontrada",
          description: "No existe la sesión",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Pedido creado",
        description: "Pedido guardado",
      },
      response: {
        id: "ID del pedido",
        orderNumber: "Número de pedido",
        sessionId: "ID del turno de caja",
        status: "Situación",
        currency: "Moneda",
        total: "Total",
      },
    },
  },

  // Order add item
  orderAddItem: {
    post: {
      title: "Añadir artículo",
      titleShort: "Añadir artículo",
      description: "Añade un artículo a un pedido abierto.",
      widget: {
        backToOrder: "Volver al pedido",
        linePreview: "Total de la línea",
        taxNote: "IVA incluido.",
        multiplier: "×",
        addAnother: "Añadir otro artículo",
        searchProduct: "Búsqueda de productos catálogo",
        searchPlaceholder: "Nombre o SKU...",
        orManual: "O introduce los datos a mano",
        selectedProduct: "Producto seleccionado",
        clearProduct: "Limpiar",
        searchButton: "Buscar",
        noProductResults:
          "No hay coincidencias. Introduce los datos del artículo abajo.",
      },
      orderId: {
        label: "ID del pedido",
        description: "Pedido al que quieres añadir el artículo",
      },
      productId: {
        label: "Producto ID",
        description: "Referencia del producto opcional",
      },
      itemDescription: {
        label: "Descripción",
        description: "Descripción del artículo",
        placeholder: "Café",
      },
      quantity: {
        label: "Cantidad",
        description: "Cantidad",
        placeholder: "1",
      },
      unitPrice: {
        label: "Precio unitario",
        description: "Precio por unidad",
        placeholder: "3.50",
      },
      mergeWithLine: {
        label: "Sumar a la línea existente",
        description:
          "Aumenta la cantidad de la línea ya presente para este producto",
      },
      taxRate: {
        label: "Tasa de impuestos",
        description:
          "Tasa de impuestos como decimal (por ejemplo, 0,2 para 20%)",
        placeholder: "0.20",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Revisa los campos obligatorios",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para añadir artículos",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No tienes acceso a este pedido",
        },
        conflict: {
          title: "El pedido no está abierto",
          description: "No se pueden añadir artículos a un pedido no abierto",
        },
        server: {
          title: "Error del servidor",
          description: "No se pudo añadir el artículo",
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
          title: "Pedido no encontrado",
          description: "El pedido no existe",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Artículo añadido",
        description: "Artículo añadido al pedido",
      },
      response: {
        id: "ID del artículo",
        description: "Descripción",
        quantity: "Cantidad",
        unitPrice: "Precio unitario",
        taxAmount: "Cuantía fiscal",
        lineTotal: "Total",
        orderTotal: "Total del pedido",
      },
    },
  },

  // Order remove item
  orderRemoveItem: {
    post: {
      title: "Quitar el artículo",
      titleShort: "Quitar el artículo",
      description: "Quita un artículo de un pedido abierto.",
      widget: {
        chooseLine: "Selecciona una línea",
        backToOrder: "Volver al pedido",
      },
      orderId: {
        label: "Pedido",
        description: "Pedido del que quieres quitar el artículo",
      },
      quantity: {
        label: "Cantidad a quitar",
        description: "Déjalo vacío para quitar toda la línea",
      },
      itemId: { label: "Línea", description: "Artículo que quieres quitar" },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Revisa los campos obligatorios",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para quitar artículos",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No tienes acceso a este pedido",
        },
        conflict: {
          title: "El pedido no está abierto",
          description:
            "No se puede quitar los elementos de un pedido no abierto",
        },
        server: {
          title: "Error del servidor",
          description: "No se pudo quitar el artículo",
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
          description: "Orden o artículo no encontrado",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Artículo quitado",
        description: "Artículo quitado del pedido",
      },
      response: {
        orderId: "ID del pedido",
        orderTotal: "Total actualizado",
      },
    },
  },

  // Order complete
  orderComplete: {
    post: {
      title: "Completar pedido",
      titleShort: "Completar pedido",
      description:
        "Cierra el pedido. El sistema verifica que se haya cobrado por completo y registra el asiento contable.",
      widget: {
        backToList: "Volver a los pedidos",
        confirmTitle: "¿Cerrar este pedido?",
        confirmHint:
          "Comprueba que has cobrado el importe completo. El cierre es definitivo.",
        orderNumber: "Pedido",
        cancel: "Cancelar",
      },
      orderId: {
        label: "ID del pedido",
        description: "Pedido que quieres cerrar",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Orden inválido ID",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para completar pedidos",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No tienes acceso a este pedido",
        },
        conflict: {
          title: "Saldo pendiente",
          description: "Los pagos totales no cubren el total de la orden",
        },
        server: {
          title: "Error del servidor",
          description: "No se pudo cerrar el pedido",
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
          title: "Pedido no encontrado",
          description: "El pedido no existe",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Pedido completado",
        description: "Pedido cerrado y asiento contable registrado",
      },
      response: {
        id: "ID del pedido",
        status: "Situación",
        total: "Total",
        journalEntryId: "ID del asiento contable",
      },
    },
  },

  // Order void
  orderVoid: {
    post: {
      title: "Anular pedido",
      titleShort: "Anular pedido",
      description: "Anula un pedido abierto. La anulación es definitiva.",
      widget: {
        tendered:
          "Ya se registró un pago. El pedido y sus líneas están bloqueados.",
        closed: "Este pedido está cerrado.",
        backToList: "Volver a los pedidos",
      },
      orderId: { label: "Pedido", description: "Pedido que quieres anular" },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Orden inválido ID",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para anular pedidos",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No tienes acceso a este pedido",
        },
        conflict: {
          title: "El pedido no está abierto",
          description: "Sólo se pueden anular órdenes abiertas",
        },
        server: {
          title: "Error del servidor",
          description: "No se pudo anular el pedido",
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
          title: "Pedido no encontrado",
          description: "El pedido no existe",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Pedido anulado",
        description: "El pedido se ha anulado",
      },
      response: {
        id: "ID del pedido",
        status: "Situación",
      },
    },
  },

  // Order get
  orderGet: {
    get: {
      title: "Orden.",
      titleShort: "Detalles del pedido",
      description: "Recuperar una sola orden con sus artículos y pagos.",
      widget: {
        refund: "Reembolsar",
        returnItems: "Aceptar devolución",
        addItem: "Añadir artículo",
        addPayment: "Registrar pago",
        complete: "Completar pedido",
        void: "Orden de voto",
        back: "Atrás",
        outstanding: "Importe pendiente",
        fullyPaid: "Totalmente pagado",
        qtyTimesPrice: "×",
        loading: "Cargando pedidos...",
        noItems: "Aún no hay artículos. Añade el primero.",
        viewJournalEntry: "Ver asiento contable",
        voidedStamp: "ANULADO",
        completedReadOnly: "Esta orden se completa y no puede ser modificada.",
        select: "Elige el pedido",
      },
      orderId: { label: "ID del pedido", description: "Orden para recuperar" },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Orden inválido ID",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para ver los pedidos",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No tienes acceso a este pedido",
        },
        conflict: { title: "Conflicto", description: "Conflicto de datos" },
        server: {
          title: "Error del servidor",
          description: "No se pudo cargar el pedido",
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
          title: "Pedido no encontrado",
          description: "El pedido no existe",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Orden cargada",
        description: "Detalles del pedido recuperados",
      },
      response: {
        id: "ID del pedido",
        orderNumber: "Número de pedido",
        sessionId: "ID del turno de caja",
        customerId: "Cliente ID",
        status: "Situación",
        currency: "Moneda",
        subtotal: "Subtotal",
        taxAmount: "Impuestos",
        total: "Total",
        journalEntryId: "ID del asiento contable",
        createdAt: "Creado en",
        items: "Artículos",
        itemId: "ID del artículo",
        productId: "Producto ID",
        description: "Descripción",
        quantity: "Cantidad",
        unitPrice: "Precio unitario",
        taxRate: "Tasa de impuestos",
        taxAmountItem: "Impuestos",
        lineTotal: "Total",
        payments: "Pagos",
        paymentId: "Pago ID",
        method: "Método",
        amount: "Monto",
        change: "Cambio",
        reference: "Referencia",
      },
    },
  },

  // Order list
  orderList: {
    get: {
      title: "Ventas y tickets",
      titleShort: "Ventas y tickets",
      description:
        "Busca una venta por el número de ticket. Abre la venta para consultar el ticket y los reembolsos.",
      widget: {
        title: "Ventas y tickets",
        subtitleAll: "Todas las ventas en caja, primero las más recientes.",
        subtitleSession: "Ventas de este turno, primero las más recientes.",
        openRegister: "Abrir pantalla de caja",
        colSale: "Venta",
        colTime: "Hora (UTC)",
        colStatus: "Estado",
        colTotal: "Total",
        count: "Ventas: {{count}}",
        receiptNumber: "Número de ticket",
        receiptNumberHint:
          "Introduce el número completo que figura en el ticket.",
        completedOnHint: "Día en que se cerró la venta.",
        completedAt: "Cierre de la venta",
        allDates: "Todas las fechas",
        noMatch: "No hay ventas que coincidan",
        noMatchHint: "Comprueba el número de ticket o borra los filtros.",
        clearFilters: "Borrar filtros",
        pageTotal: "Total de la página {{amount}}",
        newOrder: "Nuevo orden",
        empty: "Aún no hay ventas",
        emptyHint: "Las ventas cobradas en caja aparecen aquí con su ticket.",
        back: "Atrás",
        backToTerminals: "Volver a las terminales",
        selectSession: "Elige una sesión de caja",
        selectSessionHint:
          "Introduce el ID de la sesión de caja para ver sus pedidos.",
        sessionTotal: "Total del turno de caja",
        filterAll: "Todos",
        loading: "Carga de pedidos...",
        ordersTotal: "órdenes",
        tapToView: "grifo para ver",
      },
      companyId: {
        label: "Empresa",
        description: "Empresa cuyas ventas en caja se muestran",
      },
      sessionId: {
        label: "ID del turno de caja",
        description: "Sesión para enumerar las órdenes",
      },
      status: {
        label: "Situación",
        description: "Filtro por estado de pedido",
        placeholder: "Todos los estados",
      },
      page: { label: "Página", description: "Número de página (fotos a 1)" },
      pageSize: {
        label: "Por página",
        description: "Resultados por página (max 100)",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Revisa los campos obligatorios",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para ver la lista de pedidos",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No tienes acceso a este turno de caja",
        },
        conflict: { title: "Conflicto", description: "Conflicto de datos" },
        server: {
          title: "Error del servidor",
          description: "No se pudo cargar la lista de pedidos",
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
          title: "Sesión no encontrada",
          description: "No existe la sesión",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Pedidos cargados",
        description: "Lista de pedidos recuperada",
      },
      response: {
        terminalName: "Caja",
        products: "Artículos",
        refundedTotal: "Reembolsado",
        count: "Total",
        id: "ID del pedido",
        orderNumber: "Ticket",
        sessionId: "ID del turno de caja",
        status: "Situación",
        currency: "Moneda",
        total: "Total",
        createdAt: "Iniciada",
      },
    },
  },

  // Product lookup (POS catalog search)
  productLookup: {
    get: {
      title: "Búsqueda de productos",
      titleShort: "Productos",
      description:
        "Encuentra productos del catálogo por nombre o SKU, con precio e IVA.",
      widget: {
        title: "Productos",
        pickTitle: "Elige un producto",
        subtitle:
          "Busca por nombre o SKU. Un código de barras escaneado da con el producto exacto.",
        back: "Volver",
        loading: "Cargando productos",
        emptyTitle: "Aún no hay productos",
        emptyMessage:
          "Los productos de tu catálogo aparecen aquí con su precio.",
        noMatchTitle: "Nada coincide con «{{query}}»",
        noMatchMessage: "Revisa la ortografía o busca por SKU.",
        vat: "IVA {{rate}}",
        noVat: "Sin IVA",
        perUnit: "por {{unit}}",
      },
      companyId: {
        label: "Empresa",
        description: "Solo los productos de esta empresa",
      },
      query: {
        label: "Buscar productos",
        description: "Nombre del producto o SKU. Déjalo vacío para explorar.",
        placeholder: "Nombre o SKU",
      },
      currency: {
        label: "Moneda",
        description: "Solo productos con precio en esta moneda",
      },
      page: {
        label: "Página",
        description: "Número de página, desde 1",
      },
      pageSize: {
        label: "Por página",
        description: "Resultados por página, hasta 50",
      },
      errors: {
        validation: {
          title: "Revisa la búsqueda",
          description: "Hasta 120 caracteres.",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para buscar productos.",
        },
        forbidden: {
          title: "Sin acceso",
          description: "No eres miembro de esta empresa.",
        },
        conflict: {
          title: "Conflicto",
          description: "Los datos cambiaron. Recarga e inténtalo de nuevo.",
        },
        server: {
          title: "Búsqueda fallida",
          description: "Algo salió mal. Inténtalo de nuevo.",
        },
        unknown: {
          title: "Búsqueda fallida",
          description: "Algo salió mal. Inténtalo de nuevo.",
        },
        network: {
          title: "Sin conexión",
          description: "Revisa tu conexión e inténtalo de nuevo.",
        },
        notFound: {
          title: "No encontrado",
          description: "No se encontraron productos.",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Termina o descarta tus cambios primero.",
        },
      },
      success: {
        title: "Productos encontrados",
        description: "Los resultados están al día.",
      },
      response: {
        id: "Producto",
        name: "Nombre",
        sku: "SKU",
        type: "Tipo",
        basePrice: "Precio",
        currency: "Moneda",
        defaultTaxRate: "Tipo de IVA",
        unit: "Unidad",
      },
    },
  },

  // Order add payment
  orderAddPayment: {
    post: {
      title: "Registrar pago",
      titleShort: "Registrar pago",
      description: "Registra un cobro de un pedido abierto.",
      widget: {
        fullyPaid: "Totalmente pagado",
        backToOrder: "Volver al pedido",
        amountDue: "Importe pendiente",
        changeLabel: "Cambio",
        changeHint: "Importe que debes devolver al cliente",
        addAnotherPayment: "Añadir otro pago",
      },
      orderId: {
        label: "ID del pedido",
        description: "Pedido al que corresponde el pago",
      },
      method: {
        label: "Método de pago",
        description: "Cómo paga el cliente",
        placeholder: "Seleccionar método",
      },
      amount: {
        label: "Monto",
        description: "Importe entregado",
        placeholder: "0.00",
      },
      change: {
        label: "Cambio",
        description: "Cambio devuelto al cliente",
        placeholder: "0.00",
      },
      reference: {
        label: "Referencia",
        description:
          "Código de autorización de tarjetas o referencia de transferencia",
      },
      accountNodeId: {
        label: "Nodo de cuenta",
        description:
          "Cuenta en la que se registra el pago. Sustituye a la cuenta predeterminada de la caja.",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Revisa los campos obligatorios",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para añadir pagos",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No tienes acceso a este pedido",
        },
        conflict: {
          title: "El pedido no está abierto",
          description: "No se pueden añadir pagos a una orden no abierta",
        },
        server: {
          title: "Error del servidor",
          description: "No se pudo registrar el pago",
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
          title: "Pedido no encontrado",
          description: "El pedido no existe",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Pago registrado",
        description: "Pago registrado en el pedido",
      },
      response: {
        id: "Pago ID",
        method: "Método",
        amount: "Monto",
        change: "Cambio",
        totalPaid: "Total pagado",
        outstanding: "Importe pendiente",
      },
    },
  },
};
