import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/es";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  snapshot: "Datos a {{date}}",
  reviewErrors: "Revisar errores",
  reviewTasks: "Revisar tareas fallidas",
  reviewConnections: "Revisar conexiones",
  title: "Resumen operativo",
  description:
    "Consulta los errores abiertos, las tareas fallidas y el estado de las instancias conectadas.",
  errors: "Clases de errores abiertas",
  tasks: "Tareas fallidas",
  connections: "Conexiones con problemas",
  errorAlert: "Clases de errores abiertas, sin avisos ({{count}})",
  taskAlert: "Tareas programadas fallidas ({{count}})",
  connectionAlert: "Conexiones que requieren atención ({{count}})",
  attention: "Requiere atención",
  clear: "Estas comprobaciones no muestran incidencias abiertas.",
  unavailable: "Algunas comprobaciones no están disponibles.",
  recent: "Actividad reciente",
  loading: "Cargando el estado del sistema",
  retry: "Reintentar",
  figures: {
    errorsOverTime: "Errores a lo largo del tiempo",
    errorsAttention: "Errores que requieren atención",
    recentUnresolved: "Grupos sin resolver vistos en la última hora",
    occurrences: "Errores y avisos registrados",
    onlyOpen: "Solo los que nadie ha resuelto todavía",
    withoutWarnings: "Sin avisos",
  },
};
