import { regionalCountryNames } from "next-vibe/core/i18n/core/regions";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Leads",
  countries: {
    ...regionalCountryNames("es"),
    global: "Global",
    de: "Alemania",
    pl: "Polonia",
    fr: "Francia",
    us: "Estados Unidos",
  },
  languages: {
    it: "Italiano",
    es: "Español",
    sk: "Eslovaco",
    hi: "Hindi",
    pt: "Portugués",
    id: "Indonesio",
    en: "Inglés",
    de: "Alemán",
    pl: "Polaco",
    fr: "Francés",
  },
  enums: {
    campaignType: {
      leadCampaign: "Campaña de leads",
      newsletter: "Newsletter",
      signupNurture: "Bienvenida tras registro",
      retention: "Retención",
      winback: "Recuperación",
      transactional: "Transaccional",
      notification: "Notificación",
      system: "Sistema",
    },
    emailJourneyVariant: {
      uncensoredConvert: "Converso sin censura",
      sideHustle: "Ingreso extra",
      quietRecommendation: "Recomendación discreta",
      signupNurture: "Bienvenida tras registro",
      retention: "Retención",
      winback: "Recuperación",
      newsletterMay2026: "Newsletter mayo 2026",
      newsletterNov2026: "Newsletter noviembre 2026",
    },
    emailCampaignStage: {
      notStarted: "No iniciada",
      initial: "Inicial",
      followup1: "Seguimiento 1",
      followup2: "Seguimiento 2",
      followup3: "Seguimiento 3",
      nurture: "Fidelización",
      reactivation: "Reactivación",
    },
    leadStatus: {
      new: "Nuevo",
      pending: "Pendiente",
      campaignRunning: "Campaña en curso",
      websiteUser: "Usuario web",
      newsletterSubscriber: "Suscriptor de newsletter",
      inContact: "En contacto",
      signedUp: "Registrado",
      subscriptionConfirmed: "Suscripción confirmada",
      unsubscribed: "Dado de baja",
      bounced: "Rebotado",
      invalid: "No válido",
    },
    leadSource: {
      website: "Sitio web",
      socialMedia: "Redes sociales",
      emailCampaign: "Campaña de correo",
      referral: "Referido",
      csvImport: "Importación CSV",
    },
  },
  tags: {
    campaigns: "Campañas",
    leads: "Leads",
  },
  post: {
    title: "Correo de prueba",
    titleShort: "Correo de prueba",
    description: "Envía un correo de prueba con datos de lead personalizados",
    form: {
      title: "Configuración del correo de prueba",
      description:
        "Configura los parámetros del correo de prueba y los datos del lead",
    },
    campaignType: {
      label: "Tipo de campaña",
      description: "Tipo de campaña de correo",
      placeholder: "Escribe el tipo de campaña",
    },
    emailJourneyVariant: {
      label: "Variante de recorrido",
      description: "Variante de prueba A/B para el recorrido de correo",
      placeholder: "Elige una variante de recorrido",
    },
    emailCampaignStage: {
      label: "Fase de la campaña",
      description: "Fase actual dentro de la campaña de correo",
      placeholder: "Elige una fase de la campaña",
    },
    testEmail: {
      label: "Correo de prueba",
      description: "Dirección a la que se enviará el correo de prueba",
      placeholder: "test@example.com",
    },
    leadData: {
      title: "Datos del lead",
      description: "Información del lead para renderizar la plantilla",
      businessName: {
        label: "Nombre de la empresa",
        description: "Nombre de la empresa",
        placeholder: "Acme Corporation",
      },
      contactName: {
        label: "Nombre de contacto",
        description: "Nombre de la persona de contacto",
        placeholder: "Juan Pérez",
      },
      website: {
        label: "Sitio web",
        description: "URL del sitio web de la empresa",
        placeholder: "https://example.com",
      },
      country: {
        label: "País",
        description: "Código de país",
        placeholder: "GLOBAL",
      },
      language: {
        label: "Idioma",
        description: "Código de idioma preferido",
        placeholder: "es",
      },
      status: {
        label: "Estado",
        description: "Estado del lead",
        placeholder: "NEW",
      },
      source: {
        label: "Origen",
        description: "Origen del lead",
        placeholder: "WEBSITE",
      },
      notes: {
        label: "Notas",
        description: "Notas adicionales sobre el lead",
        placeholder: "Añade notas adicionales",
      },
    },
    response: {
      title: "Resultado del correo de prueba",
      description: "Resultado del envío del correo de prueba",
      success: {
        content: "Enviado",
      },
      messageId: {
        content: "ID del mensaje",
      },
      testEmail: {
        content: "Correo de prueba",
      },
      subject: {
        content: "Asunto del correo",
      },
      sentAt: {
        content: "Enviado el",
      },
    },
    errors: {
      unauthorized: {
        title: "No autorizado",
        description: "Se requiere autenticación",
      },
      validation: {
        title: "Error de validación",
        description: "Parámetros de solicitud no válidos",
      },
      server: {
        title: "Error del servidor",
        description: "Ha ocurrido un error interno del servidor",
        detail: "Error en el envío de prueba: {{error}}",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ha ocurrido un error desconocido",
      },
      network: {
        title: "Error de red",
        description: "Ha ocurrido un error de red",
      },
      forbidden: {
        title: "Prohibido",
        description: "Acceso denegado",
      },
      notFound: {
        title: "No encontrado",
        description: "Recurso no encontrado",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Hay cambios sin guardar",
      },
      conflict: {
        title: "Conflicto",
        description: "Ha ocurrido un conflicto de datos",
      },
      templateNotFound: {
        title:
          "Sin plantilla para {{emailJourneyVariant}} / {{emailCampaignStage}}",
        description:
          "No se encontró plantilla de correo para los parámetros indicados",
      },
      sendingFailed: {
        title: "Error al enviar a {{recipient}} ({{subject}}): {{error}}",
        description: "No se pudo enviar el correo de prueba",
      },
    },
    success: {
      title: "Enviado",
      description: "Correo de prueba enviado correctamente",
    },
    selectionCriteria: "Criterios de selección SMTP",
    widget: {
      title: "Enviar correo de prueba",
      send: "Enviar correo de prueba",
      sending: "Enviando...",
      successMessage: "Correo de prueba enviado correctamente",
      sentTo: "Enviado a: ",
      subject: "Asunto: ",
      sentAt: "Enviado el: ",
      campaignConfig: "Configuración de campaña",
      sendAnother: "Enviar otro",
    },
  },
};
