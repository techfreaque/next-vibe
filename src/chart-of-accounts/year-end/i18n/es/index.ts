import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  checklist: {
    nothingHint:
      "No hay nada que cerrar. Elige otro ejercicio o registra primero los asientos pendientes.",
    nothingTitle: "No hay asientos en este año",
    title: "Lista de comprobación del cierre",
    next: "Siguiente paso",
    steps: {
      calendar: "Espera a que termine el ejercicio",
      periods: "Revisa los períodos de este ejercicio",
      opening: "Prepara el próximo ejercicio",
      ledger: "Revisa los libros",
      setup: "Revisa la configuración contable",
      posting: "Revisa y contabiliza el cierre",
    },
    status: {
      done: "Hecho",
      todo: "Pendiente",
      blocked: "Bloqueado",
      later: "Más adelante",
    },
    actions: {
      periods: "Abrir períodos",
      journal: "Abrir diario",
      balance: "Abrir balance de comprobación",
      accounts: "Abrir plan de cuentas",
    },
  },
  title: "Cierre del ejercicio",
  description:
    "Cuadra el ejercicio y revisa los asientos de cierre y de apertura.",
  tag: "Cierre contable anual",
  company: "Empresa",
  year: "Año de inicio del ejercicio",
  yearHelp: "Indica el año natural en que empezó el ejercicio de la empresa.",
  summary: "Conciliación antes del cierre",
  range: "Ejercicio",
  nextFrom: "Inicio del próximo ejercicio",
  currency: "Moneda funcional",
  debit: "Debe",
  credit: "Haber",
  difference: "Diferencia en el balance de comprobación",
  beforeTax: "Resultado antes de impuestos",
  currentTax: "Impuesto corriente contabilizado",
  result: "Resultado después de impuestos",
  retained: "Cuentas de resultados acumulados",
  accounts: "Saldos por cuenta antes del cierre",
  account: "Cuenta",
  opening: "Saldo inicial",
  closing: "Saldo antes del cierre",
  plan: "Asientos de cierre y apertura",
  entry: "Asiento",
  amount: "Importe",
  blocked: "Pendiente antes de contabilizar",
  token: "Referencia de la vista previa",
  missingAccounts: "Cuenta que falta",
  missingAccountsList:
    "Faltan en el plan de cuentas: {{codes}}. Créalas desde el plan del país o reactívalas y actualiza la vista previa.",
  pendingReview: {
    title: "Pendiente de revisión por un contable",
    message:
      "Ningún contable ha revisado todavía la asignación de cuentas de este país. Revisa cada asiento con tu asesor fiscal antes de contabilizar. No es un cierre certificado.",
  },
  receipt: "Constancia de contabilización",
  postedAt: "Fecha de contabilización (UTC)",
  unavailable: "No disponible",
  preview: "Ver el cierre",
  review: "Revisar y confirmar",
  back: "Volver",
  confirmTitle: "Contabilizar el cierre y la apertura",
  confirmDescription:
    "Registra los asientos revisados, bloquea el ejercicio cerrado y abre el siguiente.",
  evidenceTitle: "Documentación contable",
  evidenceDescription:
    "Indica la referencia de cada revisión. Contabiliza los ajustes que correspondan antes de confirmar.",
  assessedTax: "Impuesto corriente determinado",
  assessedTaxHelp:
    "Introduce el importe en moneda funcional con punto decimal. Indica cero solo si lo avala el cálculo.",
  confirm:
    "He comprobado la documentación y los requisitos de cierre. Autorizo los asientos y el bloqueo del ejercicio.",
  posted: "Cierre contabilizado",
  postedHelp:
    "El ejercicio está bloqueado. Los saldos que corresponde traspasar constan en el asiento de apertura.",
  replayed: "Los asientos ya constan en el registro",
  stage: {
    nominal: "Cerrar las cuentas de ingresos y gastos",
    balance: "Cerrar las cuentas de balance",
    result: "Traspasar el resultado del ejercicio",
    opening: "Abrir el próximo ejercicio",
  },
  evidence: {
    eligibility: "Forma jurídica y requisitos de cierre",
    reconciliation: "Conciliación de auxiliares",
    fx: "Valoración en moneda extranjera",
    depreciation: "Amortización y deterioro",
    provisions: "Provisiones y periodificación",
    stocktake: "Inventario y confirmación de saldos",
    tax: "Cálculo del impuesto sobre beneficios",
  },
  evidenceHelp: {
    eligibility:
      "Indica el documento que acredita que la sociedad aplica el procedimiento de partida doble admitido y que el ejercicio carece de aprobación o presentación definitiva o modificada.",
    reconciliation:
      "Indica dónde consta el cotejo de clientes, proveedores, bancos, caja y otros auxiliares con el libro mayor.",
    fx: "Indica la valoración a fecha de cierre y los asientos correspondientes, o la revisión que descarta ajustes.",
    depreciation:
      "Indica el control del inmovilizado y las amortizaciones o deterioros contabilizados.",
    provisions:
      "Indica los justificantes de provisiones y periodificación, con sus asientos de ajuste.",
    stocktake:
      "Indica los recuentos firmados, las confirmaciones de saldos y la resolución de diferencias.",
    tax: "Indica el cálculo del impuesto corriente, la revisión del diferido y sus asientos o el justificante de cuota cero.",
  },
  blockers: {
    profile:
      "Este perfil de país o ejercicio carece de un procedimiento de contabilización verificado.",
    currency: "Falta la moneda funcional o difiere de la moneda del perfil.",
    periods:
      "Se requieren períodos consecutivos, un período final abierto y períodos anteriores admisibles.",
    priorPeriods:
      "Aún se puede modificar un período anterior. Ciérralo de forma definitiva antes de traspasar sus saldos.",
    openingPeriod:
      "Hace falta un período abierto y admisible que empiece el primer día del próximo ejercicio.",
    future: "Espera a que termine el ejercicio.",
    amended:
      "Se reabrió un período de cierre o apertura. Revisa la modificación con contabilidad.",
    drafts: "Contabiliza o resuelve los borradores del ejercicio.",
    openingActivity:
      "El período de apertura ya contiene asientos o hay un ejercicio posterior definitivo. Concilia la apertura por separado.",
    existingClose:
      "El libro mayor ya contiene un cierre o movimientos imprevistos en cuentas técnicas.",
    empty: "No hay asientos contabilizados en el ámbito seleccionado.",
    valuations:
      "Hay partidas sin una valoración coherente en moneda funcional.",
    integrity:
      "Hay asientos incompletos, descuadrados o ajenos a la empresa o al período.",
    unbalanced:
      "El balance de comprobación en moneda funcional está descuadrado.",
    mapping:
      "Comprueba las cuentas técnicas y ordinarias con el perfil del país.",
    priorNominal:
      "Resuelve los saldos iniciales de ingresos y gastos de ejercicios anteriores.",
    priorResult:
      "Resuelve el saldo del resultado anterior pendiente de aplicación.",
    foreignOpening:
      "Los saldos abiertos en moneda extranjera requieren un traspaso en ambas monedas.",
    precision: "Una partida supera la precisión o el importe máximo del mayor.",
    taxPosting:
      "Concilia el gasto por impuesto corriente con su cuenta a pagar.",
  },
  errors: {
    unauthorized: "Inicia sesión para revisar el ejercicio.",
    validation:
      "Completa todas las referencias y confirma expresamente la contabilización.",
    forbidden:
      "Solo puede hacerlo el titular, un administrador o un contable activo de la empresa.",
    server: "No se pudo completar la operación de cierre.",
    unknown: "Se produjo un error inesperado durante el cierre.",
    conflict: "La vista previa cambió. Actualízala antes de confirmar.",
    network: "Comprueba la conexión y vuelve a intentarlo.",
    notFound: "No se encontró el ejercicio.",
    unsaved: "Hay cambios sin guardar en la documentación.",
    blocked: "Resuelve los avisos de la vista previa antes de contabilizar.",
    taxMismatch:
      "El impuesto determinado difiere del contabilizado. Concilia el impuesto y actualiza la vista previa.",
    final: "Este ejercicio ya tiene un registro de cierre inalterable.",
  },
};
