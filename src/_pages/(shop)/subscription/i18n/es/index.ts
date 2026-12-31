import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  plansPage: {
    other: "Otros métodos de pago",
    benefits:
      "Recibe más créditos al mes, compra paquetes que no caducan y usa la API. Con el mismo saldo puedes chatear, también con modelos sin censura, y usar las funciones de imagen, vídeo y voz disponibles.",
    renews: "Se renueva el {{date}} por {{price}}.",
    renewsOn: "Se renueva el {{date}}.",
    ends: "Termina el {{date}}. No te cobraremos nada más.",
    chatBack: "Volver a tu chat",
    chatUnsent: "Lo que escribiste sigue ahí. Solo tienes que enviarlo.",
  },
  buyHeading: "Planes y paquetes de créditos",
  subscription: {
    title: "Créditos y suscripción",
    description: "Administra tus créditos y tu suscripción mensual",
    billingInterval: "Frecuencia de facturación",
    currentPeriodStart: "Inicio del período actual",
    nextBillingDate: "Próxima fecha de facturación",
    endsOn: "La suscripción termina el",
    canceledOn: "Cancelada el",
    endedOn: "Finalizada el",
    cancellation: {
      title: "Cancelación programada",
      description:
        "Tu suscripción terminará el {{date}}. Mantendrás el acceso hasta ese día.",
    },
    canceled: {
      title: "Suscripción cancelada",
    },
    manage: {
      stripe: {
        button: "Administrar suscripción",
      },
      nowpayments: {
        button: "Ver detalles de la suscripción",
        info: "Tu suscripción se gestiona por correo electrónico. Revisa tu bandeja de entrada para ver los enlaces de pago y los detalles que te envió NOWPayments.",
      },
      portal: {
        error: "No se pudo abrir el portal de facturación. Inténtalo de nuevo.",
      },
    },
    overview: {
      howItWorks: {
        title: "Cómo funcionan los créditos",
        description:
          "Un mismo saldo para todos los modelos. Empieza con créditos gratis o elige un plan de pago.",
        expiring: {
          title: "Planes mensuales",
          description:
            "Planes desde {{minPrice}} hasta {{maxPrice}} al mes, con hasta {{maxCredits}} créditos. Incluyen los {{modelCount}} modelos.",
        },
        permanent: {
          title: "Paquetes de créditos",
          description:
            "Solo puedes comprar paquetes con una suscripción activa. Cada paquete cuesta {{packPrice}} e incluye {{packCredits}} créditos que no caducan.",
        },
        free: {
          title: "Créditos gratis",
          description:
            "Sin cuenta, puedes usar hasta {{guest}} créditos gratuitos al mes. Hasta {{signedIn}} créditos gratuitos al mes con una cuenta verificada, o hasta {{max}} con el bono del boletín. Los créditos gratuitos no dan acceso a las claves de API ni permiten comprar paquetes.",
        },
      },
      plans: {
        title: "Planes de suscripción",
        chooseLink: "Comparar y elegir plan",
        perMonth: "{{price}} / mes",
        creditsPerMonth: "{{credits}} créditos / mes",
        perYear: "Facturación anual: {{price}} al año",
      },
      costs: {
        title: "Cuánto cuesta cada acción",
        features: {
          title: "Funciones",
          braveSearchLabel: "Brave Search (por búsqueda)",
          mojeekSearchLabel: "Mojeek Search (por búsqueda)",
          yepSearchLabel: "Yep Search (por búsqueda)",
          kagiSearchLabel: "Kagi Search (por búsqueda)",
          fetchUrlLabel: "Obtener el texto de una página web (por solicitud)",
        },
      },
    },
    tabs: {
      overview: "Resumen",
      buy: "Comprar créditos",
      history: "Historial",
      plans: "Planes",
    },
    purchaseSuccess: {
      planHeadline: "Tu plan ya está activo",
      packHeadline: "Tus créditos ya están aquí",
      plan: "Plan",
      credits: "Créditos",
      creditsMonthly: "{{credits}} créditos cada mes",
      creditsAdded: "Ya en tu saldo",
      creditsPending: "Llegan en unos segundos",
      renewsOn: "Se renueva el",
      activeUntil: "Activo hasta",
      balance: "Tu saldo",
      reminder:
        "Te avisamos por correo {{days}} días antes de cada renovación.",
      startChatting: "Empieza a chatear",
      manage: "Gestionar suscripción",
    },
    payment: {
      success: {
        title: "Pago realizado",
        subscription:
          "Tu suscripción está activa. Los créditos estarán disponibles en breve.",
        credits:
          "Compraste el paquete de créditos. Los créditos estarán disponibles en breve.",
      },
    },
  },
  meta: {
    category: "Precios",
    imageAlt: "Precios de {{appName}}: créditos para todos los modelos de IA",
    keywords:
      "precios de chat con IA, precios de IA sin censura, IA con pago por mensaje, créditos de IA, {{appName}}",
    overview: {
      title: "Suscripción y precios IA sin censura | {{appName}}",
      heading: "Suscripción y precios de IA sin censura",
      description:
        "Hasta {{freeCredits}} créditos gratis al mes, sin tarjeta. Planes desde {{subPrice}} ({{subCredits}} a {{maxCredits}} créditos) para {{modelCount}} modelos sin censura y top.",
    },
    buyCredits: {
      title: "Planes y paquetes de créditos | {{appName}}",
      description:
        "Planes desde {{subPrice}} con {{subCredits}} créditos al mes. Para comprar paquetes de créditos necesitas una suscripción activa.",
    },
    prices: {
      title: "Precios de los modelos de IA | {{appName}}",
      description:
        "Lo que cuesta en créditos cada uno de los {{modelCount}} modelos de IA: chat, imágenes, vídeo, música y voz. {{subCredits}} créditos al mes desde {{subPrice}}.",
    },
    history: {
      title: "Historial de créditos | {{appName}}",
      description:
        "Todos tus movimientos de créditos: compras, asignaciones mensuales, ganancias por referidos y el costo de cada chat.",
    },
  },
};
