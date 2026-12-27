import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Boletín",
  tags: {
    newsletter: "Boletín",
  },
  token: {
    label: "Código de confirmación",
    description: "El código del enlace en el correo de bienvenida",
    placeholder: "Pega el código que recibiste por correo",
  },
  response: {
    alreadyConfirmed: "Enlace ya utilizado",
    creditBonus: "Estado del bono del boletín",
    balance: "Saldo de créditos disponible",
    confirmed: "Confirmado",
    email: "Correo electrónico",
    bonusCredits: "Créditos de bonificación por mes",
  },
  post: {
    title: "Confirma tu correo para el boletín",
    titleShort: "Confirmar correo",
    description:
      "Confirma tu dirección de correo para completar la suscripción al boletín.",
    errors: {
      validation: {
        title: "Código no válido",
        description:
          "Falta el código de confirmación o tiene un formato incorrecto",
      },
      notFound: {
        title: "Enlace vencido o no válido",
        description:
          "Este enlace de confirmación no es válido. Suscríbete de nuevo para recibir otro.",
      },
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Inicia sesión para continuar",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes acceso",
      },
      internal: {
        title: "No se pudo confirmar",
        description: "Algo falló de nuestro lado. Prueba el enlace otra vez.",
      },
    },
    success: {
      title: "Correo confirmado",
      description: "Suscripción al boletín confirmada",
    },
  },
  widget: {
    bonusActive:
      "Tu asignación mensual incluye {{bonusCredits}} créditos extra por el boletín.",
    bonusUnavailable:
      "Tu cuenta no puede recibir el bono del boletín este mes.",
    bonusGuest:
      "El bono del boletín está disponible para las cuentas que cumplan los requisitos. Inicia sesión con este correo para consultar tus créditos.",
    bonusOtherAccount:
      "Puedes consultar el bono del boletín desde la cuenta vinculada a esta suscripción.",
    bonusCheckBalance:
      "Consulta tus créditos para comprobar si se aplicó el bono.",
    availableBalance: "Saldo disponible: {{balance}} créditos.",
    heroTitle: "Confirma tu suscripción al boletín",
    heroDescription:
      "Confirma tu dirección de correo para completar la suscripción al boletín.",
    confirmButton: "Confirmar mi correo",
    confirming: "Confirmando…",
    confirmedTitle: "Suscripción al boletín confirmada",
    confirmedDescription:
      "La suscripción al boletín ya se confirmó con este enlace.",
    startChatting: "Empieza a chatear",
  },
};
