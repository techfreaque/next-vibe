import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    method: {
      value: "Por valor",
      quantity: "Por cantidad",
      weight: "Por peso",
    },
  },
  tags: {
    inventory: "inventario",
    landedCost: "gastos en destino",
  },
  list: {
    page: "Página",
    pageSize: "Registros por página",
    search: "Buscar por referencia o proveedor",
    eligibleLots: "Lotes a los que se pueden imputar gastos",
    title: "Gastos en destino",
    titleShort: "Gastos en destino",
    description:
      "Flete, aranceles y otros gastos de compra que se suman a la mercancía recibida. Las unidades en stock suben de coste unitario y las ya vendidas pasan al coste de ventas.",
    success: "Gastos en destino cargados",
    add: "Añadir flete o aranceles",
    addCost: "Añadir gasto",
    empty: "Aún no hay gastos en destino",
    emptyMessage:
      "Asigna una factura de flete o de aduana a una entrega y conocerás el coste real de tu stock.",
    booked: "Contabilizado",
    notBooked: "Sin contabilizar",
  },
  allocate: {
    openAllocation: "Abrir el reparto",
    retry: "Volver a intentar",
    noMatchingLots: "Ningún lote coincide con la búsqueda.",
    title: "Sumar flete o aranceles al stock",
    titleShort: "Añadir gasto en destino",
    description:
      "El transporte, la aduana o la manipulación encarecen su mercancía. Elija a qué artículos corresponden.",
    success: "Gasto en destino guardado",
    done: "{{reference}} sumado al stock",
    previewTitle: "Aún sin contabilizar. Revise el reparto.",
    summary:
      "{{inventory}} al stock disponible, {{cogs}} al coste de ventas, con cargo a {{account}}.",
    sourceSection: "Gasto",
    lotsSection: "Mercancía",
    bookingSection: "Cuenta, fecha y nota",
    defaultReference: "Gasto en destino",
    journalDescription: "Gasto en destino {{reference}}",
    cogsDescription:
      "Gasto en destino {{reference}} sobre mercancía ya vendida",
    skip: {
      noPeriods:
        "Sin contabilizar: esta empresa no usa periodos contables. Se han subido los costes unitarios.",
    },
    errors: {
      billNotFound: "Esta factura de proveedor no existe en la empresa.",
      billNotBooked:
        "Solo se pueden sumar al stock facturas recibidas, aprobadas o pagadas. Registra primero la factura.",
      billFullyAllocated:
        "El importe neto de esta factura ya está sumado por completo al stock.",
      amountRequired:
        "Indica el importe o elige la factura de flete o de aduana.",
      overBill:
        "El importe supera lo que queda de la factura: {{remaining}} {{currency}}.",
      badLots:
        "No se pudieron leer los lotes. Un lote por línea, con peso opcional: LOT-001 = 120.",
      noLots:
        "No se encontraron lotes. Indica la referencia de recepción o los números de lote.",
      lotNotFound: "El lote {{lot}} no existe en esta empresa.",
      lotAmbiguous:
        "El número de lote {{lot}} aparece más de una vez. Usa el ID del lote.",
      weightMissing: "Falta el peso del lote {{lot}}.",
      noLotValue:
        "El lote {{lot}} no tiene coste en la moneda de la empresa. Reparte por cantidad o por peso.",
      zeroBasis: "Todos los lotes tienen valor, cantidad o peso cero.",
      badAccount: "Esta cuenta no admite apuntes en esta empresa.",
      accountRequired:
        "Elige la cuenta donde se contabilizó el flete o el arancel. La factura no tiene una línea de gasto contabilizada de la que tomarla.",
      periodClosed:
        "El periodo contable de esta fecha está cerrado. Elige una fecha de un periodo abierto.",
      noPeriod: "Ningún periodo contable cubre esta fecha. Abre uno primero.",
      missingAccounts:
        "Crea primero en el plan de cuentas una cuenta de existencias y una de coste de ventas.",
      postingFailed: "No se pudo contabilizar el asiento.",
    },
    action: "Sumar al valor del stock",
    lotsQuestion: "¿A qué mercancía corresponde el coste?",
    lotsSearch: "Producto, lote o entrega",
    noLotsYet:
      "Aún no hay mercancía recibida por lotes. Registre primero la entrada con número de lote.",
    lotLine:
      "{{lot}}, recibido {{date}}, quedan {{left}} de {{received}}, {{value}}",
    weight: "Peso de {{lot}}",
  },
  fields: {
    companyId: "Empresa",
    currency: "Moneda",
    allocations: "Gastos sumados",
    lots: "Lotes",
    billId: "Factura de flete o aduana",
    billIdHint:
      "La factura de la que sale el gasto. Si no indicas importe, se usa su importe neto.",
    amount: "Importe",
    amountHint: "Importe neto en la moneda de la empresa, sin IVA.",
    method: "Repartir por",
    methodHint: "Por valor de compra, por unidades o por el peso que indique.",
    receipt: "O una entrega completa",
    receiptHint:
      "El número de la entrada de mercancía. Todos sus artículos reciben una parte.",
    lotsInput: "Lotes",
    lotsInputHint:
      "Números o ID de lote, uno por línea. Para repartir por peso añade el peso: LOT-001 = 120",
    lotsPlaceholder: "LOT-2026-001 = 120\nLOT-2026-002 = 80",
    counterAccountId: "Gasto contabilizado en",
    counterAccountIdHint:
      "Dónde está ahora el flete o el arancel. Si lo dejas vacío, se usa la cuenta de gasto de la factura.",
    reference: "Referencia",
    referenceHint:
      "Aparece en el asiento. Si lo dejas vacío, se usa el número de factura.",
    date: "Fecha contable",
    dateHint: "Vacío significa hoy.",
    datePlaceholder: "2026-12-31",
    note: "Nota",
    preview: "Solo vista previa",
    previewHint:
      "Muestra el reparto sin contabilizar. Desactívalo para contabilizar.",
    inventoryAmount: "Al stock",
    cogsAmount: "Al coste de ventas",
    journalEntry: "Asiento",
    skipReason: "Sin contabilizar porque",
    supplier: "Proveedor",
    lotCount: "Lotes",
    lotNumber: "Lote",
    product: "Producto",
    warehouse: "Almacén",
    receivedAt: "Recibido",
    onHand: "En stock / recibido",
    unitCost: "Coste unitario",
    landedSoFar: "Sumado hasta ahora",
    basis: "Base",
    unitCostChange: "Coste unitario antes → después",
  },
  errors: {
    validation: {
      title: "Revisa los datos",
      description: "Faltan campos o hay alguno no válido.",
    },
    network: {
      title: "Error de red",
      description: "No se pudo conectar con el servidor. Inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Inicia sesión",
      description: "Inicia sesión para continuar.",
    },
    forbidden: {
      title: "Sin acceso",
      description:
        "Para contabilizar gastos en destino necesitas permisos de contable, administrador o propietario en esta empresa.",
    },
    notFound: {
      title: "No encontrado",
      description: "Esta empresa o este lote no existe.",
    },
    server: {
      title: "Algo ha fallado",
      description: "No se ha guardado nada. Inténtalo de nuevo.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Ha pasado algo inesperado. Inténtalo de nuevo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes cambios que aún no se han guardado.",
    },
    conflict: {
      title: "Ahora no es posible",
      description:
        "El periodo está cerrado o los datos han cambiado. Recarga e inténtalo de nuevo.",
    },
  },
};
