import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Agente",
  tags: {
    policy: "Política de uso",
  },
  sources: {
    "claude-code": "Claude Code",
    codex: "Codex",
    "antigravity-google": "Antigravity (Google)",
    "antigravity-claude": "Antigravity (Claude)",
  },
  overrideModes: {
    "free-today": "Libre hoy (hasta medianoche)",
    "burn-until-reset": "Consumir hasta reinicio",
    pause: "Pausar fuente",
    clear: "Quitar anulación",
    none: "Ninguna",
  },
  reasons: {
    eligible: "Disponible",
    paused: "Pausado",
    unknown: "Cuota desconocida",
    exhausted: "Agotado",
    reserve: "Reserva del propietario",
    pace: "Por encima del ritmo",
    source_weekly_budget: "Presupuesto semanal de la fuente alcanzado",
    source_run_budget: "Límite de valor por ejecución superado",
    grant_required: "Se requiere permiso de usuario",
    grant_denied: "Permiso de usuario desactivado",
    grant_weekly_budget: "Presupuesto semanal del usuario alcanzado",
    raw_host_tools_forbidden:
      "Las herramientas del host requieren al propietario",
  },
  windows: {
    weekly: "Semanal",
    fiveHour: "Cinco horas",
  },
  settings: {
    get: {
      title: "Políticas de uso de fuentes",
      titleShort: "Política de uso",
      description:
        "Ver el ritmo de cuota por fuente, la reserva del propietario, anulaciones activas, presupuestos monetarios y permisos por usuario.",
      success: {
        title: "Políticas cargadas",
        description:
          "Se cargaron las políticas de ritmo y permisos de usuario.",
      },
      fields: {
        refresh: {
          label: "Actualizar cuotas de proveedores",
          description:
            "Solicitar lecturas recientes de Codex y Antigravity antes de evaluar el ritmo.",
        },
        policies: { label: "Políticas de fuentes" },
        grants: { label: "Permisos de usuario" },
        recommend: { label: "Fuente autónoma recomendada" },
        recommendOwnerInteractive: {
          label: "Fuente recomendada para el propietario",
        },
        evaluatedAt: { label: "Evaluado en" },
      },
      widget: {
        back: "Volver",
        refreshButton: "Actualizar",
        editPolicy: "Editar política",
        setOverride: "Anulación",
        manageGrants: "Permisos",
        configuredSources: "Fuentes configuradas",
        activeOverrides: "Anulaciones activas",
        grantedUsers: "Permisos activos",
        recommendedLabel: "Recomendación autónoma",
        ownerRecommendedLabel: "Recomendación del propietario",
        unavailable: "No disponible",
        usedTargetSummary: "{{used}}% usado / objetivo {{target}}%",
        usedNoTargetSummary: "{{used}}% usado",
        ceilingSummary: "Techo autónomo {{ceiling}}%",
        reserveValue: "{{percent}}% reserva",
        resetDayReserveValue: "{{percent}}% reserva día de reinicio",
        burnHoursValue: "{{hours}}h consumo final",
        overrideActive: "{{mode}} hasta {{expiresAt}}",
        overrideNone: "Sin anulación activa",
        budgetsSummary: "Semanal {{weekly}} · Por ejecución {{perRun}}",
        noLimit: "Sin límite",
        hostToolsNotice:
          "Los permisos por usuario solo autorizan el acceso al modelo y nunca desbloquean herramientas del host ni opciones de repositorio.",
        emptyGrants: "Aún no hay permisos por usuario configurados.",
        grantAllowed: "Permitido",
        grantDenied: "Denegado",
        grantBudget: "Tope semanal de valor: {{budget}}",
        noGrantsYet:
          "Solo el propietario puede usar fuentes de suscripción hasta que se añada un permiso.",
        pausedLabel: "Pausado",
        enabledLabel: "Ritmo activado",
        disabledLabel: "Ritmo desactivado",
        timezoneLabel: "Zona horaria",
        resetsAtLabel: "Se reinicia en",
        statusLabel: "Estado",
        reserveLabel: "Reserva efectiva",
        overrideLabel: "Anulación activa",
        budgetsLabel: "Presupuestos",
      },
    },
    put: {
      title: "Actualizar política de fuente",
      titleShort: "Editar política",
      description:
        "Configurar el ritmo, la reserva del propietario, la reserva del día de reinicio, las horas de consumo final, la zona horaria y los presupuestos USD.",
      success: {
        title: "Política guardada",
        description: "Se actualizó la política de ritmo y presupuesto.",
      },
      submit: "Guardar política",
      fields: {
        source: {
          label: "Fuente",
          description:
            "Identificador de suscripción o proveedor (por ejemplo claude-code, codex, antigravity-google, antigravity-claude).",
        },
        enabled: {
          label: "Ritmo activado",
          description:
            "Distribuir el uso autónomo uniformemente en las ventanas semanal y de cinco horas.",
        },
        reservePercent: {
          label: "Reserva del propietario (%)",
          description:
            "Porcentaje reservado para solicitudes interactivas directas del propietario (1-100).",
        },
        resetDayReservePercent: {
          label: "Reserva del día de reinicio (%)",
          description:
            "Porcentaje de reserva menor opcional tras la medianoche local del día de reinicio semanal.",
        },
        burnHours: {
          label: "Horas de consumo final",
          description:
            "Horas antes del reinicio semanal en las que el ritmo lineal se levanta hasta la reserva (0-168).",
        },
        timezone: {
          label: "Zona horaria del propietario",
          description:
            "Zona horaria IANA usada para vencimientos a medianoche local y día de reinicio (por ejemplo Europe/Vienna).",
        },
        maxValuePerRunUsd: {
          label: "Valor máximo por ejecución (USD)",
          description:
            "Límite opcional del valor de cada ejecución a precio de lista, en USD.",
        },
        weeklyBudgetUsd: {
          label: "Presupuesto semanal de valor (USD)",
          description: "Presupuesto semanal opcional en USD para esta fuente.",
        },
      },
    },
  },
  override: {
    post: {
      title: "Establecer anulación de fuente",
      titleShort: "Anulación de fuente",
      description:
        "Anular temporalmente el ritmo con free-today, burn-until-reset, pause o eliminar la anulación activa.",
      success: {
        title: "Anulación actualizada",
        description: "Se actualizó la anulación de la fuente.",
      },
      submit: "Aplicar anulación",
      cleared: "Anulación eliminada para {{source}}.",
      applied: "Anulación {{mode}} activa para {{source}} hasta {{expiresAt}}.",
      fields: {
        source: {
          label: "Fuente",
          description: "Fuente sobre la que aplicar o quitar la anulación.",
        },
        mode: {
          label: "Modo de anulación",
          description:
            "free-today vence a medianoche local o al reiniciar; burn-until-reset vence al reinicio semanal; pause bloquea todo; clear quita la anulación.",
        },
        override: { label: "Anulación activa" },
        timezone: { label: "Zona horaria" },
      },
      errors: {
        burnRequiresReset:
          "No se puede fijar burn-until-reset para {{source}}: no hay fecha futura de reinicio semanal. Actualiza el uso primero.",
      },
    },
  },
  grants: {
    get: {
      title: "Permisos de fuentes por usuario",
      titleShort: "Permisos",
      description:
        "Listar permisos de acceso a fuentes por usuario y presupuestos semanales opcionales.",
      success: {
        title: "Permisos cargados",
        description: "Se cargaron los permisos de fuentes por usuario.",
      },
      fields: {
        userId: {
          label: "ID de usuario",
          description: "Filtro opcional de UUID de usuario.",
        },
        source: {
          label: "Fuente",
          description: "Filtro opcional de fuente.",
        },
        grants: { label: "Permisos" },
      },
      widget: {
        back: "Volver",
        addGrant: "Configurar permiso",
        revoke: "Revocar",
        empty: "No se encontraron permisos coincidentes.",
        hostToolsNotice:
          "Los permisos solo autorizan el acceso a modelos; las herramientas del host y el repositorio siguen siendo exclusivos del propietario.",
      },
    },
    put: {
      title: "Configurar permiso de usuario",
      titleShort: "Configurar permiso",
      description:
        "Conceder o denegar a un usuario el acceso a una fuente con presupuesto semanal opcional en USD. Nunca desbloquea herramientas del host.",
      success: {
        title: "Permiso guardado",
        description: "Se guardó el permiso de usuario.",
      },
      submit: "Guardar permiso",
      fields: {
        userId: {
          label: "ID de usuario",
          description: "UUID del usuario local.",
        },
        source: {
          label: "Fuente",
          description:
            "Identificador de fuente (por ejemplo claude-code o codex).",
        },
        allowed: {
          label: "Permitido",
          description:
            "Permitir o denegar explícitamente el acceso a esta fuente.",
        },
        weeklyValueBudgetUsd: {
          label: "Presupuesto semanal de valor (USD)",
          description:
            "Presupuesto semanal opcional en USD para este usuario en esta fuente.",
        },
      },
      errors: {
        userNotFound: "No se encontró el usuario {{userId}}.",
      },
    },
    delete: {
      title: "Eliminar permiso de usuario",
      titleShort: "Eliminar permiso",
      description: "Eliminar un permiso de fuente de usuario.",
      success: {
        title: "Permiso eliminado",
        description: "Se eliminó el permiso de usuario.",
      },
      submit: "Eliminar permiso",
      fields: {
        userId: {
          label: "ID de usuario",
          description: "UUID del usuario.",
        },
        source: {
          label: "Fuente",
          description: "Identificador de fuente.",
        },
        deleted: { label: "Eliminado" },
      },
    },
  },
  errors: {
    unknownSource:
      "Fuente desconocida '{{source}}'. Fuentes válidas: {{validSources}}.",
    policyUnavailable:
      "No se pudieron leer las reglas de esta fuente. Vuelve a intentarlo cuando estén disponibles.",
    validation: {
      title: "Error de validación",
      description:
        "Revisa la fuente, los valores de ritmo, la zona horaria o los datos del permiso.",
    },
    unauthorized: {
      title: "No autorizado",
      description:
        "Inicia sesión como propietario de la instancia para gestionar políticas.",
    },
    forbidden: {
      title: "Prohibido",
      description:
        "Solo el propietario puede ver o editar las políticas de uso.",
    },
    notFound: {
      title: "No encontrado",
      description: "No se encontró el usuario o el registro de política.",
    },
    internal: {
      title: "Error de política",
      description: "No se pudo leer o guardar la política de uso.",
    },
    network: {
      title: "Error de red",
      description: "No se pudo contactar con el servidor.",
    },
    unknown: {
      title: "Error desconocido",
      description: "Ocurrió un error inesperado.",
    },
    unsaved: {
      title: "Cambios sin guardar",
      description: "Se detectó un conflicto de cambios sin guardar.",
    },
    conflict: {
      title: "Conflicto",
      description: "Se produjo una actualización en conflicto.",
    },
    admission: {
      paused:
        "{{model}} ({{source}}) está pausado por anulación hasta {{overrideExpiry}}. {{details}}",
      exhausted:
        "La cuota {{window}} de {{model}} ({{source}}) está agotada ({{used}}% usado, se reinicia {{resetsAt}}). {{details}}",
      reserve:
        "La cuota {{window}} de {{model}} ({{source}}) alcanzó la reserva del propietario ({{used}}% usado, {{reserve}}% reserva, objetivo {{target}}, reinicio {{resetsAt}}). Las solicitudes interactivas directas del propietario aún pueden usar la reserva. {{details}}",
      pace: "La cuota {{window}} de {{model}} ({{source}}) supera el ritmo objetivo ({{used}}% usado frente a {{target}}, {{reserve}}% reserva, reinicio {{resetsAt}}). Las ejecuciones autónomas podrán volver a iniciarse a partir del {{resumesAt}}. {{details}}",
      unknown:
        "{{model}} ({{source}}) no tiene una lectura actual de reinicio de cuota para el ritmo autónomo ({{reserve}}% reserva). Actualiza el uso o ejecuta de forma interactiva como propietario. {{details}}",
      probeFailed:
        "{{model}} ({{source}}) no tiene una medición de cuota actual para el ritmo autónomo ({{reserve}}% reserva): la consulta en vivo falló con {{error}}. Ejecútalo de forma interactiva como propietario o arregla la CLI. {{details}}",
      sourceWeeklyBudget:
        "{{model}} ({{source}}) alcanzó su presupuesto semanal ({{usedUsd}} / {{budgetUsd}}). {{details}}",
      sourceRunBudget:
        "{{model}} ({{source}}) supera su límite de valor por ejecución ({{estimatedUsd}} > {{maxUsd}}). {{details}}",
      grantRequired:
        "{{model}} ({{source}}) requiere un permiso explícito del propietario para tu cuenta.",
      grantDenied:
        "El acceso de tu cuenta a {{model}} ({{source}}) está desactivado por la política del propietario.",
      grantWeeklyBudget:
        "Se alcanzó tu presupuesto semanal de valor para {{model}} ({{source}}) ({{usedUsd}} / {{budgetUsd}}).",
      rawHostToolsForbidden:
        "{{model}} ({{source}}) no puede desbloquear herramientas del host para cuentas que no son del propietario.",
      overrideDetail: "Anulación activa: {{mode}} hasta {{expiresAt}}.",
      noOverrideDetail: "Anulación activa: ninguna.",
      unavailable: "no disponible",
    },
    noEligibleRoute: {
      header:
        "Ninguna suscripción nativa instalada es elegible ahora mismo: {{summary}}",
      notInstalled: "{{source}}: CLI no instalada",
      candidateDetail:
        "{{source}}: {{reason}} (usado {{used}}, objetivo {{target}}, reserva {{reserve}}%, anulación {{override}})",
    },
  },
};
