import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "API compatible con OpenAI y Anthropic | {{appName}}",
    description:
      "Compara {{appName}} con OpenRouter: una API compatible con OpenAI y Anthropic para {{modelCount}} modelos de chat, {{mediaModelCount}} multimedia e IA sin censura.",
    category: "Guía para desarrolladores",
    imageAlt: "{{appName}}: un endpoint de API para todos los modelos",
    keywords:
      "{{appName}}, alternativa a OpenRouter, una API para GPT Claude Gemini, API compatible con OpenAI, API compatible con OpenAI con muchos modelos, endpoint compatible con la API de Anthropic, API Anthropic Messages, API Responses, usar Claude Code con otros modelos, proveedor personalizado en Codex CLI, pasarela de API para LLM, API de modelos sin censura, API de imágenes compatible con OpenAI, API de texto a voz, API Whisper, API de generación de vídeo, API de generación de música",
  },
  hero: {
    backToBlog: "Volver al blog",
    category: "Guía para desarrolladores",
    readTime: "11 min de lectura",
    title: "Una clave de API. {{modelCount}} modelos. Tres formatos.",
    subtitle:
      "Usa Chat Completions, Responses o Anthropic Messages con una sola clave de {{appName}}. Conserva tu SDK, cambia la URL base y la clave y revisa el identificador del modelo. La misma clave funciona con {{mediaModelCount}} modelos multimedia.",
  },
  intro: {
    lead: "GPT de OpenAI, Claude de Anthropic, Gemini de Google. Tres SDK, tres claves, tres facturas, tres paneles. O peor: la herramienta que te gusta solo habla un formato, así que solo tiene acceso a los modelos de un proveedor.",
    p2: "{{appName}} reúne {{modelCount}} modelos de chat de {{providerCount}} laboratorios detrás de una sola clave y un solo saldo de créditos. Llámalos en formato OpenAI, Responses o Anthropic. Los mismos modelos en cada endpoint. Aquí tienes cómo funciona exactamente, cuánto cuesta y cuándo te conviene más ir directo al proveedor o usar un router.",
    access:
      "Lo primero: la API necesita una cuenta de pago. Viene con cualquier plan, desde {{subPrice}} al mes. Los créditos gratis y de bonificación no cuentan.",
    accessLink: "Ver planes con acceso a la API",
  },
  endpoints: {
    title: "Todos los endpoints, una sola clave",
    intro:
      "Todos los endpoints aceptan la misma clave y cobran del mismo saldo. Los tres formatos de chat sirven los mismos modelos.",
    chat: "POST /v1/chat/completions: OpenAI Chat Completions. Streaming por SSE que termina con data: [DONE], stream_options.include_usage y llamadas a herramientas. El formato que habla casi cualquier cliente compatible con OpenAI.",
    responses:
      "POST /v1/responses: la API Responses de OpenAI, el formato que habla Codex CLI. Streaming y herramientas. Sin estado: store es false y previous_response_id se rechaza con un 400, así que envía la entrada completa en cada turno.",
    messages:
      "POST /v1/messages: la API Anthropic Messages. Streaming y uso de herramientas. Es lo que usan Claude Code y los SDK de Anthropic.",
    countTokens:
      "POST /v1/messages/count_tokens: no cuesta créditos. Es una estimación local sin llamar al modelo y no cuenta para la protección antiabuso. Claude Code lo llama constantemente para medir su contexto.",
    models:
      "GET /v1/models: todos los modelos que tu clave puede llamar ahora mismo, con longitud de contexto, soporte de herramientas y precios. Un único cuerpo de respuesta que entienden tanto el SDK de OpenAI como el de Anthropic.",
    media:
      "Multimedia en formato OpenAI, {{mediaModelCount}} modelos: POST /v1/images/generations y /v1/images/edits, /v1/audio/speech, /v1/audio/transcriptions y /v1/audio/translations. Vídeo (POST /v1/videos) y música (POST /v1/music) funcionan como trabajos asíncronos: inicias, consultas el estado y descargas. GET /v1/models marca cada modelo con su modalidad.",
    auth: "La autenticación funciona de dos maneras en todos los endpoints. Authorization: Bearer sk-unb-... para clientes de OpenAI y para Claude Code con ANTHROPIC_AUTH_TOKEN. x-api-key: sk-unb-... para los SDK de Anthropic. Las claves empiezan por sk-unb-, se muestran una sola vez y solo se guarda su hash. Créalas en Ajustes > Claves de API, hasta 20 claves activas por cuenta.",
    baseUrlLabel: "URL base",
    baseUrlNote:
      "Para los SDK de OpenAI y herramientas al estilo OpenAI. El locale forma parte de la ruta. Solo define el idioma de los mensajes de error y sirve cualquier locale compatible, pero tiene que estar.",
    anthropicBaseUrlLabel: "URL base de Anthropic",
    anthropicBaseUrlNote:
      "Para los SDK de Anthropic y Claude Code. La misma URL sin /v1: ellos mismos añaden /v1/messages.",
  },
  switching: {
    title: "Cómo cambiar de OpenRouter a {{appName}}",
    intro:
      "¿Buscas una alternativa a OpenRouter? Ambos servicios aceptan solicitudes de Chat Completions en formato OpenAI. Conserva tu SDK de OpenAI y actualiza su configuración.",
    key: "Activa el acceso a la API en tu cuenta de {{appName}} y crea una clave nueva en la configuración.",
    baseUrl:
      "Configura el cliente de OpenAI con la URL base indicada arriba para tu idioma, incluido /v1.",
    model:
      "Llama a GET /v1/models en la nueva API y usa uno de los identificadores devueltos en el campo model.",
    routing:
      "Antes del cambio, revisa las opciones de enrutamiento propias de OpenRouter. Prueba con el modelo elegido las funciones que usa tu aplicación, como la transmisión en tiempo real o las llamadas a herramientas.",
    openrouterDocs: "Referencia de la API de OpenRouter",
  },
  samples: {
    title: "Código: tu SDK, nuestra URL base",
    intro:
      "Ninguna librería de cliente nueva. Los SDK oficiales de OpenAI y Anthropic funcionan tal cual. Sustituye sk-unb-YOUR_KEY por tu clave.",
    curl: {
      title: "curl",
      body: "La forma más rápida de comprobar que tu clave funciona. Un chat completion sencillo, sin instalar nada.",
      caption: "Chat completions con curl",
    },
    openai: {
      title: "SDK de OpenAI para Python",
      body: "Define base_url y api_key en el cliente y llama a chat.completions.create como siempre. Cualquier modelo de GET /v1/models va en el campo model, Claude y Gemini incluidos.",
      caption: "Chat completions con el SDK de OpenAI",
      responses:
        "El mismo cliente también habla la API Responses. Llama a client.responses.create. Recuerda que aquí no guarda estado: pasa la conversación entera como entrada en cada turno.",
      responsesCaption: "API Responses con el SDK de OpenAI",
    },
    anthropic: {
      title: "SDK de Anthropic para Python",
      body: "Define base_url sin /v1 y tu clave como api_key, y llama a messages.create. Los modelos de razonamiento ponen primero un bloque de pensamiento, así que el ejemplo imprime el bloque de texto, no el primer bloque.",
      caption: "API Messages con el SDK de Anthropic",
      countTokens:
        "¿Necesitas saber el tamaño antes de enviar? count_tokens devuelve una estimación sin llamar a ningún modelo. No gasta créditos.",
      countTokensCaption: "Cuenta tokens con curl",
    },
    models: {
      title: "Lista los modelos",
      body: "GET /v1/models es la fuente de verdad. Muestra exactamente qué ids puede llamar tu clave, con longitud de contexto, soporte de herramientas y precio por token.",
      caption: "Lista de modelos con curl",
    },
    media: {
      title: "Imágenes, voz, vídeo, música",
      body: "La misma clave, la misma URL base, los formatos multimedia de OpenAI. Los clientes de imágenes y audio del SDK de OpenAI funcionan sin cambios. Elige en GET /v1/models un modelo con la modalidad que necesitas.",
      imageCaption: "Genera una imagen con curl",
      async:
        "El vídeo y la música tardan minutos, así que se ejecutan como trabajos. El POST responde al momento con un id. Consulta su estado gratis y luego descarga el archivo. Un trabajo fallido no cuesta nada.",
      videoCaption: "Inicia un trabajo de vídeo",
      pollCaption: "Consulta el estado y descarga el MP4",
    },
  },
  ids: {
    title: "IDs de modelo: los nuestros o los del proveedor",
    intro:
      "No tienes que reescribir configuraciones que ya nombran un modelo. Aceptamos las formas de escribirlos más habituales.",
    ours: "Nuestros ids, tal como los lista GET /v1/models: claude-sonnet-5.5, gpt-6.1-sol, glm-5.3. Úsalos si empiezas de cero.",
    vendor:
      "Las variantes del proveedor también funcionan. IDs de Anthropic con fecha (claude-sonnet-4-5-20250929 se resuelve como claude-sonnet-4.5), números de versión con guiones, sufijos -latest, el sufijo de contexto [1m] e ids con puntos como gpt-5.5.",
    prefix:
      "Para los modelos compatibles, la API reconoce prefijos habituales como anthropic/ y openai/.",
    claudeFallback:
      "Solo en /v1/messages: si tu cuenta no puede llamar a un id de Claude, como los ids integrados que Claude Code envía en sus llamadas de fondo, se usa el Claude más reciente de la misma familia (Opus, Sonnet o Haiku) al que sí puedes llamar. Claude Code funciona sin variables de entorno extra. Cualquier otro id desconocido devuelve 404 model_not_found.",
  },
  tools: {
    title: "Usa Claude Code y Codex CLI con otros modelos",
    intro:
      "Los dos se conectan directamente. Sin proxy, sin capa de traducción, sin instalar nada.",
    p1: "Todos los ejemplos usan {{model}} por defecto. Ha superado ejecuciones reales de Claude Code y Codex CLI, llama a herramientas de forma fiable y cuesta poco por token de salida. Cuando todo funcione, cámbialo por el id que quieras.",
    claudeCode:
      "Esa es toda la respuesta a cómo usar Claude Code con otros modelos. ANTHROPIC_BASE_URL lo apunta hacia nosotros, ANTHROPIC_AUTH_TOKEN lleva tu clave y las variables de modelo deciden qué se ejecuta. Sustituye el id del modelo por cualquier id de GET /v1/models: GPT, Gemini, Kimi, DeepSeek o un modelo sin censura. CLAUDE_CODE_MAX_CONTEXT_TOKENS se ajusta a la ventana de contexto real de ese modelo, así que Claude Code compacta en el momento justo.",
    codex:
      "Codex CLI recibe un proveedor de modelos personalizado con wire_api en responses. Nos habla la API Responses exactamente igual que a OpenAI. Cambia de modelo con -m.",
    others:
      "OpenCode, Continue, Aider y Cline también funcionan, todos probados. Sus configuraciones, los archivos de configuración permanentes y los tropiezos que encontramos están en la guía de herramientas de programación.",
    guideLink: "Configura cada herramienta de programación",
  },
  picks: {
    title: "Qué modelo para cada trabajo",
    intro:
      "Todos los modelos de abajo admiten llamadas a herramientas. Haz clic en un nombre para ver su precio y sus especificaciones, y copia el id en tu código.",
    frontier: {
      title: "De primera línea: el código y el razonamiento más difíciles",
      body: "Refactorizaciones grandes, bases de código desconocidas, cadenas de razonamiento largas. Más caros por token, menos pasos en falso.",
    },
    cheap: {
      title: "Baratos y rápidos: bucles, lotes, llamadas de fondo",
      body: "Bucles de agentes que envían prompts enormes, trabajos por lotes, clasificación, las llamadas de fondo que las herramientas de programación lanzan todo el día. Una fracción del precio de los modelos punteros.",
    },
    uncensored: {
      title: "Sin censura: sin el reflejo de negarse",
      body: "GLM 5.3 Uncensored y Qwen 3.6 Plus Uncensored son modelos convencionales sin las negativas. UncensoredLM v1.2 es distinto: entrenado con libros y documentos prohibidos en el internet convencional, no un simple modelo recortado. La misma API, las mismas herramientas.",
    },
    compare:
      "¿Dudas entre dos? Las páginas de comparativa ponen dos modelos lado a lado.",
    compareLink: "{{a}} vs {{b}}",
    allModels: "Los {{modelCount}} modelos",
  },
  billing: {
    title: "Lo que cuesta",
    intro: "Créditos, cobrados por token. Sin cuotas por usuario.",
    price:
      "La mayoría de los modelos se cobran a su precio por token publicado más nuestro margen. Los tokens de entrada en caché se cobran al precio de caché del modelo. Los modelos servidos a través de OpenRouter se cobran al coste real que OpenRouter cobró por la llamada, más el mismo margen.",
    reported:
      "Cada respuesta indica usage.credits_charged. Nunca tienes que adivinar cuánto costó una llamada.",
    preflight:
      "Antes de ejecutar una llamada, comprobamos tu saldo frente a una estimación del peor caso. Si no alcanza, recibes HTTP 402 insufficient_credits: no se ejecuta nada y no se cobra nada.",
    abort:
      "Streaming: cierra la conexión y la generación se detiene. Solo pagas lo que llegó a ejecutarse. Igual si el proveedor falla a mitad del stream.",
    chat: "El chat y la API se cobran igual. OpenRouter reparte un modelo entre varios hosts, y algunos cobran más que el más barato que listamos. Por eso, en esos modelos el precio publicado es una estimación, y usage.credits_charged es la cifra real. Si OpenRouter no informa de ningún coste para una llamada, se cobra al precio publicado.",
    media:
      "La multimedia se cobra igual: el coste real del proveedor más nuestro margen cuando el proveedor lo informa, y si no, el precio publicado por modelo. Imágenes por imagen, voz por carácter, transcripción por segundo de audio, vídeo y música cuando el archivo está listo.",
    paid: "El mismo saldo de créditos que la app de chat. La API en sí necesita una cuenta de pago: cualquier plan. Los créditos gratis no la desbloquean.",
    sub: "Planes mensuales: cuatro tamaños, desde {{subCredits}} créditos por {{subPrice}}.",
    pack: "Paquetes de créditos: una recarga para suscriptores, {{packCredits}} créditos por {{packPrice}}. No caducan nunca. Ahora mismo aceptamos: {{payment}}.",
    link: "Ver planes y precios",
  },
  versus: {
    title: "¿Directo al proveedor, un router o nosotros?",
    intro: "Tres opciones honestas. Cada una es la buena para alguien.",
    direct: {
      title: "Ir directo a OpenAI, Anthropic o Google",
      body: "Las funciones más nuevas del propio fabricante llegan ahí primero. Sin margen de intermediario. Solo unas condiciones que leer. Si solo usas modelos de un proveedor, ve directo.",
    },
    router: {
      title: "Un agregador como OpenRouter",
      body: "OpenRouter ofrece una API para varios modelos con selección de proveedor y opciones de respaldo. También procesa algunas de nuestras solicitudes a modelos.",
    },
    here: {
      title: "{{appName}}",
      body: "Una clave en tres formatos: chat completions, Responses y Anthropic Messages con count_tokens. Claude Code y Codex CLI se conectan sin proxy. Los modelos sin censura están junto a los convencionales, tras una confirmación de mayoría de edad que haces una sola vez. El mismo saldo paga la app de chat y la API, con créditos de suscripción o de paquetes. Y {{appName}} es de código abierto y puedes alojarlo tú mismo.",
    },
    verdict:
      "Compara los catálogos y las funciones de enrutamiento que necesitas. Si quieres llamar a modelos sin censura por API y usar el mismo saldo en el chat, revisa los modelos disponibles con tu clave de {{appName}}.",
  },
  limits: {
    title: "Límites que conviene conocer",
    intro: "Sin sorpresas en producción. Estos son los límites duros.",
    stateless:
      "Sin estado. La API Responses funciona con store en false y rechaza previous_response_id. Envía el historial completo en cada turno. Lo mismo vale para todos los endpoints.",
    maxTokens:
      "Sin tope de salida propio: cada petición puede llegar al límite de salida completo del modelo.",
    rateLimit:
      "Sin límite fijo de peticiones. El consumo se cobra por solicitud desde tus créditos y se aplica una protección antiabuso generosa. Los 429 de los proveedores pasan con la cabecera Retry-After.",
    countTokens:
      "count_tokens es una estimación, no el tokenizador exacto del proveedor. Sirve para calcular el contexto, no para cuadrar la facturación.",
    tools:
      "Las llamadas a herramientas solo funcionan en modelos que las admiten. Si no, recibes 400 tools_not_supported. GET /v1/models muestra supports_tools para cada modelo.",
    consent:
      "Los modelos sin censura necesitan una confirmación de mayoría de edad, una sola vez, en la página de claves de API. Sin ella recibes 403 uncensored_consent_required y no se cobra nada.",
    localeUrl:
      "Los dos errores de configuración clásicos, ambos con un 404. Uno: quitar el locale de la ruta. La URL base es /api/<locale>/v1, no /api/v1. Dos: dejar /v1 en la URL base de Anthropic. Claude Code y los SDK de Anthropic añaden /v1/messages por su cuenta, así que con /v1 duplicado no se encuentra nada.",
  },
  privacy: {
    title: "Qué pasa con tus prompts",
    intro: "Versión corta: guardamos la factura, no la conversación.",
    noStore:
      "La API no guarda ninguna conversación ni crea hilos. Lo único que queda de nuestro lado es el registro de facturación: qué modelo y cuántos créditos.",
    upstream:
      "Tu prompt va al proveedor que sirve el modelo. A lo que recibe se aplican sus condiciones.",
    incognito:
      "En la app de chat, los chats de incógnito solo viven en el almacenamiento local de tu navegador, no en nuestros servidores.",
    selfHost:
      "¿Quieres control total? {{appName}} es de código abierto (MIT y GPL v3). Ejecuta tu propia instancia con tus propias claves de proveedor y paga directamente a los proveedores.",
    selfHostLink: "Alójalo tú mismo",
  },
  faq: {
    title: "Preguntas frecuentes",
    openrouter: {
      q: "¿Es {{appName}} una alternativa a OpenRouter?",
      a: "{{appName}} ofrece Chat Completions, Responses y Anthropic Messages con una sola clave. Tras confirmar que tienes al menos 18 años, puedes llamar a modelos sin censura y usar el mismo saldo en el chat y la API. Algunas solicitudes se procesan a través de OpenRouter.",
    },
    openrouterModels: {
      q: "¿Puedo conservar mis identificadores de modelos de OpenRouter al cambiar de API?",
      a: "Algunos identificadores con prefijo de proveedor funcionan si el modelo correspondiente está disponible. Comprueba la disponibilidad con GET /v1/models y copia el identificador exacto que devuelve la nueva API.",
    },
    claudeCode: {
      q: "¿Puedo usar Claude Code con modelos que no son Claude?",
      a: "Sí. Pon en ANTHROPIC_BASE_URL la URL base de Anthropic de {{appName}}, tu clave en ANTHROPIC_AUTH_TOKEN y elige cualquier id de modelo de GET /v1/models. GPT, Gemini, GLM, Kimi, DeepSeek y los modelos sin censura funcionan así en Claude Code.",
    },
    sdk: {
      q: "¿Necesito un SDK nuevo?",
      a: "Usa el SDK oficial de OpenAI o Anthropic. Configura la URL base correspondiente, añade tu clave de API y elige el identificador de un modelo disponible.",
    },
    free: {
      q: "¿Hay un plan gratuito para la API?",
      a: "No. Los créditos gratis se pueden usar en la app de chat, no en la API. Para la API necesitas un plan, desde {{subCredits}} créditos al mes por {{subPrice}}. Los suscriptores pueden recargar con paquetes de {{packCredits}} créditos por {{packPrice}} que no caducan nunca.",
    },
    pricing: {
      q: "¿El precio publicado es lo que pago?",
      a: "En la mayoría de los modelos, sí: precio por token publicado más nuestro margen. Los modelos servidos a través de OpenRouter se cobran al coste real que OpenRouter cobró por la llamada, más el mismo margen, tanto en la app de chat como en la API. Su precio publicado es una estimación. Cada respuesta indica el cargo exacto en usage.credits_charged.",
    },
    models: {
      q: "¿Qué modelos puedo llamar?",
      a: "{{modelCount}} modelos de chat ahora mismo: Claude, GPT, Gemini, DeepSeek, Kimi, GLM, Qwen y modelos sin censura. Además, {{mediaModelCount}} modelos de imagen, vídeo, música, voz y transcripción. GET /v1/models lista exactamente lo que tu clave puede llamar, con precios.",
    },
    data: {
      q: "¿{{appName}} guarda mis prompts?",
      a: "Los de la API, no. No se guarda ninguna conversación, solo el registro de facturación: modelo y créditos cobrados. El proveedor que sirve el modelo sí ve el prompt, bajo sus propias condiciones.",
    },
    docsLink: "Lee la referencia completa de la API",
    pricingLink: "Ver planes y precios",
  },
  partners: {
    body: "¿Creas herramientas o contenido para desarrolladores? El programa de socios de {{appName}} te paga una parte recurrente de cada pago que traigas.",
    link: "Únete al programa de socios",
  },
  cta: {
    title: "Una clave. Todos los modelos. Empieza ya.",
    subtitle:
      "Crea una clave, cambia una URL base, conserva tu SDK. La documentación de la API cubre cada endpoint, campo y código de error.",
    key: "Crear una clave de API",
    docs: "Lee la documentación de la API",
  },
};
