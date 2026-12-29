import { translations as creditsTranslations } from "@/credits/i18n/es";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  history: {
    get: {
      direction: creditsTranslations.history.get.direction,
      usageKind: creditsTranslations.history.get.usageKind,
      source: creditsTranslations.history.get.source,
      packId: creditsTranslations.history.get.packId,
    },
  },
  enums: {
    historyDirection: creditsTranslations.enums.historyDirection,
    historyUsageKind: creditsTranslations.enums.historyUsageKind,
    historySource: creditsTranslations.enums.historySource,
  },
  category: "Créditos",
  tags: {
    credits: "créditos",
    export: "exportar",
  },
  get: {
    title: "Exportar historial de créditos (CSV)",
    titleShort: "Exportar CSV",
    description:
      "Descarga tu historial de créditos como archivo CSV: cada cargo, compra, abono y reembolso con fecha, tipo, modelo o función, importe y saldo resultante. Se abre en Excel, Google Sheets o cualquier programa de contabilidad. Rango de días y filtro por tipo opcionales. Hasta 10.000 filas por archivo.",
    from: {
      label: "Desde",
      description: "Primer día incluido, AAAA-MM-DD. Vacío para todo.",
    },
    to: {
      label: "Hasta",
      description: "Último día incluido, AAAA-MM-DD. Vacío para hoy.",
    },
    timeZone: {
      label: "Zona horaria",
      description:
        "Zona horaria IANA de los días y las horas del archivo, por ejemplo Europe/Madrid. Si se omite, UTC.",
    },
    typeFilter: {
      label: "Tipo",
      description: "Solo movimientos de este tipo.",
    },
    targetUserId: {
      label: "ID de cuenta (admin)",
    },
    targetLeadId: {
      label: "ID de lead (admin)",
    },
    response: {
      fileName: { content: "Nombre del archivo" },
      csv: { content: "CSV" },
      rowCount: { content: "Filas" },
      truncated: { content: "Cortado en el límite de filas" },
    },
    csv: {
      date: "Fecha ({{zone}})",
      type: "Tipo",
      detail: "Modelo o función",
      amount: "Importe (créditos)",
      balanceAfter: "Saldo después",
      messageId: "ID del mensaje",
    },
    widget: {
      intro:
        "Cada movimiento de créditos en un solo archivo. Listo para Excel, Google Sheets o tu contabilidad.",
      button: "Exportar CSV",
      exporting: "Exportando…",
      download: "Descargar CSV",
      rows: "{{count}} filas",
      truncated:
        "Cortado en {{max}} filas. Elige un rango más corto para el resto.",
      empty: "No hay movimientos de créditos en este rango.",
      failed: "La exportación falló. Inténtalo de nuevo.",
      saved: "{{fileName}} guardado en tu carpeta de Descargas.",
    },
    errors: {
      validation: {
        title: "Rango no válido",
        description:
          "Usa días en formato AAAA-MM-DD, con Desde antes de Hasta.",
      },
      network: {
        title: "Error de red",
        description: "No se pudo conectar con el servidor.",
      },
      unauthorized: {
        title: "Inicia sesión",
        description: "Inicia sesión para exportar tu historial de créditos.",
      },
      forbidden: {
        title: "No permitido",
        description: "No puedes exportar este historial.",
      },
      notFound: {
        title: "No encontrado",
        description: "Esta cuenta no tiene historial de créditos.",
      },
      server: {
        title: "Exportación fallida",
        description: "No se pudo exportar el historial de créditos.",
      },
      unknown: {
        title: "Error inesperado",
        description: "Algo salió mal durante la exportación.",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Guarda o descarta tus cambios primero.",
      },
      conflict: {
        title: "Conflicto",
        description: "La exportación chocó con otra solicitud.",
      },
      rangeInverted: "Desde ({{from}}) es posterior a Hasta ({{to}}).",
    },
    success: {
      title: "Exportación lista",
      description: "Tu CSV del historial de créditos está listo.",
    },
  },
};
