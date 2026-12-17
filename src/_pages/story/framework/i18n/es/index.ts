import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Framework IA sin censura: API, MCP y self-host | next-vibe",
    description:
      "Stack de IA sin censura autoalojable: API compatible con OpenAI y Anthropic, servidor MCP nativo y endpoints TypeScript en web, CLI, móvil e IA.",
    category: "Desarrolladores",
    imageAlt: "unbottled.ai para desarrolladores: API, MCP y autoalojamiento",
    keywords:
      "API de IA sin censura, API compatible con OpenAI, API compatible con Anthropic, API de modelos abliterados, UncensoredLM API, servidor MCP, IA autoalojada, next-vibe",
  },
  hero: {
    eyebrow: "next-vibe, open source desde 2023",
    title: "Un definition.ts.",
    titleAccent: "Todas las interfaces.",
    subtitle:
      "Normalmente, una función implica una ruta de API, un formulario, flags de CLI, un esquema MCP y la especificación de una herramienta de IA. En next-vibe es un solo archivo tipado. El framework genera el resto, y {{appName}} corre sobre él en producción.",
    stats: {
      endpoints: "endpoints tipados en todo el repo",
      languages: "idiomas incluidos",
      models: "modelos de chat, una sola clave",
    },
    ctaGithub: "Clonar en GitHub",
    ctaApi: "Usar la API alojada",
    meta: "MIT + GPL-3.0 para el núcleo del framework. TypeScript, Bun, Drizzle, Zod.",
    fanout: {
      gen: "lo registra en {{count}} interfaces",
      web: "Formulario, validación, avisos",
      native: "Pantalla Expo, beta",
      more: "Además:",
    },
  },
  modules: {
    eyebrow: "Hecho con next-vibe",
    title: "Productos enteros, el mismo patrón.",
    intro:
      "Contabilidad, facturación, CRM y mensajería siguen el mismo patrón que el formulario de contacto de arriba. Cada endpoint es un comando de CLI, una herramienta MCP y una herramienta de IA, salvo que su definición lo desactive. Abre cualquier carpeta: definition, repository, route.",
    source: "Explora los módulos en GitHub",
    items: {
      accounting: "Contabilidad de partida doble",
      documents: "Facturas, compras, presupuestos",
      purchasing: "Compras",
      pos: "Punto de venta",
      inventory: "Inventario",
      crm: "CRM y leads",
      newsletter: "Newsletter",
      messaging: "Bandeja y mensajería",
    },
    total:
      "de los {{total}} endpoints están en estos {{count}} módulos de negocio",
  },
  quickstart: {
    eyebrow: "API alojada",
    title: "Nada que configurar. {{modelCount}} modelos, una clave.",
    intro:
      "Modelos populares y sin censura en una sola API. Habla OpenAI Chat Completions y Responses, y también Anthropic Messages. En tu código cambian tres cosas: la base URL, la clave y el id del modelo.",
    step1: {
      title: "Contrata un plan y crea una clave",
      description:
        "La API viene con cualquier plan desde {{subPrice}} al mes. Luego abre Claves de API, ponle nombre a una clave y cópiala. Solo la verás una vez.",
      ctaPlans: "Ver planes",
      ctaKeys: "Abrir Claves de API",
    },
    step2: {
      title: "Apunta tu cliente hacia nosotros",
      description:
        "Los clientes de OpenAI usan la primera URL. Claude Code y los SDK de Anthropic, la segunda.",
      baseUrl: "Base URL de OpenAI",
      baseUrlNote:
        "Cualquier locale sirve en la ruta. Solo cambia el idioma de los mensajes de error.",
      anthropicBaseUrl: "Base URL de Anthropic",
      anthropicNote:
        "Sin `/v1` al final: los clientes de Anthropic añaden `/v1/messages` por su cuenta.",
    },
    step3: {
      title: "Envía una petición",
      description:
        "Pon tu clave y ejecútalo. `{{model}}` es un id de modelo. `GET /v1/models` lista todos los ids que tu clave puede llamar.",
    },
    agents: {
      title: "Los agentes de código funcionan sin tocar nada",
      link: "Configuración de agentes de código",
    },
    reference: "Referencia completa de la API",
  },
  pricing: {
    title: "Cuánto cuesta",
    unlockPlan: "Se desbloquea con cualquier plan, desde {{subPrice}} al mes",
    unlockGrant:
      "O con créditos que te añadimos a la cuenta, por ejemplo como tester",
    never:
      "El plan gratuito no. Sin plan ni créditos asignados, `/v1` responde 402 `paid_plan_required`.",
    bill: "Coste del proveedor más nuestro margen, cobrado en créditos por llamada. `GET /v1/models` muestra el precio de cada modelo.",
    topup:
      "¿Necesitas más? Los suscriptores recargan con paquetes de créditos desde {{packPrice}}. Los créditos de los paquetes no caducan nunca.",
    facts: {
      credit: "1 crédito = {{creditValue}}",
      rate: "Sin límite fijo (cobro por petición)",
      keys: "Hasta {{maxKeys}} claves por cuenta",
      preflight: "Sin créditos suficientes: 402 antes de ejecutar nada",
    },
  },
  uncensored: {
    title: "Dos formas de IA sin censura. Las dos en la API.",
    intro:
      "Casi toda la IA sin censura es un modelo popular al que le han recortado las negativas o se las han quitado con entrenamiento. Tenemos esos, y uno entrenado distinto desde el principio. Elige en cada petición con el id del modelo.",
    abliterated: {
      label: "Abliterados y ajustados",
      title: "Modelos populares que ya no esquivan",
      body: "Negativas recortadas de los pesos o eliminadas con entrenamiento. El mismo conocimiento, respuestas directas.",
    },
    worldview: {
      label: "Realmente sin censura",
      title: "Un modelo con su propia visión del mundo",
      body: "{{model}} está entrenado con libros y documentos prohibidos en el internet convencional, lo que da como resultado un modelo con opiniones políticas contrarias.",
    },
    more: "+{{count}} más",
    consent:
      "Confirma una vez que eres mayor de 18 en la página de Claves de API. Hasta entonces, los modelos sin censura responden 403 `uncensored_consent_required` y no se cobra nada.",
    allModels: "Todos los modelos sin censura",
    titleOne: "Modelos sin censura con la misma clave.",
    introOne:
      "La misma clave, los mismos endpoints. Eliges el modelo sin censura en cada petición con su ID.",
  },
  agentSubscriptions: {
    title: "Ejecuta agentes con tus suscripciones",
    intro:
      "En una instancia propia, el bucle de agentes de next-vibe usa Claude Code, Codex CLI y Gemini en Antigravity para el chat y los subagentes con tus propias cuentas.",
    cta: "Configurar tu suscripción en tu instancia",
  },
  mcp: {
    title: "Cada endpoint es una herramienta para tu agente de código.",
    intro:
      "`bun i` escribe la configuración MCP para Claude Code, Cursor, VS Code, OpenCode y Codex. Abre el repo en tu agente y las herramientas ya están ahí.",
    points: {
      stdio: "MCP por stdio. Sin servidor extra, sin puerto.",
      roles:
        "Los mismos roles y la misma validación que en la interfaz web. Los modelos solo llegan a lo que tu rol permite.",
      connect:
        "Conecta la instalación a tu cuenta de {{appName}} y sus agentes corren con nuestros modelos.",
      help: "Cada comando se documenta solo: `vibe <command> --help`.",
    },
    configNote:
      "La entrada `atlas` que escribe `bun i`, recortada. El archivo real también trae un servidor `hermes` y usa la ruta de tu clon.",
  },
  selfHost: {
    eyebrow: "Ejecútalo tú",
    title: "Tres comandos. Sin Docker.",
    intro:
      "Toda la plataforma que mueve {{appName}}, en tu máquina. Clona, instala, arranca. La configuración se termina en el navegador.",
    terminal: "Terminal",
    db: "Postgres integrado (PGlite) por defecto. Cuando se te quede pequeño, apunta `DATABASE_URL` a tu propio Postgres.",
    guide: "Guía completa de autoalojamiento",
  },
  framework: {
    eyebrow: "Cómo funciona",
    title: "Sigue un endpoint.",
    intro:
      "El formulario de contacto de {{appName}}, recortado pero real. Tres archivos y ya funciona en todas las interfaces.",
    call: {
      cli: "CLI",
      mcp: "MCP",
      ai: "Herramienta de IA",
      cron: "Cron",
    },
    source: "Código completo en GitHub",
    moreSurfaces: {
      webApi: "API REST",
      websocket: "Eventos WebSocket",
      adminPanel: "Panel de admin",
      vibeFrame: "Widget integrable",
    },
    surfaces: {
      web: {
        title: "Interfaz web",
        body: "El formulario al final de esta página. Campos, validación y aviso de éxito salen de la definición.",
      },
      cli: {
        title: "Comando de CLI",
        body: "`vibe contact-form`, una opción por campo, ayuda incluida.",
      },
      mcp: {
        title: "Herramienta MCP",
        body: "Los agentes llegan a ella por `vibe mcp` con la herramienta `execute-tool`. El esquema de entrada sale directo de Zod.",
      },
      ai: {
        title: "Herramienta de IA",
        body: "Los modelos pueden llamarla. `requiresConfirmation` obliga al usuario a aprobarla antes.",
      },
      native: {
        title: "Pantalla nativa",
        body: "La app de Expo pinta el mismo widget con controles nativos. Beta.",
      },
      cron: {
        title: "Tarea cron",
        body: "Cualquier endpoint se ejecuta de forma programada. El mismo handler, sin duplicar código.",
      },
    },
    maturity: {
      stable: {
        title: "En producción",
        body: "{{appName}} corre sobre este código: web, CLI, MCP, herramientas de IA, cron, tiempo real, pagos.",
      },
      beta: {
        title: "Beta",
        body: "Las pantallas de React Native, la sincronización entre instancias y las skills remotas funcionan, con asperezas.",
      },
      churn: {
        title: "Habrá cambios",
        body: "Un solo equipo, avanzando rápido. Aún sin semver, y la documentación va por detrás del código. Fija un commit o haz un fork.",
      },
      title: "Qué es estable y qué todavía no",
    },
    widget: {
      preview: "Vista previa del widget",
      description:
        "El mismo widget se renderiza en la web, en la app nativa y en las interfaces de CLI, MCP e IA.",
    },
    steps: {
      define: {
        title: "Defínelo una vez",
        body: "Campos, esquemas Zod, roles, errores y ejemplos viven en `definition.ts`. Todas las interfaces leen este archivo.",
      },
      implement: {
        title: "Escribe la lógica",
        body: "TypeScript normal en dos archivos. El repositorio tiene la lógica y `route.ts` la conecta con la definición.",
        points: {
          types: "Los tipos de entrada y salida salen de la definición.",
          noThrow: "Sin `throw`: cada camino devuelve `success()` o `fail()`.",
          db: "Las consultas van por Drizzle contra la tabla de `db.ts`.",
          route: "`route.ts` asigna un handler a cada método HTTP. Nada más.",
        },
      },
      call: {
        title: "Llámalo desde donde quieras",
        body: "`vibe gen` lo registra. El mismo handler, la misma validación y los mismos roles en todas las interfaces.",
      },
      add: {
        title: "Añade la tuya",
        body: "Una función es una carpeta. Crea una, ejecuta `vibe gen` y aparece en todas las interfaces. Bórrala y desaparece de todas a la vez.",
      },
    },
    webLive: {
      badge: "En vivo",
      body: "Renderizado desde la definición. Envíalo y llega a nuestro equipo.",
    },
  },
  faq: {
    title: "Preguntas frecuentes",
    free: {
      q: "¿Hay un plan gratuito de la API?",
      a: "No. La API se desbloquea con cualquier plan, desde {{subPrice}} al mes, o con créditos asignados por nuestro equipo. La asignación gratuita del chat no la desbloquea.",
    },
    sdks: {
      q: "¿Qué SDK y herramientas funcionan?",
      a: "Los SDK oficiales de OpenAI y Anthropic, cualquier librería compatible con OpenAI y agentes de código como Claude Code, Codex CLI, OpenCode, Aider, Cline y Continue. Cambia la base URL y la clave.",
    },
    uncensored: {
      q: "¿Puedo llamar a modelos sin censura por la API?",
      a: "Sí. Confirma una vez en la página de Claves de API que tienes 18 años o más y luego llámalos como a cualquier otro modelo. Los modelos abliterados y UncensoredLM usan los mismos endpoints.",
    },
    media: {
      q: "¿También imágenes, voz, vídeo y música?",
      a: "Con la misma clave. `/v1/images`, `/v1/audio`, `/v1/videos` y `/v1/music` siguen el formato de OpenAI donde existe. La referencia de la API cubre cada endpoint.",
    },
    limits: {
      q: "¿Cuáles son los límites de uso?",
      a: "Sin límite fijo de peticiones. Cada petición se cobra de tus créditos. Hay frenos para ráfagas y streams simultáneos que cortan el abuso. Los 429 de los proveedores te llegan tal cual, con su cabecera `Retry-After`. ¿Prevés un volumen muy alto? Usa el formulario de contacto de abajo.",
    },
    selfHost: {
      q: "¿El autoalojamiento es gratis?",
      a: "Sí. El código es abierto: MIT, con GPL-3.0 para el núcleo del framework. Usa tus propias claves de proveedor o conecta la instalación a tu cuenta de {{appName}} y paga solo lo que uses.",
    },
    eyebrow: "Preguntas frecuentes",
  },
  code: {
    copy: "Copiar",
    copied: "Copiado",
    wrap: "Ajustar",
    anthropic: "Anthropic",
    show: "Ver código: {{name}}",
  },
  finalCta: {
    title: "Empieza con un endpoint.",
    subtitle:
      "Clona el repo, añade una carpeta, ejecuta `vibe gen`. O sáltate la instalación y llama a la API alojada con una sola clave.",
  },
};
