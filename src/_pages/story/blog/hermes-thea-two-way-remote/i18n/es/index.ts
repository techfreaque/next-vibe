import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Hermes y Thea: hilos remotos bidireccionales | {{appName}}",
    description:
      "Tu IA local y tu IA en la nube ejecutan hilos la una para la otra. ¿Sin clave API en la instancia? Quien llama recupera el bucle y lo termina.",
    category: "Hermes & Thea",
    imageAlt: "Hermes y Thea: dos instancias next-vibe conectadas",
    keywords:
      "Hermes, Thea, next-vibe, hilos remotos, IA autoalojada, WebSocket inverso, alternativa sin clave API, {{appName}}",
  },
  hero: {
    backToBlog: "Volver al blog",
    category: "Hermes & Thea",
    readTime: "6 min de lectura",
    title: "Dos IA. Una conversación. En ambos sentidos.",
    subtitle:
      "Hermes funciona en tu equipo. Thea, en un servidor. Ahora cualquiera de los dos puede pasarle una conversación al otro, y una clave API ausente ya no interrumpe la respuesta.",
  },
  intro: {
    p1: "next-vibe funciona en tu portátil, en un VPS o en ambos a la vez. Conecta dos instancias y trabajarán juntas. Las nuestras se llaman Hermes y Thea.",
    p2: "Esta versión cierra el círculo: los hilos remotos ya funcionan en los dos sentidos, y la instancia sin clave de proveedor ya no bloquea nada.",
  },
  who: {
    title: "Te presentamos a la pareja",
    intro: "El mismo código. Trabajos distintos.",
    hermes: {
      label: "Local",
      title: "Hermes",
      body: "Funciona en tu propio ordenador. Vive junto a tus archivos, tu terminal y tus agentes de programación. Tu herramienta del día a día.",
    },
    thea: {
      label: "Nube",
      title: "Thea",
      body: "Funciona en un servidor. Siempre en línea, accesible desde cualquier sitio. Vigila la plataforma y reparte el trabajo.",
    },
    note: "Cada instancia es dueña de sus datos y sus tareas. La conexión transmite eventos entre ellas: ni más ni menos.",
  },
  twoWay: {
    title: "Los hilos ya viajan en los dos sentidos",
    intro:
      "Los hilos privados y los de carpetas remotas se ejecutan en la otra instancia: de Thea a Hermes y de Hermes a Thea.",
    p1: "Pon un hilo en una carpeta remota y la instancia del otro lado ejecuta el turno completo de la IA: modelo, prompt de sistema, herramientas. Tú sigues escribiendo donde estás. La conversación se refleja de vuelta en tu lado.",
    stepsTitle: "Un turno, de principio a fin",
    step1Title: "Escribes",
    step1Body: "Un mensaje en un hilo remoto en Hermes.",
    step2Title: "La conexión lo transmite",
    step2Body:
      "Por un único WebSocket persistente, o con una llamada HTTP directa cuando el otro nodo es accesible públicamente.",
    step3Title: "Thea ejecuta el bucle",
    step3Body: "Con su modelo, su prompt y sus herramientas.",
    step4Title: "Cada herramienta se ejecuta donde vive",
    step4Body:
      "Una herramienta que solo existe en Hermes se llama de vuelta en Hermes. El resultado regresa al bucle de Thea.",
    step5Title: "El turno queda en los dos lados",
    step5Body: "La conversación terminada se sincroniza con tu copia.",
  },
  keyless: {
    title: "¿Sin clave API? El turno termina igual.",
    intro:
      "La instancia que ejecuta un turno necesita la clave API del proveedor del modelo. No todas las instancias la tienen.",
    p1: "Antes de encargarse de un turno, una instancia comprueba si tiene la clave del proveedor en su propio nodo. ¿No la tiene? Falla enseguida con un marcador claro. No se queda colgada ni deja el hilo a medio escribir.",
    p2: "El lado que llama reconoce el marcador, deshace el registro del relé y ejecuta el bucle por su cuenta. El prompt y las herramientas del remoto siguen aplicándose; las llamadas a herramientas van y vuelven por la conexión.",
    calloutTitle: "El modo proveedor de inferencia no necesita ninguna clave.",
    calloutBody:
      "Usa la instancia conectada como proveedor de modelos y tu lado nunca toca una clave de proveedor. La conexión es la tubería del modelo.",
    scenarioTitle: "¿Quién ejecuta el bucle?",
    scenario1Label: "El remoto tiene la clave",
    scenario1Body:
      "El remoto ejecuta el turno. Las herramientas van y vuelven.",
    scenario2Label: "El remoto no tiene clave",
    scenario2Body:
      "El remoto falla enseguida. Quien llama ejecuta el turno con el prompt y las herramientas del remoto.",
    scenario3Label: "Modo proveedor de inferencia",
    scenario3Body:
      "La instancia proveedora ejecuta el modelo. Quien llama no necesita clave.",
  },
  underTheHood: {
    title: "Por dentro",
    intro: "Para quien se lee el diff.",
    transport:
      "El transporte se negocia al conectar, nunca se configura a mano. El destino hace ping al iniciador con una comprobación de salud autenticada (5 segundos como máximo). Si responde: HTTP directo. Detrás de un NAT: el lado oculto abre un único WebSocket saliente y todos los relés se multiplexan por él.",
    reconnect:
      "El conector se reconecta con backoff exponencial de 1 a 30 segundos y vuelve a leer la conexión en cada reintento. Esta versión refuerza ese camino.",
    fixesTitle: "También en esta versión",
    fix1: "Aviso de lead obsoleto: un frame dirigido a un lead que esta instancia ya no conoce se descarta con un aviso en lugar de en silencio; se arregla volviendo a autenticar la conexión.",
    fix2: "Marcas de tiempo de la base de datos en UTC, tanto en Postgres con pool como en PGlite, para que las filas con marca por defecto se ordenen bien entre instancias.",
    fix3: "El escritor del stream fija el id del hilo, así los nodos ya no descartan eventos con un id de hilo vacío.",
    fix4: "Los turnos reanudados se sincronizan con el otro nodo, así los resultados de herramientas rellenados después llegan a la copia.",
    codeCaption: "El marcador que devuelve un receptor sin clave:",
  },
  tryIt: {
    title: "Pruébalo",
    p1: "Aloja una instancia y añade la conexión en Admin → Conexiones remotas. Solo los administradores pueden crearla; el otro lado recibe su entrada automáticamente.",
  },
  cta: {
    title: "Ten tu propio Hermes.",
    subtitle:
      "Aloja next-vibe en tu máquina, conéctalo a un servidor y deja que se repartan el trabajo.",
    selfHost: "Guía de autoalojamiento",
    github: "Lee el código",
  },
};
