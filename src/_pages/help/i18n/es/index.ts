import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  nav: {
    home: "Inicio",
  },
  breadcrumb: "Ayuda",
  meta: {
    contact: {
      title: "Ayuda de {{appName}}: créditos, chat y API",
      description:
        "Consulta para qué sirven los créditos, cómo iniciar un chat sin censura o dónde está tu clave API. Si sigues con dudas, contacta con el soporte de {{appName}}.",
      category: "Soporte",
      imageAlt: "Centro de ayuda de {{appName}}",
      keywords:
        "ayuda {{appName}}, FAQ {{appName}}, soporte chat IA, ayuda IA sin censura, créditos IA, acceso API IA",
      ogTitle: "Centro de ayuda IA sin censura | {{appName}}",
      ogDescription:
        "Respuestas rápidas sobre modelos de IA sin censura, créditos gratis, privacidad, API y autoalojamiento.",
      twitterTitle: "Centro de ayuda IA sin censura | {{appName}}",
      twitterDescription:
        "Respuestas sobre IA sin censura, créditos gratis, API y soporte directo.",
    },
  },
  pages: {
    help: {
      title: "¿Cómo podemos ayudarte?",
      subtitle:
        "Primero, respuestas rápidas. Guías para profundizar. Una persona cuando la necesites.",
      guide: {
        title: "Pregunta a la guía del sitio",
        body: "Abre un chat con el mapa del sitio. Pregunta adónde ir o cómo empezar.",
        open: "Abrir el chat de la guía",
        apiKeys: "Claves de API",
        prompt:
          "Ayúdame a usar {{appName}}. Primero pregúntame qué quiero hacer. Luego explica brevemente el siguiente paso y enlaza la página adecuada usando solo el directorio de abajo. Indica cuándo hace falta contactar con soporte.",
      },
      topics: {
        title: "Encuentra tu camino",
        models: {
          title: "Modelos",
          body: "Compara {{modelCount}} modelos de chat por precio, contexto y nivel de censura.",
        },
        uncensored: {
          title: "Chat de IA sin censura",
          body: "Qué modelos sin censura responden sin rodeos y cómo empezar.",
        },
        skills: {
          title: "Skills",
          body: "Especialistas y personajes listos para usar. O crea el tuyo.",
        },
        studio: {
          title: "Media Studio",
          body: "Imágenes, vídeo, música, voz y transcripción en un solo lugar.",
        },
        pricing: {
          title: "Planes y créditos",
          body: "Qué incluye un plan, cómo funcionan los créditos y cómo recargar.",
        },
        api: {
          title: "Documentación de la API",
          body: "Endpoints compatibles con OpenAI y Anthropic, con ejemplos para copiar.",
        },
        selfHost: {
          title: "Autoalojamiento",
          body: "Ejecuta tu propia instancia desde el código abierto.",
        },
        security: {
          title: "Seguridad y datos",
          body: "Alojamiento en Alemania, cifrado en tránsito, estado en reposo y DPA.",
        },
      },
      directSupport: {
        title: "Soporte directo",
        footerLabel: "Ayuda y soporte",
        note: "El formulario y el correo llegan directamente a nuestro equipo, junto con Discord para la comunidad. No ofrecemos chat en vivo ni soporte telefónico.",
        formCta: "Enviar mensaje",
        statusCta: "Estado del servicio",
      },
      info: {
        title: "¿Sigues atascado? Escríbenos",
        intro:
          "Envía un mensaje abajo o contáctanos directamente. Leemos cada solicitud.",
        discord: "Discord",
      },
      notAllowed: {
        title: "Lo que no está permitido",
        intro:
          "No añadimos filtros propios y el contenido ofensivo pero legal está permitido. Esto es ilegal uses el modelo que uses, y está prohibido en {{appName}}:",
        items: {
          csam: "Contenido sexual con menores en cualquier forma, también dibujos, ficción o imágenes de IA.",
          intimate:
            "Imágenes, vídeos o audios íntimos o sexuales de una persona real sin su consentimiento, deepfakes incluidos.",
          deepfakes:
            "Imágenes falsas o clones de voz de personas reales que se hacen pasar por auténticos para engañar, difamar, acosar o chantajear.",
          impersonation:
            "Hacerse pasar por una persona, empresa o autoridad real para estafar o hacer phishing.",
          otherLaw:
            "Cualquier otro uso que infrinja la ley, por ejemplo incitar a la violencia.",
        },
        consequences:
          "Si nos enteramos, podemos borrar el contenido y cerrar la cuenta sin previo aviso. Cuando la ley lo exige, sobre todo con material de abuso sexual infantil, lo denunciamos a las autoridades.",
        link: "Todas las reglas en nuestras Condiciones del servicio",
      },
      guides: {
        title: "Guías populares",
      },
      faq: {
        title: "Preguntas frecuentes",
        more: "Leer más",
        questions: {
          q1: {
            question: "¿Qué es {{appName}}?",
            answer:
              "{{appName}} es una plataforma de chat con IA con {{modelCount}} modelos: populares, abiertos y sin censura. Tú eliges el modelo y con él cuánto filtro quieres. Además: skills, carpetas, generación de medios y una API.",
          },
          q2: {
            question: "¿Qué métodos de pago aceptáis?",
            answer:
              "Tarjeta mediante Whop. Criptomonedas (Bitcoin, Ethereum y monedas estables) mediante NOWPayments. Los planes empiezan en {{subscriptionPrice}} al mes. Con una suscripción puedes recargar con paquetes de créditos.",
          },
          q3: {
            question: "¿Cómo funciona el sistema de créditos?",
            answer:
              "Cada uso consume créditos. Puedes empezar con los gratis. Con facturación mensual, cada pago añade créditos: {{subscriptionPrice}} por {{subscriptionCredits}}, {{plusPrice}} por {{plusCredits}}, {{proPrice}} por {{proCredits}}, {{ultraPrice}} por {{ultraCredits}}. Si tienes una suscripción, puedes recargar con paquetes de {{packPrice}} por {{packCredits}} créditos. Los créditos de los paquetes nunca vencen y sirven para los {{modelCount}} modelos de IA.",
          },
          q4: {
            question: "¿Mis datos son privados y seguros?",
            answer:
              "Las carpetas privadas solo las ves tú. El modo incógnito mantiene el historial del chat fuera de nuestros servidores, aunque los archivos multimedia generados sí se guardan allí. Desde Ajustes puedes exportar todos tus datos o eliminar tu cuenta y los datos personales vinculados. Nunca vendemos tus datos.",
          },
          q5: {
            question: "¿Puedo probarlo sin cuenta?",
            answer:
              "Sí. Los invitados reciben hasta {{freeCreditsGuest}} créditos gratis al mes. Una cuenta gratuita y verificada lo sube a {{freeCreditsSignedIn}}, y una suscripción confirmada al boletín a {{freeCreditsMax}}.",
          },
          q6: {
            question:
              "¿Qué diferencia hay entre modelos abliterados y sin censura?",
            answer:
              "Los modelos abliterados son modelos populares a los que se les ha quitado el reflejo de negarse, así que responden en lugar de esquivar. Uncensored LM es distinto: está entrenado con libros y documentos prohibidos en el internet convencional, y el resultado es un modelo con opiniones políticas a contracorriente.",
          },
          longChats: {
            question: "¿Cómo guardo un chat largo o una campaña?",
            answer:
              "Empieza en Privado para guardar el chat en tu cuenta. Los chats de incógnito se quedan en el navegador que usaste. Descarga una copia antes de borrar los datos del sitio o cambiar de navegador. En el menú del chat, elige Exportar y luego Markdown (legible) o JSON (todos los datos). Cuando la IA resume los mensajes antiguos, puedes seguir leyendo los originales en el chat. Lleva un diario de campaña en Documentos, dentro de Cortex. Pídele a la IA que lo lea al inicio de cada sesión y lo actualice al terminar. Puedes aumentar el límite de memoria de la conversación de un favorito o de una habilidad propia hasta el límite del modelo. Enviar más historial puede encarecer cada respuesta.",
          },
          q7: {
            question: "¿Cómo consigo acceso a la API?",
            answer:
              "Las claves API se desbloquean con tu primera compra, un plan o un paquete de créditos. Los créditos gratis no desbloquean la API. Después creas una clave en tu cuenta y apuntas cualquier cliente de OpenAI o Anthropic a nuestra URL base.",
          },
          q8: {
            question: "¿Puedo ejecutar {{appName}} en mi propio servidor?",
            answer:
              "Sí. El código es abierto. Clona el repositorio, ejecuta bun i y vibe dev, y termina la configuración en el navegador. Puedes conectar tu instancia a tu cuenta de {{appName}}.",
          },
          q9: {
            question: "¿Puede la IA trabajar sola, como Codex?",
            answer:
              "Sí. En el chat ejecuta hasta {{steps}} pasos con herramientas por respuesta sin preguntarte: busca en la web, lee páginas, guarda en tus memorias y documentos y genera imágenes o vídeos. Ajusta el límite entre {{minSteps}} y {{maxSteps}} en los ajustes del chat. Autopilot avanza con tu trabajo pendiente a horas fijas mientras no estás. Para código, una instancia autoalojada pasa las tareas a Claude Code, Codex u OpenCode en tu propio equipo.",
          },
          q10: {
            question: "¿Por qué una respuesta a veces tarda tanto?",
            answer:
              "Algunos modelos piensan antes de escribir, y los modelos grandes en proveedores saturados responden más lento. Mientras el modelo trabaja, el chat muestra «Pensando…» o «Recibiendo la respuesta…», así sabes que sigue en marcha. Si un proveedor está saturado o agotó su cuota, reintentamos automáticamente. Si se corta la conexión con el proveedor, ves al instante un mensaje claro y puedes reintentar o cambiar de modelo. Lo ya hecho se conserva. ¿Quieres velocidad? Elige un modelo más pequeño.",
          },
          q11: {
            question: "¿Hay una aplicación móvil?",
            answer:
              "{{appName}} funciona en cualquier navegador móvil en iOS y Android con el mismo chat, Media Studio y funciones de cuenta. Actualmente no hay ninguna app publicada en App Store ni Google Play. El repositorio de código abierto next-vibe incluye un destino móvil Expo / React Native en beta que los desarrolladores pueden compilar desde el código fuente.",
          },
        },
      },
    },
  },
};
