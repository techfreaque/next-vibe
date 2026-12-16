import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "GLM 5.3 sin censura: ¿Flash o completo? | {{appName}}",
    description:
      "GLM 5.3 Uncensored frente a GLM 5.3 Flash Uncensored: velocidad, precio por mensaje, contexto e imágenes, con los ID de modelo verificados para chat y API.",
    category: "Guía de modelos",
    imageAlt:
      "GLM 5.3 Flash Uncensored y GLM 5.3 Uncensored comparados en velocidad, coste y contexto",
    keywords:
      "GLM 5.3 sin censura, GLM 5.3 uncensored, GLM 5.3 Flash uncensored, GLM 5.3 abliterado, glm-5.3-uncensored, glm-5.3-flash-uncensored, GLM sin censura, API GLM 5.3 sin censura, ID de modelo GLM 5.3, Z.ai GLM 5.3, {{appName}}",
  },
  hero: {
    backToBlog: "Volver al blog",
    category: "Guía de modelos",
    readTime: "7 min de lectura",
    title: "GLM 5.3 sin censura: ¿Flash o el modelo completo?",
    subtitle:
      "{{count}} versiones sin censura de GLM 5.3. Una rápida y barata, otra el peso pesado. Elige por velocidad, precio y contexto, y llámala con el ID correcto.",
  },
  intro: {
    lead: "GLM 5.3 es el modelo de razonamiento de Z.ai, y sus versiones sin censura responden lo que el modelo original rechaza. Hay dos, y resuelven problemas distintos.",
    p2: "GLM 5.3 Flash Uncensored es la opción del día a día: {{flashPrice}} por mensaje de referencia y lee imágenes. GLM 5.3 Uncensored es el modelo completo por {{fullPrice}}: solo texto, más lento, más fuerte en trabajo duro. Abajo tienes las cifras en vivo, una tabla para decidir, un ejemplo práctico y los identificadores que de verdad funcionan en Z.ai, Hugging Face y {{appName}}.",
  },
  models: {
    title: "Modelos GLM 5.3 en {{appName}}",
    intro:
      "Primero las versiones sin censura, después los modelos originales de los que salen. En vivo desde nuestro catálogo.",
    colModel: "Modelo",
    colId: "ID del modelo",
    colParams: "Parámetros",
    colContext: "Contexto",
    colTools: "Herramientas",
    colPrice: "Por mensaje",
    colChat: "Probar",
    chatLink: "Chatear con {{model}}",
    yes: "Sí",
    no: "No",
    unknown: "No figura en el catálogo",
    paramsValue: "{{count}} mil M",
    footnote:
      "Precio de un mensaje de referencia con nuestro margen del {{markup}} % incluido. La etiqueta bajo cada nombre indica cómo se quitó la censura. Los parámetros son los pesos totales; Flash solo usa una fracción por token.",
  },
  decide: {
    title: "Cuál elegir: velocidad, coste, contexto",
    intro:
      "Seis criterios. Casi todo el mundo se queda con Flash y cambia para las tareas duras.",
    colCriterion: "Criterio",
    speed: {
      label: "Velocidad",
      flash:
        "Más rápido. GLM-5.3-Flash de Z.ai tiene 320.000 millones de pesos, pero activa 18.000 millones por token.",
      full: "Más lento. Z.ai no publica cuántos parámetros activa el modelo completo por token.",
    },
    cost: {
      label: "Coste",
      flash: "{{flashPrice}} por mensaje de referencia.",
      full: "{{fullPrice}} por mensaje de referencia.",
    },
    context: {
      label: "Contexto",
      flash:
        "{{flashContext}} de tokens. Z.ai indica hasta 128K de salida para el modelo base.",
      full: "{{fullContext}} de tokens. Z.ai indica hasta 128K de salida para el modelo base.",
    },
    images: {
      label: "Imágenes",
      flash: "Lee imágenes.",
      full: "Solo texto.",
    },
    reasoning: {
      label: "Razonamiento",
      flash:
        "Siempre activo. Z.ai ofrece los niveles low, high y max; no se puede desactivar.",
      full: "Siempre activo, mismos niveles. Cuenta con una pausa más larga antes de la respuesta.",
    },
    bestFor: {
      label: "Ideal para",
      flash:
        "Chat diario, mucho volumen, capturas de pantalla, bucles de herramientas, borradores.",
      full: "Código difícil, análisis largos y textos largos donde la calidad pesa más que la rapidez.",
    },
    callout:
      "No hemos publicado mediciones de latencia. Mide los dos con tu propio prompt: misma entrada, ambos ID, y compara la espera y el resultado.",
  },
  example: {
    title: "Ejemplo práctico: una tarea para cada uno",
    intro:
      "Dos tareas de ejemplo. Muestran qué variante encaja, no lo que responderá el modelo.",
    flashTitle: "Captura y configuración: {{flashName}}",
    flashTask:
      "Entrada de ejemplo: una captura de un mensaje de error y un docker-compose.yml pegado, con la pregunta «¿Qué línea causa este error y cómo lo arreglo?»",
    flashWhy:
      "La tarea necesita entrada de imagen, y el modelo completo solo lee texto. Flash además responde antes y cuesta {{flashPrice}} por mensaje de referencia.",
    fullTitle: "Tres contratos largos: {{fullName}}",
    fullTask:
      "Entrada de ejemplo: tres contratos de proveedores pegados, unas 150 páginas en total, con la instrucción «Enumera cada cláusula en la que estos contratos se contradicen, con número de apartado».",
    fullWhy:
      "Solo texto, largo y exigente: el caso para el modelo completo. Lee {{fullContext}} de tokens, pero un análisis largo y cuidadoso se lo confías mejor al modelo grande.",
    chatLink: "Chatear con {{model}}",
    apiTitle: "Lanza los dos por API",
    apiIntro:
      "El mismo prompt a ambos ID; después compara respuesta y consumo de tokens. Tu primera compra desbloquea las claves API, con planes desde {{apiSubPrice}} al mes.",
    apiPrompt:
      "Explica en cinco puntos cómo un resolvedor DNS encuentra la dirección IP de un dominio y luego menciona un error de configuración habitual.",
    docsLink: "Documentación de la API: endpoints, claves, parámetros",
  },
  identifiers: {
    title: "Identificadores verificados",
    intro:
      "Tres sitios, tres formas de nombrar. Cada ID de abajo se comprobó en su fuente.",
    colVariant: "Variante",
    colZai: "API de Z.ai (original)",
    colHf: "Hugging Face (pesos originales)",
    colOurs: "{{appName}} (sin censura)",
    flash: "GLM 5.3 Flash",
    full: "GLM 5.3",
    none: "No disponible",
    base: "Los ID de Z.ai y los repositorios de Hugging Face son los modelos originales, con sus negativas. La página de Flash en Z.ai también lista glm-5.3-flashx y glm-5.3-flashx-legal; también son originales. Hugging Face publica los pesos de Flash con licencia MIT.",
    local:
      "Ejecutarlo tú mismo: en Hugging Face hay versiones GGUF abliteradas de ambos hechas por la comunidad, por ejemplo de huihui-ai. Solo Flash necesita unos {{flashQ4}} GB para los pesos a 4 bits, mucho más de lo que tiene un PC gaming.",
    noGpuLink: "Usa un LLM sin censura online, sin GPU",
  },
  builds: {
    title: "Un nombre, varias versiones",
    intro:
      "«GLM 5.3 Uncensored» no es un único archivo. Cada proveedor sirve su propia versión.",
    venice:
      "Venice describe su GLM 5.3 Flash Uncensored como una variante abliterada de GLM-5.3 Flash que lee imágenes y texto.",
    nano: "NanoGPT describe su oferta Flash como un fine-tune sin censura y llama experimental a su GLM 5.3 Uncensored completo, con posible comportamiento raro o calidad irregular.",
    ours: "{{appName}} puede servir un mismo ID de modelo a través de más de un proveedor. Nuestro catálogo clasifica ambos ID como abliterados.",
    callout:
      "La longitud máxima de respuesta depende del proveedor que atiende la petición. La ventana de contexto se mantiene en {{fullContext}} de tokens.",
    explainerLink: "Modelos abliterados frente a modelos sin censura",
  },
  compare: {
    title: "Cara a cara",
    intro: "Flash contra el completo, y cada uno contra su original.",
    link: "{{a}} vs {{b}}",
  },
  limits: {
    title: "Lo que un GLM sin censura no arregla",
    intro: "Adiós a las negativas. Todo lo demás, igual.",
    experimental:
      "La versión completa es experimental. Alguna respuesta saldrá rara; si pasa, vuelve a enviar el prompt.",
    thinking:
      "El razonamiento no se puede desactivar. Incluso las preguntas cortas tienen primero una pausa para pensar.",
    worldview:
      "La visión del mundo se queda. La abliteración quita negativas, no las inclinaciones de los datos de entrenamiento. Si buscas otra mirada: {{ownModel}} está entrenado con libros y documentos prohibidos en el internet convencional, lo que da como resultado un modelo con opiniones políticas contrarias.",
    facts:
      "Puede equivocarse. Quitar las negativas no añade conocimiento. Comprueba lo que importe.",
    callout:
      "Los modelos sin censura se desbloquean con una confirmación única de mayoría de edad. Qué haces con las respuestas es cosa tuya.",
  },
  faq: {
    title: "Preguntas frecuentes",
    which: {
      q: "¿Qué variante sin censura de GLM 5.3 debo usar?",
      a: "Empieza con {{flashName}}: más rápido, más barato, lee imágenes. Pasa a {{fullName}} para trabajo de texto largo y exigente, como revisar código o analizar contratos.",
    },
    ids: {
      q: "¿Cuáles son los ID de modelo de GLM 5.3 sin censura?",
      a: "En {{appName}}: {{flashId}} y {{fullId}}, en el chat y por API. Los ID de Z.ai, glm-5.3-flash y glm-5.3, son los modelos originales con negativas.",
    },
    abliterated: {
      q: "¿GLM 5.3 Uncensored está abliterado?",
      a: "Nuestro catálogo clasifica ambas versiones como abliteradas. Los proveedores describen las suyas de forma distinta: Venice llama abliterada a su versión Flash y NanoGPT llama fine-tune a su oferta Flash.",
    },
    local: {
      q: "¿Puedo ejecutar GLM 5.3 sin censura en local?",
      a: "En Hugging Face hay versiones GGUF abliteradas de la comunidad, pero solo Flash necesita unos {{flashQ4}} GB de pesos a 4 bits. Las versiones alojadas te ahorran el hardware.",
    },
    api: {
      q: "¿Hay una API de GLM 5.3 sin censura?",
      a: "Sí. Ambos ID funcionan en {{appName}} con endpoints compatibles con OpenAI y Anthropic. Tu primera compra desbloquea las claves API, con planes desde {{apiSubPrice}} al mes.",
    },
    free: {
      q: "¿Puedo probarlo gratis?",
      a: "Sí. {{guestCredits}} créditos gratis al mes sin cuenta, {{freeCredits}} con una cuenta gratuita y {{maxCredits}} con la newsletter.",
    },
    directoryLink: "Todos los modelos abliterados, con contexto y precio",
    apiLink: "API de LLM sin censura: modelos, claves, código",
    deepseekLink: "DeepSeek sin censura: las versiones comparadas",
  },
  sources: {
    title: "Fuentes",
    intro:
      "Fuentes primarias, revisadas el {{checked}}. Precios e ID en {{appName}} salen de nuestro catálogo en vivo.",
    zaiFull: "Documentación de Z.ai: GLM-5.3 (contexto, salida, razonamiento)",
    zaiFlash: "Documentación de Z.ai: GLM-5.3-Flash (parámetros, entradas, ID)",
    hfFull: "Hugging Face: pesos de zai-org/GLM-5.3",
    hfFlash: "Hugging Face: pesos y licencia de zai-org/GLM-5.3-Flash",
    veniceFlash: "Venice.ai: página del modelo GLM 5.3 Flash Uncensored",
    nanoFull: "NanoGPT: ficha de GLM 5.3 Uncensored",
    nanoFlash: "NanoGPT: ficha de GLM 5.3 Flash Uncensored",
    hfSearch: "Hugging Face: versiones abliteradas de GLM 5.3 de la comunidad",
  },
  cta: {
    title: "GLM 5.3. Sin negativas.",
    subtitle:
      "{{guestCredits}} créditos gratis al mes, sin cuenta. Empieza con {{flashName}}.",
    start: "Chatear con GLM 5.3 Flash Uncensored",
    models: "Comparar todos los modelos",
  },
};
