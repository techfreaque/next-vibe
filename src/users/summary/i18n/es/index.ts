import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  errors: {
    validation: {
      title: "Solicitud de estadísticas inválidas",
      description: "Revisa el periodo y las fechas",
    },
    unauthorized: {
      title: "Inicia sesión para continuar",
      description: "Inicia sesión para ver las estadísticas",
    },
    forbidden: {
      title: "Admins only",
      description:
        "Necesitas el rol de administrador para ver las estadísticas",
    },
    notFound: {
      title: "No hay datos",
      description: "No hay datos para este periodo",
    },
    server: {
      title: "No podría calcular las estadísticas",
      description: "El servidor no compute estadísticas de usuario",
    },
    network: {
      title: "Error de red",
      description: "No podía llegar al servidor",
    },
    unknown: {
      title: "Error inesperado",
      description: "Algo salió mal las estadísticas de cálculo",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes cambios sin guardar",
    },
    conflict: {
      title: "Conflicto",
      description: "La solicitud entra en conflicto con los datos actuales",
    },
  },
  title: "Resumen de cuentas",
  description:
    "Consulta las altas de clientes y comprueba quién ha verificado su correo. Se excluyen las cuentas del personal y de prueba.",
  accounts: "Cuentas de clientes",
  signupsInPeriod: "Cuentas nuevas",
  reviewAccounts: "Revisar cuentas",
  pendingVerification: "Cuentas nuevas pendientes de verificación",
  signups: "Altas en 7 días",
  verified: "Correo verificado",
  unverified: "Correo sin verificar",
  reviewUnverified: "Cuentas nuevas por verificar ({{count}})",
  attention: "Pendiente de revisión",
  clear: "Todas las cuentas nuevas tienen un correo verificado.",
  unavailable: "Estado de verificación no disponible.",
  recent: "Actividad reciente",
  loading: "Cargando el resumen de cuentas…",
};
