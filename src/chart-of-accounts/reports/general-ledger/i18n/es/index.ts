import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Libro mayor",
  titleShort: "Libro mayor",
  description:
    "Cada cuenta con saldo inicial, cada asiento con su documento de origen y el saldo final.",
  tag: "Libro mayor",
  company: {
    label: "Empresa",
    description: "La empresa cuya contabilidad quieres consultar.",
    placeholder: "Elige una empresa",
  },
  currency: {
    label: "Moneda",
    description:
      "Déjalo vacío para la moneda de la empresa. Con un código solo ves los apuntes en esa moneda.",
  },
  dateFrom: {
    label: "Desde",
    description: "Primer día del periodo.",
  },
  dateTo: {
    label: "Hasta",
    description: "Último día del periodo.",
  },
  accountCodeFrom: {
    label: "Desde la cuenta",
    description: "Número de cuenta más bajo incluido.",
  },
  accountCodeTo: {
    label: "Hasta la cuenta",
    description: "Número de cuenta más alto incluido.",
  },
  accountType: {
    label: "Tipo de cuenta",
    description:
      "Muestra solo activo, pasivo, patrimonio neto, ingresos o gastos.",
  },
  accountTypes: {
    ASSET: "Activo",
    LIABILITY: "Pasivo",
    EQUITY: "Patrimonio neto",
    REVENUE: "Ingresos",
    EXPENSE: "Gastos",
  },
  page: {
    label: "Página",
  },
  pageSize: {
    label: "Cuentas por página",
    description: "Cuántas cuentas muestra cada página, con todos sus apuntes.",
  },
  columns: {
    code: "N.º de cuenta",
    account: "Cuenta",
    opening: "Saldo inicial",
    debit: "Debe",
    credit: "Haber",
    closing: "Saldo final",
    date: "Fecha",
    entry: "Asiento",
    source: "Documento",
    partner: "Tercero",
    description: "Concepto",
    balance: "Saldo",
  },
  totals: {
    accounts: "Cuentas",
    debits: "Total debe",
    credits: "Total haber",
    balanced: "Debe igual a haber",
  },
  widget: {
    back: "Volver",
    selectCompany: "Elige una empresa para abrir su libro mayor.",
    loading: "Cargando el libro mayor",
    empty: "No hay apuntes ni saldos en este periodo.",
    noLines: "Sin apuntes en el periodo",
    openingRow: "Saldo inicial",
    closingRow: "Saldo final",
    periodTotal: "Movimientos del periodo",
    balanced: "El debe y el haber cuadran en el periodo.",
    unbalanced: "El debe y el haber difieren en {{amount}}.",
    pageInfo: "Cuentas {{from}} a {{to}} de {{total}}",
    previous: "Cuentas anteriores",
    next: "Cuentas siguientes",
    openEntry: "Abrir el asiento {{entry}}",
    openSource: "Abrir el documento",
    downloadCsv: "Descargar CSV",
    copyCsv: "Copiar CSV",
    copiedCsv: "CSV copiado",
    copyFailed: "No se pudo copiar",
    mixedCurrency:
      "Hay apuntes en varias monedas sin contravalor en la moneda de la empresa. Elige una moneda.",
  },
  success: {
    title: "Libro mayor listo",
    description: "Los apuntes y saldos del periodo están cargados.",
  },
  errors: {
    validation: {
      title: "Revisa los filtros",
      description: "Elige una empresa y un periodo válido.",
    },
    unauthorized: {
      title: "Inicia sesión",
      description: "Inicia sesión para consultar el libro mayor.",
    },
    forbidden: {
      title: "Sin acceso",
      description: "No tienes acceso a la contabilidad de esta empresa.",
    },
    notFound: {
      title: "No encontrado",
      description: "No se encontró la empresa o la cuenta.",
    },
    server: {
      title: "No se pudo cargar el libro mayor",
      description: "Vuelve a cargar el informe.",
    },
    network: {
      title: "Sin conexión",
      description: "Revisa tu conexión e inténtalo de nuevo.",
    },
    conflict: {
      title: "Varias monedas",
      description:
        "Algunos apuntes no tienen contravalor en la moneda de la empresa. Elige una moneda.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Inténtalo de nuevo o contacta con soporte.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarda o descarta los cambios antes de salir.",
    },
  },
};
