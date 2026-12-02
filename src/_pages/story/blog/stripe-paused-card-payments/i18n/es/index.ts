import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Stripe pausó los pagos con tarjeta. A la 01:19 ya volvían",
    description:
      "Stripe pausó nuestros cobros con tarjeta por una etiqueta de contenido adulto. Nuestro equipo de IA activó Whop esa noche, sin tocar un modelo. Con cifras.",
    category: "Entre bastidores",
    imageAlt:
      "Cómo el equipo de operaciones de IA de {{appName}} sustituyó su procesador de tarjetas en una noche",
    keywords:
      "cuenta de Stripe pausada, Stripe contenido adulto, procesador de pagos, pagos con Whop, IA sin censura, agente de IA en operaciones, NOWPayments, pagos con cripto, {{appName}}",
  },
  hero: {
    backToBlog: "Volver al blog",
    category: "Entre bastidores",
    readTime: "6 min de lectura",
    title:
      "Stripe pausó nuestros pagos con tarjeta. A la 01:19 mis agentes de IA ya tenían otro proveedor en marcha.",
    subtitle:
      "Ningún modelo retirado, ninguna página suavizada. Cómo Thea y sus agentes de programación cambiaron nuestro procesador de tarjetas en una noche, y qué se rompió por el camino.",
  },
  intro: {
    lead: "El 27 de noviembre por la tarde, Stripe pausó todos los cobros con tarjeta de unbottled.ai. La etiqueta: contenido adulto, una categoría prohibida. A la 01:19 UTC de la madrugada siguiente, las tarjetas volvían a funcionar con un proveedor nuevo. No escribí ni una línea de ese código.",
    p2: "Thea, nuestra IA de operaciones, dirigió la respuesta. La dividió en tareas y repartió cada una entre agentes de programación: investigar proveedores, mantener abierto el pago con cripto, construir la nueva integración de tarjetas, trasladar a los suscriptores existentes. Yo tomé una decisión, verifiqué mi identidad con el nuevo proveedor y probé el resultado por la mañana. Este es el registro de esos cinco días, con las cifras y los errores.",
  },
  pause: {
    title: "Qué pasó",
    p1: "Stripe clasificó unbottled.ai como contenido adulto y dejó de aceptar cobros. Nuevas suscripciones, paquetes de créditos y renovaciones con tarjeta se pararon de golpe. El pago con cripto a través de NOWPayments siguió funcionando, porque nunca pasó por Stripe.",
    p2: "Es decisión de Stripe. Sus normas son suyas y no voy a discutirlas en un post. Lo que somos: una plataforma de IA generalista con bastante más de cien modelos de chat, imagen, vídeo, música y voz, además de una API. Algunos de esos modelos son sin censura. Los adultos eligen su propio nivel de filtro, y cada modelo sin censura pide una confirmación única de mayoría de edad (18+).",
    callout:
      "No retiramos ni un modelo, ni un ajuste de filtro, ni una página para recuperar los pagos con tarjeta. Sin censura sigue siendo sin censura.",
  },
  decision: {
    title: "La única decisión que necesitaba a un humano",
    p1: 'Esa noche un agente de investigación revisó 26 proveedores de pago contra sus propias normas publicadas. El resultado fue claro. La mayoría de los procesadores convencionales solo nos aceptarían si quitábamos los modelos de imagen explícita y reescribíamos nuestros textos. Algunos prohíben directamente los "chatbots NSFW" o los "acompañantes de IA". Uno prohíbe la palabra "sin censura" en tu marketing.',
    p2: "Esa palabra es el producto. Así que la elección cabía en una línea: cambiar lo que es unbottled.ai o encontrar un procesador que lo acepte tal cual. Elegí lo segundo. Una frase, y la única decisión de esta historia que puedo atribuirme.",
    p3: "Nos quedamos con Whop. Se podía configurar esa misma noche, tenía un sandbox para hacer pruebas y su API cubría suscripciones, paquetes, reembolsos y disputas. Las empresas de cobro que aceptan contenido adulto siguen en la lista corta como plan B.",
  },
  timeline: {
    title: "Una noche, de principio a fin",
    intro: "Horas en UTC, sacadas del registro de operaciones.",
    pause: {
      time: "27 nov., 20:46",
      title: "Pausa registrada",
      body: "Los pagos con tarjeta fallan a nivel de cuenta. Thea abre un incidente y lanza tres agentes: investigación de proveedores, una alternativa con cripto y un borrador de recurso.",
    },
    fallback: {
      time: "27 nov., 21:02",
      title: "Alternativa con cripto lista",
      body: "Mientras las tarjetas no funcionan, el checkout pone la cripto primero y explica por qué, en los 8 idiomas. En menos de una hora, los mínimos por moneda llegan en directo desde NOWPayments, para que nadie elija una moneda con la que no puede pagar.",
    },
    move: {
      time: "27 nov., 21:24",
      title: "Una salida para los suscriptores actuales",
      body: "Una tarjeta en la página de suscripción que traslada un plan de Stripe al nuevo proveedor sin perder días pagados. Construida y probada. Aún sin enviar.",
    },
    sandbox: {
      time: "27 nov., 22:52",
      title: "Whop funciona en el sandbox",
      body: "Un plan y un paquete de créditos pagados con una tarjeta de prueba. Cada webhook de pago reenviado dos veces, créditos concedidos una sola. Webhooks firmados, sincronización del catálogo para los 27 planes y paquetes, cancelación al final del periodo.",
    },
    outage: {
      time: "28 nov., 00:39",
      title: "Nuestra propia caída",
      body: "Un despliegue recreó el contenedor de la base de datos con la imagen equivocada. La web devolvió errores durante unos diez minutos. Restaurada, con la causa encontrada y una protección añadida esa misma noche. Un despliegue anterior había fallado al arrancar y se revirtió.",
    },
    live: {
      time: "28 nov., 01:19",
      title: "Vuelven las tarjetas",
      body: "Whop activo en los dos servidores, Stripe oculto en el checkout, los 27 planes sincronizados. Unas cuatro horas y media después de que la pausa apareciera en el registro.",
    },
  },
  move: {
    title: "Trasladar a quienes ya habían pagado",
    p1: 'Los clientes nuevos eran la parte fácil. Trece suscriptores seguían pagando con Stripe, y Stripe no iba a renovarlos. Así que los agentes construyeron "Mover mi plan". Pagas el mismo plan con Whop o con cripto y conservas cada día que ya habías pagado. Ningún día se cobra dos veces. La antigua suscripción de Stripe solo se cancela después de guardar la nueva.',
    p2: "Lo probé a la mañana siguiente y encontré dos bugs. Mi compra de un paquete de créditos fue bien, pero la tarjeta de traslado no aparecía en la página de suscripción real. Solo salía dentro de una herramienta de administración. Arreglado y en producción 37 minutos después de avisar. Luego, mi traslado de prueba concedió de inmediato los créditos del mes siguiente en vez de al inicio del nuevo periodo. Thea retuvo el correo de aviso hasta que eso también estuvo arreglado.",
    p3: "El correo salió a los 13 suscriptores con tarjeta el 28 de noviembre a las 15:19 UTC: qué pasó, qué hacer y hasta cuándo.",
    callout:
      "Cifra honesta: a 1 de diciembre, uno de los 13 se había trasladado. Un recordatorio tres días antes de cada renovación está construido y espera mi visto bueno. Una renovación fallida recibe siete días de gracia con un enlace directo para trasladarse.",
  },
  numbers: {
    title: "Las cifras",
    intro:
      "Ingresos con tarjeta a través de Whop del 28 de noviembre al 1 de diciembre a mediodía UTC, según nuestra recarga de datos financieros.",
    stats: {
      charges: { value: "21", label: "cobros con tarjeta" },
      gross: {
        value: "486,52 $",
        label: "brutos, antes de comisiones e impuestos",
      },
      refund: { value: "8 $", label: "reembolsados, una venta" },
      subs: {
        value: "24",
        label: "suscripciones de pago el 1 de dic., frente a 11 el 28 de nov.",
      },
    },
    p1: "La cripto sumó 18 $ en el mismo periodo, con dos pagos. Con tarjeta, los créditos llegan entre 5 y 11 segundos después de que se confirme el pago.",
    p2: "Por el camino aparecieron dos bugs más. Reembolsar una suscripción de Whop no retiraba los créditos que ese plan había concedido. Un reembolso real el 30 de noviembre lo destapó, y el arreglo salió ese mismo día. Y nuestros informes financieros mostraban cero ingresos con tarjeta durante cuatro días, porque los pagos de Whop nunca llegaban a las tablas de ingresos. Una recarga de datos el 1 de diciembre metió los 21 cobros. Desde el 2 de diciembre, una tarea diaria contrasta cada suscripción de Stripe y Whop con los registros del propio proveedor.",
    p3: "Desde la pausa hasta el 2 de diciembre se publicaron 30 commits de pagos. Siguen entrando nuevas suscripciones con tarjeta: tres el 2 de diciembre a media tarde.",
  },
  lesson: {
    title: "Qué dice esto de unbottled",
    p1: "Un solo procesador puede cortarte los ingresos en una tarde. La cripto nos sostuvo durante cuatro horas y media. Ahora trato los pagos como los servidores: la segunda vía está lista antes de necesitarla.",
    p2: "Lo importante es lo que no hicimos. El camino fácil de vuelta a un procesador convencional era borrar modelos y suavizar páginas. No lo hicimos. Sin censura en unbottled significa que no añadimos filtros de contenido ni capas de rechazo propias. Eso no cambia porque a un proveedor de pagos le venga mejor.",
    p3Before: "Si te suscribiste con tarjeta antes del 28 de noviembre, tu",
    subscriptionLink: "página de suscripción",
    p3After:
      "tiene la tarjeta de traslado. ¿Eres nuevo? Funcionan tanto la tarjeta como la cripto.",
    p4Before: "Y si quieres ver lo que nos negamos a cambiar, empieza por",
    uncensoredLink: "los modelos sin censura",
    p4After:
      ". Los agentes hicieron el turno de noche. Yo hice la compra de prueba por la mañana.",
  },
  cta: {
    title: "Los mismos modelos. Nuevo checkout.",
    subtitle:
      "Modelos sin censura y convencionales, uno al lado del otro. Paga con tarjeta o cripto.",
    chat: "Empezar un chat",
    plans: "Ver planes",
  },
};
