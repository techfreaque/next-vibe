import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Invertir en {{appName}}",
  meta: {
    title: "Invertir en {{appName}}: IA sin censura",
    description:
      "En {{appName}} es el usuario quien decide qué puede responder la IA. Quién paga, cómo ganamos dinero y qué puede salir mal. Desde {{ticket}}.",
    category: "Invertir",
    imageAlt: "Invertir en {{appName}}",
    keywords:
      "invertir en {{appName}}, startup de IA, IA sin censura, business angel, IA de código abierto",
  },
  hero: {
    eyebrow: "Invertir en {{appName}}",
    title: "Invierte en una IA que responde.",
    subtitle:
      "{{appName}} reúne {{catalogChatCount}} modelos de chat en una sola cuenta, desde los más estrictos hasta los que no tienen censura, y otros para imágenes, video y música. El usuario elige cuál le responde. Nosotros no nos metemos.",
    cta: "Escríbenos",
    ticket: "Inversiones desde {{ticket}}",
  },
  choice: {
    title: "Una pregunta. ¿Quién la responde?",
    tiers: {
      mainstream: "Con los filtros de sus fabricantes.",
      open: "Sus creadores los han publicado para todos.",
      uncensored:
        "No esquivan preguntas. El usuario confirma una vez que es mayor de edad.",
    },
    link: "Ver todos los modelos",
  },
  who: {
    title: "¿Quién lo usa y quién paga?",
    intro:
      "Gente a la que otras IA le cerraron la puerta. Probarlo es gratis. Quien necesita más de {{freeCredits}} créditos gratuitos al mes contrata un plan.",
    items: {
      blunt: {
        title: "Quienes preguntan sin rodeos",
        body: "Sobre salud, leyes, política o sexo. Quieren una respuesta, no un sermón.",
      },
      writers: {
        title: "Escritores",
        body: "Un villano tiene que ser un villano. Una IA que se echa atrás a mitad de escena no les sirve.",
      },
      builders: {
        title: "Desarrolladores y empresas",
        body: "Conectan nuestros modelos a su propio software o usan toda la plataforma en su propio servidor.",
      },
    },
  },
  why: {
    title: "¿Por qué ahora y por qué nosotros?",
    items: {
      models: {
        title: "Los buenos modelos ya están al alcance de todos",
        body: "Hoy cualquiera puede descargar un modelo de IA potente, a veces ya sin negativas. Nadie tiene que pedir permiso a un gran laboratorio.",
      },
      live: {
        title: "El producto ya funciona",
        body: "{{appName}} está en marcha desde {{foundedYear}}. Pruébalo y mira el código antes de escribirnos.",
      },
      team: {
        title: "Un fundador y muchos agentes de IA",
        body: "Nuestros agentes programan, atienden el soporte y corrigen errores. El fundador decide sobre dinero, asuntos legales y diseño. Así construimos mucho con muy pocos sueldos.",
      },
    },
    teamLink: "Así trabajamos con agentes",
  },
  moat: {
    title: "¿Por qué no lo hacen los grandes?",
    items: {
      rules: {
        title: "Tienen que contentar a todos",
        body: "Colegios, bancos y administraciones usan la misma IA. Las reglas se escriben para el cliente más prudente.",
      },
      labs: {
        title: "Venden sus propios modelos",
        body: "Aquí conviven modelos de {{catalogLabCount}} laboratorios. A ninguno le gusta mandar a sus clientes a la competencia.",
      },
      open: {
        title: "No enseñan su código",
        body: "El nuestro es abierto. Cualquiera puede comprobar qué hacemos con una pregunta o usar la plataforma sin nosotros.",
      },
    },
  },
  income: {
    title: "¿Cómo gana dinero?",
    intro:
      "Cada respuesta cuesta créditos. Un crédito vale {{creditValue}}. Se compran con un plan mensual.",
    items: {
      free: {
        title: "Gratis",
        body: "{{guestCredits}} créditos al mes sin cuenta, {{freeCredits}} con cuenta y {{maxCredits}} con nuestro boletín. Sin tarjeta.",
      },
      plans: {
        title: "Planes",
        body: "{{planList}} al mes. Cuanto mayor es el plan, más créditos incluye.",
      },
      packs: {
        title: "Recargas",
        body: "{{packCredits}} créditos más por {{packPrice}}, para quien ya tiene un plan.",
      },
      margin: {
        title: "Lo que nos queda",
        body: "El precio de cada respuesta cubre el modelo, las comisiones de cobro, los servidores y los créditos gratuitos. Y algo queda para nosotros.",
      },
      referrals: {
        title: "Lo que compartimos",
        body: "Hasta un {{totalPct}} de cada pago va a las personas que trajeron al cliente.",
      },
    },
  },
  money: {
    title: "¿Qué pasa con tu dinero?",
    items: {
      reach: {
        title: "Que más gente nos encuentre",
        body: "En buscadores, con creadores y en comunidades, en todos los idiomas en los que estamos.",
      },
      product: {
        title: "Que más gente se quede",
        body: "Con habilidades de IA que los usuarios comparten, chats públicos y herramientas que les ahorran trabajo.",
      },
      terms: {
        title: "Primero el contrato, después el dinero",
        body: "Cuánto pones, qué recibes a cambio y en qué lo gastamos: lo acordamos por escrito antes de que se mueva el dinero.",
      },
    },
  },
  risks: {
    title: "¿Qué puede salir mal?",
    intro: "Bastantes cosas. Lee esto antes de escribirnos.",
    items: {
      loss: {
        title: "Puedes perderlo todo",
        body: "Somos una empresa joven. Invierte solo dinero del que puedas prescindir.",
      },
      founder: {
        title: "Mucho depende de una persona",
        body: "Si falta el fundador, nuestros agentes no pueden ocupar su puesto.",
      },
      providers: {
        title: "Compramos a otros",
        body: "Los proveedores de modelos pueden subir precios o retirar un modelo. Trabajamos con varios, pero lo notaríamos.",
      },
      law: {
        title: "Las leyes cambian",
        body: "Cada vez más países escriben sus propias normas sobre IA. A la que no tiene censura la mirarán con más lupa.",
      },
      rivals: {
        title: "Otros también pueden hacerlo",
        body: "Nuestro código es abierto y los rivales pequeños son rápidos. Tenemos que seguir siendo mejores.",
      },
    },
  },
  start: {
    title: "¿Cómo se empieza?",
    steps: {
      write: {
        title: "Nos escribes",
        body: "Quién eres, en qué cantidad piensas más o menos y qué quieres saber.",
      },
      talk: {
        title: "Hablamos",
        body: "Tú preguntas. Nosotros también te enseñamos cifras que no están en esta página.",
      },
      decide: {
        title: "Tú decides",
        body: "Tómate tu tiempo y busca asesoramiento independiente. No hay acuerdo hasta que firman las dos partes.",
      },
    },
    notice:
      "Esta página es una invitación a hablar. No es una oferta de venta de participaciones ni de otros valores, y no prometemos ninguna rentabilidad.",
  },
};
