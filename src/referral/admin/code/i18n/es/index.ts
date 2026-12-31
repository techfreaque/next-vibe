import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/es";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  category: "Referidos",
  tags: {
    referral: "referral",
    admin: "admin",
    analytics: "analytics",
  },
  get: {
    title: "Informe de código de referido",
    titleShort: "Informe del código",
    description:
      "Un código de referido de principio a fin: de quién es, cómo los clics se convierten en leads, registros y usuarios de pago, cuánto dinero trajo, qué comisión generó y los pagos al titular.",
    fields: {
      code: {
        label: "Código de referido",
        description:
          "El código a analizar (no distingue mayúsculas y minúsculas)",
        placeholder: "Introduce un código de referido",
      },
    },
    response: {
      window: "Periodo",
      header: "Código",
      kpis: "Cifras clave",
      funnel: "Embudo",
      trend: "Tendencia",
      balance: "Saldo del titular",
      earningsByLevel: "Comisión por nivel",
      referredUsers: "Usuarios referidos",
      referredTotal: "Usuarios referidos en total",
      payouts: "Pagos al titular",
    },
    widget: {
      owner: "Titular",
      ownerEmail: "Email del titular",
      label: "Etiqueta",
      noLabel: "Sin etiqueta",
      bonus: "Bono de registro",
      bonusValue: "+{{credits}} créditos con el primer plan",
      noBonus: "Ninguno",
      status: "Estado",
      active: "Activo",
      inactive: "Inactivo",
      created: "Creado",
      uses: "Registros atribuidos",
      editBonus: "Cambiar bono",
      reassign: "Reasignar código",
      balance: {
        pending: "Retenido (plazo de reembolso)",
        available: "Disponible antes de la cola",
        overCommitted:
          "Las solicitudes abiertas superan el saldo confirmado. No las apruebes todas.",
        low: "Queda poco después de las solicitudes abiertas. Revísalas antes de aprobar.",
        covered: "El saldo cubre las solicitudes abiertas.",
      },
      levels: {
        subtitle: "Generada por los usuarios de este código, en este periodo",
        dimension: "Nivel",
        direct: "Directo (titular del código)",
        upline: "Upline {{level}}",
        count: "Pagos",
        total: "Ganado",
        pending: "Retenidas",
        confirmed: "Confirmadas",
        canceled: "Canceladas",
      },
      users: {
        subtitle:
          "Desde siempre, los que más pagan primero. {{shown}} de {{total}}.",
        dimension: "Usuario",
        payments: "Pagos",
        revenue: "Ingresos",
        commission: "Comisión",
        signedUpAt: "Registro",
      },
      payouts: {
        subtitle: "Todas las solicitudes de este socio",
        amount: "Importe",
        openAll: "Abrir en pagos",
        requestedAt: "Solicitado",
        processedAt: "Procesado",
        paidIn: "Se paga en",
      },
      pickCode: "Elige un código en la tabla del resumen o escríbelo arriba.",
      pickTitle: "Ningún código seleccionado",
      browseCodes: "Ver códigos",
      subtitle:
        "Clics, registros, ingresos, comisiones y saldo del partner para un código.",
      loading: "Cargando informe del código",
    },
  },
  errors: {
    validation: {
      title: "Datos no válidos",
      description: "Revisa el código y el periodo",
    },
    unauthorized: {
      title: "Sesión no iniciada",
      description:
        "Inicia sesión como admin para ver las estadísticas de referidos",
    },
    forbidden: {
      title: "Solo admins",
      description: "Solo los admins ven las estadísticas de referidos",
    },
    notFound: {
      title: "Código no encontrado",
      description: "Ningún código de referido coincide",
    },
    conflict: {
      title: "Conflicto",
      description: "Los datos cambiaron durante la carga, inténtalo de nuevo",
    },
    server: {
      title: "Error del servidor",
      description: "No se pudo generar el informe del código",
    },
    network: {
      title: "Error de red",
      description: "La solicitud no llegó al servidor",
    },
    unknown: {
      title: "Error desconocido",
      description: "Algo falló de forma inesperada",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarda o descarta tus cambios primero",
    },
    codeNotFound: "El código de referido {{code}} no existe",
  },
  success: {
    title: "Cargado",
    description: "Informe del código cargado",
  },
};
