import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Servidores de IA propios",
  description:
    "Servidores propios o alquilados que usan el formato de OpenAI, como vLLM, Ollama o LM Studio, con sus modelos.",
  id: "Servidor",
  add: "Conectar un servidor",
  edit: "Editar",
  back: "Atrás",
  empty:
    "Usa modelos en tu propio hardware o en el proveedor que elijas. Necesitas la dirección y, si el servidor la pide, una clave.",
  models: "Modelos",
  noModels: "Ningún modelo elegido",
  tokens: "{{count}} tokens",
  usesTools: "Usa herramientas",
  readsImages: "Lee imágenes",
  test: {
    title: "Probar un servidor de IA",
    description:
      "Pregunta a un servidor qué modelos ofrece. No se guarda nada.",
    submit: "Probar conexión",
    again: "Probar otra vez",
    testing: "Preguntando al servidor…",
    works: "La conexión funciona. Elige los modelos que se pueden usar.",
    worksNoModels:
      "El servidor responde, pero no ofrece ningún modelo. Carga uno allí y prueba otra vez.",
  },
  save: {
    title: "Conectar un servidor de IA",
    description:
      "Guarda un servidor y los modelos que se usarán de él. Antes, cada modelo nuevo recibe una breve pregunta de prueba.",
    editDescription: "Omite lo que deba quedar igual.",
    submit: "Guardar",
    saving: "Haciendo una pregunta de prueba a cada modelo nuevo…",
    done: "Guardado. Los modelos ya están en todas las listas.",
    chosen: "{{count}} elegidos",
  },
  fields: {
    name: "Nombre",
    nameHint: "Cómo reconocerlo, por ejemplo «Servidor del sótano».",
    baseUrl: "Dirección",
    baseUrlHint: "Suele terminar en /v1, como http://192.0.2.10:8000/v1",
    apiKey: "Clave",
    apiKeyHint: "Déjalo vacío si el servidor no la pide.",
    apiKeyKeep: "Déjalo vacío para conservar la clave guardada.",
    models: "Modelos que se usarán, con el nombre que les da el servidor",
    modelName: "Nombre que se muestra",
    context: "Conversación más larga en tokens",
    usesTools: "Puede usar herramientas",
    readsImages: "Puede leer imágenes",
    details: "Nombre, capacidades y coste",
    inputCost: "Coste por 1 millón de tokens leídos, en USD",
    outputCost: "Coste por 1 millón de tokens escritos, en USD",
    costHint: "Opcional. Sin un coste, el uso cuenta como gratuito.",
  },
  remove: {
    title: "Desconectar un servidor de IA",
    description:
      "Quita el servidor, su clave y sus modelos. Los chats conservan sus mensajes y el nombre del modelo.",
    submit: "Desconectar",
    done: "Servidor desconectado.",
  },
  errors: {
    address: "Esto no es una dirección web. Empieza por http:// o https://.",
    unreachable:
      "{{address}} no responde. Comprueba la dirección y que el servidor esté en marcha. {{detail}}",
    rejected: "El servidor no acepta esta clave.",
    keyNeeded: "El servidor pide una clave.",
    noList:
      "Hay un servidor en {{address}}, pero no indica ningún modelo. Comprueba si la dirección tiene que terminar en /v1.",
    noAnswer:
      "{{model}} no respondió a la pregunta de prueba. No se guardó nada. {{detail}}",
    noServer: "Este servidor no está conectado.",
    full: "Se pueden conectar hasta {{count}} modelos. Quita uno primero.",
    isDefault:
      "Los chats nuevos empiezan con {{model}}. Elige antes otro modelo por defecto.",
    nameTaken: "Ya hay un servidor llamado {{name}}.",
    failed:
      "No se pudieron cargar o guardar los servidores. Inténtalo de nuevo.",
    adminsOnly: "Solo los administradores pueden gestionar servidores.",
    unsaved: "Tienes cambios sin guardar.",
    invalid: "Revisa lo que has escrito.",
  },
};
