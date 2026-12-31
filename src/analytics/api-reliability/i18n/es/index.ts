import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/es";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  providerOpsMail: {
    outage: "{{model}} está fallando con {{provider}}",
    outageEvidence:
      "Se registraron {{count}} solicitudes fallidas en {{hours}} horas y ninguna finalización confirmada por esta ruta.",
    outageConcurrency:
      "HTTP 429 del proveedor. Se alcanzó el límite de solicitudes simultáneas.",
    outageContext:
      "HTTP 400. La solicitud superó la ventana de contexto del proveedor.",
    outageWorker: "HTTP 546. El proveedor alcanzó su límite de procesos.",
    outageStream:
      "La respuesta del proveedor terminó con un error de transmisión.",
    outageHttp: "El proveedor devolvió HTTP {{status}}.",
    action: "Qué hacer",
    dailySpend: "Gasto de hoy",
    dailyCap: "Límite diario",
    remaining: "Restante",
    impact: "Impacto",
    zone: "Zona horaria",
    creditAmount: "{{amount}} créditos",
    capHit: "La clave de {{provider}} alcanzó su límite diario",
    lowBalance: "El saldo de {{provider}} no cubrió una solicitud",
    reached:
      "La clave de {{provider}} ha usado el {{percent}} de su límite diario de {{cap}}",
    statusCap:
      "A las {{date}}, una solicitud alcanzó el límite de gasto del proveedor (429, api_key_usd_limit).",
    statusPayment:
      "A las {{date}}, el proveedor rechazó la reserva de créditos para una solicitud (402, insufficient_balance).",
    spent: "Gasto registrado hoy en {{provider}}: {{amount}}.",
    recorded: "Uso registrado hoy de la cuota de Gab: {{credits}}.",
    gab: "Gab /v1/credits al emitir el aviso: {{total}} en total ({{plan}} mensuales + {{purchased}} comprados).",
    gabUnknown: "Gab /v1/credits no estaba disponible al emitir el aviso.",
    reported:
      "Saldo comunicado por {{provider}}: {{available}} disponibles{{required}}.",
    required: " (la solicitud requería hasta {{amount}})",
    unavailable: "no disponible",
    consequence:
      "Al alcanzar el límite, el proveedor devuelve 429 hasta las 00:00 UTC. Las solicitudes /v1 devuelven 503 model_overloaded y fallan los turnos de chat con los modelos afectados.",
    unexpected:
      "PROVIDER_DAILY_CAPS no define un límite diario para esta clave. Elimínalo en el panel del proveedor.",
    raiseCap:
      "Aumenta el límite en el panel del proveedor y actualiza PROVIDER_DAILY_CAPS (ahora {{cap}} al día) en {{file}}.",
    compare:
      "Compara la reserva de la solicitud con el saldo. Comprueba qué créditos se pueden usar y si hay reservas en curso.",
    retry:
      "Las solicitudes nuevas omiten brevemente {{provider}} y vuelven a probarlo. Los modelos con otra ruta la usan. Las demás solicitudes afectadas fallan sin cargo.",
    topup:
      "Sube el umbral y el importe de la recarga automática por encima de la mayor reserva o recarga ahora.",
    checked: "Comprobado a las {{date}}.",
    usage:
      "Gasto registrado hoy en {{provider}}: {{spent}} de {{cap}} ({{percent}}).",
    ledger:
      "El registro usa el coste del proveedor o, si no está disponible, el precio de catálogo sin recargo. El contador del proveedor puede ir por delante.",
  },
  category: "API",
  tags: {
    api: "API",
    reliability: "Fiabilidad",
  },

  get: {
    title: "Fiabilidad de la API",
    titleShort: "Fiabilidad API",
    description:
      "Tasa de éxito, latencia y tipos de fallo de las peticiones /v1, por modelo y por clave API.",
    hours: "Periodo (horas)",
    since: "Desde",
    empty: "No hay peticiones /v1 en este periodo.",
    successRateHint:
      "La tasa de éxito no cuenta los errores del cliente (petición incorrecta, clave ausente, sin créditos).",
    totals: {
      requests: "Peticiones",
      ok: "Correctas",
      successRate: "Tasa de éxito",
      p50Ms: "p50 total",
      p95Ms: "p95 total",
      ttftP50Ms: "p50 primer token",
      ttftP95Ms: "p95 primer token",
      latency: "p50 / p95 total",
      firstToken: "p50 / p95 primer token",
      credits: "Créditos cobrados",
    },
    sections: {
      models: "Por modelo",
      keys: "Por clave API",
      errors: "Fallos por tipo",
    },
    columns: {
      model: "Modelo",
      provider: "Proveedor",
      key: "Clave API",
      user: "Cuenta",
      requests: "Peticiones",
      successRate: "Éxito",
      p50Ms: "p50",
      p95Ms: "p95",
      ttftP50Ms: "p50 primer token",
      ttftP95Ms: "p95 primer token",
      retries: "Reintentos",
      topErrorClass: "Fallo principal",
      status: "Estado",
      errorClass: "Tipo",
      errorCode: "Código",
      count: "Cantidad",
      credits: "Créditos",
    },
    success: {
      title: "Informe cargado",
      description: "Resultados de /v1 para el periodo elegido.",
    },
  },

  cleanup: {
    title: "Borrar resultados antiguos de /v1",
    titleShort: "Limpieza de resultados",
    description:
      "Borra las filas de resultados de peticiones /v1 más antiguas que el periodo de retención.",
    taskName: "Limpieza de resultados /v1",
    taskDescription:
      "A diario: borra las filas de resultados /v1 que superan el periodo de retención.",
    deleted: "Filas borradas",
    retentionDays: "Retención (días)",
    success: {
      title: "Limpieza hecha",
      description: "Se borraron las filas de resultados antiguas.",
    },
  },

  capAlert: {
    title: "Aviso de límite diario del proveedor",
    titleShort: "Aviso de límite",
    description:
      "Avisa por correo al equipo de ops cuando una clave de proveedor llega al 80% o al 100% de su límite de gasto diario. Un correo por proveedor, umbral y día UTC.",
    taskName: "Aviso de límite diario del proveedor",
    taskDescription:
      "Cada 15 minutos: compara el gasto de hoy en el ledger de cada proveedor con el límite diario de su clave.",
    alertsSent: "Avisos enviados",
    providersChecked: "Proveedores revisados",
    success: {
      title: "Límites revisados",
      description:
        "Se comparó el gasto de los proveedores con sus límites diarios.",
    },
  },

  errors: {
    validation: {
      title: "Datos no válidos",
      description: "Revisa los valores e inténtalo de nuevo.",
    },
    network: {
      title: "Error de red",
      description: "La petición no llegó al servidor.",
    },
    unauthorized: {
      title: "Inicia sesión",
      description: "Inicia sesión como admin para continuar.",
    },
    forbidden: {
      title: "Sin acceso",
      description: "Solo para admins.",
    },
    notFound: {
      title: "No encontrado",
      description: "No hay resultados.",
    },
    server: {
      title: "Error del servidor",
      description: "No se pudieron cargar ni cambiar los datos de resultados.",
    },
    unknown: {
      title: "Error desconocido",
      description: "Ha pasado algo inesperado.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarda o descarta tus cambios primero.",
    },
    conflict: {
      title: "Conflicto",
      description: "Los datos cambiaron mientras tanto.",
    },
  },
  figures: {
    title: "Fiabilidad de la API",
    description:
      "Cuántas peticiones llegaron a la API, cuántas salieron bien y cuánto tardaron.",
    requests: "Peticiones a la API",
    successRate: "Peticiones a la API correctas",
    slowRequests: "El 95 % de las peticiones a la API termina en",
    firstToken: "El 95 % de las respuestas de la API empieza en",
    overTime: "Peticiones a la API a lo largo del tiempo",
    byModel: "Peticiones a la API por modelo",
    succeeded: "Correctas",
    failed: "Fallidas",
    callerError: "Error de quien llama",
  },
};
