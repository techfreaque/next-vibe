import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Dos formas de ganar. No tienes que elegir una.",
    description:
      "El programa de referidos de {{appName}}, fácil. Comparte un enlace y gana un {{directPct}}. Crea una skill y gana un {{skillBonusPct}} aunque la compartan otros. Sin experiencia.",
    category: "Programa de afiliados",
    imageAlt: "Una persona comparte un enlace y gana dinero sin esfuerzo",
    keywords:
      "programa de referidos, marketing de afiliados para principiantes, ingresos pasivos con IA, ingresos con habilidades",
  },
  hero: {
    backToBlog: "Volver al blog",
    category: "Para principiantes",
    readTime: "5 min de lectura",
    title: "Dos formas de ganar. No tienes que elegir una.",
    subtitle:
      "Comparte un enlace. O crea una habilidad. O las dos cosas. Así funciona, paso a paso.",
    quote:
      "«Yo tampoco sabía qué era un programa de referidos. Así se lo explicaría a mi madre».",
  },
  intro: {
    title: "Empecemos desde cero",
    p1: "Hay dos formas de ganar dinero en {{appName}}. Puedes usar una o las dos. Ninguna requiere experiencia.",
    p2: "La primera: compartir un enlace. Cuando alguien se suscribe con él, ganas el {{directPct}} de cada pago que haga. No solo el primer mes: todos los meses, para siempre, mientras siga suscrito. La segunda: crear una habilidad. Una habilidad es una configuración de IA a medida que preparas y publicas. Cuando alguien se registra con el enlace de tu habilidad, ganas un {{skillBonusPct}} extra de sus pagos, de forma permanente. Y aún mejor: ese {{skillBonusPct}} es tuyo como autor de la habilidad, aunque sea otra persona quien la comparta. La creas una vez y sigue funcionando.",
  },
  different: {
    title: "Un pago único frente a uno recurrente: por qué importa",
    p1: "La mayoría de los programas de referidos te pagan una vez. El de {{appName}} te paga siempre. Así se ve en la práctica:",
    tableHeaderType: "Tipo",
    tableHeaderYouEarn: "Lo que ganas",
    tableHeaderWhen: "Cuándo",
    row1Type: "Bono único (por ejemplo, un vale de restaurante)",
    row1Earn: "Recompensa fija",
    row1When: "Una vez",
    row2Type: "Afiliado por venta (por ejemplo, Amazon)",
    row2Earn: "~3–10% de la venta",
    row2When: "Una vez por compra",
    row3Type: "Referidos de {{appName}}",
    row3Earn: "{{directPct}} de la suscripción",
    row3When: "Cada mes, para siempre",
    p2: "Traes a alguien en enero. Si en diciembre sigue suscrito, has cobrado por esa persona 12 veces. El trabajo lo hiciste una sola vez.",
  },
  skillAngle: {
    title: "El camino de las habilidades: ingresos pasivos que creas una vez",
    p1: "Una habilidad es una personalidad de IA a medida que configuras tú: le das un nombre, un carácter y un prompt de sistema. Después la publicas. Cualquiera puede encontrarla y usarla, y cuando alguien se registra con el enlace de otro miembro a tu habilidad, ganas el {{skillBonusPct}} de sus pagos, para siempre. Con tu propio enlace a la habilidad cobras el {{directPct}} completo, directo.",
    p2: "Ese {{skillBonusPct}} va con el autor. Si alguien encuentra tu habilidad en el directorio, le pasa su enlace a un amigo y el amigo se registra, el mérito sigue siendo tuyo. Tu habilidad sigue generando ingresos aunque no la estés promocionando.",
    p3: "Crear habilidades es gratis. No necesitas un plan de pago. Empieza por algo sencillo: una habilidad sobre tu afición, tu trabajo o tu idioma. Publícala. Añade el enlace de la habilidad allí donde ya hablas de IA. Cada registro con tu propio enlace te paga un {{directPct}}, para siempre. Cada registro que otra persona lleve a tu habilidad te paga un {{skillBonusPct}}.",
  },
  multilevel: {
    title: "También hay una cadena: así funciona",
    p1: "Esta es la parte que suena complicada pero no lo es. Cuando las personas que has traído traen a otras, también te llevas una pequeña parte de esos pagos. Este es el reparto exacto:",
    explanation:
      "Traes a Alicia. En cuanto se suscribe, ganas el {{directPct}} de sus pagos mientras siga pagando. Cuando Alicia trae a Bruno y él se suscribe, ganas alrededor de un {{skillBonusPct}} de sus pagos, la mitad que con Alicia. Si Bruno trae a Carla, ganas alrededor de un {{level3Pct}} de lo que ella pague. Cada nivel cobra la mitad que el nivel de arriba, hasta cinco niveles.",
    p2: "En la práctica, casi todos tus ingresos salen del {{directPct}} directo de las personas que traes tú. Los bonos de la cadena son reales, pero pequeños. No cuentes con ellos: tómalos como un extra.",
    p3: "Para empezar no necesitas pensar en la cadena. Crea un enlace, compártelo y gana un {{directPct}} de quien se registre.",
  },
  expectations: {
    title: "Expectativas realistas, sin humo",
    p1: "Estas son las cuentas honestas:",
    scenario1Label: "Suscriptor Starter",
    scenario1Spend: "Plan de {{planPrice}}/mes",
    scenario1Earn: "= {{planEarn}}/mes por referido",
    scenario2Label: "Usuario intensivo (agentes, API, imagen y vídeo)",
    scenario2Spend:
      "Plan de {{planPrice}} + {{powerPacks}} paquetes de créditos a {{packPrice}} = {{powerSpend}}/mes",
    scenario2Earn: "= {{powerEarn}}/mes por referido",
    note: "Un usuario intensivo te paga tanto como {{powerVsPlan}} suscriptores del plan. Los desarrolladores que usan agentes y la API gastan créditos a buen ritmo y rara vez cancelan. Son el objetivo más valioso.",
    example:
      "Trae a 10 suscriptores Starter: {{tenPlanEarn}}/mes para ti. No te cambia la vida. Pero es dinero que ganas por decir algo que dirías de todas formas.",
  },
  firststeps: {
    title: "Tus primeros pasos (5 minutos)",
    step1Title: "Crea una cuenta gratuita",
    step1Body:
      "No necesitas un plan de pago. El programa de referidos está abierto a todo el mundo.",
    step2Title: "Ve a tu panel de referidos",
    step2Link: "Abre la página de referidos.",
    step2Suffix: " Crea un código: cualquier cosa fácil de recordar vale.",
    step3Title: "Comparte tu enlace o publica una habilidad",
    step3Body:
      "Enlace de referido: publícalo donde ya hablarías de herramientas de IA. Enlace de habilidad: crea primero una habilidad sencilla y luego comparte su enlace. Las dos cosas funcionan. Con las dos ganas.",
    step4Title: "Revisa tu panel",
    step4Body:
      "Las visitas, los registros y las ganancias se actualizan en tiempo real. No hay gasto mínimo para empezar a contar.",
  },
  close: {
    title: "Y eso es todo",
    p1: "No necesitas un blog. No necesitas seguidores. No necesitas entender las cuentas de varios niveles. Solo tienes que hablarle a la gente de algo que usas de verdad y, si quieres, crear una habilidad sencilla que gane por sí sola.",
    p2: "Únete a nuestro Discord para entender a fondo las comisiones, encontrar mejores formas de promocionar tus enlaces o preguntar a otros cómo lo hacen.",
    createCode: "Consigue tu código de referido",
    joinDiscord: "Únete al Discord",
  },
};
