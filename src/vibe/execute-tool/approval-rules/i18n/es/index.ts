import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Preguntar siempre antes",
  description:
    "Elige las herramientas que la IA solo puede usar cuando una persona dice que sí. Nadie puede desactivarlo por su cuenta.",
  how: "La IA muestra lo que quiere hacer y espera a que alguien lo permita o lo rechace. Si trabaja en segundo plano, la petición espera en su chat y la persona recibe una notificación.",
  schedules:
    "Una herramienta que alguien programó sin la IA se ejecuta a su hora y no pregunta.",
  add: {
    title: "Añadir otra herramienta",
    label: "Herramienta",
    search: "Buscar herramientas",
    placeholder: "Elige una herramienta",
  },
  list: {
    otherAsks: "{{app}}. La IA pregunta antes de ejecutarla.",
    title: "Qué herramientas preguntan antes",
    hint: "Si está activada, la herramienta espera un sí de cualquiera que la use. Cada cambio vale al momento.",
    asks: "{{tool}} siempre pregunta antes",
    empty: "Aún no hay herramientas en la lista",
    everyone: "Todos",
    who: "A quién se pregunta antes de ejecutar {{tool}}",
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
  refusedUnwatched:
    "{{tool}} necesita el sí de una persona y nadie está viendo esta ejecución, así que no se ejecutó. Úsala en un chat, donde aparece la petición. Para una tarea programada o en segundo plano, una persona puede permitirla antes si la incluye entre las herramientas permitidas. Una IA no puede dar ese permiso.",
  unread:
    "No se pudo leer la lista de herramientas que siempre preguntan, así que {{tool}} no se ejecutó. Inténtalo de nuevo en un momento.",
  errors: {
    unknownTool: "No hay ninguna herramienta llamada {{tool}}.",
    adminsOnly: "Solo los administradores pueden cambiar esto.",
    failed: "No ha funcionado. Inténtalo de nuevo.",
    invalid: "Elige una herramienta de la lista.",
  },
  tools: {
    messenger_send_POST: {
      name: "Enviar un correo o mensaje",
      asks: "La IA pregunta antes de que llegue al destinatario.",
    },
    "support-ticket-admin-reply": {
      name: "Responder a una consulta de soporte",
      asks: "La IA pregunta antes de que el cliente reciba la respuesta.",
    },
    "outreach-send-batch": {
      name: "Enviar correos a varios contactos",
      asks: "La IA pregunta antes de que salgan los correos.",
    },
    "x-post": {
      name: "Publicar en X",
      asks: "La IA pregunta antes de que alguien pueda leerlo.",
    },
    "skill-publish": {
      name: "Publicar una skill",
      asks: "La IA pregunta antes de que otros puedan verla y usarla.",
    },
    "invoice-refund": {
      name: "Reembolsar una factura",
      asks: "La IA pregunta antes de devolver el dinero.",
    },
    "payment-batch-approve": {
      name: "Aprobar pagos",
      asks: "La IA pregunta antes de aprobar una lista de pagos.",
    },
    "user-delete": {
      name: "Borrar una cuenta",
      asks: "La IA pregunta antes de que desaparezca la cuenta de una persona.",
    },
    "cortex-delete": {
      name: "Borrar archivos",
      asks: "La IA pregunta antes de mandar algo a la papelera.",
    },
    "cortex-exec": {
      name: "Ejecutar comandos en un servidor",
      asks: "La IA pregunta antes de hacer algo en un equipo conectado.",
    },
  },
};
