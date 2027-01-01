import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  briefWait: "Algunas solicitudes gratuitas tuvieron que esperar",
  hourClosed: "Se agotó el cupo gratuito de la hora",
  resumed: "El acceso gratuito se reanudó de forma gradual",
  onPace:
    "No hace falta intervenir. A las {{time}} se había usado el {{percent}} del cupo diario, al ritmo previsto.",
  delayed: "Intentos con demora",
  previousHour: "Hora anterior: {{count}}",
  visitors: "Visitantes que esperaron",
  waitOffered: "Espera indicada",
  waitMax: "Hasta {{duration}}",
  abandoned: "Sin actividad de chat registrada en {{hours}} horas",
  notMeasured: "Sin medir",
  delayedByHour: "Intentos con demora por hora",
  peak: "El máximo fue a las {{time}}, con {{count}} intentos demorados.",
  quotaUsed: "Cupo gratuito usado",
  reviewPace:
    "Revisa el cupo de hoy si necesitas que el acceso gratuito dure hasta la renovación.",
  projection: "A este ritmo, se agotará hacia las {{time}}.",
  monitor: "Por ahora no hace falta intervenir.",
  closed:
    "El acceso gratuito se reanuda a las {{time}}. Los créditos comprados siguen disponibles.",
  pace: "Créditos por hora",
  action: "Qué hacer",
  review:
    "Revisa el cupo si necesitas reabrir el acceso gratuito antes de la renovación.",
  zone: "Zona horaria",
  reset: "Renovación del cupo",
  allowance: "Cupo de créditos",
  report: {
    runsOut: {
      subject:
        "Los créditos gratis se acaban hacia las {{time}}, unas {{count}} personas nuevas se quedarían sin respuesta",
      subjectShort: "Los créditos gratis se acaban hacia las {{time}}",
      summary:
        "A las {{now}} se han usado {{used}} de los {{cap}} créditos gratis de hoy. Al ritmo de las últimas horas, el resto dura hasta las {{time}}, {{hours}} horas antes de la renovación de las {{reset}}.",
      ifNothing:
        "Desde las {{time}} hasta las {{reset}} nadie recibe respuestas gratis. A quien compró no le afecta.",
    },
    usedUp: {
      subject:
        "Créditos gratis agotados, sin respuestas gratis hasta las {{reset}}",
      summary:
        "Los {{cap}} créditos gratis de hoy se acabaron a las {{time}}. El chat gratis vuelve a las {{reset}}.",
      ifNothing:
        "El chat gratis sigue cerrado hasta las {{reset}}. A quien compró no le afecta.",
    },
    solved: {
      subject: "Resuelto: los créditos gratis vuelven a alcanzar",
      summary:
        "Se usaron {{used}} de {{cap}} créditos gratis. Personas nuevas sin respuesta ese día: {{count}}.",
    },
    effects: {
      without: "Personas nuevas sin respuesta hoy",
      waited: "Personas que volvieron y esperaron hoy",
      people: "Personas con respuestas gratis",
      signups: "Cuentas nuevas",
      buyers: "Créditos gratis que usaron hoy los compradores",
      all: "Todos los créditos gratis de hoy, compradores incluidos",
      allOf: "{{total}} de {{ceiling}} como máximo",
      cost: "Coste de los créditos gratis",
      newPerHour: "Personas nuevas atendidas por hora",
    },
    cause: {
      people:
        "Más personas que ayer a esta hora: {{now}} en vez de {{before}}.",
      use: "Cada persona usa más que ayer: {{now}} créditos en vez de {{before}}.",
      cap: "Personas y uso son como ayer. {{cap}} créditos al día no bastan para eso.",
      unknown: "No hay uso de ayer con el que comparar.",
      group: "{{name}}: {{now}} créditos, ayer {{before}}",
    },
    raise: {
      title: "Subir los créditos gratis a {{cap}} al día",
      effect:
        "Vale al momento y se queda hasta que alguien lo cambie. Cuesta como mucho {{usd}} más al día.",
      enough: "Al ritmo actual dura hasta la renovación.",
      short:
        "Aun así se acaban hacia las {{time}}. Más de {{limit}} necesita el sí del dueño.",
      link: "Cambiar la cantidad",
    },
    waves: {
      title: "Comprobar si las cuentas nuevas son personas reales",
      effect:
        "Hoy {{now}} cuentas nuevas, ayer {{before}}. Muestra las oleadas de registros de los últimos 2 días y no cambia nada.",
      link: "Oleadas de registros",
    },
    look: {
      title: "Ver quién usa los créditos gratis",
      effect: "Muestra las cifras de hoy y no cambia nada.",
    },
  },
};
