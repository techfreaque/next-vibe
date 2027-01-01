import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    collectionSummary: "Abonos de esta lista",
  },
  category: "Abonos de proveedores",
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
      bill: "Aplicado a una factura de proveedor",
      refund: "Devolución",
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
      "Solo puedes abonar facturas de proveedor aprobadas o pagadas de esta empresa.",
    billLineMismatch:
      "La línea no figura en la factura de proveedor seleccionada.",
    billLimit: "Así se abonaría más que el total de la factura.",
    lineLimit:
      "Se abonaría más de lo que queda en la línea de la factura (cantidad o importe).",
    unitPriceTooHigh:
      "El precio unitario abonado no puede superar al de la factura.",
    invalidLine:
      "Cada línea necesita una descripción, una cantidad mayor que 0, un precio de 0 o más y un tipo impositivo entre 0 y 100 %.",
    accountRequired:
      "Si una línea del abono no corresponde a una línea de factura, elige una cuenta de gastos, existencias o mercancía recibida.",
    invalidAccount:
      "Usa una cuenta activa de gasto, existencias, gastos anticipados, inmovilizado o mercancía recibida de esta empresa.",
    invalidProduct: "Este producto no está en el catálogo de esta empresa.",
    lineNotFound: "Esta línea no está en la nota de crédito.",
    originalPosting:
      "No se ha podido leer el asiento contable de la factura de proveedor. Revísalo antes de continuar.",
    missingRate:
      "Añade el tipo de cambio de esta moneda para la fecha de emisión.",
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
      "Anula primero los reembolsos y los importes aplicados a facturas de este abono.",
    alreadyReversed: "Ya se ha anulado este movimiento del abono.",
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
      label: "Factura de proveedor original",
      description:
        "El abono corrige esta factura de proveedor y toma de ella las líneas.",
      placeholder: "Elige la factura de proveedor",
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
      description: "El NIF-IVA del proveedor, si figura en el abono.",
      placeholder: "ESB12345678",
    },
    creditNoteNumber: {
      label: "Número de la nota",
      description: "El número que le dio el proveedor.",
      placeholder: "NC-2026-014",
    },
    issueDate: {
      label: "Fecha de emisión",
      description: "Fecha de emisión del abono y del asiento contable.",
    },
    currency: {
      label: "Divisa",
      description: "La divisa de la nota de crédito.",
      placeholder: "EUR",
    },
    reason: {
      label: "Motivo",
      description:
        "Motivo del abono del proveedor, por ejemplo una devolución, una rebaja de precio o un descuento por volumen.",
      placeholder: "2 sillas devueltas por llegar dañadas",
    },
    lines: {
      label: "Líneas",
      description:
        "Indica las líneas que abona el proveedor. Si has elegido una factura y no indicas líneas, se abona todo el importe que aún admite abono.",
    },
    originalBillLineId: {
      label: "Línea de factura",
      description:
        "Línea de la factura de proveedor a la que corresponde este abono.",
    },
    description: {
      label: "Descripción",
      description: "Lo que se abona.",
      placeholder: "Descuento por volumen del cuarto trimestre",
    },
    accountId: {
      label: "Cuenta",
      description:
        "Cuenta contable del abono. Si dejas el campo vacío en una línea vinculada, se usa la cuenta de la factura.",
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
        "Precio neto por unidad. Si dejas el campo vacío en una línea vinculada, se usa el precio de la factura.",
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
      label: "Factura de proveedor",
      description:
        "Factura pendiente de pago del mismo proveedor y en la misma moneda.",
      placeholder: "Elige la factura de proveedor",
    },
    amount: {
      label: "Importe",
      description: "Importe en la divisa de la nota de crédito.",
    },
    accountNodeId: {
      label: "¿Dónde recibiste el reembolso?",
      description:
        "Elige tu cuenta bancaria o la caja. Si dejas el campo vacío, se usa la cuenta bancaria principal.",
      placeholder: "Elige una cuenta",
    },
    refundDate: {
      label: "Fecha del reembolso",
      description: "Fecha en la que recibiste el reembolso.",
    },
    allocationId: {
      label: "Movimiento del abono",
      description:
        "Importe aplicado a una factura o reembolso que quieres anular.",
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
      label: "Con saldo disponible",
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
    remaining: "Saldo a favor con el proveedor",
    allocated: "Descontado de facturas",
    reason: "Motivo",
    originalBillOpen: "Pendiente en esta factura",
    openAfterPosting: "Pendiente después de contabilizar",
    originalBillNumber: "Factura de proveedor original",
    journalEntryNumber: "Asiento contable",
    canWrite: "Editable",
    count: "Notas de crédito",
    postedAt: "Contabilizada",
    voidedAt: "Anulada",
    allocationKind: "Tipo",
    billNumber: "Factura de proveedor",
    amount: "Importe",
    allocatedAt: "Fecha",
    reversedAt: "Deshecha",
    billOpenAmount: "Pendiente de pago",
  },
  create: {
    title: "Registrar abono de proveedor",
    titleShort: "Nueva nota de crédito",
    description:
      "Registra un abono del proveedor vinculado a una factura o un abono independiente, por ejemplo un descuento por volumen.",
    success: {
      title: "Nota de crédito guardada como borrador",
      description: "Revisa las líneas y contabilízala.",
    },
    widget: {
      fromBill: "Desde una factura de proveedor",
      free: "Conceptos adicionales",
      billLines: "Líneas de la factura",
      creditQuantity: "Cantidad abonada",
      quantityLimit:
        "Introduce {{quantity}} o menos, según la cantidad de la factura.",
      left: "Pendiente",
      addLine: "Añadir línea",
      removeLine: "Quitar",
      needsAmount: "Escribe primero el importe.",
      submit: "Guardar borrador",
      openNote: "Abrir nota de crédito",
      back: "Volver",
      emptyLinesHint: "Indica cuántas unidades abona el proveedor.",
      amountQuestion: "¿Cuánto te abona el proveedor?",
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
      "Contabiliza el abono para reducir la deuda con el proveedor y ajustar el gasto y el IVA soportado.",
    success: {
      title: "Nota de crédito contabilizada",
      description: "La nota de abono ya está contabilizada.",
    },
    widget: {
      consequence:
        "Al contabilizarlo, el abono se descuenta del saldo pendiente de la factura vinculada. Si queda saldo a favor, puedes registrar una devolución o usarlo en otra factura pendiente.",
      paidConsequence:
        "Esta factura está saldada. Tras contabilizar el abono, puedes registrar la devolución o usarlo en otra factura pendiente.",
      stockHint:
        "Una nota de crédito no cambia las existencias. Registra la mercancía devuelta como movimiento de almacén.",
      submit: "Contabilizar",
    },
  },
  allocate: {
    title: "Aplicar el abono a una factura",
    titleShort: "Aplicar a factura",
    description:
      "Aplica el saldo disponible a una factura pendiente de pago del mismo proveedor.",
    success: {
      title: "Abono aplicado a la factura",
      description: "Se ha reducido el importe pendiente de pago.",
    },
    widget: {
      consequence:
        "El importe pendiente de pago se reduce en la cantidad aplicada. Cuando el saldo llegue a cero, la factura figurará como pagada.",
      submit: "Aplicar",
    },
  },
  refund: {
    title: "Registrar reembolso del proveedor",
    titleShort: "Reembolso",
    description: "El proveedor te ha devuelto el saldo pendiente.",
    success: {
      title: "Reembolso contabilizado",
      description: "La devolución se ha registrado en la cuenta que elegiste.",
    },
    widget: {
      reference: "Referencia del extracto bancario (opcional)",
      amountLimit: "Introduce como máximo {{amount}}.",
      account: "¿Dónde recibiste el dinero?",
      chooseAccount: "Elige la cuenta bancaria o la caja",
      consequence:
        "La devolución reduce en la misma cuantía el saldo a tu favor con este proveedor.",
      submit: "Contabilizar reembolso",
    },
  },
  void: {
    title: "Anular nota de crédito",
    titleShort: "Anular",
    description:
      "Si la nota ya está contabilizada, al anularla se registra un asiento de anulación.",
    success: {
      title: "Nota de crédito anulada",
      description: "El asiento se ha revertido.",
    },
    widget: {
      consequence:
        "La anulación revierte el asiento del abono. Antes de anularlo, deshaz los importes aplicados a facturas y los reembolsos.",
      submit: "Anular",
    },
  },
  allocationReverse: {
    title: "Anular un movimiento del abono",
    titleShort: "Deshacer",
    description:
      "Anula el importe aplicado a una factura o un reembolso para volver a disponer del saldo.",
    success: {
      title: "Movimiento anulado",
      description: "El saldo vuelve a estar disponible.",
    },
    widget: {
      consequence:
        "Si el abono se aplicó a una factura, el importe vuelve a quedar pendiente de pago. Si fue un reembolso, se revierte el asiento de la cuenta bancaria.",
      submit: "Deshacer",
    },
  },
  get: {
    title: "Nota de crédito de proveedor",
    titleShort: "Nota de crédito",
    description:
      "Consulta las líneas del abono, los importes aplicados y los asientos contables.",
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
      void: "Anular",
      reverse: "Deshacer",
      supplierAction: "¿Qué hizo el proveedor?",
      billSettled:
        "Esta factura ya está pagada. Si te han devuelto el dinero, registra aquí el reembolso.",
      moneyReturned: "Registrar devolución",
      creditApplied: "Descontó el abono de una factura",
      openBill: "Abrir factura de proveedor",
      viewCost: "Ver el coste real de la factura",
      openJournal: "Abrir asiento contable",
      supplier: "Proveedor",
      document: "Nota de crédito",
      tabLines: "Líneas",
      tabAllocations: "Importes aplicados",
      noLines: "Todavía no hay líneas.",
      noAllocations: "Todavía sin aplicar.",
      colDescription: "Descripción",
      colQuantity: "Cant.",
      colPrice: "Precio unitario",
      colTax: "IVA",
      colTotal: "Total",
      actualCost: "Coste real de la factura",
      returned:
        "Has recibido {{amount}} de vuelta. Te quedan {{remaining}} de saldo.",
      accountFromBill: "Misma categoría de gasto que en la factura",
      noValue: "-",
      stockHint: "Una nota de crédito no cambia las existencias.",
    },
  },
  list: {
    title: "Notas de crédito de proveedores",
    titleShort: "Notas de crédito",
    description:
      "Consulta cuánto has aplicado de los abonos de tus proveedores y qué saldo te queda disponible.",
    success: {
      title: "Notas de crédito cargadas",
      description: "La lista se ha cargado.",
    },
    widget: {
      create: "Nueva nota de crédito",
      empty: "Todavía no hay notas de crédito de proveedores.",
      presetOpen: "Con saldo disponible",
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
