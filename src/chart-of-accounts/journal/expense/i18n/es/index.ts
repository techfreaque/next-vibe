import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Anotar un gasto",
  description: "Di qué pagaste y cuánto. El asiento se hace solo.",
  fields: {
    company: "Empresa",
    amount: "¿Cuánto?",
    amountHelp: "Lo que pagaste en total, con el impuesto incluido.",
    purpose: "¿Para qué fue?",
    purposePlaceholder: "Por ejemplo aparcamiento, sellos, café",
    account: "Tipo de gasto",
    accountHelp: "Si no lo indicas, decide el texto del gasto.",
    paidFrom: "Pagado con",
    paidFromHelp: "Caja o cuenta bancaria. Si no lo indicas, caja.",
    date: "¿Cuándo?",
    dateHelp: "Si no lo indicas, hoy.",
    taxRate: "Impuesto en el recibo",
    taxRateHelp:
      "El tipo que aparece en el recibo, 0,21 para el 21 %. Si no hay ninguno, deja 0.",
    taxUnclaimed: "Sin deducir el impuesto",
    taxOther: "Otro tipo",
    receipt: "Recibo (opcional)",
    receiptHelp: "Una foto o un PDF del recibo.",
    receiptName: "Nombre del archivo del recibo",
    receiptType: "Tipo de archivo del recibo",
    corrects: "Corrige el asiento",
    correctsHelp: "El asiento equivocado. Se anula y este lo sustituye.",
  },
  account: {
    fits: "«{{purpose}}» se incluye en este grupo de gastos. Puedes cambiarlo.",
    general:
      "¿No lo tienes claro? Este sirve para casi todos los gastos pequeños.",
  },
  paidFrom: {
    cash: "Caja",
    bank: "Banco",
    bankTitle: "¿Saldrá este pago en tu extracto?",
    bankHint: "Entonces asígnalo en Banco. Si no, contará dos veces.",
    openBank: "Abrir Banco",
  },
  booking: {
    title: "Así queda registrado",
    tax: "Impuesto que recuperas",
    full: "¿Varios gastos o cuentas a la vez? Abre el asiento completo",
  },
  submit: "Registrar gasto",
  saved: "Gasto registrado",
  savedMessage: "{{amount}} por {{purpose}}, pagado con {{account}}.",
  view: "Ver asiento",
  another: "Anotar otro",
  correct: {
    title: "Corregir un gasto",
    description:
      "Cambia lo que está mal y guarda. El asiento antiguo se anula y sigue visible.",
    submit: "Guardar corrección",
    saved: "Corregido a {{amount}}",
    savedMessage:
      "El importe anterior ya no cuenta. Abre el gasto para ver los dos importes.",
    oldReceipt:
      "El recibo se queda en el asiento antiguo. Añade aquí solo uno nuevo.",
  },
  result: {
    entryNumber: "Número de asiento",
    currency: "Moneda",
    receiptProblem: "Recibo no guardado",
  },
  receipt: {
    tooLarge: "El archivo es demasiado grande. El límite es {{size}}.",
    unreadable: "No se pudo leer el archivo. Elígelo otra vez.",
  },
  errors: {
    amount: "Escribe lo que pagaste, por ejemplo 12,50.",
    purpose: "Di en una o dos palabras para qué fue.",
    account: "Elige qué tipo de gasto es.",
    paidFrom: "Elige caja o banco.",
    period:
      "Ningún periodo contable abierto cubre este día. Elige un día de un mes abierto.",
    cashBook: "La caja {{desk}} tiene su propio libro. Anota el pago allí.",
    noTaxAccount:
      "En tus libros falta una cuenta para el impuesto deducible. Pon el impuesto al 0 % o añade la cuenta.",
    noCash: "En tus libros aún no hay caja ni cuenta bancaria.",
    unauthorized: "Inicia sesión para anotar un gasto.",
    validation: "Revisa los campos marcados.",
    forbidden:
      "Solo el propietario, un administrador o contabilidad pueden anotar gastos.",
    server: "No ha funcionado. No se ha registrado nada.",
    conflict: "Este asiento no se puede corregir aquí.",
    network: "Sin conexión. No se ha registrado nada.",
    notFound: "No encontrado.",
    unsaved: "Tienes cambios sin guardar.",
  },
};
