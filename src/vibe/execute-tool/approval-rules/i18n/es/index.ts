import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Preguntar siempre antes",
  description:
    "Elige las herramientas que la IA solo puede usar cuando una persona dice que sí. Nadie puede desactivarlo por su cuenta.",
  how: "La IA muestra lo que quiere hacer y espera a que alguien lo permita o lo rechace. Si trabaja en segundo plano, la petición espera en su chat y la persona recibe una notificación.",
  schedules:
    "Una herramienta que alguien programó sin la IA se ejecuta a su hora y no pregunta.",
  add: {
    title: "Añadir una herramienta",
    label: "Herramienta",
    search: "Buscar herramientas",
    placeholder: "Elige una herramienta",
  },
  list: {
    title: "Estas herramientas siempre preguntan",
    empty: "Aún no hay herramientas en la lista",
    emptyHint:
      "Cada persona decide en su chat qué herramientas preguntan antes. Añade una arriba y preguntará a todo el mundo.",
    everyone: "Todos",
    who: "A quién se pregunta antes de ejecutar {{tool}}",
    remove: "Quitar {{tool}} de la lista",
    gone: "Esta herramienta ya no existe",
  },
  save: {
    title: "Guardar una herramienta que siempre pregunta",
    description:
      "Haz que una herramienta pregunte antes, a todos o a algunos roles, o quítala de la lista.",
    tool: "Nombre de la herramienta",
    asks: "Si siempre pregunta antes",
    roles: "A quién se pregunta. Vacío significa a todos.",
  },
  saved: "Guardado. Se aplica desde el próximo uso de una herramienta.",
  refused:
    "{{tool}} solo se ejecuta aquí si una persona dice que sí, y en este lugar nadie puede responder. Iníciala desde un chat, donde aparece la petición.",
  unread:
    "No se pudo leer la lista de herramientas que siempre preguntan, así que {{tool}} no se ejecutó. Inténtalo de nuevo en un momento.",
  errors: {
    unknownTool: "No hay ninguna herramienta llamada {{tool}}.",
    adminsOnly: "Solo los administradores pueden cambiar esto.",
    failed: "No ha funcionado. Inténtalo de nuevo.",
    invalid: "Elige una herramienta de la lista.",
  },
};
