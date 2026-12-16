import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    credits: "créditos",
    freeTier: "uso gratis",
  },
  get: {
    title: "Aviso de uso gratis",
    titleShort: "Aviso de uso gratis",
    description:
      "Tu uso gratis ahora mismo: la fase de esta hora, tu nivel, su límite diario y el siguiente paso que te da más créditos.",
    stage: "Fase de esta hora",
    nextSlotAt: "Próxima franja horaria",
    tier: "Tu nivel gratis",
    prompt: "Siguiente paso",
    promptReason: "Por qué ahora",
    freeAllowance: "Créditos gratis al mes",
    freeLeft: "Créditos gratis restantes",
    dailyLimit: "Límite diario en horas pico",
    nextDailyLimit: "Límite diario con el siguiente paso",
    notifyAvailable: "Aviso por email cuando vuelva a haber capacidad",
    success: {
      title: "Estado del uso gratis cargado",
      description: "Tu estado de uso gratis está al día.",
    },
  },
  post: {
    title: "Evento del aviso de uso gratis",
    titleShort: "Evento del aviso",
    description:
      "Registra si un aviso de uso gratis se mostró, se usó o se cerró, o programa un email para cuando abra la próxima franja horaria.",
    metric: {
      label: "Evento",
      description: "mostrado, clic, cerrado o aviso",
    },
    stage: {
      label: "Fase",
      description: "La fase horaria en la que se mostró el aviso",
    },
    prompt: {
      label: "Aviso",
      description: "signup, newsletter, plan o slotFull",
    },
    clientEventId: "ID del evento",
    recorded: "Registrado",
    notifyAt: "El email sale a las",
    success: {
      title: "Registrado",
      description: "El evento quedó registrado.",
    },
  },
  errors: {
    notifyUnavailable:
      "Los avisos por email necesitan una cuenta con una dirección a la que podamos entregar.",
    validation: {
      title: "Solicitud no válida",
      description: "Revisa los valores de evento, fase y aviso.",
    },
    network: {
      title: "Error de red",
      description: "Se cortó la conexión. Inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Sesión no iniciada",
      description: "Inicia sesión para usar esto.",
    },
    forbidden: {
      title: "No permitido",
      description: "Tu cuenta no puede usar esto.",
    },
    notFound: {
      title: "No encontrado",
      description: "No hay nada para esta solicitud.",
    },
    server: {
      title: "Error del servidor",
      description:
        "No se pudo cargar ni guardar tu estado de uso gratis. Vuelve a intentarlo en un momento.",
    },
  },
  prompt: {
    dismiss: "Cerrar",
    used: "Este mes has usado {{used}} de tus {{allowance}} créditos gratis.",
    busy: "Hora pico en el uso gratis.",
    signup: {
      title:
        "Regístrate gratis: +{{bonus}} créditos al mes y tus chats guardados",
      benefit:
        "Con una cuenta sumas {{bonus}} créditos cada mes y tienes tus chats en todos tus dispositivos.",
      limited:
        "Hora pico: como invitado tienes {{limit}} créditos gratis al día. Con una cuenta gratis, {{next}}.",
      cta: "Regístrate gratis",
    },
    newsletter: {
      title: "Confirma la newsletter: +{{bonus}} créditos al mes",
      benefit: "La newsletter suma {{bonus}} créditos a tu cuenta cada mes.",
      limited:
        "Hora pico: con cuenta tienes {{limit}} créditos gratis al día. Con la newsletter, {{next}}.",
      consent:
        "Suscribe {{email}}. Un clic en el correo lo confirma y otro te da de baja.",
      cta: "Consigue +{{bonus}} créditos",
      claiming: "Suscribiendo...",
      pending: "Ya casi: haz clic en el enlace que enviamos a {{email}}.",
    },
    plan: {
      title: "Starter: {{credits}} créditos al mes por {{price}}",
      benefit: "Los créditos de pago nunca esperan a los límites gratis.",
      limited:
        "Hora pico: el uso gratis tiene un tope de {{limit}} créditos al día. Los créditos de pago, no.",
      cta: "Quiero Starter",
    },
  },
  widget: {
    stage: {
      normal: "Normal",
      prompt: "Mucho tráfico",
      limited: "Límites diarios activos",
      slotFull: "Esta hora está llena",
      exhausted: "Lo de hoy ya se agotó",
    },
    tier: {
      guest: "Invitado",
      account: "Cuenta",
      accountNewsletter: "Cuenta + newsletter",
    },
    nextSlot: "Próxima franja {{time}}",
    none: "Nada que sumar por ahora.",
  },
};
