import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  historyTitle: "Historial de moderación",
  title: "Acceso a carpetas públicas",
  ban: "Bloquear el acceso a carpetas públicas",
  lift: "Levantar el bloqueo de carpetas públicas",
  historyDescription: "Consulta el historial de bloqueos de esta cuenta.",
  banDescription:
    "Bloquea el acceso de esta cuenta a las carpetas públicas y a los chats compartidos de otras personas.",
  liftDescription: "Levanta este bloqueo para todas las cuentas afectadas.",
  accountId: "ID de la cuenta",
  reason: "Motivo del bloqueo",
  note: "Nota de moderación",
  until: "Vence el",
  linked: "Incluir cuentas vinculadas",
  banId: "ID del bloqueo",
  active: "Activo",
  expired: "Vencido",
  lifted: "Levantado",
  empty: "No hay bloqueos de carpetas públicas registrados.",
  notice:
    "Ya no puedes usar las carpetas públicas porque infringiste las reglas.",
  denied: "{{notice}} {{label}} · {{reason}}",
  noticeDetail: "{{label}} · {{reason}}",
  noticeReason: "Motivo",
  privateChats: "Ir a los chats privados",
  enums: {
    reason: {
      csam: "Material de abuso sexual infantil (CSAM)",
      illegalContent: "Contenido ilegal",
      harassment: "Acoso",
      spam: "Spam",
      other: "Otro",
    },
    actor: {
      admin: "Administración",
      aiModerator: "Moderación con IA",
    },
  },
  historyLoaded: "Se cargó el historial de moderación.",
  banRecorded: "Se registró el bloqueo de carpetas públicas.",
  banLifted: "Se levantó el bloqueo de carpetas públicas.",
  errors: {
    validation: "La solicitud de moderación no es válida.",
    unauthorized: "Inicia sesión para continuar.",
    forbidden:
      "No tienes permiso para gestionar los bloqueos de carpetas públicas.",
    notFound: "No se encontró la cuenta o el bloqueo.",
    server: "No se pudo completar la solicitud de moderación.",
    conflict: "El bloqueo ya se levantó.",
  },
  accounts: "Cuentas afectadas",
  bannedBy: "Bloqueado por",
  liftedBy: "Levantado por",
  bannedAt: "Fecha del bloqueo",
};
