import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/es";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  tags: { antiFarming: "anti-abuso", admin: "admin" },
  get: {
    title: "Informe de abuso de créditos gratis",
    titleShort: "Informe antiabuso",
    description:
      "Quién está abusando de los créditos gratis. Principales subredes por intentos bloqueados y por cupos gratis reclamados, principales dominios de correo entre registros duplicados y desechables, y límites activos.",
    fields: {
      days: {
        label: "Ventana (días)",
        description:
          "Días hacia atrás para revisar intentos bloqueados, cupos de invitados y dominios de correo. Los cupos de cuentas siempre cuentan el mes UTC actual.",
      },
    },
    response: {
      window: "Ventana",
      thresholds: "Límites activos",
      totals: "Intentos bloqueados",
      subnetsByBlocked: "Principales subredes por intentos bloqueados",
      subnetsByClaims: "Principales subredes por cupos gratis reclamados",
      emailDomains: "Principales dominios de correo",
    },
    success: {
      title: "Informe antiabuso listo",
      description: "Informe antiabuso generado",
    },
    errors: {
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Inicia sesión primero",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Solo administradores",
      },
      server: {
        title: "Error del servidor",
        description: "No se pudo generar el informe antiabuso",
      },
      unknown: {
        title: "Error desconocido",
        description: "Algo salió mal",
      },
      validation: {
        title: "Solicitud no válida",
        description: "Los días deben estar entre 1 y 365",
      },
      notFound: {
        title: "No encontrado",
        description: "No se encontró nada",
      },
      conflict: {
        title: "Conflicto",
        description: "Conflicto en la solicitud",
      },
      network: {
        title: "Error de red",
        description: "La solicitud no llegó al servidor",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Guarda tus cambios primero",
      },
    },
  },
  widget: {
    shadowHits:
      "Simulación: {{crawler}} solicitudes de rastreadores, {{cluster}} cargos con límite compartido y {{model}} cargos con límite por modelo.",
    refresh: "Actualizar",
    loading: "Cargando informe antiabuso...",
    windowLine:
      "Últimos {{days}} días (desde {{from}}). Cupos de cuentas: {{month}} (UTC).",
    kpi: {
      total: "Total bloqueado",
      subnetAccountLimit: "Límite de cuenta alcanzado",
      subnetGuestLimit: "Límite de invitados alcanzado",
      duplicateEmail: "Correo duplicado",
      disposableEmail: "Correo desechable",
      subnetSignupLimit: "Límite de registro alcanzado",
    },
    col: {
      value: "Valor",
      subnet: "Subred",
      blocked: "Bloqueados",
      accountGranted: "Cta. ok",
      accountBlocked: "Cta. no",
      guestGranted: "Inv. ok",
      guestBlocked: "Inv. no",
      lastSeen: "Última vez",
      domain: "Dominio",
      duplicate: "Duplicado",
      disposable: "Desechable",
      total: "Total",
    },
    colHint:
      "Cta. = cupos de cuentas este mes, Inv. = cupos de invitados en la ventana. ok = recibió créditos gratis, no = cupo de subred lleno.",
    empty: {
      subnets: "No hay actividad de subredes en esta ventana.",
      domains: "No hay registros duplicados ni desechables en esta ventana.",
    },
    limits: {
      accountPerSubnet: "Cupos de cuentas por subred al mes",
      guestPerSubnet: "Cupos de invitados por subred al día",
      guestIpWindow: "Horas que comparten cupo los invitados en una misma IP",
      signupLookback:
        "Horas de gasto de invitado que se arrastran al registrarse",
      subnetPrefix: "Tamaño de subred",
      signupsPerSubnet: "Nuevas cuentas por subred cada 24 h",
    },
  },
  figures: {
    title: "Abuso de créditos gratis",
    description:
      "Intentos bloqueados de conseguir créditos gratis varias veces.",
    blocked: "Intentos de abuso bloqueados",
    overTime: "Intentos de abuso bloqueados por motivo",
    other: "Otros motivos",
  },
};
