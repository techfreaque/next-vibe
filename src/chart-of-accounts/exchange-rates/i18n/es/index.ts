import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Contabilidad",
  tags: {
    ledger: "libro-mayor",
    fx: "fx",
    rates: "tipos-de-cambio",
  },
  fields: {
    companyId: "Empresa",
    baseCurrency: "1 unidad de",
    quoteCurrency: "Cuesta en",
    rate: "Tipo de cambio",
    rateDate: "Fecha",
    source: "Origen",
    asOfDate: "Valorar al",
    dryRun: "Solo vista previa",
    postReversalNextDay: "Anularlo automáticamente al día siguiente",
    currency: "Divisa",
    limit: "Filas máximas",
  },
  list: {
    title: "Tipos de cambio",
    titleShort: "Tipos de cambio",
    description:
      "Tipos para convertir otras divisas a la suya. El Banco Central Europeo los publica cada día laborable.",
    syncEcbAction: "Obtener los tipos de hoy",
    setManualAction: "Introducir un tipo",
    revalueAction: "Valorar importes abiertos al cierre",
    empty: "Aún no hay tipos de cambio",
    countLabel: "Tipos guardados",
    latestDate: "Última fecha",
    sourceEcb: "Banco Central",
    sourceManual: "Introducido a mano",
    success: "Tipos de cambio cargados",
  },
  set: {
    title: "Introducir un tipo de cambio",
    description:
      "El tipo de cambio que indiques tiene prioridad sobre el del Banco Central Europeo para esta empresa en esa fecha.",
    action: "Guardar tipo",
    success: "Tipo de cambio guardado",
    reads: "1 {{base}} = {{rate}} {{quote}}",
  },
  sync: {
    title: "Obtener los tipos de cambio de hoy",
    description: "Carga los últimos tipos del euro del Banco Central Europeo.",
    action: "Obtener tipos",
    success: "Tipos de cambio cargados",
    upsertedCount: "Tipos actualizados",
  },
  revaluation: {
    title: "Valorar importes abiertos en otras divisas",
    description:
      "Al final del periodo, las facturas abiertas y los saldos bancarios en otras divisas se valoran al tipo de ese día. La ganancia o pérdida se contabiliza.",
    action: "Ejecutar revalorización FX",
    previewAction: "Vista previa",
    postAction: "Contabilizar la diferencia",
    success: "Revalorización FX completada",
    noAdjustments: "No hay nada abierto en otra divisa.",
    functionalCurrency: "Moneda funcional de la empresa",
    totalUnrealized: "Ganancia o pérdida por tipo de cambio",
    journalEntryId: "Asiento de revalorización",
    reversalEntryId: "Asiento de reversión",
    missingRates: "Sin tipo para",
    account: "Cuenta",
    foreignBalance: "Saldo original",
    carryingFunctional: "Valor en los libros",
    closingRate: "Tipo de ese día",
    revaluedFunctional: "Valor nuevo",
    unrealizedDelta: "Diferencia",
    previewBanner: "Aún sin contabilizar",
    postedBanner: "La diferencia está contabilizada",
    parametersSection: "Día",
    openJournal: "Abrir asiento",
  },
  errors: {
    validation: {
      title: "Datos no válidos",
      description:
        "Revisa los códigos de divisa, la fecha y el tipo de cambio.",
    },
    unauthorized: {
      title: "Inicio de sesión requerido",
      description: "Inicia sesión para gestionar los tipos de cambio.",
    },
    forbidden: {
      title: "Acceso denegado",
      description: "Se requieren permisos contables para esta acción.",
    },
    notFound: {
      title: "No encontrado",
      description: "No se encontró la empresa o los tipos de cambio.",
    },
    conflict: {
      title: "Conflicto",
      description:
        "Falta un periodo contable abierto o las cuentas FX requeridas.",
    },
    network: {
      title: "Error de red",
      description: "No se pudo consultar el servicio de tipos del BCE.",
    },
    server: {
      title: "Error del servidor",
      description: "Error inesperado al procesar los datos FX.",
    },
    unknown: {
      title: "Error desconocido",
      description: "Ocurrió un error inesperado.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes cambios sin guardar.",
    },
  },
};
