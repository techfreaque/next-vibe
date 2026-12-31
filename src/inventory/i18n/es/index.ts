import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    stockValueByCurrency: "Valor del stock en todos los almacenes",
  },
  category: "Inventario",
  shared: {
    search: "Buscar",
    clearFilters: "Borrar filtros",
    errors: {
      failedToRecordMovement: "No se pudo registrar el movimiento de stock",
      failedToApplyMovement: "No se pudo aplicar el movimiento de stock",
    },
  },
  tags: {
    cancel: "Cancelar",
    inventory: "Inventario",
    warehouse: "Almacén",
    stock: "Existencias",
    transfer: "Traslado",
    create: "Crear",
    list: "Lista",
    get: "Consultar",
    update: "Actualización",
    adjust: "Ajuste",
    receive: "Recibido",
    issue: "Cuestión",
    dispatch: "Enviar",
  },
  endpointCategories: {
    inventory: "Inventario",
    warehouses: "Almacenes",
    stock: "Niveles de existencias",
    transfers: "Traslados",
  },
  enums: {
    stockStatus: {
      inStock: "En stock",
      low: "Queda poco",
      out: "Agotado",
    },
    movementType: {
      receipt: "Entrada",
      issue: "Salida",
      transferIn: "Entrada por traslado",
      transferOut: "Salida por traslado",
      adjustment: "Ajuste",
      sale: "Venta",
      return: "Devolución",
    },
    transferStatus: {
      draft: "Borrador",
      inTransit: "En tránsito",
      received: "Recibidos",
      cancelled: "Cancelada",
    },
    valuationSkipReason: {
      missingAccounts:
        "Tu plan de cuentas no tiene cuenta de existencias de mercaderías o falta la contrapartida.",
      noValue: "El movimiento no tiene valor, no hay nada que contabilizar.",
      noOpenPeriod: "Ningún periodo contable cubre esta fecha.",
    },
    negativeStockPolicy: {
      block: "Bloquear stock negativo",
      warn: "Permitir con aviso",
      allow: "Permitir stock negativo",
    },
  },

  // Warehouse create
  warehouseCreate: {
    post: {
      title: "Crear almacén",
      titleShort: "Nuevo almacén",
      description: "Registrar un nuevo almacén para una empresa.",
      widget: {
        additionalDetails: "Más datos del almacén",
        openWarehouse: "Abrir almacén",
        createAnother: "Crear otro",
        backToList: "Volver a los almacenes",
        active: "Activa",
        inactive: "Inactivo",
        default: "Predeterminado",
      },
      companyId: {
        label: "Empresa",
        description: "Empresa este almacén pertenece a",
      },
      name: {
        label: "Nombre del almacén",
        description: "Nombre completo del almacén",
        placeholder: "Almacén principal",
      },
      code: {
        label: "Código",
        description: "Deja el campo en blanco para que se genere un código.",
        placeholder: "WH-01",
      },
      address: {
        label: "Dirección",
        description: "Dirección física del almacén",
        placeholder: "Calle del Almacén, 123",
      },
      isActive: {
        label: "Activa",
        description: "Si este almacén está en funcionamiento",
      },
      isDefault: {
        label: "Almacén predeterminado",
        description:
          "Establecer como el almacén predeterminado de esta empresa",
      },
      negativeStockPolicy: {
        label: "Política de stock negativo",
        description:
          "Comportamiento de las ventas en caja y salidas cuando el stock es insuficiente",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Revisa los campos obligatorios",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para crear almacenes",
        },
        forbidden: {
          title: "Admin Se requiere",
          description: "Sólo los administradores pueden crear almacenes",
        },
        conflict: {
          title: "Código ya existe",
          description: "Un almacén con este código ya existe",
        },
        server: {
          title: "Error del servidor",
          description: "No se pudo crear el almacén. Inténtalo de nuevo",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        network: {
          title: "Error de red",
          description: "Revisa tu conexión e inténtalo de nuevo",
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
        title: "Almacén creado",
        description: "Almacén registrado con éxito",
      },
      response: {
        id: "Almacén",
        name: "Nombre del almacén",
        code: "Código",
        companyId: "Empresa",
        isActive: "Activa",
        isDefault: "Predeterminado",
        negativeStockPolicy: "Política de stock negativo",
      },
    },
  },

  // Warehouse list
  warehouseList: {
    get: {
      title: "Almacenes",
      titleShort: "Almacenes",
      description: "Lista todos los almacenes para una empresa.",
      widget: {
        subtitle:
          "Abre un almacén para ver qué existencias tiene y cuánto valen.",
        status: "Estado",
        active: "Activa",
        inactive: "Inactivo",
        default: "Predeterminado",
        total: "Almacenes",
        createWarehouse: "Nuevo almacén",
        empty: "Todavía no hay almacenes.",
        emptyHint:
          "Crea tu primer almacén para llevar el control de las existencias.",
        emptyIcon: "🏭",
        back: "Atrás",
        loading: "Cargando almacenes...",
        load: "Carga",
        viewStock: "Ver Stock",
        selectCompany:
          "Introduce el ID de la empresa para cargar sus almacenes.",
      },
      search: {
        placeholder: "Buscar por nombre, código o dirección",
        empty: "No se encontraron almacenes para esta búsqueda.",
      },
      companyId: {
        label: "Empresa",
        description: "Empresa para listar almacenes para",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Revisa los campos obligatorios",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para consultar la lista de almacenes",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No hay acceso a esta empresa",
        },
        conflict: { title: "Conflicto", description: "Conflicto de datos" },
        server: {
          title: "Error del servidor",
          description: "No se pudieron listar los almacenes",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        network: {
          title: "Error de red",
          description: "Revisa tu conexión e inténtalo de nuevo",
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
        title: "Almacenes cargados",
        description: "Lista de almacenes recuperados",
      },
      response: {
        id: "Almacén",
        name: "Nombre",
        code: "Código",
        address: "Dirección",
        isActive: "Activa",
        isDefault: "Predeterminado",
        createdAt: "Creado en",
      },
    },
  },

  // Warehouse get
  warehouseGet: {
    get: {
      title: "Consultar almacén",
      titleShort: "Almacén",
      description: "Recuperar detalles para un almacén específico.",
      widget: {
        companyName: "Empresa",
        stockedProducts: "Productos en stock",
        companyInventory: "Inventario de la empresa",
        missingValuation: "Falta el coste",
        details: "Datos del almacén",
        related: "Inventario",
        backToList: "Volver a los almacenes",
        back: "Atrás",
        edit: "Editar el almacén",
        viewStock: "Ver stock",
        select: "Selecciona el almacén",
      },
      warehouseId: {
        label: "Almacén",
        description: "Almacén para recuperar",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "ID de almacén no válido",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para ver los almacenes",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No hay acceso a este almacén",
        },
        conflict: { title: "Conflicto", description: "Conflicto de datos" },
        server: {
          title: "Error del servidor",
          description: "No se pudo cargar el almacén",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        network: {
          title: "Error de red",
          description: "Revisa tu conexión e inténtalo de nuevo",
        },
        notFound: {
          title: "Almacén no encontrado",
          description: "El almacén no existe",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Almacén cargado",
        description: "Datos del almacén recuperados",
      },
      response: {
        id: "Almacén",
        companyId: "Empresa",
        name: "Nombre",
        code: "Código",
        address: "Dirección",
        isActive: "Activa",
        isDefault: "Predeterminado",
        negativeStockPolicy: "Política de stock negativo",
        createdAt: "Creado en",
        updatedAt: "Actualizado en",
      },
    },
  },

  // Warehouse update
  warehouseUpdate: {
    patch: {
      title: "Actualizar Almacén",
      titleShort: "Editar almacén",
      description: "Actualizar los detalles del almacén.",
      widget: {
        backToWarehouse: "Volver al almacén",
        active: "Activa",
        inactive: "Inactivo",
      },
      warehouseId: {
        label: "Almacén",
        description: "Almacén que quieres actualizar",
      },
      name: {
        label: "Nombre del almacén",
        description: "Nombre completo del almacén",
        placeholder: "Almacén principal",
      },
      code: {
        label: "Código",
        description: "Identificador corto",
        placeholder: "WH-01",
      },
      address: {
        label: "Dirección",
        description: "Dirección física",
        placeholder: "Calle del Almacén, 123",
      },
      isActive: {
        label: "Activa",
        description: "Si este almacén está en funcionamiento",
      },
      isDefault: {
        label: "Almacén predeterminado",
        description: "Establecer como almacén predeterminado",
      },
      negativeStockPolicy: {
        label: "Política de stock negativo",
        description:
          "Comportamiento de las ventas en caja y salidas cuando el stock es insuficiente",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Revisa los campos obligatorios",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para actualizar almacenes",
        },
        forbidden: {
          title: "Admin Se requiere",
          description: "Sólo los administradores pueden actualizar almacenes",
        },
        conflict: {
          title: "Código en conflicto",
          description: "Ese código de almacén ya está tomado.",
        },
        server: {
          title: "Error del servidor",
          description: "No se pudo actualizar el almacén",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        network: {
          title: "Error de red",
          description: "Revisa tu conexión e inténtalo de nuevo",
        },
        notFound: {
          title: "Almacén no encontrado",
          description: "El almacén no existe",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Almacén actualizado",
        description: "Almacén actualizado",
      },
      response: {
        id: "Almacén",
        name: "Nombre",
        code: "Código",
        isActive: "Activa",
        isDefault: "Predeterminado",
        negativeStockPolicy: "Política de stock negativo",
      },
    },
  },

  // Stock list
  stockList: {
    get: {
      search: {
        label: "Buscar",
        description: "Producto, código de artículo, almacén o coste unitario",
        placeholder: "Producto, código de artículo, almacén o coste unitario",
      },
      status: {
        label: "Estado del stock",
        description: "Muestra solo existencias en este estado",
      },
      title: "Niveles de existencias",
      titleShort: "Niveles de existencias",
      description:
        "Consulta las existencias de un almacén y comprueba qué productos están disponibles y cuáles tienen pocas unidades.",
      widget: {
        unnamedProduct: "Nombre del producto no disponible",
        search: "Producto, código de artículo, almacén o coste unitario",
        stockStatus: "Estado del stock",
        actions: "Acciones",
        noMatches: "No hay existencias que coincidan",
        loadMore: "Mostrar más",

        back: "Atrás",
        defaultLowStockRule:
          "Stock bajo por debajo de {{threshold}} unidades disponibles",
        reorderPointRule:
          "Stock bajo con {{threshold}} unidades disponibles o menos",
        valueMissing:
          "Tienes existencias. Indica cuánto pagaste por unidad para ver su valor.",
        stockValuePrecision:
          "El valor de las existencias se calcula con la cantidad en almacén × el coste unitario sin redondear. Los costes mostrados se redondean a dos decimales.",
        lowStock: "Bajo stock",
        available: "Disponible",
        onHand: "En la mano",
        reserved: "Reservado",
        onOrder: "En orden",
        reorderPoint: "Punto de pedido",
        empty: "Todavía no hay registros de existencias.",
        emptyHint: "Recibe el stock en un almacén para ver los niveles aquí.",
        emptyIcon: "📦",
        loading: "Niveles de stock de carga...",
        filterProduct: "Filtro por producto",
        load: "Carga",
        selectWarehouse:
          "Introduce el ID del almacén para ver las existencias.",
        total: "Artículos",
        adjust: "Ajuste",
        transfer: "Traslado",
        outOfStock: "fuera de las reservas",
        belowReorderPoint: "debajo del punto de reordenamiento",
        bulletSeparator: "·",
        stockValue: "Valor de existencias",
        statusOk: "Disponible",
      },
      warehouseId: {
        label: "Almacén",
        description: "Almacén para el almacén de la consulta",
      },
      productId: {
        label: "Producto",
        description: "Filtrar a un producto específico (opcional)",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Revisa los campos obligatorios",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para ver las existencias",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No hay acceso a este almacén",
        },
        conflict: { title: "Conflicto", description: "Conflicto de datos" },
        server: {
          title: "Error del servidor",
          description: "No se pudieron cargar los niveles de stock",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        network: {
          title: "Error de red",
          description: "Revisa tu conexión e inténtalo de nuevo",
        },
        notFound: {
          title: "Almacén no encontrado",
          description: "El almacén no existe",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Stock Cargadoed",
        description: "Niveles de stock recuperados",
      },
      response: {
        sku: "SKU",
        currency: "Moneda",
        id: "Registro de stock",
        warehouseId: "Almacén",
        warehouseName: "Almacén",
        productId: "Producto ID",
        productName: "Producto",
        quantityOnHand: "Existencias en almacén",
        quantityReserved: "Reservado",
        quantityOnOrder: "En orden",
        quantityAvailable: "Disponible",
        reorderPoint: "Punto de pedido",
        reorderQuantity: "Cantidad de pedido",
        unitCost: "Costo de la Dependencia",
        isLowStock: "Stock bajo",
        updatedAt: "Actualizado en",
      },
    },
  },

  // Stock adjust
  valuation: {
    quantityOnly:
      "La cantidad se guardó. Sin precio de compra, el valor en tu contabilidad queda igual.",
    accountHelp:
      "Para tu contabilidad: ¿dónde debe anotarse la otra parte del movimiento?",
    shortfallCatchUp:
      "Ajuste de coste de unidades entregadas antes de la entrada de stock",
    booked: "Contabilizado en el libro mayor",
    notBooked: "Existencias actualizadas, sin asiento contable",
    openChart: "Abrir plan de cuentas",
    fields: {
      counterAccountId: {
        label: "Cuenta de contrapartida",
        description:
          "Cuenta que se carga o abona frente a existencias. Déjala vacía para usar la cuenta de coste de ventas.",
      },
      posted: "Contabilizado",
      journalEntryId: "Asiento contable",
      reason: "No contabilizado porque",
    },
    errors: {
      noPeriod:
        "Ningún periodo contable cubre esta fecha. Crea primero el periodo y luego registra el movimiento de stock.",
      periodClosed:
        "El periodo contable de esta fecha está cerrado. Reábrelo o elige otra fecha.",
      invalidAccount:
        "La cuenta de contrapartida no pertenece a esta empresa o no admite asientos.",
      postingFailed:
        "No se pudo contabilizar el valor de las existencias. No se guardó nada.",
      missingRate:
        "Falta el tipo de cambio para esta moneda y fecha. Añádelo e inténtalo de nuevo.",
    },
  },
  stockWrite: {
    more: "Más datos",
    onHandNow: "Existencias ahora:",
    viewStock: "Ver niveles de stock",
    again: "Registrar otra",
  },
  stockAdjust: {
    post: {
      title: "Ajustar stock",
      titleShort: "Ajustar stock",
      description: "Ajusta las existencias a la cantidad que realmente tienes.",
      widget: {
        backToStock: "Volver a la acción",
        reserved: "Reservado",
        preview: "Vista previa",
        quantityChange: "Cambio de cantidad",
        positiveHint: "Un ajuste positivo aumenta las existencias",
        negativeHint: "Un ajuste negativo reduce las existencias",
      },
      warehouseId: {
        label: "Almacén",
        description: "Almacén para ajustar el stock en",
      },
      productId: { label: "Producto", description: "Producto para ajustar" },
      quantity: {
        label: "Más o menos",
        description: "5 suma cinco, -5 quita cinco.",
        placeholder: "10",
      },
      reason: {
        label: "Razón",
        description: "Por qué se está haciendo este ajuste",
        placeholder: "Corrección de la cuenta física",
      },
      unitCost: {
        label: "Costo de la Dependencia",
        description: "Costo por unidad (opcional)",
        placeholder: "0.00",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Revisa los campos obligatorios",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para ajustar las existencias",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No hay acceso a este almacén",
        },
        conflict: {
          title: "Stock insuficiente",
          description: "No hay suficiente stock disponible para este ajuste",
        },
        server: {
          title: "Error del servidor",
          description: "No se pudo ajustar el stock",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        network: {
          title: "Error de red",
          description: "Revisa tu conexión e inténtalo de nuevo",
        },
        notFound: {
          title: "No encontrado",
          description: "Almacén o producto no encontrado",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Stock ajustado",
        description: "Ajuste de existencias registrado",
      },
      response: {
        movementId: "Movimiento ID",
        productId: "Producto ID",
        warehouseId: "Almacén",
        quantityOnHand: "Nueva mano",
        quantityAvailable: "Disponible",
      },
    },
  },

  // Stock receive
  stockReceive: {
    post: {
      title: "Recibir existencias",
      titleShort: "Recibir existencias",
      description:
        "Ha llegado mercancía. Indica cuántas unidades recibiste y cuánto costó cada una.",
      widget: {
        backToStock: "Volver a la acción",
      },
      warehouseId: {
        label: "Almacén",
        description: "Almacén que recibe el stock",
      },
      productId: { label: "Producto", description: "Producto recibido" },
      quantity: {
        label: "Cantidad",
        description: "Número de unidades recibidas",
        placeholder: "100",
      },
      unitCost: {
        label: "Costo de la Dependencia",
        description: "Coste por unidad recibida",
        placeholder: "0.00",
      },
      reference: {
        label: "Referencia",
        description: "Número de pedido o nota de entrega",
        placeholder: "PO-2024-001",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Revisa los campos obligatorios",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para registrar la entrada de mercancía",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No hay acceso a este almacén",
        },
        conflict: { title: "Conflicto", description: "Conflicto de datos" },
        server: {
          title: "Error del servidor",
          description: "No se pudo recibir el stock",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        network: {
          title: "Error de red",
          description: "Revisa tu conexión e inténtalo de nuevo",
        },
        notFound: {
          title: "No encontrado",
          description: "Almacén o producto no encontrado",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Stock Recibido",
        description: "Entrada de mercancía registrada",
      },
      response: {
        movementId: "Movimiento ID",
        productId: "Producto ID",
        warehouseId: "Almacén",
        quantityOnHand: "Nueva mano",
        unitCost: "Nuevo costo de la unidad",
      },
    },
  },

  // Stock issue
  breakage: {
    title: "Registrar rotura",
    quantity: "¿Cuántas unidades se rompieron?",
    saved: "Rotura registrada",
    result: "Se retiraron {{removed}}. Quedan {{remaining}} en el almacén.",
    quantityError:
      "Introduce una cantidad mayor que 0 que tengas en el almacén.",
  },
  stockIssue: {
    post: {
      title: "Stock de números",
      titleShort: "Stock de números",
      description:
        "Registra una salida de mercancía. El sistema comprueba que haya suficientes existencias en el almacén.",
      widget: {
        backToStock: "Volver a la acción",
      },
      warehouseId: {
        label: "Almacén",
        description: "Almacén del que sale la mercancía",
      },
      productId: {
        label: "Producto",
        description: "Producto que vas a retirar",
      },
      quantity: {
        label: "Cantidad",
        description: "Unidades que vas a retirar",
        placeholder: "10",
      },
      reference: {
        label: "Referencia",
        description: "Orden de trabajo, número de trabajo u otra referencia",
        placeholder: "WO-2024-001",
      },
      unitCost: {
        label: "Costo de la Dependencia",
        description: "Costo por unidad (promedio ponderado actual)",
        placeholder: "0.00",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Revisa los campos obligatorios",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para registrar la salida de mercancía",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No hay acceso a este almacén",
        },
        conflict: {
          title: "Stock insuficiente",
          description:
            "No hay suficientes existencias para registrar la salida",
        },
        server: {
          title: "Error del servidor",
          description: "No se pudo registrar la salida de mercancía",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        network: {
          title: "Error de red",
          description: "Revisa tu conexión e inténtalo de nuevo",
        },
        notFound: {
          title: "No encontrado",
          description: "Almacén o producto no encontrado",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Salida de mercancía registrada",
        description: "Stock retirado correctamente",
      },
      response: {
        movementId: "Movimiento ID",
        productId: "Producto ID",
        warehouseId: "Almacén",
        quantityOnHand: "Nueva mano",
        quantityAvailable: "Disponible",
      },
    },
  },

  // Transfer create
  transferCreate: {
    post: {
      title: "Crear traslado entre almacenes",
      titleShort: "Nuevo traslado",
      description:
        "Crea una solicitud de traslado entre almacenes. Se guarda como borrador.",
      widget: {
        itemsTitle: "Artículos a mover",
        pickSource: "Elige el almacén de origen para ver sus existencias.",
        noStock: "Este almacén no tiene existencias para mover.",
        available: "{{quantity}} disponibles",
        itemsRequired: "Introduce una cantidad para al menos un producto.",
        backToList: "Volver a los traslados",
        viewTransfer: "Ver traslado",
        browseWarehouses: "Ver almacenes",
      },
      companyId: {
        label: "Empresa",
        description: "Empresa a la que pertenece el traslado",
      },
      fromWarehouseId: {
        label: "Almacén de origen",
        description: "Almacén de origen",
      },
      toWarehouseId: {
        label: "Almacén de destino",
        description: "Almacén de destino",
      },
      reference: {
        label: "Referencia",
        description: "Referencia del traslado",
        placeholder: "TR-2024-001",
      },
      notes: {
        label: "Notas",
        description: "Notas internas del traslado",
        placeholder: "Reposición de temporada",
      },
      items: {
        label: "Artículos",
        description: "Productos y cantidades que quieres trasladar",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Revisa los campos obligatorios",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para crear traslados",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No hay acceso a esta empresa",
        },
        conflict: {
          invalidWarehouses:
            "Ambos almacenes deben estar activos y pertenecer a esta empresa.",
          invalidItems:
            "Cada producto una sola vez, con cantidad mayor que cero (hasta 4 decimales).",
          title: "El mismo almacén.",
          description: "Elige almacenes distintos para el origen y el destino",
        },
        server: {
          title: "Error del servidor",
          description: "No se pudo crear el traslado",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        network: {
          title: "Error de red",
          description: "Revisa tu conexión e inténtalo de nuevo",
        },
        notFound: {
          title: "No encontrado",
          description: "Almacén no encontrado",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Traslado creado",
        description: "Borrador de traslado creado",
      },
      response: {
        id: "ID del traslado",
        status: "Situación",
        reference: "Referencia",
        fromWarehouseId: "Almacén de origen",
        toWarehouseId: "Almacén de destino",
      },
    },
  },

  // Transfer list
  transferList: {
    get: {
      title: "Traslados",
      titleShort: "Traslados",
      description: "Consulta los traslados entre almacenes de una empresa.",
      widget: {
        back: "Atrás",
        newTransfer: "Nuevo traslado",
        empty: "Aún no hay traslados.",
        emptyHint: "Crea un traslado para mover mercancía entre almacenes.",
        emptyIcon: "🔄",
        loading: "Cargando traslados…",
        load: "Carga",
        selectCompany:
          "Introduce el ID de la empresa para cargar sus traslados.",
        total: "Traslados",
        view: "Vista",
        draft: "Borrador",
        inTransit: "En tránsito",
        viewTransfer: "Ver traslado",
        tabAll: "Todos",
        tabDraft: "Pendiente",
        tabInTransit: "En tránsito",
        tabReceived: "Completado",
        tabCancelled: "Cancelada",
        arrowSeparator: "→",
      },
      search: {
        placeholder: "Buscar por referencia, nombre o código de almacén",
        empty: "Ningún traslado coincide con los filtros.",
      },
      companyId: {
        label: "Empresa",
        description: "Empresa cuyos traslados quieres consultar",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Revisa los campos obligatorios",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para consultar la lista de traslados",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No hay acceso a esta empresa",
        },
        conflict: { title: "Conflicto", description: "Conflicto de datos" },
        server: {
          title: "Error del servidor",
          description: "No se pudieron listar las transferencias",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        network: {
          title: "Error de red",
          description: "Revisa tu conexión e inténtalo de nuevo",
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
        title: "Traslados cargados",
        description: "Lista de traslados disponible",
      },
      response: {
        id: "ID del traslado",
        fromWarehouseId: "ID del almacén de origen",
        fromWarehouseName: "Desde",
        toWarehouseId: "ID del almacén de destino",
        toWarehouseName: "A",
        status: "Situación",
        reference: "Referencia",
        createdAt: "Creado en",
        completedAt: "Completado en",
      },
    },
  },

  // Transfer get
  transferGet: {
    get: {
      title: "Consultar traslado",
      titleShort: "Traslado",
      description: "Consulta el traslado con todas sus líneas.",
      widget: {
        cancel: "Cancelar traslado",
        retry: "Volver a intentar",
        noItems: "Este traslado no contiene artículos.",
        noItemsHint:
          "Añade los productos que se mueven al crear el traslado. Sin artículos no se puede despachar.",
        receivedOf: "{{received}} de {{requested}} recibidos",
        newTransfer: "Nuevo traslado",
        back: "Atrás",
        dispatch: "Enviar traslado",
        receive: "Marcar como recibido",
        status: "Situación",
        select: "Selecciona el traslado",
      },
      transferId: {
        label: "Traslado",
        description: "Traslado que quieres consultar",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "ID de traslado no válido",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para ver los traslados",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No hay acceso a esta transferencia",
        },
        conflict: { title: "Conflicto", description: "Conflicto de datos" },
        server: {
          title: "Error del servidor",
          description: "No se pudo cargar la transferencia",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        network: {
          title: "Error de red",
          description: "Revisa tu conexión e inténtalo de nuevo",
        },
        notFound: {
          title: "Traslado no encontrado",
          description: "La transferencia no existe",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Traslado cargado",
        description: "Datos del traslado disponibles",
      },
      response: {
        id: "ID del traslado",
        companyId: "Empresa",
        fromWarehouseId: "Almacén de origen",
        fromWarehouseName: "Almacén de origen",
        toWarehouseId: "Almacén de destino",
        toWarehouseName: "Almacén de destino",
        status: "Situación",
        reference: "Referencia",
        notes: "Notas",
        createdAt: "Creado",
        completedAt: "Completado",
        items: "Artículos",
        itemId: "ID del artículo",
        productId: "Producto ID",
        productName: "Producto",
        quantityRequested: "Cantidad solicitada",
        quantityReceived: "Recibidos",
      },
    },
  },

  // Transfer dispatch
  transferCancel: {
    post: {
      title: "Cancelar traslado",
      titleShort: "Cancelar traslado",
      description:
        "Cancela el traslado. Si la mercancía ya salió, las existencias se devuelven al almacén de origen.",
      widget: {
        backToTransfer: "Volver al traslado",
      },
      transferId: {
        label: "Traslado",
        description: "Traslado que quieres cancelar",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Transferencia no válida",
        },
        unauthorized: {
          title: "Sesión no iniciada",
          description: "Inicia sesión para cancelar transferencias",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "Sin acceso a esta transferencia",
        },
        conflict: {
          title: "No se puede cancelar",
          description:
            "Solo se pueden cancelar borradores y transferencias en tránsito",
        },
        server: {
          title: "Error del servidor",
          description: "No se pudo cancelar la transferencia",
        },
        unknown: {
          title: "Error desconocido",
          description: "Se produjo un error inesperado",
        },
        network: {
          title: "Error de red",
          description: "Revisa tu conexión e inténtalo de nuevo",
        },
        notFound: {
          title: "Traslado no encontrado",
          description: "Esta transferencia no existe",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Traslado cancelado",
        description: "Ya no queda mercancía en tránsito de este traslado.",
      },
      response: {
        id: "Traslado",
        status: "Estado",
      },
    },
  },
  transferDispatch: {
    post: {
      title: "Enviar traslado",
      titleShort: "Enviar",
      description:
        "Marca el traslado como en tránsito y descuenta la mercancía de las existencias del almacén de origen.",
      widget: {
        backToTransfer: "Volver al traslado",
      },
      transferId: {
        label: "Traslado",
        description: "Traslado que quieres enviar",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "ID de traslado no válido",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para enviar traslados",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No hay acceso a esta transferencia",
        },
        conflict: {
          insufficientStock:
            "No hay stock suficiente en el almacén de origen para todos los artículos.",
          title: "No es un borrador",
          description: "Solo puedes enviar traslados en borrador",
        },
        server: {
          title: "Error del servidor",
          description: "No se pudo enviar el traslado",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        network: {
          title: "Error de red",
          description: "Revisa tu conexión e inténtalo de nuevo",
        },
        notFound: {
          title: "Traslado no encontrado",
          description: "La transferencia no existe",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Traslado enviado",
        description: "El traslado está en tránsito",
      },
      response: {
        id: "ID del traslado",
        status: "Situación",
      },
    },
  },

  // Transfer receive
  transferReceive: {
    post: {
      title: "Recibir traslado",
      titleShort: "Recibir traslado",
      description:
        "Marca el traslado como recibido. El sistema registra los movimientos de mercancía y actualiza las existencias en ambos almacenes.",
      widget: {
        backToTransfer: "Volver al traslado",
      },
      transferId: {
        label: "Traslado",
        description: "Traslado que quieres recibir",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "ID de traslado no válido",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para recibir traslados",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "No hay acceso a esta transferencia",
        },
        conflict: {
          title: "No en tránsito",
          description: "Sólo se pueden recibir transferencias en tránsito",
        },
        server: {
          title: "Error del servidor",
          description: "No se pudo registrar la llegada del traslado",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        network: {
          title: "Error de red",
          description: "Revisa tu conexión e inténtalo de nuevo",
        },
        notFound: {
          title: "Traslado no encontrado",
          description: "La transferencia no existe",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Traslado recibido",
        description: "Movimientos de existencias registrados",
      },
      response: {
        id: "ID del traslado",
        status: "Situación",
        completedAt: "Completado en",
      },
    },
  },

  // Inventory Dashboard
  company: {
    label: "Empresa",
    description:
      "Empresa para mostrar estadísticas de inventario para (opcional)",
  },
};
