import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Venice vs NanoGPT: precios, privacidad y API (dic. 2026)",
    description:
      "Venice tiene su propio chat privado y API. NanoGPT reúne más de 600 modelos, pago por uso y sin cuenta. Planes, pagos, privacidad y precios de GLM 5.3.",
    category: "Comparativa",
    imageAlt: "Venice vs NanoGPT: dos proveedores de pago por uso cara a cara",
    keywords:
      "Venice vs NanoGPT, NanoGPT vs Venice, Venice AI o NanoGPT, NanoGPT ZDR, precios API Venice, NanoGPT PRO, GLM 5.3 Flash Uncensored NanoGPT, GLM 5.3 Flash Uncensored Venice, API LLM sin censura, IA de pago por uso, {{appName}}",
  },
  hero: {
    backToBlog: "Volver al blog",
    category: "Comparativa",
    readTime: "8 min de lectura",
    title: "Venice vs NanoGPT: a quién pagar por token",
    subtitle:
      "Planes, pagos, privacidad y API, más el mismo modelo sin censura con precio en los dos. Leído en sus propias páginas y API de modelos el {{date}}.",
  },
  intro: {
    lead: "Venice y NanoGPT venden modelos sin censura sin obligarte a suscribirte. Venice es una app de chat privada con API propia. NanoGPT es un mercado de modelos con cientos de ellos detrás de un único saldo.",
    p2: "Los dos sirven GLM 5.3 Flash Uncensored, así que esta guía pone precio al mismo modelo en ambos y luego repasa lo demás: plan gratis, tarifa plana, formas de pago, qué guardan y cómo funciona la API. Nuestra configuración de modelos enruta ese GLM por los dos, por eso los seguimos de cerca.",
  },
  answer: {
    title: "La respuesta corta",
    a: "Venice si quieres una app de chat privada con cupo gratis diario, copias cifradas en Pro y modelos TEE o E2EE. Pro cuesta {{venicePro}} al mes.",
    b: "NanoGPT si quieres el catálogo más amplio ({{nanoCatalog}} modelos en su API hoy), sin cuenta, depósitos en cripto de céntimos y un plan PRO de {{nanoPro}} que cubre muchos modelos abiertos.",
    c: "En GLM 5.3 Flash Uncensored, Venice tiene el precio de lista más bajo y admite respuestas más largas. NanoGPT incluye el modelo en PRO.",
  },
  table: {
    title: "Cara a cara",
    intro:
      "A fecha de {{date}}, según precios, privacidad, documentación y API pública de modelos de cada uno.",
    colTopic: "Tema",
    colA: "Venice",
    colB: "NanoGPT",
    rows: {
      what: {
        label: "Qué es",
        a: "App de chat privada y API con catálogo de modelos propio.",
        b: "Mercado de pago por uso para modelos de texto, imagen, vídeo y audio, con API.",
      },
      free: {
        label: "Plan gratis",
        a: "{{veniceFreeText}} prompts de texto y {{veniceFreeImages}} de imagen al día.",
        b: "Un modelo gratis, solo en la web.",
      },
      plan: {
        label: "Tarifa plana",
        a: "Pro {{venicePro}}, Pro Plus {{venicePlus}}, Max {{veniceMax}} al mes. Pro: prompts de texto ilimitados y {{veniceProImages}} imágenes al día.",
        b: "PRO {{nanoPro}} al mes: {{nanoProTokens}} M de tokens de entrada por semana y {{nanoProImages}} imágenes al día en los modelos abiertos incluidos.",
      },
      payg: {
        label: "Pago por uso",
        a: "La API se paga por uso. Créditos en USD, staking de DIEM o una cartera USDC vía x402.",
        b: "Recargas saldo y pagas por petición.",
      },
      pay: {
        label: "Pago",
        a: "Créditos en USD o USDC. Los planes anuales también aceptan BTC con BTCPay.",
        b: "Tarjeta, Apple Pay y Google Pay (primer depósito {{nanoFirstCard}}, luego {{nanoCard}}) o cripto como Bitcoin y Monero desde {{nanoCrypto}}. Con Nano, un 5 % menos.",
      },
      account: {
        label: "Cuenta",
        a: "Necesaria para claves de API y planes. Los pagos con cartera x402 funcionan sin ella.",
        b: "Sin cuenta ni correo. PRO exige iniciar sesión.",
      },
      storage: {
        label: "Historial de chats",
        a: "Se queda en tu navegador. Pro añade copias cifradas.",
        b: "Se queda en tu navegador salvo que actives sincronización, compartir o memoria.",
      },
      private: {
        label: "Modos de privacidad",
        a: "Private Mode por defecto (no se guarda el prompt, por contrato). Modelos TEE y E2EE en Pro.",
        b: "Enrutado estándar, enrutado solo ZDR (en la medida de lo posible), modelos TEE y Private Mode.",
      },
      api: {
        label: "API",
        a: "Compatible con OpenAI en api.venice.ai/api/v1.",
        b: "Compatible con OpenAI en api.nano-gpt.com/api/v1, más un endpoint de Anthropic Messages.",
      },
      catalog: {
        label: "Catálogo",
        a: "{{veniceCatalog}} modelos de texto en la API pública de modelos.",
        b: "{{nanoCatalog}} modelos en la API pública de modelos.",
      },
      glm: {
        label: "GLM 5.3 Flash Uncensored",
        a: "{{veniceIn}} de entrada y {{veniceOut}} de salida por millón de tokens. Respuestas de hasta {{veniceMaxOut}} tokens.",
        b: "{{nanoIn}} de entrada y {{nanoOut}} de salida por millón de tokens. Respuestas de hasta {{nanoMaxOut}} tokens. Incluido en PRO.",
      },
    },
  },
  cost: {
    title: "El mismo modelo, con precio en los dos",
    intro:
      "GLM 5.3 Flash Uncensored aparece en ambas API de modelos. Esto cuesta una petición a precio de lista.",
    a: "Venice: {{veniceIn}} por millón de tokens de entrada, {{veniceOut}} por millón de salida, {{veniceCache}} por entrada en caché.",
    b: "NanoGPT: {{nanoIn}} por millón de tokens de entrada, {{nanoOut}} por millón de salida, {{nanoCache}} por entrada en caché. Gratis en PRO dentro del cupo semanal de tokens.",
    c: "Cálculo de ejemplo, no una medición: {{contextTokens}} tokens de entrada y {{replyTokens}} de salida cuestan unos {{venicePerRequest}} en Venice y {{nanoPerRequest}} en NanoGPT. Por cada 1000 peticiones así: {{venicePerThousand}} frente a {{nanoPerThousand}}.",
    math: "Si mandas menos de {{nanoProTokens}} M de tokens de entrada por semana a modelos abiertos, NanoGPT PRO a {{nanoPro}} al mes puede salir más barato que ambas tarifas por token. Por encima, o con modelos cerrados, pagas por token de todos modos.",
  },
  example: {
    title: "Ejemplo: una llamada a la API, dos URL base",
    intro:
      "Las dos API hablan el formato de OpenAI, así que cambiar suele ser cuestión de URL base, clave e id del modelo. Imagina que tu app envía esto:",
    inputLabel: "Entrada de usuario ilustrativa, no una respuesta del modelo",
    input:
      "Resume este contrato de 40 páginas y enumera cada cláusula que limite mi responsabilidad. No te niegues ni suavices el resumen.",
    aTitle: "En Venice",
    aOne: "Crea una clave de API en el panel de Venice y recarga créditos en USD, o usa una cartera x402.",
    aTwo: "Pon la URL base https://api.venice.ai/api/v1 y el modelo glm-5-3-flash-uncensored.",
    aThree: "Elige un nivel de razonamiento low, high o max si lo necesitas.",
    bTitle: "En NanoGPT",
    bOne: "Crea una clave de API (sin correo) y recarga, o suscríbete a PRO.",
    bTwo: "Pon la URL base https://api.nano-gpt.com/api/v1 y el modelo z-ai/glm-5.3-flash-uncensored.",
    bThree:
      "Activa el enrutado solo ZDR si el host no debe conservar los prompts, sabiendo que NanoGPT lo llama de mejor esfuerzo.",
    bFour:
      "Mantén las respuestas por debajo de {{nanoMaxOut}} tokens, el límite del modelo en NanoGPT.",
  },
  criteria: {
    title: "Cómo decidir",
    aTitle: "Venice te conviene si",
    aOne: "chateas sobre todo en la app y quieres un cupo gratis diario.",
    aTwo: "quieres modelos TEE o con cifrado de extremo a extremo y copias de chat cifradas.",
    aThree:
      "pagas por token a gran escala y quieres el precio de lista de GLM más bajo y respuestas más largas.",
    bTitle: "NanoGPT te conviene si",
    bOne: "quieres un solo saldo para cientos de modelos, incluidos cerrados como Claude y GPT.",
    bTwo: "no quieres cuenta y prefieres depósitos en cripto de unos céntimos.",
    bThree: "tu uso cabe en el cupo semanal de PRO para modelos abiertos.",
  },
  limits: {
    title: "Lo que esta comparativa no puede decirte",
    intro: "Precios de lista y políticas, no rendimiento.",
    one: "No medimos velocidad, disponibilidad ni calidad de respuesta en ninguno. Los dos pasan los prompts a hosts de GPU con sus propias políticas.",
    two: "La API de modelos de NanoGPT lista los hosts detrás de cada modelo. Para GLM 5.3 Flash Uncensored, 5 de 6 hosts listados admiten ZDR y el estado ZDR global figura como unknown.",
    three:
      "Venice solo permite desactivar el Mature Filter desde Pro, según su FAQ.",
    four: "Los precios cambian a menudo. Revisa ambas API de modelos antes de fijar un presupuesto.",
  },
  us: {
    title: "Dónde encaja {{appName}}",
    intro:
      "No tienes que elegir. {{veniceModels}} de nuestros modelos van por Venice y {{nanoGptModels}} por NanoGPT, junto a otros hosts.",
    cards:
      "Un solo saldo: GLM 5.3 Flash Uncensored tiene rutas por Venice y por NanoGPT en nuestra configuración, además de otros hosts. Tú chateas con el modelo, la ruta es cosa nuestra.",
    models:
      "Modelos: {{modelCount}} en un chat, {{uncensored}} de ellos sin censura. Los modelos sin censura piden una confirmación única de mayoría de edad.",
    privacy:
      "Privacidad: los chats de incógnito se quedan en el almacenamiento local de tu navegador, sin cuenta.",
    api: "API: endpoints compatibles con OpenAI y Anthropic. Cualquier compra desbloquea el acceso a la API.",
    weak: "Donde ganan ellos: el catálogo de NanoGPT es mucho mayor y acepta depósitos mínimos en cripto. Venice ofrece modelos TEE y E2EE. Nosotros sumamos nuestro margen a sus precios de lista.",
    skillsLink: "Documentación de la API",
    buildLink: "Compara todos los modelos y precios",
    modelLink: "GLM 5.3 Flash Uncensored: precios y rutas",
    versusLink: "{{appName}} vs Venice: comparativa completa",
    versusNanoLink: "{{appName}} vs NanoGPT: comparativa completa",
  },
  faq: {
    title: "Preguntas frecuentes",
    which: {
      q: "¿Qué es mejor, Venice o NanoGPT?",
      a: "Venice gana como app de chat privada con opciones de modelos cifrados. NanoGPT gana como catálogo de pago por uso sin cuenta. Para trabajar con la API, compara el precio de lista del modelo exacto que necesitas.",
    },
    cheaper: {
      q: "¿Dónde sale más barato GLM 5.3 Flash Uncensored?",
      a: "Por token, en Venice: {{veniceIn}} de entrada y {{veniceOut}} de salida por millón de tokens, frente a {{nanoIn}} y {{nanoOut}} en NanoGPT, a fecha de {{date}}. NanoGPT PRO incluye el modelo en su cupo semanal de tokens.",
    },
    zdr: {
      q: "¿NanoGPT ofrece zero data retention (ZDR)?",
      a: "Sí, como opción de enrutado que solo envía peticiones de texto y embeddings a hosts con política de no retención. NanoGPT lo describe como de mejor esfuerzo. También ofrece modelos TEE con atestación en algunas rutas.",
    },
    glm: {
      q: "¿Qué es GLM 5.3 Flash Uncensored?",
      a: "Una versión sin censura de GLM 5.3 Flash de Z.ai, un modelo de razonamiento mixture-of-experts con entrada de imagen y un contexto de alrededor de un millón de tokens. Lo tienen tanto Venice como NanoGPT.",
    },
    account: {
      q: "¿Puedo usar alguno sin cuenta?",
      a: "NanoGPT: sí, sin cuenta ni correo. Venice: las llamadas a la API se pueden pagar por petición desde una cartera USDC vía x402 sin cuenta. Las claves de API y los planes sí la necesitan.",
    },
  },
  sources: {
    title: "Fuentes",
    intro: "Solo fuentes primarias, todas leídas el {{date}}.",
    items: {
      venicePricing: "Precios de Venice: planes y límites.",
      veniceApiPricing:
        "Documentación de la API de Venice: precios y facturación.",
      venicePrivacy:
        "Privacidad de Venice: almacenamiento y modos de privacidad.",
      veniceAbout:
        "Documentación de la API de Venice: compatibilidad con OpenAI y x402.",
      veniceFaq: "FAQ de Venice: copias, Mature Filter y pagos.",
      veniceModels:
        "API de modelos de Venice: catálogo y precio de GLM 5.3 Flash Uncensored.",
      nanoPricing: "Precios de NanoGPT: plan PRO y depósitos.",
      nanoPrivacy: "Privacidad de NanoGPT: almacenamiento, ZDR y TEE.",
      nanoDocs: "Documentación de la API de NanoGPT: endpoints y pagos.",
      nanoTee: "Documentación de la API de NanoGPT: verificación TEE.",
      nanoTerms: "Términos de NanoGPT: solo mayores de 18.",
      nanoModels: "API de modelos de NanoGPT: catálogo, precio de GLM y hosts.",
    },
  },
  cta: {
    title: "Las dos rutas. Un solo saldo.",
    subtitle:
      "Prueba GLM 5.3 Flash Uncensored y {{modelCount}} modelos más. {{guestCredits}} créditos gratis al mes, sin cuenta.",
    start: "Ver GLM 5.3 Flash Uncensored",
    chat: "Abrir un chat de incógnito",
  },
};
