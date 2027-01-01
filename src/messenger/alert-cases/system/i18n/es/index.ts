import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  area: {
    client: "Navegador",
    server: "Servidor",
    named: "{{area}}: {{name}}",
  },
  cases: {
    errors: {
      subject: "{{count}} errores abiertos, {{fresh}} nuevos desde ayer",
      summary:
        "Hay {{count}} errores distintos abiertos, vistos {{hits}} veces. {{fresh}} son nuevos en las últimas 24 horas, el día anterior fueron {{before}}.",
      cause: "El más frecuente supone el {{share}}: {{name}}.",
      ifNothing:
        "La gente sigue topando con estos errores y los nuevos se pierden en la lista.",
    },
    recovery: {
      subject:
        "{{count}} reparaciones automáticas en una hora, {{average}} de media el día anterior",
      summary:
        "En la hora desde {{time}}, {{count}} páginas o solicitudes necesitaron un segundo intento. Todos recibieron su resultado, solo que más tarde.",
      ifNothing:
        "No se cae nada. Si sigue así, la gente notará páginas lentas.",
    },
    connections: {
      subject:
        "{{ours}} conexiones en vivo se cortaron por nuestra parte en una hora",
      summary:
        "Desde las {{time}}, las páginas abrieron {{opened}} conexiones en vivo en una hora. Se cortaron {{lost}} ({{share}}) en {{pages}} páginas, {{ours}} de ellas por nuestra parte. Esas páginas ya están conectadas de nuevo y tienen lo que se perdieron.",
      ifNothing:
        "Hasta que su página se conecte de nuevo, estas personas esperan más por las respuestas.",
    },
    connectionsOutside: {
      subject:
        "El {{share}} de las conexiones en vivo se cortó en una hora, sin fallo encontrado por nuestra parte",
      ifNothing:
        "Hasta que su línea aguante, estas personas esperan más por las respuestas.",
    },
    scheduler: {
      subject: "Las tareas programadas están paradas desde {{time}}",
      summary:
        "El servidor principal no ha iniciado ninguna tarea programada en {{lasts}}. {{standby}}",
      ifNothing:
        "Correos, reservas, recordatorios y agentes esperan hasta que el programador vuelva a funcionar.",
    },
    covered: {
      subject:
        "El servidor principal no inicia tareas desde {{time}}, las lleva el segundo",
      ifNothing:
        "Mientras el segundo servidor lleve las tareas, nada espera. Si también se para, se detienen correos, asientos, recordatorios y agentes.",
    },
    missed: {
      subject: "Tareas programadas que no se ejecutaron el {{day}}: {{count}}",
      summary:
        "Estas tareas tocaban y nunca empezaron, ni en el servidor principal ni en el segundo.",
      cause: "Ningún servidor tiene registrado un inicio a esas horas.",
      ifNothing:
        "El trabajo de esas ejecuciones falta hasta que alguien lo recupere.",
    },
    mail: {
      subject: "{{provider}} devuelve nuestros correos",
      summary:
        "{{provider}} rechaza desde {{since}} nuestros correos a {{count}} personas.",
      ifNothing:
        "Quien tiene su correo allí no recibe ni el código de registro ni el recibo.",
    },
  },
  standby: {
    runs: "El segundo servidor tomó el relevo a las {{time}}, así que las tareas siguen.",
    silent: "El segundo servidor tampoco ha iniciado ninguna.",
  },
  cause: {
    restart:
      "La aplicación se reinició a las {{restart}}. Las páginas abiertas aún tenían la versión anterior.",
    noRestart:
      "La aplicación funciona desde {{restart}}, así que no fue una versión nueva. Aún no se conoce la causa.",
    connectionsOurs:
      "Lo más frecuente por nuestra parte: {{name}} ({{count}}).",
    connectionsOutside:
      "Nada indica que nuestros servidores cerraran o rechazaran alguna.",
    schedulerRestart:
      "La aplicación se reinició a las {{restart}} y el programador no ha arrancado desde entonces.",
    schedulerHangs:
      "La aplicación funciona desde {{restart}}, así que no fue un reinicio. El programador está colgado.",
    blocked:
      "Nuestra dirección de envío está en la lista de bloqueo de {{provider}}: {{code}}",
    refused: "{{provider}} lo rechazó por sus propias reglas: {{code}}",
  },
  repairs: {
    chunkReload: "Páginas recargadas para tener la versión nueva",
    fetchRequest: "Páginas web obtenidas con el segundo método",
    fetchBrowser: "Páginas web obtenidas con un navegador completo",
    fetchStatusless: "Páginas web entregadas sin estado",
    live: "Conexiones en vivo restablecidas",
  },
  connections: {
    closed: "Nuestro servidor la cerró",
    refused: "Nuestro servidor rechazó la conexión",
    unanswered: "Nuestro servidor no respondió a la página",
    together: "Varios visitantes cortados en el mismo segundo",
    release: "Pasada al otro servidor por una versión nueva",
    visitor: "Dispositivo en reposo, sin conexión o en otra red",
    line: "Línea cortada entre el visitante y nosotros, nuestros servidores no cerraron nada",
    unknown: "Causa desconocida",
    visits: "Visitas en esta hora",
  },
  steps: {
    topError: {
      title: "Mira el error más frecuente",
      effect:
        "Muestra el mensaje, el lugar en el código y las personas. No cambia nada.",
      link: "Abrir el error",
    },
    newest: {
      title: "Mira primero los errores nuevos",
      effect: "Uno nuevo suele venir de la última versión. No cambia nada.",
      link: "Abrir la lista de errores",
    },
    close: {
      title: "Ciérralo cuando la corrección esté publicada",
      effect:
        "Quita el error de la lista. Si vuelve a ocurrir, reaparece solo.",
      undo: "Ejecuta el mismo comando con --resolved=false.",
      link: "Cerrar el error",
      note: "La corrección está publicada.",
    },
    pulse: {
      title: "Inicia a mano las tareas pendientes",
      effect:
        "Inicia una vez cada tarea pendiente. Si funciona, solo está colgado el temporizador y basta con reiniciar la aplicación.",
      link: "Abrir el programador",
    },
    status: {
      title: "Revisa el programador",
      effect: "Muestra los últimos inicios y lo que espera. No cambia nada.",
      link: "Abrir el estado del programador",
    },
    runTask: {
      title: "Ejecuta {{task}} ahora",
      effect: "Ejecuta la tarea una vez con sus ajustes normales.",
      link: "Abrir la tarea",
    },
    bounces: {
      title: "Lee los correos devueltos",
      effect:
        "Muestra qué respondió {{provider}} y a quién escribimos. No cambia nada.",
      link: "Abrir los correos devueltos",
    },
    delist: {
      title: "Pide a {{provider}} que nos quite de la lista",
      effect:
        "Rellena el formulario con nuestra dirección de envío y el texto de un correo devuelto.",
      link: "Abrir el formulario",
    },
  },
  figures: {
    open: "Errores abiertos",
    fresh: "Nuevos en 24 horas",
    hits: "Veces vistos",
    repaired: "Reparaciones en una hora",
    lastStart: "Último inicio",
    missed: "Tareas sin ejecutar",
    affected: "Personas sin nuestro correo",
  },
  tables: {
    errors: "Errores más frecuentes",
    hits: "Veces",
    firstSeen: "Primero",
    lastSeen: "Último",
    id: "ID",
    tasks: "Tareas sin ejecutar",
    due: "Hora prevista",
  },
  over: {
    subject: "Resuelto: {{subject}}",
    errors: "Solo quedan {{count}} errores abiertos",
    summary: "Ha parado. No queda nada por hacer.",
  },
};
