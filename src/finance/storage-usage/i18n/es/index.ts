import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Espacio ocupado y coste",
  titleShort: "Almacenamiento",
  description:
    "Cuánto espacio ocupan tus recibos, documentos originales y adjuntos, a qué ritmo crece y cuánto cuesta al mes.",
  submit: "Ver almacenamiento",
  success: "Almacenamiento calculado",
  noPrice: "Indica un precio",
  noFiles: "Aún no hay archivos guardados.",
  duplicateNote:
    "{{count}} adjuntos son copias idénticas de otro archivo ({{size}}). Elimina las copias de los registros correspondientes para ahorrar espacio.",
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
    currencyPlaceholder: "Moneda de la empresa",
    moreOptions: "Más opciones",
    companyId: "Empresa",
    pricePerGbMonth: "Precio por GB al mes",
    pricePerGbMonthHelp:
      "Lo que cobra tu proveedor de almacenamiento, copias de seguridad incluidas. Vacío: solo tamaños, sin coste.",
    priceCurrency: "Moneda del precio",
    priceCurrencyHelp: "Vacío: la moneda de la empresa.",
    quotaMb: "Límite de almacenamiento (MB)",
    quotaMbHelp:
      "Opcional. Avisa a partir del 80 % y muestra cuándo se alcanza el límite.",
    reportCompanyName: "Empresa",
    totalBytes: "Total guardado",
    totalFiles: "Archivos",
    stores: "Por tipo",
    store: "Tipo",
    files: "Archivos",
    size: "Tamaño",
    duplicateBytes: "Copias duplicadas",
    duplicateFiles: "Archivos duplicados",
    growth: "Crecimiento por mes",
    month: "Mes",
    addedFiles: "Archivos nuevos",
    addedBytes: "Añadido",
    cumulativeBytes: "Total a fin de mes",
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
