import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Escribir un boletín",
  description: "Envía una prueba a la dirección verificada de tu cuenta.",
  subject: "Asunto",
  body: "Mensaje",
  subjectRequired: "Escribe un asunto.",
  subjectTooLong: "Reduce el asunto a un máximo de 180 caracteres.",
  bodyRequired: "Escribe tu mensaje.",
  bodyTooLong: "Reduce el mensaje a un máximo de 20 000 caracteres.",
  send: "Enviarme una prueba",
  sending: "Enviando la prueba…",
  complete: "Prueba enviada",
  capturedTitle: "Prueba guardada en este servidor",
  captured:
    "La prueba «{{subject}}» para {{email}} se guardó en este servidor. No salió ningún correo.",
  sent: "La prueba «{{subject}}» se envió a {{email}}.",
  next: "Tus suscriptores no han recibido nada. Comprueba quién recibiría el boletín.",
  recipients: "Ver destinatarios",
  recipient: "Destinatario",
  capturedLabel: "Guardada en este servidor",
  failed: "No se pudo enviar la prueba. Inténtalo de nuevo.",
  missingAddress:
    "Confirma la dirección de tu cuenta antes de enviar una prueba.",
  localOnly: "Tu prueba se queda en este entorno. No saldrá ningún correo.",
  draftSaved: "Borrador guardado en esta pestaña.",
  testSubject: "Prueba: {{subject}}",
};
