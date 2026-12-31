import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "¿Quién está detrás de {{appName}}? IA sin censura",
    category: "Acerca de",
    description:
      "Conoce al equipo de {{appName}}. Consulta el código en GitHub y descubre quién decide las reglas del chat sin censura y cómo funciona el modo incógnito.",
    imageAlt: "Acerca de {{appName}}",
    keywords: "sobre {{appName}}, IA sin censura, misión de IA, valores de IA",
    ogTitle: "IA sin censura y código abierto: sobre {{appName}}",
    ogDescription:
      "Conoce al equipo de {{appName}}: chat de IA sin censura de código abierto donde tú decides los límites.",
    twitterTitle: "IA sin censura y código abierto: sobre {{appName}}",
    twitterDescription:
      "Chat de IA sin censura de código abierto donde tú pones los límites. Conoce a {{appName}}.",
  },
  hero: {
    eyebrow: "Acerca de {{appName}}",
    title: "Una IA que te responde a ti.",
    subtitle:
      "{{modelCount}} modelos, {{skillCount}} habilidades y unas {{toolCount}} herramientas. SSH, correo, automatización del navegador y tareas programadas. Pruébalo gratis en {{appName}} o ejecútalo en tu equipo.",
    ctaPrimary: "Iniciar chat",
    ctaSecondary: "Lee la bitácora",
  },
  stats: {
    models: "Modelos de IA",
    skills: "habilidades",
    tools: "herramientas",
    founded: "Fundación",
  },
  backToHome: "Volver al inicio",
  title: "Acerca de {{appName}}",
  subtitle: "Pioneros en conversaciones de IA sin censura",
  description:
    "Desde {{foundedYear}}, {{appName}} reúne modelos de IA comerciales, abiertos y sin censura, sin un equipo de políticas que decida qué puedes preguntar. Tú eliges el modelo. Tú pones los límites.",
  values: {
    title: "Nuestros principios",
    description: "Cuatro reglas para cada función de {{appName}}.",
    excellence: {
      title: "Tú pones los límites",
      description:
        "Modelos convencionales, abiertos o sin censura. Elige el nivel de contenido en cada conversación.",
    },
    innovation: {
      title: "Código abierto, de principio a fin",
      description:
        "{{appName}} funciona con next-vibe, de código abierto en GitHub. Lee el código, haz un fork y ejecútalo en tu propio hardware.",
    },
    integrity: {
      title: "Privado por defecto",
      description:
        "El modo incógnito mantiene las conversaciones en tu dispositivo. Guardamos temporalmente los archivos generados por razones técnicas. Tus datos siguen siendo tuyos.",
    },
    collaboration: {
      title: "Desarrollamos en público",
      description:
        "En el blog publicamos la hoja de ruta, las decisiones de arquitectura y los caminos sin salida. Tus sugerencias nos ayudan a decidir qué añadir.",
    },
  },
  mission: {
    title: "Tu IA. Tus reglas.",
    subtitle: "Por qué existimos",
    description:
      "Los grandes proveedores de IA filtran las preguntas y no muestran sus reglas. Creemos que los adultos pueden decidir por sí mismos. Por eso {{appName}} reúne modelos convencionales, abiertos y sin censura y te deja elegir.",
    vision: {
      title: "La visión",
      description:
        "Un lugar para los mejores modelos de IA, convencionales, abiertos y sin censura. Tú decides los límites.",
    },
    approach: {
      title: "El enfoque",
      description:
        "Incorporamos rápido los mejores modelos y les damos herramientas de búsqueda, memoria y automatización. La privacidad viene de serie.",
    },
    commitment: {
      title: "El compromiso",
      description:
        "Precios transparentes, sin trucos. Puedes dejar la plataforma en cualquier momento y alojar el mismo código en tu equipo.",
    },
  },
  mentions: {
    title: "Dónde nos mencionan",
    directory: {
      description:
        "{{author}} incluye a {{appName}} en su directorio de proveedores de IA y compara las opciones para acceder a los modelos de cada uno.",
      link: "Consultar el directorio de proveedores",
    },
    benchmark: {
      description:
        "En su prueba de Qwen4, {{author}} recomienda {{appName}} para probar modelos abiertos y sin censura sin instalarlos en tu equipo.",
      link: "Leer la prueba de Qwen4",
    },
    roleplay: {
      description:
        "{{publisher}} recomienda {{appName}} para historias largas de rol y destaca que se puede cambiar de modelo en plena escena.",
      link: "Leer la comparativa de chatbots de rol",
    },
    filterless: {
      description:
        "{{publisher}} incluye a {{appName}} en su selección de chats de IA sin censura que puedes probar sin cuenta.",
      link: "Ver la ficha del chat gratuito",
    },
    weeklyLaunch: {
      description:
        "Los lectores de {{publisher}} votaron a {{appName}} como segundo mejor lanzamiento de la semana.",
      link: "Ver el premio",
    },
  },
  contact: {
    title: "¿Preguntas? Habla con nosotros.",
    description:
      "Sugerencias, colaboraciones, prensa o fallos. Una persona lee cada mensaje.",
    cta: "Contacta con nosotros",
    selfHost: "Instálalo en tu equipo.",
  },
  post: {
    title: "Sobre nosotros",
    description: "Endpoint de Sobre nosotros",
    form: {
      title: "Configuración de Sobre nosotros",
      description: "Configura los parámetros de Sobre nosotros",
    },
    response: {
      title: "Respuesta",
      description: "Datos de respuesta de Sobre nosotros",
    },
    errors: {
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Inicia sesión para continuar",
      },
      validation: {
        title: "Error de validación",
        description: "Parámetros de solicitud no válidos",
      },
      server: {
        title: "Error del servidor",
        description: "Ocurrió un error interno del servidor",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error desconocido",
      },
      network: {
        title: "Error de red",
        description: "Ocurrió un error de red",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes acceso",
      },
      notFound: {
        title: "No encontrado",
        description: "No se encontró el recurso",
      },
      conflict: {
        title: "Conflicto",
        description: "Hay un conflicto entre los datos",
      },
    },
    success: {
      title: "Operación completada",
      description: "La operación se completó correctamente",
    },
  },
};
