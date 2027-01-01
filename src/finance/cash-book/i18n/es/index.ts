import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Libro de caja",
  description: "El efectivo en caja, con cada entrada y salida.",
  company: "Empresa",
  desk: "Nombre corto de la caja",
  deskHelp:
    "Usa hasta 24 letras, dígitos o guiones. Cada caja tiene su propia serie por moneda.",
  desks: "Cajas",
  currency: "Moneda de la caja",
  account: "Código de cuenta contable",
  cashAccount: "Cuenta de caja",
  counterAccount: "Contabilizar en",
  openedOn: "Fecha de apertura",
  openingAmount: "Saldo inicial",
  balance: "Efectivo disponible",
  balanceAfter: "Saldo tras el asiento",
  vouchers: "Comprobantes",
  voucher: "Comprobante de caja",
  page: "Página",
  previous: "Página anterior",
  next: "Página siguiente",
  number: "Número de comprobante",
  date: "Fecha",
  recordedAt: "Registro (UTC)",
  amount: "Importe",
  reason: "Concepto",
  counterparty: "De quién o a quién",
  evidence: "Número de recibo",
  evidenceHelp:
    "Para abrir la caja, indica la referencia del arqueo. Para cada pago, indica una referencia de justificante distinta.",
  accountant: "Revisado por",
  acceptedOn: "Fecha de revisión",
  acceptance: "Prueba, por ejemplo una hoja firmada",
  acceptanceTitle: "Otra persona revisó el recuento",
  relationship: "Contrato o pedido",
  relationshipHelp:
    "Usa la misma referencia en todos los pagos parciales del mismo contrato u obligación, aunque cambie la caja o la moneda.",
  relationshipTotal: "Importe total acordado (EUR)",
  relationshipTotalHelp:
    "Indica todo el importe adeudado, incluidas las cuotas y las sumas registradas fuera de este libro de caja.",
  statutoryAmount: "Importe computado para el límite (EUR)",
  statutoryRule: "Norma del límite de efectivo",
  statutoryRateDate: "Fecha del tipo de cambio oficial",
  statutoryQuote: "Unidades de la moneda de caja por EUR",
  document: "Número de factura",
  documentHelp:
    "Indica la factura de cliente para un cobro o la de proveedor para un pago. Si no hay factura, deja el campo en blanco.",
  fiscalReceipt: "Identificador del recibo fiscal externo",
  fiscalHelp:
    "Indica el identificador de un recibo ya emitido. Es obligatorio para cobros de facturas y abonos en una cuenta de ingresos.",
  journal: "Asiento contable",
  postedBy: "Registrado por",
  record: "Registrar movimiento de caja",
  recordDescription: "Anota qué cobraste o pagaste en efectivo.",
  openHelp:
    "Indica el efectivo contado al inicio del día elegido. Debe coincidir con el saldo previo de la cuenta exclusiva de esa caja. Si está vacía, indica cero.",
  confirm: "He contado el efectivo y el importe es correcto.",
  confirmVoucher: "Tengo el justificante y el importe es correcto.",
  saved: "Movimiento guardado",
  replayed: "Ya registrado",
  emptyDesks: "Aún no hay caja",
  emptyVouchers: "Esta caja aún no tiene comprobantes",
  chooseAccount: "Elegir cuenta",
  review: "Revisar comprobante",
  submit: "Confirmar y contabilizar",
  actions: {
    open: "Abrir caja",
    in: "Entrada de efectivo",
    out: "Salida de efectivo",
  },
  errors: {
    unauthorized: "Inicia sesión para abrir el libro de caja.",
    validation:
      "Comprueba la fecha, la moneda, el importe y los justificantes requeridos.",
    forbidden:
      "El libro de caja requiere un rol activo de titular, administrador o contable de esta empresa.",
    server: "No se pudo completar la operación de caja.",
    unknown: "El libro de caja devolvió un resultado inesperado.",
    conflict: "El movimiento entra en conflicto con un registro existente.",
    network:
      "No se pudo establecer conexión. Reintenta con la misma referencia de justificante.",
    notFound: "No hay una caja para esta empresa y moneda.",
    unsaved: "El movimiento tiene cambios sin guardar.",
    duplicate: "La referencia o la caja ya se registraron con datos distintos.",
    chronology:
      "Usa la fecha del último comprobante, la de apertura o una fecha posterior.",
    period:
      "Abre el período contable de esa fecha antes de registrar efectivo.",
    balance: "El pago dejaría la caja con saldo negativo.",
    account:
      "Elige una cuenta activa del tipo adecuado para esta empresa y que admita asientos.",
    accountInUse:
      "La cuenta ya está vinculada a otra caja. Elige una cuenta exclusiva.",
    carry:
      "El arqueo debe coincidir con el saldo anterior a la apertura. Resuelve antes los asientos desde esa fecha y los de otra moneda.",
    acceptance:
      "Indica quién revisó el recuento, qué día y con qué prueba. O deja los tres campos vacíos.",
    rule: "Falta el tipo de cambio oficial de ese día, así que el pago no se puede contabilizar.",
    limit:
      "Se permiten como máximo {{amount}} en efectivo por operación. Este pago lo supera, o antes se indicó otro total para la operación.",
    document:
      "Este pago no encaja con la factura. Elige una factura de proveedor aprobada y paga justo lo pendiente, o una factura de cliente abierta y cobra como máximo lo pendiente.",
    fiscal:
      "Registra el identificador del recibo fiscal emitido para este pago antes de contabilizarlo.",
    posting:
      "No se pudo contabilizar el asiento. Revisa las cuentas, el período y el tipo de cambio.",
    wholeAmount:
      "Indica el importe total de la operación. El límite de efectivo depende de él.",
  },
  emptyDesksHint:
    "Cuenta el efectivo y abre la caja con ese importe. Después registra aquí cada pago.",
  whichDesk: "Caja",
  payment: "Pago",
  openingSection: "Caja",
  wholeAmount: "Es el importe total de la operación, sin plazos",
  wholeHint:
    "Se permiten como máximo {{amount}} en efectivo por operación. También cuenta lo pagado de otra forma.",
  confirmFiscal:
    "Tengo el justificante y el importe es correcto. Si hace falta un recibo de eKasa, ya está emitido.",
  cashLimit: "Límite de efectivo por operación (EUR)",
  bill: "Factura de proveedor",
  invoice: "Factura de cliente",
};
