import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Boletín",
  tags: {
    newsletter: "Boletín",
    credits: "Créditos",
  },
  enum: {
    offer: {
      available: "Disponible",
      pendingConfirmation: "Esperando confirmación del correo",
      active: "Bono activo",
      notEligible: "No disponible",
      networkLimit: "Tu cuenta no puede recibir el bono del boletín este mes.",
    },
  },
  response: {
    balance: "Saldo de créditos disponible",
    offer: "Estado del bono",
    email: "Correo electrónico de la cuenta",
    bonusCredits: "Créditos extra al mes",
    freeRefillAt: "Próxima recarga de créditos gratis",
  },
  get: {
    title: "Bono de créditos del boletín",
    titleShort: "Bono del boletín",
    description:
      "Comprueba si tu cuenta puede recibir el bono mensual del boletín. Solo para cuentas registradas.",
  },
  post: {
    title: "Activar bono de créditos del boletín",
    titleShort: "Activar bono del boletín",
    description:
      "Suscribe el correo de tu cuenta al boletín para recibir créditos gratis extra cada mes. Solo una vez por cuenta.",
  },
  errors: {
    validation: {
      title: "Solicitud no válida",
      description: "No se pudo procesar la solicitud",
    },
    unauthorized: {
      title: "Cuenta necesaria",
      description:
        "Necesitas una cuenta para recibir el bono del boletín. Regístrate gratis o inicia sesión.",
    },
    forbidden: {
      title: "Operación no permitida",
      description: "No puedes reclamar este bono",
    },
    notFound: {
      title: "Cuenta no encontrada",
      description: "No encontramos tu cuenta.",
    },
    internal: {
      title: "Algo salió mal",
      description:
        "No pudimos comprobar el bono del boletín. Inténtalo de nuevo.",
    },
  },
  success: {
    title: "Listo",
    description: "Estado del bono del boletín cargado",
  },
  widget: {
    available:
      "Las cuentas que cumplan los requisitos pueden recibir {{bonusCredits}} créditos gratuitos extra al mes",
    availableHint:
      "Suscribe {{email}} al boletín. Primero te enviaremos un enlace de confirmación.",
    claim: "Confirma tu suscripción al boletín",
    pending:
      "Busca el enlace de confirmación en {{email}}. Después de confirmar, podrás comprobar si se aplicó el bono.",
    notEligible: "El bono no está disponible para esta cuenta.",
    refill: "Los créditos gratis se renuevan el {{date}}.",
  },
};
