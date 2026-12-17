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
    badge: "Código abierto desde {{sinceYear}}",
    title: "Tu propio chat de IA.",
    titleHighlight: "Con el plan de IA que ya pagas.",
    subtitle:
      "Chats, agentes y tareas programadas usan tu plan de ChatGPT, Claude o Google sin pagar por token. Los modelos sin censura están a un inicio de sesión.",
    ctaStart: "Descargar",
    ctaGithub: "Ver en GitHub",
    copyLink: "Copiar el enlace para tu ordenador",
    copied: "Copiado. Ábrelo en tu ordenador.",
    ctaMeta:
      "Gratis para Windows, macOS y Linux. Listo en 5 a 15 minutos, unos 5 GB.",
    noPlan:
      "¿No tienes plan de IA? Usa una cuenta de {{appName}} con modelos sin censura, desde {{subPrice}} al mes",
    receipt: {
      caption:
        "Ejemplo de recibo del propietario: {{cost}} de cargo con tu plan de ChatGPT, {{value}} a precio de API.",
      question:
        "Revisa mi bandeja de entrada cada mañana a las {{time}} {{timezone}}. Dime qué correos necesitan respuesta y prepárame los borradores.",
      answer:
        "Guardé {{count}} respuestas en la carpeta de borradores de tu correo. Volveré a revisar la bandeja mañana a las {{time}} {{timezone}}.",
      taskName: "Revisión matinal del correo",
      taskPrompt:
        "Revisa los mensajes sin leer de las últimas 24 horas. Abre los que requieran más contexto. Guarda como borrador las respuestas necesarias e indica cuántas guardaste.",
      drafts: {
        dentist: {
          subject: "Cita con el dentista",
          snippet:
            "Tenemos que cambiar su cita. ¿Le viene bien el próximo martes?",
          reply:
            "Gracias por avisar. ¿Qué horarios tienen disponibles el próximo martes?",
        },
        school: {
          subject: "Voluntarios para la excursión escolar",
          snippet:
            "¿Puedes ayudar en la excursión? Avísanos antes del viernes.",
          reply: "Gracias por contar conmigo. ¿En qué horario necesitan ayuda?",
        },
      },
    },
  },
  proof: {
    same: "El mismo código con el que funciona {{appName}}",
    license: "MIT + GPL-3.0 (núcleo del framework)",
  },
  power: {
    eyebrow: "Elige tu IA",
    title: "Usa el plan que ya tienes. Añade lo que le falta.",
    intro:
      "Cada opción funciona por sí sola. Combínalas en una instancia y elige el modelo en cada chat.",
    shot: {
      alt: "Asistente de configuración de {{appName}}, paso 3: conectar un proveedor de IA",
      caption:
        "Asistente de configuración, paso 3 de 3. Ha encontrado Claude Code en este equipo, así que no hace falta clave de API.",
    },
    plans: {
      title: "ChatGPT, Claude o Google",
      body: "La app arranca en tu máquina la CLI del propio proveedor. Inicias sesión una vez y la CLI pone los modelos.",
      cli: "con {{cli}}",
      rows: {
        chatgpt: { account: "Plan de ChatGPT", cli: "Codex CLI" },
        claude: { account: "Plan de Claude", cli: "Claude Code" },
        google: {
          account: "Cuenta de Google",
          cli: "Antigravity",
        },
      },
      cost: "Sin coste por token en estas ejecuciones. Cuenta el cupo de tu plan.",
      admin:
        "Usa la CLI oficial del proveedor, con tu sesión. Solo tu acceso de administrador puede usarla.",
    },
    account: {
      badge: "Sin censura",
      title: "Una cuenta de {{appName}}",
      body: "Inicias sesión una vez en el asistente y tu instancia recibe el catálogo completo, con los modelos sin censura incluidos. Cada llamada se cobra de tus créditos.",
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
    },
  },
  control: {
    eyebrow: "Tú mandas",
    title: "Fija los límites una vez. Ve el coste de cada respuesta.",
    intro:
      "Si los agentes trabajan de noche, el cupo semanal de un plan vuela. Cuatro controles lo mantienen a raya.",
    cards: {
      receipt: {
        title: "Cada respuesta muestra lo que cuesta",
        body: "Debajo de cada respuesta: qué plan o clave pagó, el coste real y el precio de lista.",
      },
      pace: {
        title: "Las tareas nocturnas no se comen tu semana",
        body: "Las tareas en segundo plano reciben una parte diaria de cada plan. Lo que no gasten hoy queda para después.",
      },
      reserve: {
        title: "Tus chats siempre tienen hueco",
        body: "Guarda una parte de cada plan para ti. Las tareas en segundo plano paran antes de tocarla.",
      },
      override: {
        title: "¿Necesitas más hoy? Sube el límite.",
        body: "Pausa un plan, sube su parte diaria hasta medianoche o libera el resto antes del reinicio.",
      },
    },
    data: {
      title: "Tus datos residen en tu instancia.",
      body: "Tu instancia guarda sus datos en su propia base de datos, en tu disco o en tu servidor.",
      local: {
        label: "Se queda en tu máquina",
        points: {
          chats: "Chats, memorias y archivos subidos",
          books: "Contabilidad, clientes y facturas",
          logs: "Logs, tareas y ajustes",
        },
      },
      remote: {
        label: "Sale de tu equipo",
        points: {
          calls:
            "Instrucciones y adjuntos que envías al proveedor del modelo que elijas",
          sync: "Datos que decides sincronizar con otra instancia de {{appName}}",
        },
      },
    },
  },
  suite: {
    eyebrow: "Lo que instalas",
    title: "Chat, agente y gestión del negocio en una sola instalación.",
    intro:
      "Un código, una base de datos, un acceso de admin. Todo lo de abajo viene en la descarga.",
    link: "Ver la suite empresarial",
    modules: {
      title: "También viene en la instalación",
    },
    chat: {
      title: "Chat con IA",
      stat: "modelos con una cuenta de {{appName}}",
      body: "Populares, abiertos y sin censura. Cambia de modelo en cada chat sin perder la conversación.",
      rows: {
        memory: {
          label: "Memoria y archivos",
          text: "Recuerda lo que le cuentas en otros chats y puede leer, crear y editar tus archivos.",
        },
        browserDesktop: {
          label: "Navegador y escritorio",
          text: "Busca en la web, maneja su propio navegador y controla tu escritorio en Windows o Linux con KDE Wayland.",
        },
        media: {
          label: "Multimedia",
          text: "Imágenes, vídeo y música en el mismo chat",
        },
      },
    },
    agent: {
      title: "Thea, el agente integrado",
      body: "Describe con tus propias palabras las tareas que quieres repetir. Thea accede a tu correo, trabaja por SSH y pone en marcha agentes que modifican código y ejecutan pruebas.",
      jobs: {
        inbox: {
          when: "A diario 07:00",
          task: "Ordenar la bandeja y redactar respuestas",
        },
        server: {
          when: "Cada noche 03:30",
          task: "Revisar disco y copias de seguridad por SSH",
        },
        prices: {
          when: "Lun 09:00",
          task: "Comparar precios de la competencia en el navegador",
        },
      },
      note: "Elige si la tarea se ejecuta en esta instancia o en otra que hayas conectado. Thea te cuenta el resultado en el chat.",
    },
    cards: {
      books: {
        title: "Contabilidad y ERP",
        body: "Libro mayor, facturas emitidas y recibidas, inventario y punto de venta.",
      },
      customers: {
        title: "Clientes",
        body: "CRM, newsletters y una sola bandeja para email, SMS y WhatsApp.",
      },
      payments: {
        title: "Pagos",
        body: "Cobros con Stripe y cripto, con reembolsos.",
      },
      build: {
        title: "Tus propias funciones",
        body: "Un archivo se convierte en página, comando CLI y herramienta de IA.",
      },
    },
  },
  downloadMobile:
    "El instalador es una app de escritorio. Abre esta página en tu ordenador para instalarlo.",
  start: {
    eyebrow: "Para desarrolladores",
    title: "Tres comandos y al navegador.",
    intro:
      "Clona, instala, arranca. El asistente de configuración se abre solo en {{url}}. Sin archivos de configuración que editar.",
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
  },
  server: {
    title: "En un servidor",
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
      tokens: {
        q: "¿Pago otra vez los tokens si ya tengo plan de ChatGPT o Claude?",
        a: "No. Una ejecución con suscripción gasta el cupo de tu plan y registra 0 USD de gasto real. El recibo bajo la respuesta muestra qué parte del cupo semanal se fue, si la CLI lo informa.",
      },
      terms: {
        q: "¿Puedo usar así mi plan de ChatGPT o Claude?",
        a: "La app ejecuta la CLI oficial del proveedor (Codex, Claude Code o Antigravity) con tu cuenta, igual que si la abrieras en una terminal. Las condiciones del proveedor siguen vigentes. Por eso solo tu acceso de administrador puede usar estos planes.",
      },
      gpu: {
        q: "¿Necesito una GPU?",
        a: "No. Los modelos corren en los servidores del proveedor: OpenAI, Anthropic, Google o el catálogo de {{appName}}. Basta con un portátil normal.",
      },
      updates: {
        q: "¿Cómo lo actualizo?",
        a: "En tu ordenador, el lanzador tiene un botón Actualizar que descarga el código más reciente de GitHub. En un servidor, ejecuta `git pull` y luego `vibe rebuild` para actualizar sin cortes.",
      },
      team: {
        q: "¿Otros usuarios de mi instancia pueden usar mi plan?",
        a: "En el chat, no. Los modelos de suscripción requieren acceso de administrador. Los demás usuarios chatean con modelos de {{appName}} o con tus claves de API y pagan con créditos en tu instancia.",
      },
      uncensored: {
        q: "¿Cómo consigo modelos sin censura?",
        a: "Conecta una cuenta de {{appName}} en el asistente de configuración. Cualquier suscripción de {{appName}} o paquete de créditos activa en tu instancia el catálogo completo de {{modelCount}} modelos.",
      },
      requirements: {
        q: "¿Qué necesito para ejecutarlo?",
        a: "Windows 10 u 11, macOS o Linux, con unos 5 GB libres en disco. El instalador descarga git, Bun y la app. Postgres viene incluido.",
      },
    },
  },
  final: {
    title: "Tu propio chat de IA en 15 minutos.",
    subtitle:
      "Instálalo en tu ordenador, conecta tu IA en el asistente y haz tu primera pregunta.",
  },
  help: {
    title: "¿Atascado, o lo montas para un equipo?",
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
