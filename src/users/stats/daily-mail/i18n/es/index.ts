import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Correo diario de registros",
  titleShort: "Correo de registros",
  description:
    "Muestra las cuentas nuevas de un día por origen y país y puede enviarlas al equipo. Se ejecuta solo cada noche.",
  day: {
    label: "Día (UTC)",
    description: "Vacío significa ayer.",
  },
  send: {
    label: "Enviar el correo",
    description: "Sin esto solo ves las cifras.",
  },
  submit: "Mostrar el día",
  sent: "Correo enviado",
  notSent: "No se envió ningún correo",
  subject: "{{accounts}} el {{day}}, {{before}} el día anterior",
  subjectAutomated:
    "{{accounts}} el {{day}}, {{automated}} creadas por programas, {{before}} el día anterior",
  accounts: {
    one: "{{count}} cuenta nueva",
    many: "{{count}} cuentas nuevas",
  },
  compare: "{{before}} el día anterior, {{average}} al día la semana anterior",
  figures: {
    accounts: "Cuentas nuevas",
    automated: "Creadas por programas",
    verified: "Correo confirmado",
  },
  sources: "Por origen, sin los programas",
  countries: "Por país, sin los programas",
  columns: {
    name: "Nombre",
    before: "Día anterior",
    average: "Al día la semana anterior",
  },
  others: "{{count}} más",
  open: "Abrir el informe de registros",
  success: {
    title: "Día cargado",
    description: "Las cifras de ese día están listas.",
  },
  errors: {
    failed: {
      title: "No ha funcionado",
      description: "Revisa los logs del servidor para ver la causa.",
    },
  },
};
