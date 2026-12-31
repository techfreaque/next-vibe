import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    storageProjectedBytes: "Almacenamiento previsto en 12 meses",
    storageProjectedCost: "Coste mensual de almacenamiento en 12 meses",
    storageCostNow: "Coste mensual de almacenamiento hoy",
    storageQuota: "Límite de almacenamiento",
  },
  title: "Espacio ocupado y coste",
  titleShort: "Almacenamiento",
  description:
    "Consulta los archivos de tu empresa y estima cuánto cuesta almacenarlos.",
  submit: "Actualizar informe",
  success: "Almacenamiento calculado",
  noPrice: "Sin precio para estimar el coste",
  noFiles: "Aún no hay archivos guardados.",
  duplicateNote:
    "Copias adicionales en adjuntos activos: {{count}} ({{size}}). Los adjuntos retirados ocupan espacio hasta que se eliminan definitivamente.",
  unknown: "Desconocido",
  loading: "Cargando el informe…",
  estimates: "Estimaciones de coste y capacidad",
  scope:
    "Las tres categorías cuentan para el total. Se suman los tamaños de los archivos sin incluir copias de seguridad ni espacio adicional de la base de datos.",
  growthScope:
    "El último mes está incompleto. Solo se cuentan los archivos que seguían almacenados en el momento de la medición.",
  usage: "{{size}} · Archivos: {{count}}",
  growthRow: "Añadido: {{added}} ({{count}} archivos) · Conservado: {{total}}",
  fileRow: "{{store}} · {{date}} · {{size}}",
  utc: "{{time}} UTC",
  tags: {
    storage: "Almacenamiento",
    costs: "Costes",
  },
  enums: {
    store: {
      originals: "Justificantes contables originales",
      attachments: "Adjuntos",
      deletedAttachments:
        "Adjuntos eliminados (conservados para la pista de auditoría)",
    },
    quota: {
      noQuota: "Sin límite",
      ok: "Dentro del límite",
      near: "Cerca del límite",
      over: "Por encima del límite",
    },
  },
  fields: {
    snapshotAt: "Medición del",
    currencyPlaceholder: "Moneda de la empresa",
    moreOptions: "Precio y límite de almacenamiento",
    companyId: "Empresa",
    pricePerGbMonth: "Precio por GiB al mes",
    pricePerGbMonthHelp:
      "Introduce la tarifa para estimar el coste mensual de los archivos del informe.",
    priceCurrency: "Moneda del precio",
    priceCurrencyHelp: "Vacío: la moneda de la empresa.",
    quotaMb: "Límite de almacenamiento (MiB)",
    quotaMbHelp:
      "Opcional. Avisa a partir del 80 % y muestra cuándo se alcanza el límite.",
    reportCompanyName: "Empresa",
    totalBytes: "Total guardado",
    totalFiles: "Archivos",
    stores: "Archivos almacenados",
    store: "Tipo",
    files: "Archivos",
    size: "Tamaño",
    duplicateBytes: "Copias duplicadas",
    duplicateFiles: "Archivos duplicados",
    growth: "Archivos conservados añadidos por mes",
    month: "Mes",
    addedFiles: "Archivos nuevos",
    addedBytes: "Añadido",
    cumulativeBytes: "Conservado hasta ese mes",
    averageMonthlyGrowthBytes: "Crecimiento medio mensual (últimos 6 meses)",
    projectedBytes12Months: "Previsto en 12 meses",
    monthlyCost: "Coste mensual actual",
    projectedMonthlyCost12Months: "Coste mensual dentro de 12 meses",
    usedPercent: "Límite usado",
    quotaStatus: "Límite",
    monthsUntilFull: "Meses hasta llegar al límite",
    largestFiles: "Archivos más grandes",
    filename: "Archivo",
    storedAt: "Guardado el",
  },
  errors: {
    validation: {
      title: "Revisa los datos",
      description: "Faltan valores o alguno no es válido.",
    },
    network: {
      title: "Problema de conexión",
      description: "La solicitud no llegó al servidor. Inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Inicia sesión",
      description: "Inicia sesión para ver el espacio ocupado.",
    },
    forbidden: {
      title: "Sin acceso",
      description: "Tu rol en esta empresa no lo permite.",
    },
    notFound: {
      title: "No encontrado",
      description: "La empresa no existe aquí.",
    },
    server: {
      title: "Error del servidor",
      description: "El cálculo falló. Inténtalo más tarde.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Algo salió mal. Inténtalo de nuevo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Primero guarda o descarta tus cambios.",
    },
    conflict: {
      title: "Conflicto",
      description:
        "Los datos cambiaron durante la lectura. Inténtalo de nuevo.",
    },
  },
};
