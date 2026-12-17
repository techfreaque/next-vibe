import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Chat de IA en tu servidor con ChatGPT, Claude y Gemini",
    description:
      "Usa ChatGPT, Claude o Gemini en tu propio chat de IA, con subagentes y tareas programadas. Conecta {{appName}} para acceder a modelos sin censura.",
    category: "Autoalojamiento",
    imageAlt: "{{appName}} autoalojado en tu máquina",
    keywords:
      "autoalojado, self-host, chat de IA autoalojado, next-vibe, {{appName}}, código abierto, IA privada, IA local, IA sin censura, contabilidad autoalojada, ERP de código abierto, CRM autoalojado",
  },
  hero: {
    badge: "Gratis y de código abierto",
    title: "Tus suscripciones.",
    titleHighlight: "Tu propio chat.",
    subtitle:
      "Aloja tu chat de IA y conecta una cuenta de {{appName}} para usar modelos sin censura. Con Codex (ChatGPT), Claude Code (Claude) o Gemini (Google) en tu cuenta habitual puedes chatear, lanzar subagentes y programar tareas sin pagar extra por token en las ejecuciones cubiertas por el plan.",
    ctaStart: "Descarga el instalador",
    ctaGithub: "Ver en GitHub",
  },
  subscriptions: {
    heroCta: "Ver qué ofrece cada cuenta",
    title: "Elige la cuenta que ya tienes",
    intro:
      "La aplicación abre la herramienta de terminal en tu equipo. El proveedor con el que inicias sesión pone el modelo y fija el cupo.",
    table: {
      account: "Cuenta",
      models: "Modelo y CLI",
      work: "Para qué sirve",
      activities: "Chat, subagentes, programación y tareas programadas",
      rows: {
        chatgpt: {
          account: "Plan de ChatGPT",
          model: "GPT-6.2 Sol",
          cli: "Codex CLI",
        },
        claude: {
          account: "Plan de Claude",
          model: "Claude Haiku 5.5",
          cli: "Claude Code",
        },
        google: {
          account: "Cuenta de Google",
          model: "Gemini 4 Neon",
          cli: "Antigravity",
        },
      },
    },
    setup: {
      title: "Conecta tu cuenta por terminal",
      steps: {
        login: {
          title: "Inicia sesión en el equipo",
          body: "Instala la CLI e inicia sesión con el usuario del sistema que ejecuta la aplicación. Usa `codex login` para ChatGPT, inicia sesión en Claude Code para Claude o ejecuta `agy acp --login` para Google.",
        },
        wizard: {
          title: "Termina la configuración",
          body: "El asistente comprueba si Claude Code está instalado. No comprueba el inicio de sesión de ninguna CLI. Si solo vas a usar estos modelos, omite el paso de la cuenta y las claves de API.",
        },
        pick: {
          title: "Elige el modelo en el chat",
          body: "Abre un chat privado como administrador y elige un modelo de Codex, Claude Code o Gemini en Antigravity.",
        },
      },
      cta: "Descargar e instalar la aplicación",
    },
    usage: {
      title: "Consulta el consumo por respuesta",
      body: "Debajo de la respuesta, el propietario ve el origen, el coste de la ejecución (0 USD con una suscripción) y cuánto cambió el cupo semanal cuando se pudo medir.",
      alt: "Detalle del uso de Codex debajo de una respuesta. La ejecución cuesta 0 USD.",
      caption:
        "Captura de Atlas al reproducir en el chat una respuesta registrada de Codex.",
      pacing:
        "Fija un ritmo de consumo y guarda una reserva para ti en cada suscripción. Lo que te sobre queda disponible hasta que se reinicie el cupo.",
    },
    limits:
      "Estos modelos requieren una cuenta de administrador. Se aplican las condiciones y los cupos del proveedor. Probamos en vivo Claude Code, Codex y Gemini en Antigravity. Las pruebas de OpenCode y de Claude en Antigravity usaron grabaciones.",
  },
  subscriptionGuide: {
    meta: {
      title: "Usa ChatGPT, Claude o Gemini en tu propio chat",
      description:
        "Conecta tu plan de ChatGPT o Claude, o tu cuenta de Google, a tu propio chat de IA. Consulta cómo iniciar sesión por CLI y qué cupos se aplican.",
    },
    title: "Tu suscripción de IA en tu propio chat",
    intro:
      "¿Ya tienes una cuenta de ChatGPT, Claude o Google? Inicia sesión en la CLI correspondiente y elige su modelo en tu propia instancia.",
    link: "Leer la guía de configuración",
    cta: "Comparar cuentas y configurar el chat",
    faqTitle: "Cómo usar tu suscripción",
    framework: "Ver cómo funciona el bucle de agentes",
    faq: {
      chatgpt: {
        q: "¿Puedo usar mi plan de ChatGPT en mi propio chat?",
        a: "Sí. Instala Codex CLI en el equipo que ejecuta la aplicación. Ejecuta `codex login`, inicia sesión con ChatGPT y elige un modelo Codex en un chat privado como administrador.",
      },
      claude: {
        q: "¿Cómo uso mi suscripción de Claude?",
        a: "Instala Claude Code en el equipo e inicia sesión. El asistente comprueba que Claude Code esté instalado. Al terminar la configuración, elige un modelo de Claude Code en el selector.",
      },
      gemini: {
        q: "¿Cómo uso Gemini con mi cuenta de Google?",
        a: "Instala la CLI de Antigravity en el equipo y ejecuta `agy acp --login`. Inicia sesión con Google y elige Gemini en Antigravity en el selector de modelos.",
      },
      charges: {
        q: "¿Tengo que volver a pagar por los tokens?",
        a: "La ejecución consume el cupo del proveedor. El saldo local del propietario queda intacto y el chat muestra un coste de 0 USD debajo de la respuesta. Cuando es medible, también muestra cuánto varió el cupo semanal.",
      },
      access: {
        q: "¿Pueden usar estos modelos otros usuarios?",
        a: "Tanto el selector como las llamadas del chat exigen una cuenta de administrador para estos modelos. La política de uso guarda permisos por usuario. El requisito de administrador se mantiene aunque haya un permiso.",
      },
      models: {
        q: "¿Puedo usar modelos sin censura en el mismo chat?",
        a: "Sí. Conecta una cuenta de {{appName}} y elige un modelo sin censura del catálogo. Codex, Claude y Gemini conservan el comportamiento de sus modelos y se rigen por las condiciones de sus proveedores.",
      },
    },
  },
  diagram: {
    link: "Un solo inicio de sesión",
    instance: {
      label: "Corre en tu máquina",
      title: "Tu instancia",
      points: {
        chats: "Chats, contabilidad y clientes en tu propio Postgres",
        files: "Archivos subidos y medios generados en tu disco",
        tools: "Thea, tareas cron y todas las herramientas de IA",
        admin: "Tu panel, tus reglas.",
      },
    },
    account: {
      label: "Corre en {{appName}}",
      title: "Tu cuenta",
      points: {
        models: "{{modelCount}} modelos, cobrados de tus créditos",
        keys: "Cero claves de proveedores",
      },
    },
  },
  suite: {
    eyebrow: "Lo que instalas",
    title: "Mucho más que una app de chat.",
    intro:
      "Un código. Una base de datos. Un panel. Cada módulo viene en la misma instalación.",
    link: "Ver toda la suite empresarial",
    cards: {
      ai: {
        title: "Chat con IA",
        body: "{{modelCount}} modelos, memoria, búsqueda web y chats de incógnito. Además imagen, vídeo, música y voz.",
      },
      agents: {
        title: "Un agente que trabaja",
        body: "Thea, el agente integrado, ejecuta tareas programadas y usa SSH, un navegador y tu correo como herramientas.",
      },
      books: {
        title: "Contabilidad y ERP",
        body: "Libro mayor de partida doble, facturas emitidas y recibidas, compras, inventario y punto de venta.",
      },
      customers: {
        title: "Clientes",
        body: "CRM con importación CSV, newsletters con doble opt-in, una bandeja para email, SMS, Telegram y WhatsApp.",
      },
      payments: {
        title: "Pagos",
        body: "Cobros con Stripe y cripto para planes de suscripción, con webhooks y reembolsos.",
      },
      build: {
        title: "Tus propias funciones",
        body: "Un archivo de definición se convierte en página web, comando CLI, herramienta MCP y herramienta de IA.",
      },
    },
  },
  start: {
    eyebrow: "Para desarrolladores",
    title: "¿Prefieres la terminal?",
    intro:
      "Clona, instala, arranca. Tres comandos y el navegador toma el relevo. Sin archivos de configuración que editar.",
    terminal: {
      eyebrow: "En la terminal",
      title: "Arranca tu instancia",
      copyAll: "Copiar todo",
      copy: "Copiar",
      copied: "Copiado",
      rows: {
        clone: "Descarga el código",
        install: "Abre la carpeta next-vibe en la terminal e instala",
        dev: "Arranca. La base de datos y los datos iniciales se preparan solos.",
      },
      facts: {
        docker: "Sin Docker",
        postgres: "Sin instalar Postgres",
        config: "Sin tocar el .env",
      },
    },
    prereqs: {
      summary: "¿Máquina nueva? Instala primero git y Bun",
      body: "Una vez por máquina. Necesitas git y Bun 1.4. Elige tu sistema.",
      newTerminal:
        "Después abre una terminal nueva para que git y bun estén en tu PATH.",
    },
    browser: {
      eyebrow: "En el navegador",
      title: "El asistente de configuración hace el resto",
      recommended: "Recomendado",
      steps: {
        open: {
          title: "Abre {{url}}",
          body: "Una instancia nueva abre sola el asistente de configuración. Pulsa «Empezar la configuración».",
        },
        admin: {
          title: "Crea tu acceso de admin",
          body: "Tu correo, tu contraseña. Sustituye al acceso por defecto. Las claves de seguridad ya están generadas.",
        },
        ai: {
          title: "Usa tu cuenta de IA",
          body: "Para una suscripción por CLI, inicia sesión en el equipo y omite este paso. Para usar el catálogo de {{appName}}, inicia sesión aquí con tu cuenta.",
        },
        extras: {
          title: "Extras, cuando los necesites",
          body: "Correo, pagos con Stripe, almacenamiento S3. Todo opcional. Sáltalo y vuelve después.",
        },
      },
      done: "Termina la configuración. A chatear.",
    },
  },
  ai: {
    eyebrow: "Conecta la IA",
    title: "Conecta otros proveedores de IA",
    intro:
      "Conecta tu cuenta de {{appName}} para acceder al catálogo, incluidos los modelos sin censura, o usa una clave de API propia.",
    account: {
      badge: "Recomendado",
      title: "Tu cuenta de {{appName}}",
      body: "Inicia sesión una vez en el asistente. Cada chat corre en tu instancia, cada llamada a un modelo corre en {{appName}} y se cobra de tus créditos.",
      points: {
        models: {
          title: "{{modelCount}} modelos",
          body: "Populares, abiertos y sin censura. El mismo catálogo que en {{appName}}.",
        },
        local: {
          title: "El historial se queda en casa",
          body: "Los hilos se guardan en tu base de datos. Solo las llamadas a modelos pasan por {{appName}}. La sincronización está apagada hasta que la actives.",
        },
        sync: {
          title: "Tu configuración te sigue",
          body: "Memorias, documentos, skills y favoritos se sincronizan por defecto. Un interruptor para cada uno.",
        },
        paid: {
          title: "Cualquier compra lo desbloquea",
          body: "Una suscripción o cualquier paquete de créditos. Hasta tres instancias por cuenta.",
        },
      },
      cta: "Crea tu cuenta de {{appName}}",
      pricing: "Ver planes",
    },
    keys: {
      title: "Tus propias claves de proveedor",
      body: "Sin cuenta de {{appName}}. Pega una clave en el mismo paso y paga directamente al proveedor.",
      providers: {
        openrouter: "OpenRouter",
        venice: "Venice AI",
        nanogpt: "NanoGPT",
      },
      cta: "Consigue una clave de OpenRouter",
    },
  },
  own: {
    eyebrow: "Tu servidor, tus reglas",
    title: "Tu stack. Tu filtro.",
    subtitle:
      "Tu Postgres, tus archivos, tus logs. Tú eliges los modelos y cuánto filtro hay entre ellos y tú.",
    cards: {
      api: {
        title: "Tu API, de regalo",
        body: "Cada módulo es un comando de CLI y una herramienta MCP en tu instancia. Automatízalo o conecta tu agente.",
      },
      filter: {
        title: "Tu nivel de filtro",
        body: "Modelos populares, abiertos o sin censura. Tú decides por skill y por hilo. Ningún equipo de políticas de por medio.",
      },
      code: {
        title: "Código abierto, sin ataduras",
        body: "El mismo código que {{appName}}, público en GitHub. Léelo, cámbialo, haz un fork.",
      },
    },
  },
  server: {
    eyebrow: "A producción",
    title: "Súbelo a un servidor.",
    intro:
      "Mismo clon, misma instalación. Después, un build de producción en lugar del servidor de desarrollo.",
    terminalTitle: "En tu servidor",
    rows: {
      start: "Primer arranque: build de producción",
      update: "Tras bajar cambios: actualización sin cortes",
    },
    points: {
      proxy: "Apunta Caddy o nginx al puerto 3000 para tener HTTPS.",
      env: "En la primera visita, el mismo asistente. ¿Prefieres variables de entorno? Defínelas en tu despliegue y reinicia.",
      connect:
        "Tu cuenta de {{appName}} se conecta desde el servidor igual que desde tu portátil.",
      db: "Postgres integrado (PGlite) por defecto. En producción, apunta DATABASE_URL a tu propio Postgres.",
    },
  },
  developers: {
    title: "¿Quieres construir encima?",
    body: "Cada módulo es TypeScript normal en el repositorio. Haz un fork, amplíalo o escribe el tuyo.",
    cta: "Mira cómo funciona next-vibe",
  },
  help: {
    title: "¿Atascado, o lo montas para un equipo?",
    description:
      "Ayuda con la instalación, despliegues para equipos, integraciones a medida. Una persona lee cada mensaje.",
  },
};
