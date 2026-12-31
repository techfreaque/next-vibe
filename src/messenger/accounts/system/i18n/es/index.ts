import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Correo saliente",
  description:
    "Desde esta dirección la app envía contraseñas nuevas, facturas y avisos. Encuentras estos datos en los ajustes de tu buzón.",
  tag: "correo",
  submit: "Enviar correo de prueba y guardar",
  sending: "Enviando el correo de prueba",
  ready: "Los correos salen de {{sender}} a través de {{server}}.",
  none: "Aún no hay cuenta de correo. Hasta entonces nadie recibe contraseñas nuevas ni facturas por correo.",
  sent: "El correo de prueba se envió a {{email}} y la cuenta está guardada. Mira la bandeja de entrada y también el spam.",
  captured:
    "Es un servidor de desarrollo: los demás correos se quedan en .tmp/mail-sink y no se envían.",
  unavailable: "Ahora mismo no está disponible.",
  fields: {
    sender: {
      label: "Dirección del remitente",
      hint: "Es lo que ve quien recibe el correo.",
    },
    senderName: {
      label: "Nombre del remitente",
      hint: "Por ejemplo, el nombre de tu empresa.",
    },
    host: {
      label: "Servidor de correo saliente (SMTP)",
      hint: "Por ejemplo smtp.example.com",
    },
    port: { label: "Puerto", hint: "Casi siempre 587, a veces 465." },
    username: {
      label: "Usuario",
      hint: "A menudo es la propia dirección de correo.",
    },
    password: {
      label: "Contraseña",
      hint: "Algunos buzones piden aquí una contraseña de aplicación.",
    },
  },
  mail: {
    subject: "Correo de prueba de {{name}}",
    text: "Funciona: {{name}} puede enviar correos.",
  },
  errors: {
    login:
      "{{server}} rechazó el usuario o la contraseña. Algunos buzones exigen una contraseña de aplicación. ({{detail}})",
    unreachable:
      "No se puede llegar a {{server}}. Revisa el servidor y el puerto. ({{detail}})",
    sender: "{{server}} no acepta esta dirección de remitente. ({{detail}})",
    other:
      "No se pudo enviar el correo de prueba. No se guardó nada. ({{detail}})",
  },
};
