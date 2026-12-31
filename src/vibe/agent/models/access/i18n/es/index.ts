import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Modelos autorizados",
  description:
    "Elige qué modelos de IA se pueden usar, para todos o por rol, y cuáles arrancan cuando nadie ha elegido uno.",
  revision: "Versión de estos ajustes",
  saved: "Guardado. Se aplica desde la próxima petición.",
  unsaved: "Sin guardar",
  scope: {
    title: "¿Qué modelos se pueden usar?",
    all: "Todos los que funcionan aquí",
    allHint:
      "Los modelos nuevos están disponibles en cuanto un proveedor los ofrece.",
    selected: "Solo los que yo elija",
    selectedHint:
      "Vale para chat, API, agentes, imágenes y sonido, también para administradores. Puedes abrir cada modelo solo a ciertos roles.",
  },
  kinds: {
    chat: "Chat",
    image: "Imágenes",
    video: "Vídeo",
    music: "Música",
    voice: "Lectura en voz alta",
    transcription: "Dictado",
    sound: "Efectos de sonido",
    enlarge: "Ampliar imágenes y vídeos",
    search: "Búsqueda en notas y archivos",
  },
  defaults: {
    title: "Modelos por defecto",
    hint: "Arrancan cuando alguien no ha elegido un modelo.",
    automatic: "Automático: {{model}}",
    none: "Ningún modelo autorizado",
    search: "Buscar modelo",
  },
  list: {
    title: "Modelos",
    search: "Buscar por modelo o proveedor",
    allKinds: "Todos",
    provider: "Proveedor",
    allProviders: "Todos los proveedores",
    approvedOnly: "Solo autorizados",
    count: "{{approved}} de {{total}} autorizados",
    approveShown: "Autorizar todos los mostrados",
    removeShown: "Quitar todos los mostrados",
    approve: "Autorizar {{model}}",
    everyone: "Todos",
    mixed: "Distinto según el modelo",
    whoShown: "Quién puede usar los modelos autorizados que se muestran",
    who: "Quién puede usar {{model}}",
    noProvider: "Falta la clave de un proveedor de este modelo",
    empty: "Ningún modelo coincide con la búsqueda.",
    nothingRuns: "Aquí aún no funciona ningún modelo",
    nothingRunsHint:
      "Conecta primero un proveedor. Sus modelos aparecerán aquí.",
    connect: "Conectar un proveedor",
    showMore: "Mostrar {{count}} más",
  },
  save: {
    title: "Guardar modelos autorizados",
    description:
      "Define qué modelos se pueden usar y cuáles son por defecto. Omite lo que deba quedar igual.",
    submit: "Guardar",
    discard: "Descartar",
    onlyApproved:
      "True: solo funcionan los modelos autorizados. False: se permite cualquier modelo que funcione aquí.",
    approved:
      "La lista completa de modelos autorizados. Sin roles, los puede usar cualquiera.",
    defaults:
      "Id del modelo por tarea (chat, image, video, music, voice, transcription). Null vuelve a automático.",
    expectedRevision:
      "La versión que leíste antes. Si alguien ha cambiado los ajustes desde entonces, no se guarda.",
  },
  errors: {
    chatApprovalNeeded:
      "Los chats nuevos necesitan un modelo que todos puedan usar. Aprueba para todos un modelo de chat en la lista de abajo.",
    invalid: "Revisa los modelos elegidos.",
    failed: "No se pudieron cargar o guardar los ajustes. Inténtalo de nuevo.",
    adminsOnly: "Solo los administradores pueden cambiar esto.",
    changed:
      "Alguien ha cambiado estos ajustes mientras tanto. Recarga la página e inténtalo de nuevo.",
    unknownModel: "Aquí no hay ningún modelo llamado {{model}}.",
    nothingApproved: "Autoriza antes al menos un modelo.",
    defaultNotApproved:
      "{{model}} no puede ser el modelo por defecto. Autorízalo antes para todos.",
    chatDefaultNeeded:
      "Los chats nuevos necesitan un modelo que todos puedan usar. Elige uno por defecto para el chat.",
  },
};
