import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  step: {
    title: "¿Qué quieres poner en marcha?",
    body: "Elige lo que mejor encaje, también varias opciones. En el siguiente paso puedes cambiarlo todo.",
    search: "Dilo con tus palabras, por ejemplo: una panadería con dos tiendas",
    noMatch: "Nada encaja con eso. Aquí está todo:",
    firstDayLabel: "El primer día:",
    picked: "Activa: {{names}}",
    pickedNothing: "No activa nada. Eliges en el siguiente paso.",
    needs: "{{name}} se añade porque {{by}} lo necesita.",
    continueLabel: "Continuar",
    self: "Elegir los módulos yo mismo",
  },
  privateAi: {
    name: "IA propia",
    sentence: "Tu equipo tiene su propio chat con IA, en tu servidor.",
    firstDay: "Haz preguntas sobre tus propios archivos.",
    words: "chat, chatgpt, asistente, equipo, archivos, privado, ia",
  },
  freelancer: {
    name: "Autónomo",
    sentence: "Trabajas para clientes y llevas tú el papeleo.",
    firstDay: "Escribe tu primera factura.",
    words:
      "autónomo, freelance, factura, facturas, clientes, diseñador, fotógrafo, redactor, coach, traductor",
  },
  shop: {
    name: "Tienda o café",
    sentence: "Vendes en el mostrador.",
    firstDay: "Añade un producto, abre la caja y véndelo.",
    words:
      "tienda, panadería, café, cafetería, restaurante, bar, quiosco, caja, mostrador, almacén, peluquería",
  },
  wholeCompany: {
    name: "Toda la empresa",
    sentence:
      "Ventas, compras, almacén, proyectos, personal y contabilidad en un solo sitio.",
    firstDay: "Escribe una factura y encuéntrala en tu contabilidad.",
    words:
      "empresa, negocio, erp, todo, contabilidad, personal, empleados, almacén",
  },
  developer: {
    name: "Desarrollador",
    sentence: "Creas tu propia app. Solo la IA está activada.",
    firstDay: "Encarga una herramienta: será página, comando y API.",
    words:
      "desarrollador, código, programar, app, api, software, crear, framework",
  },
  empty: {
    name: "Vacío",
    sentence: "Sabes lo que quieres. Todo está apagado.",
    firstDay: "Activa el primer módulo.",
    words: "vacío, nada, propio, mínimo, cero",
  },
};
