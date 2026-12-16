import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Chat de IA en tu servidor con ChatGPT, Claude y Gemini",
    description:
      "Usa tu cuenta de ChatGPT, Claude o Google en tu propio chat de IA, con subagentes y tareas programadas. Conecta {{appName}} para modelos sin censura.",
    category: "Autoalojamiento",
    imageAlt: "{{appName}} autoalojado en tu máquina",
    keywords:
      "autoalojado, self-host, chat de IA autoalojado, next-vibe, {{appName}}, código abierto, IA privada, IA local, IA sin censura, contabilidad autoalojada, ERP de código abierto, CRM autoalojado",
  },
  hero: {
    badge: "Gratis y de código abierto",
    title: "Ya pagas por la IA.",
    titleHighlight: "Úsala en tu propio chat.",
    subtitle:
      "{{appName}}, gratis y de código abierto, en tu portátil o en tu servidor. Chats, agentes y tareas programadas corren con tu plan de ChatGPT, Claude o Google: 0 USD por token. Los modelos sin censura llegan con una cuenta de {{appName}}.",
    ctaStart: "Descarga el instalador",
    ctaGithub: "Ver en GitHub",
    ctaMeta: "Windows, macOS y Linux. Versión {{version}}.",
    facts: {
      free: "Instalación gratuita",
      uncensored: "Sin censura desde {{subPrice}} al mes",
      license: "MIT + GPL-3.0 (núcleo del framework)",
      data: "Tus chats se quedan en tu base de datos",
    },
    receipt: {
      caption:
        "La línea gris es tu recibo: 0 USD de gasto real con un plan de ChatGPT. Solo la ve el propietario.",
      question:
        "Mi contenedor de Postgres se reinicia todas las noches a las 3:00 y el log dice out of memory. La máquina tiene 4 GB. ¿Por dónde empiezo?",
      answer:
        "Que sea a las 3:00 apunta a una tarea programada, no al tráfico normal. Revisa en este orden:\n\n1. **Qué se ejecuta a las 3:00.** `crontab -l` y `systemctl list-timers`. Las copias de seguridad y los `VACUUM` son los sospechosos habituales.\n2. **La memoria de Postgres.** Con 4 GB, deja `shared_buffers` en torno a 1 GB y `maintenance_work_mem` en 256 MB como mucho.\n3. **El límite del contenedor.** Sin `mem_limit`, el kernel elige a quién matar. Ponle uno para que falle la tarea y no la base de datos.\n\nPásame el crontab y te digo qué tarea es.",
    },
  },
  proof: {
    since: "Código abierto desde {{sinceYear}} (next-vibe)",
    same: "El mismo código con el que funciona {{appName}}",
    license: "MIT + GPL-3.0 (núcleo del framework)",
  },
  power: {
    ctaNote: "Primero instala, luego elige tu IA en el asistente",
    eyebrow: "Elige tu IA",
    title: "Trae el plan que ya tienes. Añade lo que le falta.",
    intro:
      "Cada opción funciona por sí sola. Combínalas en una instancia y elige el modelo en cada chat.",
    plans: {
      label: "Tu plan de IA",
      title: "ChatGPT, Claude o Google",
      body: "La app arranca en tu máquina la CLI del propio proveedor. Inicias sesión una vez y la CLI pone los modelos.",
      cli: "con {{cli}}",
      modelCount: "{{count}} modelos",
      signIn: "Inicia sesión en el equipo",
      rows: {
        chatgpt: { account: "Plan de ChatGPT", cli: "Codex CLI" },
        claude: { account: "Plan de Claude", cli: "Claude Code" },
        google: {
          account: "Cuenta de Google",
          cli: "Antigravity",
          note: "Antigravity también ejecuta modelos de Claude con tu cupo de Google.",
        },
      },
      cost: "0 USD por token en estas ejecuciones. Cuenta el cupo de tu plan.",
      admin:
        "Requiere acceso de administrador. Rigen las condiciones del proveedor.",
    },
    account: {
      badge: "Sin censura",
      title: "Una cuenta de {{appName}}",
      body: "Inicias sesión una vez en el asistente y tu instancia recibe el catálogo completo, con los modelos sin censura incluidos. Cada llamada se cobra de tus créditos.",
      points: {
        models: "{{modelCount}} modelos: populares, abiertos y sin censura",
        local:
          "Los hilos se quedan en tu base de datos. Su sincronización viene apagada.",
        sync: "Memorias, documentos, skills y favoritos se sincronizan. Un interruptor para cada uno.",
        paid: "Se activa con cualquier plan o paquete de créditos. Hasta {{maxConnections}} instancias por cuenta.",
      },
      cta: "Modelos sin censura desde {{subPrice}}",
    },
    keys: {
      title: "Tus propias claves de API",
      body: "Sin cuenta con nosotros. Pega una clave en el asistente y paga directamente al proveedor.",
      providers: {
        openrouter: "OpenRouter",
        venice: "Venice AI",
        nanogpt: "NanoGPT",
      },
      cta: "Consigue una clave de OpenRouter",
    },
  },
  control: {
    ctaNote: "Instalación gratuita. Sin tarjeta de crédito.",
    eyebrow: "Tú mandas",
    title: "Fija los límites una vez. Ve el coste de cada respuesta.",
    intro:
      "Si los agentes trabajan de noche, el cupo semanal de un plan vuela. Así lo mantienes a raya.",
    cards: {
      receipt: {
        title: "Cada respuesta dice lo que costó",
        body: "Origen, gasto real, valor de tarifa y qué parte de tu cupo semanal consumió la ejecución, si la CLI lo informa.",
      },
      pace: {
        title: "Lo de esta noche no se come el cupo de mañana",
        body: "Fija un ritmo para cada suscripción. Lo que no gastas se acumula dentro del mismo periodo.",
      },
      reserve: {
        title: "Tus chats siempre tienen hueco",
        body: "Las tareas en segundo plano se detienen al llegar a tu reserva. Tus propios chats sí pueden usarla.",
      },
      override: {
        title: "¿Hoy necesitas más? Sube el límite.",
        body: "Pausa una fuente, sube el ritmo hasta medianoche o gasta lo que quede antes del reinicio.",
      },
    },
    data: {
      title: "Qué sale de tu máquina",
      local: {
        label: "Se queda en tu máquina",
        points: {
          chats: "Chats, memorias y archivos subidos",
          books: "Contabilidad, clientes y facturas",
          logs: "Logs, tareas y ajustes",
        },
      },
      remote: {
        label: "Sale",
        points: {
          calls:
            "El prompt de cada llamada al modelo, hacia el proveedor que elegiste",
          sync: "Lo que sincronices, si conectas una cuenta de {{appName}}",
        },
      },
    },
  },
  suite: {
    eyebrow: "Lo que instalas",
    title: "Chat, agente y ERP en una sola instalación.",
    intro:
      "Un código, una base de datos, un panel. Todos estos módulos vienen en la descarga.",
    link: "Ver toda la suite empresarial",
    framework: "Mira cómo funciona next-vibe",
    cards: {
      ai: {
        title: "Chat con IA",
        body: "{{modelCount}} modelos, memoria, búsqueda web y chats de incógnito. Además imagen, vídeo, música y voz.",
      },
      agents: {
        title: "Thea, el agente integrado",
        body: "Ejecuta tareas programadas y usa SSH, un navegador y tu correo como herramientas.",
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
  downloadMobile:
    "El instalador es una app de escritorio. Abre esta página en tu ordenador para instalarlo.",
  start: {
    eyebrow: "Para desarrolladores",
    title: "Tres comandos y al navegador.",
    intro:
      "Clona, instala, arranca. El asistente de configuración se abre solo. Sin archivos de configuración que editar. En un servidor, cambia el último comando por un build de producción.",
    local: "En tu portátil",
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
          title: "Conecta tu IA",
          body: "¿Usas un plan por CLI? Inicia sesión en el equipo y sáltate este paso. Para modelos sin censura, entra aquí con tu cuenta de {{appName}}.",
        },
        extras: {
          title: "Extras, cuando los necesites",
          body: "Correo, pagos con Stripe, almacenamiento S3. Todo opcional. Sáltalo y vuelve después.",
        },
      },
      done: "Termina la configuración. A chatear.",
    },
  },
  server: {
    title: "Súbelo a un servidor",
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
  faq: {
    eyebrow: "Preguntas",
    title: "Antes de instalar",
    items: {
      free: {
        q: "¿De verdad es gratis?",
        a: "Sí. El código es público en GitHub: MIT, con GPL-3.0 para el núcleo del framework. Solo pagas la IA que usas: tu propio plan, tus claves de API o créditos de {{appName}}.",
      },
      tokens: {
        q: "¿Pago otra vez los tokens si ya tengo plan de ChatGPT o Claude?",
        a: "No. Una ejecución con suscripción gasta el cupo de tu plan y registra 0 USD de gasto real. El recibo bajo la respuesta muestra qué parte del cupo semanal se fue, si la CLI lo informa.",
      },
      team: {
        q: "¿Otros usuarios de mi instancia pueden usar mi plan?",
        a: "En el chat, no. Los modelos de suscripción requieren acceso de administrador. Los demás usuarios chatean con modelos de {{appName}} o con tus claves de API y pagan con créditos en tu instancia.",
      },
      uncensored: {
        q: "¿Cómo consigo modelos sin censura?",
        a: "Conecta una cuenta de {{appName}} en el asistente de configuración. Cualquier plan o paquete de créditos activa en tu instancia el catálogo completo de {{modelCount}} modelos.",
      },
      requirements: {
        q: "¿Qué necesito para ejecutarlo?",
        a: "Windows 10 u 11, macOS o Linux, con unos 5 GB libres en disco. El instalador descarga git, Bun y la app. Postgres viene incluido.",
      },
    },
  },
  final: {
    title: "Tu propio chat de IA, a una descarga.",
    subtitle:
      "Descarga, inicia sesión en tu CLI y haz tu primera pregunta. Tus chats se quedan en tu base de datos.",
  },
  help: {
    title: "¿Atascado, o lo montas para un equipo?",
    description:
      "Ayuda con la instalación, despliegues para equipos, integraciones a medida. Una persona lee cada mensaje.",
    cta: "Escríbenos",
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
        a: "Sí. Instala Codex CLI en el equipo que ejecuta la aplicación. Ejecuta `codex login`, inicia sesión con ChatGPT y elige {{models}} en un chat privado como administrador.",
      },
      claude: {
        q: "¿Cómo uso mi suscripción de Claude?",
        a: "Instala Claude Code en el equipo e inicia sesión. El asistente comprueba que Claude Code esté instalado. Al terminar la configuración, elige {{models}} en el selector.",
      },
      google: {
        q: "¿Cómo uso mi cuenta de Google con Antigravity?",
        a: "Instala la CLI de Antigravity en el equipo y ejecuta `agy acp --login`. Inicia sesión con Google y elige {{models}} en el selector.",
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
};
