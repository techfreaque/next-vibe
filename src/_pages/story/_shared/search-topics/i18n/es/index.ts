import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  related: "Guías y comparativas relacionadas",
  topics: {
    home: {
      title: "Chat de IA sin censura: elige el modelo | {{appName}}",
      description:
        "Abre un chat de IA sin censura en tu navegador con créditos gratis para invitados. Elige el modelo y guarda el historial de incógnito en este dispositivo.",
      heading: "¿Cómo abro un chat sin censura?",
      answer:
        "Abre un chat de incógnito y elige un modelo sin censura. Confirma una sola vez que tienes al menos 18 años. Puedes usar los créditos de invitado sin crear una cuenta.",
      link: "Abrir el chat de IA sin censura",
    },
    guest: {
      title: "Chat IA sin censura ni registro: créditos gratis",
      description:
        "Prueba modelos de IA sin censura en el navegador, sin correo ni tarjeta. Empieza con créditos mensuales de invitado y guarda el historial en tu dispositivo.",
      heading: "¿Qué hago si me quedo sin créditos de invitado?",
      answer:
        "Los créditos de invitado se renuevan cada mes. Puedes esperar al siguiente cupo o abrir una cuenta gratuita para tener créditos adicionales. El historial de incógnito se queda en este navegador.",
      link: "Chatear sin registrarme",
    },
    api: {
      title: "API de LLM sin censura (2026): SDK OpenAI y Anthropic",
      description:
        "Usa LLMs abliterados, UncensoredLM y medios con los SDK de OpenAI o Anthropic. IDs reales, precios por crédito y código listo. Cualquier compra activa la API.",
      heading: "¿Cómo envío la primera petición a la API?",
      answer:
        "Con una compra se activa el acceso a la API. Crea una clave, indica en el SDK la dirección de abajo y usa un ID de la tabla. Antes de llamar a un modelo sin censura, confirma una vez que tienes 18 años o más.",
      link: "Usar la API de LLM sin censura",
    },
    platforms: {
      title: "Mejores plataformas de IA sin censura (2026)",
      description:
        "Compara 14 plataformas de IA sin censura lado a lado: Venice, NanoGPT, OpenRouter, Janitor AI, apps locales y {{appName}}. Precios reales, filtros y API.",
      heading: "¿Con qué plataforma empiezo?",
      answer:
        "Si quieres probar modelos rápido en el navegador, elige una plataforma con créditos de invitado gratis. Para programar, revisa IDs de modelo, precios y soporte de API. Para uso local sin nube, usa Ollama o LM Studio.",
      link: "Comparar plataformas de IA sin censura",
    },
    gpt5: {
      title: "{{lab}} {{model}}: ficha original y modelo sustituto",
      description:
        "¿Buscas {{model}}? Consulta la ficha original y ve cómo {{successor}} atiende las solicitudes antiguas en {{appName}}.",
      heading: "¿Qué pasa si eliges GPT-5 hoy?",
      answer:
        "Abre la ficha del sustituto indicado aquí para ver qué modelo está disponible. Las solicitudes antiguas de GPT-5 en {{appName}} usan el sustituto, con su precio, contexto y herramientas. Los datos de abajo sirven para comparar con el GPT-5 original.",
      link: "Ver la ficha de GPT-5 y su sucesor",
    },
    lustify: {
      title: "Lustify v8 en línea: imágenes sin censura a partir de texto",
      description:
        "Prueba Lustify v8 sin instalar nada. Consulta el precio por imagen y aprende a escribir instrucciones para este modelo sin censura.",
      heading: "Cómo escribir un prompt para Lustify v8",
      answer:
        "Describe el sujeto, la pose, el encuadre, la iluminación y el estilo. Genera una imagen y cambia un detalle cada vez para ver cómo responde el modelo. Si ya tienes una foto, usa un modelo de edición de imágenes.",
      link: "Ver el modelo Lustify v8 y su precio",
    },
    venice: {
      title: "Venice Uncensored 1.2 en línea: chat, precio e ID de API",
      description:
        "Prueba Venice Uncensored 1.2 en el chat. Consulta el precio, la ventana de contexto y el ID exacto de la API. Compáralo con la versión Role Play.",
      heading: "¿Cómo pruebo Venice Uncensored 1.2?",
      answer:
        "Abre un chat desde esta ficha para redactar o hacer preguntas generales. Para una conversación larga con un personaje, elige la versión Role Play. Si vas a usarlo en código, copia el ID exacto de la ficha técnica.",
      link: "Ver la ficha de Venice Uncensored 1.2",
    },
    deepseek: {
      title: "DeepSeek R1 y V4 Pro: ficha, sustituto y precios",
      description:
        "Compara DeepSeek R1 con V4 Pro. Consulta qué modelo atiende ahora las solicitudes de R1 y qué ofrece V4 Pro para entradas largas.",
      heading: "DeepSeek R1 hoy: ¿qué modelo conviene usar?",
      answer:
        "Para reproducir un resultado de R1, conserva el modelo y los ajustes originales donde esa versión siga disponible. En {{appName}}, las solicitudes de R1 pasan a V4.1 Flash. Para entradas largas, compara las ventanas de contexto y considera V4 Pro. Para chatear sin censura, elige V4.1 Flash Uncensored.",
      link: "Comparar DeepSeek R1 con V4 Pro",
    },
    wan30: {
      title: "¿Wan 3.0 sin censura? Qué permite y precio por clip",
      description:
        "Wan 3.0 de Alibaba convierte texto o una imagen en vídeo con audio nativo de hasta 30 segundos. Mira qué filtros hay en {{appName}} y el precio por clip.",
      heading: "¿Es Wan 3.0 un modelo sin censura?",
      answer:
        "En {{appName}}, no. Wan 3.0 está en el nivel Abiertos: no añadimos filtro propio, pero el proveedor mantiene su moderación y un intento rechazado no cuesta nada. Para vídeo sin censura en {{appName}}, elige Seedance 2.5 Uncensored o Seedance 2.5 Flash Uncensored; para imágenes, Lustify v8 o Chroma.",
      link: "Wan 3.0: filtros y precio por clip",
    },
    seedance25: {
      title: "¿Seedance 2.5 Flash sin censura? Filtros y precio",
      description:
        "Seedance 2.5 Flash de ByteDance crea vídeo con audio hasta 30 s. Compara la versión Abierta con Seedance 2.5 Uncensored y Flash Uncensored en {{appName}}.",
      heading: "¿Es Seedance 2.5 Flash un modelo sin censura?",
      answer:
        "El Seedance 2.5 Flash estándar está en el nivel Abiertos: aplica la moderación del proveedor y un trabajo rechazado no cuesta nada. Para vídeo sin censura en {{appName}}, elige Seedance 2.5 Uncensored o Seedance 2.5 Flash Uncensored tras confirmar mayoría de edad (+18).",
      link: "Seedance 2.5 Flash: filtros y precio",
    },
    seedream45: {
      title: "Seedream 4.5: reglas NSFW, precio por imagen y edición",
      description:
        "Seedream 4.5 de ByteDance genera y edita imágenes con texto y fotos de referencia. Conoce sus límites NSFW, el precio por imagen y las opciones sin censura.",
      heading: "¿Puede Seedream 4.5 crear imágenes NSFW?",
      answer:
        "No de forma fiable. Seedream 4.5 está en nuestro nivel Abiertos: filtros ligeros, y tanto ByteDance como el proveedor mantienen sus propias normas de contenido, así que las peticiones explícitas pueden rechazarse en origen. Nosotros no añadimos ningún filtro encima. Para imágenes explícitas, cambia a Lustify v8 o Chroma en el nivel Sin censura. Seedream 5.5 es la versión más reciente de este modelo.",
      link: "Seedream 4.5: límites NSFW y precio",
    },
    liberty: {
      title: "FreedomGPT Liberty: chatea online sin instalar la app",
      description:
        "Chatea con FreedomGPT Liberty en el navegador, sin app ni cuenta de FreedomGPT. Compáralo con otros modelos sin censura en un chat y ve el precio por mensaje.",
      heading: "¿Esto es la app de FreedomGPT?",
      answer:
        "No. {{appName}} ejecuta Liberty, el modelo propio de FreedomGPT, a través de la API de FreedomGPT, así que chateas con él en el navegador sin la app ni una cuenta de FreedomGPT. FreedomGPT no dice sobre qué modelo está construido Liberty. Está en nuestro nivel Sin censura: confirma una vez que tienes 18 años o más y luego contrasta sus respuestas con otros modelos sin censura en el mismo hilo.",
      link: "FreedomGPT Liberty en el navegador",
    },
    arya: {
      title: "Gab AI Arya: chat online, ID de API y precio",
      description:
        "Chatea con Gab AI Arya en el navegador o llámalo por API como gab-ai-arya. Contrasta sus respuestas con UncensoredLM y modelos convencionales en el mismo hilo.",
      heading: "¿Puedo usar Arya a través de una API?",
      answer:
        "Sí. La API propia de Gab exige un plan Plus activo. En {{appName}}, cualquier compra da acceso a la API compatible con OpenAI, y Arya responde con el ID de modelo gab-ai-arya, servido a través de la API de Gab. En el navegador, confirma una vez que tienes 18 años o más y pregunta a Arya junto a otros modelos en un mismo chat.",
      link: "Gab AI Arya: chat y API",
    },
    fable52: {
      title: "Claude Fable 5.2: especificaciones, precio e ID de API",
      description:
        "Claude Fable 5.2, el razonador puntero de Anthropic, con 1M tokens de contexto. Consulta precio por mensaje, entradas e ID de API, y chatea con él online.",
      heading: "¿Qué es Claude Fable 5.2?",
      answer:
        "El modelo de razonamiento puntero de Anthropic, pensado para síntesis profunda y planificación a largo plazo. Sustituye a Fable 5.1 en {{appName}}: los chats y las llamadas a la API que piden Fable 5.1 o Fable 5 se ejecutan en 5.2. Lee texto e imágenes, llama a herramientas y maneja 1M tokens de contexto. Su ID de API es claude-fable-5.2. Mantiene los filtros de Anthropic; elige un modelo sin censura si quieres respuestas sin ellos.",
      link: "Claude Fable 5.2: ficha y precio",
    },
    deepseekR1: {
      title: "DeepSeek R1: ficha, sustituto y chat online",
      description:
        "DeepSeek R1 es el modelo de razonamiento abierto de enero de 2025. Mira su ficha, qué modelo responde hoy a R1 en {{appName}} y cuándo conviene V4 Pro.",
      heading: "¿Qué es DeepSeek R1 y qué lo sustituyó?",
      answer:
        "El modelo de razonamiento de pesos abiertos que DeepSeek lanzó en enero de 2025: 671.000 millones de parámetros, 164.000 tokens de contexto, solo texto. En {{appName}} es un modelo heredado: los chats y llamadas a la API que piden R1 pasan a DeepSeek V4.1 Flash, la opción barata para el día a día. Para razonamientos largos, elige DeepSeek V4 Pro con 1 millón de tokens de contexto. Para respuestas sin negativas, DeepSeek V4.1 Flash Uncensored.",
      link: "DeepSeek R1: ficha y sustituto",
    },
    deepseekV4Pro: {
      title: "DeepSeek V4 en línea: chat con V4 Pro, precio e ID de API",
      description:
        "Prueba el modelo Pro de la familia DeepSeek V4. Consulta contexto, precio e ID de API, y cuándo elegir DeepSeek Flash para chatear sin censura.",
      heading: "¿Qué modelo de DeepSeek V4 te conviene?",
      answer:
        "Usa V4 Pro para un texto largo, un proyecto de código o una tarea con herramientas. Para probarlo, abre un chat y pídele que resuelva un problema concreto. Para respuestas sin censura, cambia a DeepSeek V4.1 Flash Uncensored.",
      link: "DeepSeek V4 Pro: 1M de contexto y API",
    },
    deepseekFlashUncensored: {
      title: "DeepSeek V4.1 Flash Uncensored: abliterado y online",
      description:
        "Chatea online con DeepSeek V4.1 Flash Uncensored: DeepSeek abliterado, 1M de contexto, lee imágenes, ID de API venice-deepseek-v4.1-flash-uncensored.",
      heading: "¿Qué es DeepSeek V4.1 Flash Uncensored?",
      answer:
        "La versión abliterada de DeepSeek V4.1 Flash que ofrece Venice.ai: el modelo convencional, ligeramente modificado para que deje de esquivar preguntas. Mismo entrenamiento y misma visión del mundo: el enfoque de DeepSeek sigue marcando las respuestas políticas. Lee imágenes, llama herramientas y admite 1 millón de tokens de contexto. ID de API: venice-deepseek-v4.1-flash-uncensored. Confirmas una sola vez que tienes 18 años o más. La alternativa sin censura más barata es GLM 5.3 Flash Uncensored.",
      link: "DeepSeek V4.1 Flash Uncensored en el navegador",
    },
    glmFlashUncensored: {
      title: "GLM 5.3 Flash Uncensored: GLM abliterado, chat y API",
      description:
        "GLM 5.3 Flash Uncensored es el GLM de Z.AI sin negativas: MoE de 320.000 millones, 1M de contexto, lee imágenes y usa herramientas. Chat online o por API.",
      heading: "¿Qué es GLM 5.3 Flash Uncensored?",
      answer:
        "El GLM 5.3 Flash de Z.AI, abliterado: sin negativas, con el mismo entrenamiento y la misma visión del mundo, también en política. Es un mixture-of-experts de 320.000 millones de parámetros que lee imágenes, llama herramientas y admite 1 millón de tokens de contexto, servido por Venice.ai, NanoGPT y otros proveedores. ID de API: glm-5.3-flash-uncensored. Confirmas una sola vez que tienes 18 años o más. Para el razonamiento más exigente, sube a GLM 5.3 Uncensored.",
      link: "GLM 5.3 Flash Uncensored: chat y API",
    },
  },
};
