import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Lo que cambiaron los avisos de un solo usuario",
    description:
      "Un usuario, más de 50 tickets en diez días. Qué arreglamos, qué nos costó varios intentos, qué sigue pendiente y cuántos créditos da un buen aviso.",
    category: "Entre bastidores",
    imageAlt: "Cómo los avisos de un usuario cambiaron {{appName}}",
    keywords:
      "reporte de fallos, opiniones de usuarios, fallos del chat de IA, tickets de soporte, agente de IA, {{appName}}",
  },
  hero: {
    backToBlog: "Volver al blog",
    category: "Entre bastidores",
    readTime: "5 min de lectura",
    title: "Más de 50 tickets de un solo usuario. Y menos mal.",
    subtitle:
      "A veces bastó un intento. Con un problema ya vamos por el quinto. Y aún quedan fallos pendientes. Esto es lo que pasó.",
  },
  intro: {
    lead: "Dirijo unbottled.ai. Entre el 17 y el 26 de diciembre, un solo usuario abrió más de 50 tickets: fallos, preguntas, ideas. Se llama Travis G. Dale y nos dio permiso para decirlo.",
    p2: "Más de 40 cambios en el código que ya están en marcha salieron de esos tickets. Thea, nuestra IA de operaciones, recogió los avisos, y varios agentes de programación buscaron las causas. Estos son los casos que merece la pena contar, también aquellos en los que metimos la pata.",
  },
  quote: {
    title: "Lo que dice él",
    translation:
      "En español: «Uso unbottled.ai con frecuencia para poner a prueba flujos de trabajo, casos límite y tareas con herramientas en varios pasos cuando necesito resultados directos y fiables, sin trabas innecesarias. [...] varios fallos reproducibles que señalé en tickets de soporte se corrigieron en cuestión de días. Da gusto ver a un equipo de IA que de verdad publica arreglos y escucha a sus usuarios más activos».",
    disclosure:
      "Lo escribió el propio Travis, y [...] indica un recorte. No le pagamos por la cita. Por sus avisos de fallos sí ha ganado créditos. Más abajo explico cómo funciona.",
  },
  queue: {
    title: "El mensaje que nunca tuvo respuesta",
    p1: "Envió un mensaje mientras la IA aún contestaba. La aplicación lo puso en cola, lo sacó y lo perdió. El chat seguía diciendo que estaba trabajando. No había nada en marcha.",
    p2: "La culpa era nuestra. El 14 de diciembre habíamos añadido un control para no guardar dos veces el mismo mensaje. Tomaba los mensajes en cola por duplicados, y la respuesta no llegaba nunca.",
    p3: "También afectó a otros. Pasamos de entre 4 y 13 mensajes sin respuesta al día a entre 23 y 53. El aviso llegó la mañana del 19 de diciembre. Unos 70 minutos después, el arreglo ya estaba en marcha.",
    p4: "La cola aún nos guardaba sorpresas. El 20 de diciembre arreglamos los mensajes en espera que iban al modelo anterior aunque ya lo hubieras cambiado. El 25, los que se quedaban en gris. De ese último nos avisó otra persona.",
  },
  selection: {
    title: "El chat que olvidaba tu modelo",
    p1: "Elegías un modelo para un chat nuevo, volvías a uno antiguo y ese también había cambiado. Tu siguiente mensaje iba al modelo equivocado, y al precio de ese modelo.",
    p2: "El primer arreglo, del 19 de diciembre, recordaba tu elección mientras la pestaña siguiera abierta. Si no, la deducía de la última respuesta. Al día siguiente lo tiramos y lo hicimos bien. Ahora tu elección se guarda en el propio chat.",
  },
  rules: {
    title: "Reglas fijas: cinco arreglos, de momento",
    intro:
      "Una regla fija la dices una vez y debería valer para todo el chat. Por ejemplo, cómo se tiene que llamar. Con nada hemos tropezado tantas veces.",
    titles: {
      date: "18 dic",
      title: "Tu título se queda",
      body: "La aplicación le pedía al modelo que cambiara el nombre del chat en cuanto variaba el tema. Los títulos que habías pedido se perdían. Ahora no los toca.",
    },
    wording: {
      date: "21 dic",
      title: "Las reglas de nombre cuentan",
      body: "Una regla como «cambia el nombre del chat en cada versión» se seguía perdiendo. Ahora le decimos al modelo sin rodeos que esa regla se aplica.",
    },
    pinned: {
      date: "22 dic",
      title: "Las reglas fijadas van delante",
      body: "Las reglas fijadas encabezan ahora también cada petición al modelo. Así no se caen cuando se acorta un chat largo.",
    },
    summary: {
      date: "23 dic",
      title: "El resumen conserva tus reglas",
      body: "Los chats largos se resumen para que quepan en el modelo. Ahora el resumen tiene que incluir tus reglas. El aviso vino de otro usuario.",
    },
    pin: {
      date: "26 dic",
      title: "La chincheta que se caía",
      body: "Cuando la IA reescribía un archivo fijado, dejaba de estar fijado y la regla ya no se enviaba. Ahora sigue en su sitio.",
    },
    callout:
      "¿Resuelto? No voy a decir eso. Podemos asegurarnos de que tu regla llegue al modelo. No podemos garantizar que la cumpla. El ticket sigue abierto.",
  },
  runaway: {
    title: "Cuando un modelo se descompone a media respuesta",
    p1: "El 23 de diciembre Travis avisó de una respuesta que se había deshecho en palabras sueltas y parecidas, sin una sola frase. Añadimos un control que cortaba ese tipo de respuesta y conservaba la parte buena.",
    p2: "A la mañana siguiente, un modelo repitió un mismo carácter unas 12 000 veces. El control nuevo solo miraba palabras y se le habría escapado. Añadimos otro.",
    p3: "El 26 de diciembre quitamos los dos. Ningún control distingue con seguridad una respuesta rota de una simplemente rara, y cortarla no cura nada. Ahora trabajamos en las causas. Todavía no conocemos todos los motivos por los que un modelo se descompone así.",
  },
  small: {
    title: "Lo pequeño también cuenta",
    intro: "Nada de esto impedía trabajar. Pero todo molestaba.",
    balance: "En el móvil, un saldo de créditos largo se salía de su tarjeta.",
    toolCard:
      "En pantallas estrechas, las etiquetas de estado de una herramienta tapaban el texto.",
    picker:
      "La lista de herramientas volvía arriba del todo cada vez que activabas o desactivabas una.",
    code: "Unos bloques de código tenían colores y números de línea, y otros no.",
  },
  open: {
    title: "Lo que sigue pendiente",
    intro:
      "A 26 de diciembre. Si esta lista estuviera vacía, yo tampoco me la creería.",
    overloaded:
      "A veces el chat dice que un modelo está saturado ante una petición corta. El 21 de diciembre, un proveedor cortaba las peticiones una y otra vez al cabo de un minuto, por cortas que fueran. Si el modelo también está en otro proveedor, la respuesta sigue ahora allí. Si no, el error aún puede aparecer.",
    repeats:
      "Algunas respuestas llegan dos veces. No hemos conseguido reproducirlo.",
    continue:
      "Si un proveedor se cae a mitad de una tarea, «Continuar» no siempre retoma bien el trabajo. Una parte está arreglada y otra no.",
  },
  report: {
    title: "Qué hace útil un aviso",
    intro:
      "No hace falta que conozcas nuestro código. Con cuatro datos llegamos antes a la causa:",
    steps: "Qué hiciste justo antes.",
    expected: "Qué esperabas y qué obtuviste.",
    setup: "Qué skill y qué modelo estabas usando.",
    time: "La hora aproximada, para encontrar el error en nuestros registros.",
    privacy:
      "No leemos tus chats para buscar un fallo. Si lo importante es el propio chat, adjúntalo al ticket. Tú decides.",
  },
  rewards: {
    title: "Qué ganas con un aviso",
    intro:
      "Cuando confirmamos tu aviso y el arreglo ya está en marcha, recibes créditos en tu cuenta. La cantidad depende de la gravedad:",
    critical: "créditos por un fallo crítico",
    bug: "créditos por un fallo",
    feature: "créditos por una idea que hagamos realidad",
    small: "créditos por un arreglo pequeño",
    p1: "Un ticket, una recompensa. Así que abre uno por cada fallo.",
  },
  cta: {
    title: "¿Algo no funciona? Cuéntanoslo.",
    subtitle:
      "Leemos todos los avisos y te escribimos cuando el arreglo está en marcha.",
    report: "Avisar de un fallo",
    chat: "Abrir un chat",
  },
};
