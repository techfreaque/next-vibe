import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Notas de crédito de proveedores",
  tags: {
    vendorCredit: "Abonos de proveedores",
    ap: "Proveedores",
  },
  enums: {
    status: {
      draft: "Borrador",
      posted: "Contabilizada",
      voided: "Anulada",
    },
    allocationKind: {
      bill: "Aplicada a factura",
      refund: "Reembolso",
    },
  },
  errors: {
    validation: {
      title: "Revisa la nota de crédito",
      description: "Faltan datos o hay valores fuera de rango.",
    },
    network: {
      title: "Sin conexión",
      description: "Comprueba tu conexión y vuelve a intentarlo.",
    },
    unauthorized: {
      title: "Inicia sesión",
      description: "Inicia sesión para gestionar los abonos de proveedores.",
    },
    forbidden: {
      title: "Sin acceso",
      description: "Tu rol en esta empresa no permite esta acción.",
    },
    notFound: {
      title: "Nota de crédito no encontrada",
      description: "La nota de crédito no existe o pertenece a otra empresa.",
    },
    server: {
      title: "Error del servidor",
      description:
        "No se pudo guardar la nota de crédito. Vuelve a intentarlo.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Algo ha fallado. Vuelve a intentarlo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarda o descarta primero tus cambios.",
    },
    conflict: {
      title: "No es posible en este estado",
      description:
        "La nota de crédito ha cambiado. Recárgala y vuelve a intentarlo.",
    },
    notDraft: "Solo se pueden editar notas de crédito en borrador.",
    notPosted: "Contabiliza primero la nota de crédito.",
    noLines: "Añade al menos una línea con un importe mayor que 0.",
    supplierRequired: "Elige un proveedor o escribe su nombre.",
    vendorNotFound: "Este proveedor no pertenece a la empresa.",
    billNotCreditable:
      "Solo se pueden abonar facturas de compra aprobadas o pagadas de esta empresa.",
    billLineMismatch: "Esta línea no está en la factura abonada.",
    lineLimit:
      "Se abonaría más de lo que queda en la línea de la factura (cantidad o importe).",
    unitPriceTooHigh:
      "El precio unitario abonado no puede superar al de la factura.",
    invalidLine:
      "Cada línea necesita una descripción, una cantidad mayor que 0, un precio de 0 o más y un tipo impositivo entre 0 y 100 %.",
    accountRequired:
      "Las líneas sin línea de factura necesitan una cuenta de gasto, de existencias o de mercancía recibida.",
    invalidAccount:
      "Usa una cuenta activa de gasto, existencias, gastos anticipados, inmovilizado o mercancía recibida de esta empresa.",
    invalidProduct: "Este producto no está en el catálogo de esta empresa.",
    lineNotFound: "Esta línea no está en la nota de crédito.",
    originalPosting:
      "No se pudo leer el asiento de la factura abonada. Revisa el asiento contable de la factura.",
    missingRate:
      "No hay tipo de cambio para esta divisa en la fecha de emisión. Añade primero el tipo.",
    posting:
      "No se pudo contabilizar la nota de crédito. Comprueba que el periodo contable está abierto y que las cuentas existen.",
    billNotOpen: "A esta factura no le queda nada pendiente.",
    vendorMismatch: "La factura es de otro proveedor.",
    currencyMismatch: "La factura está en otra divisa.",
    amountTooHigh:
      "El importe supera lo que queda en la nota de crédito o en la factura.",
    amountInvalid:
      "Introduce un importe mayor que 0 con 2 decimales como máximo.",
    refundAccount:
      "Elige una cuenta bancaria o de caja activa de esta empresa.",
    liveAllocations:
      "Deshaz primero las aplicaciones y reembolsos de esta nota de crédito.",
    alreadyReversed: "Esta aplicación ya se deshizo.",
    voidClosedPeriod:
      "El abono está contabilizado en un periodo cerrado y no se puede anular. Registra la corrección como nueva factura o abono del proveedor en el periodo actual.",
    noPeriod: "No hay ningún periodo contable abierto para esta fecha.",
    alreadyVoided: "Esta nota de crédito ya está anulada.",
  },
  fields: {
    companyId: {
      label: "Empresa",
      description: "La empresa que recibió la nota de crédito.",
      placeholder: "Elige una empresa",
    },
    creditNoteId: {
      label: "Nota de crédito",
      description: "La nota de crédito del proveedor.",
      placeholder: "Elige una nota de crédito",
    },
    originalBillId: {
      label: "Factura abonada",
      description:
        "La factura del proveedor que corrige esta nota de crédito. Las líneas se toman de ella.",
      placeholder: "Elige la factura",
    },
    vendorId: {
      label: "Proveedor",
      description: "El proveedor que emitió la nota de crédito.",
      placeholder: "Elige un proveedor",
    },
    supplierName: {
      label: "Nombre del proveedor",
      description: "Tal como figura en la nota de crédito.",
      placeholder: "Proveedor S.L.",
    },
    supplierVatNumber: {
      label: "NIF-IVA del proveedor",
      description: "El número de IVA del proveedor, si figura.",
      placeholder: "ESB12345678",
    },
    creditNoteNumber: {
      label: "Número de la nota",
      description: "El número que le dio el proveedor.",
      placeholder: "NC-2026-014",
    },
    issueDate: {
      label: "Fecha de emisión",
      description: "La fecha de la nota de crédito. El asiento usa esta fecha.",
    },
    currency: {
      label: "Divisa",
      description: "La divisa de la nota de crédito.",
      placeholder: "EUR",
    },
    reason: {
      label: "Motivo",
      description:
        "Por qué te abona el proveedor: devolución, rebaja de precio, rappel.",
      placeholder: "2 sillas devueltas por llegar dañadas",
    },
    lines: {
      label: "Líneas",
      description:
        "Lo que se abona. Con una factura, déjalo vacío para abonar todo lo que siga pendiente en ella.",
    },
    originalBillLineId: {
      label: "Línea de factura",
      description: "La línea de factura que abona esta línea.",
    },
    description: {
      label: "Descripción",
      description: "Lo que se abona.",
      placeholder: "Rappel T4",
    },
    accountId: {
      label: "Cuenta",
      description:
        "La cuenta que se abona. Vacía en una línea de factura: la cuenta que usó la factura.",
      placeholder: "Elige una cuenta",
    },
    productId: {
      label: "Producto",
      description: "El producto, si lo hay.",
    },
    quantity: {
      label: "Cantidad",
      description: "Cuántas unidades se abonan.",
    },
    unitPrice: {
      label: "Precio unitario (neto)",
      description:
        "Precio neto por unidad. Vacío en una línea de factura: el precio de la factura.",
    },
    taxRate: {
      label: "Tipo de IVA",
      description: "En forma decimal, 0,21 para 21 %.",
    },
    lineId: {
      label: "Línea",
      description: "La línea de la nota de crédito que se elimina.",
    },
    billId: {
      label: "Factura",
      description:
        "Una factura pendiente del mismo proveedor y en la misma divisa.",
      placeholder: "Elige la factura",
    },
    amount: {
      label: "Importe",
      description: "Importe en la divisa de la nota de crédito.",
    },
    accountNodeId: {
      label: "Cuenta bancaria",
      description:
        "Dónde llegó el reembolso. Vacía: la cuenta bancaria principal.",
      placeholder: "Elige una cuenta bancaria",
    },
    refundDate: {
      label: "Fecha del reembolso",
      description: "Cuándo llegó el dinero.",
    },
    allocationId: {
      label: "Aplicación",
      description: "La aplicación o el reembolso que se deshace.",
    },
    search: {
      label: "Buscar",
      description: "Número de la nota, proveedor o motivo.",
      placeholder: "Buscar notas de crédito",
    },
    status: {
      label: "Estado",
      description: "Filtrar por estado.",
      placeholder: "Todos los estados",
    },
    openOnly: {
      label: "Con saldo pendiente",
      description:
        "Solo notas de crédito contabilizadas con saldo por aplicar.",
    },
    page: {
      label: "Página",
      description: "Número de página.",
    },
    pageSize: {
      label: "Por página",
      description: "Notas de crédito por página.",
    },
  },
  response: {
    id: "ID",
    creditNoteNumber: "Número",
    supplierName: "Proveedor",
    supplierVatNumber: "NIF-IVA",
    issueDate: "Fecha",
    currency: "Divisa",
    status: "Estado",
    subtotal: "Base imponible",
    taxAmount: "IVA",
    total: "Total",
    remaining: "Pendiente",
    allocated: "Aplicado",
    reason: "Motivo",
    originalBillNumber: "Factura abonada",
    journalEntryNumber: "Asiento",
    canWrite: "Editable",
    count: "Notas de crédito",
    postedAt: "Contabilizada",
    voidedAt: "Anulada",
    allocationKind: "Tipo",
    billNumber: "Factura",
    amount: "Importe",
    allocatedAt: "Fecha",
    reversedAt: "Deshecha",
    billOpenAmount: "Pendiente en factura",
  },
  create: {
    title: "Nueva nota de crédito de proveedor",
    titleShort: "Nueva nota de crédito",
    description:
      "Registra un abono de un proveedor: a partir de una factura o como rappel libre.",
    success: {
      title: "Nota de crédito guardada como borrador",
      description: "Revisa las líneas y contabilízala.",
    },
    widget: {
      fromBill: "A partir de una factura",
      free: "Abono libre (rappel, rebaja de precio)",
      billLines: "Líneas de la factura",
      creditQuantity: "Cantidad abonada",
      left: "Pendiente",
      addLine: "Añadir línea",
      removeLine: "Quitar",
      submit: "Guardar borrador",
      openNote: "Abrir nota de crédito",
      back: "Volver",
      emptyLinesHint:
        "Indica cuántas unidades abona el proveedor. Si dejas los campos vacíos, se abona todo el importe pendiente.",
      more: "Moneda y NIF-IVA",
      otherRate: "Otro tipo",
    },
  },
  update: {
    title: "Editar nota de crédito",
    titleShort: "Editar",
    description:
      "Cambia el número, la fecha, el NIF-IVA o el motivo de un borrador.",
    success: {
      title: "Nota de crédito actualizada",
      description: "El borrador se ha guardado.",
    },
    widget: {
      submit: "Guardar",
    },
  },
  lineAdd: {
    title: "Añadir línea a la nota de crédito",
    titleShort: "Añadir línea",
    description:
      "Añade una línea a una nota de crédito de proveedor en borrador.",
    success: {
      title: "Línea añadida",
      description: "Los totales se han actualizado.",
    },
    widget: {
      submit: "Añadir línea",
    },
  },
  lineRemove: {
    title: "Quitar línea de la nota de crédito",
    titleShort: "Quitar línea",
    description:
      "Quita una línea de una nota de crédito de proveedor en borrador.",
    success: {
      title: "Línea quitada",
      description: "Los totales se han actualizado.",
    },
    widget: {
      consequence: "La línea se borra del borrador.",
      submit: "Quitar línea",
    },
  },
  post: {
    title: "Contabilizar nota de crédito",
    titleShort: "Contabilizar",
    description:
      "Contabiliza la nota de crédito: la deuda con proveedores baja y se revierten el gasto y el IVA soportado.",
    success: {
      title: "Nota de crédito contabilizada",
      description:
        "La deuda con proveedores ha bajado. El saldo pendiente se ha aplicado a la factura.",
    },
    widget: {
      consequence:
        "El importe que debes al proveedor baja. El gasto y el IVA soportado se reducen por el mismo importe. Si la factura sigue pendiente, el abono se aplica de inmediato.",
      stockHint:
        "Una nota de crédito no cambia las existencias. Registra la mercancía devuelta como movimiento de almacén.",
      submit: "Contabilizar",
    },
  },
  allocate: {
    title: "Aplicar el abono a una factura",
    titleShort: "Aplicar a factura",
    description:
      "Aplica el saldo pendiente a una factura abierta del mismo proveedor.",
    success: {
      title: "Abono aplicado a la factura",
      description: "El pendiente de la factura ha bajado.",
    },
    widget: {
      consequence:
        "El importe pendiente de la factura baja en esta cantidad. Cuando no quede nada pendiente, cuenta como pagada.",
      submit: "Aplicar",
    },
  },
  refund: {
    title: "Registrar reembolso del proveedor",
    titleShort: "Reembolso",
    description: "El proveedor te ha devuelto el saldo pendiente.",
    success: {
      title: "Reembolso contabilizado",
      description:
        "El importe figura en la cuenta bancaria de tu contabilidad.",
    },
    widget: {
      consequence:
        "El dinero se suma a la cuenta bancaria y el saldo a favor con el proveedor baja en el mismo importe.",
      submit: "Contabilizar reembolso",
    },
  },
  void: {
    title: "Anular nota de crédito",
    titleShort: "Anular",
    description:
      "Anula una nota de crédito. Si ya está contabilizada, recibe un asiento de anulación.",
    success: {
      title: "Nota de crédito anulada",
      description: "El asiento se ha revertido.",
    },
    widget: {
      consequence:
        "El abono deja de contar y se deshace lo que contabilizó. Antes, deshaga su uso en facturas y los reembolsos.",
      submit: "Anular",
    },
  },
  allocationReverse: {
    title: "Deshacer el uso de este abono",
    titleShort: "Deshacer",
    description:
      "Deshaz la aplicación a una factura o un reembolso para que el saldo vuelva a estar libre.",
    success: {
      title: "Uso deshecho",
      description: "El saldo vuelve a estar disponible.",
    },
    widget: {
      consequence:
        "Si el abono se usó en una factura, esta vuelve a quedar pendiente. Si fue un reembolso, se deshace el apunte en la cuenta bancaria.",
      submit: "Deshacer",
    },
  },
  get: {
    title: "Nota de crédito de proveedor",
    titleShort: "Nota de crédito",
    description:
      "Una nota de crédito de proveedor con sus líneas, aplicaciones y asientos.",
    success: {
      title: "Nota de crédito cargada",
      description: "La nota de crédito se ha cargado.",
    },
    widget: {
      select: "Abrir",
      back: "Volver",
      post: "Contabilizar",
      edit: "Editar",
      addLine: "Añadir línea",
      removeLine: "Quitar",
      allocate: "Aplicar a factura",
      refund: "Reembolso",
      void: "Anular",
      reverse: "Deshacer",
      openBill: "Abrir factura",
      openJournal: "Abrir asiento",
      supplier: "Proveedor",
      document: "Nota de crédito",
      tabLines: "Líneas",
      tabAllocations: "Usado en",
      noLines: "Todavía no hay líneas.",
      noAllocations: "Todavía sin aplicar.",
      colDescription: "Descripción",
      colQuantity: "Cant.",
      colPrice: "Precio unitario",
      colTax: "IVA",
      colTotal: "Total",
      accountFromBill: "Cuenta de la factura",
      noValue: "-",
      stockHint: "Una nota de crédito no cambia las existencias.",
    },
  },
  list: {
    title: "Notas de crédito de proveedores",
    titleShort: "Notas de crédito",
    description:
      "Los abonos de tus proveedores: lo aplicado y lo que queda pendiente.",
    success: {
      title: "Notas de crédito cargadas",
      description: "La lista se ha cargado.",
    },
    widget: {
      create: "Nueva nota de crédito",
      empty: "Todavía no hay notas de crédito de proveedores.",
      presetOpen: "Con saldo pendiente",
      presetDrafts: "Borradores",
      noMatch: "No hay abonos con este estado.",
    },
  },
  bill: {
    credited: "Abonado",
    creditNotes: "Notas de crédito",
    createCreditNote: "Crear nota de crédito",
  },
};
