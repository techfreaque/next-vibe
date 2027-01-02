import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  companyAudience:
    "Aquí están las personas que aceptaron recibir el boletín de tu empresa.",
  companyReaders: "Todos los suscriptores",
  senderMissing:
    "Añade el correo de tu empresa en su perfil para que aparezca como remitente.",
  companySendUnavailable:
    "El envío desde tu empresa aún no está disponible. Puedes ver el correo y comprobar quién lo recibiría.",
  title: "Escribir un boletín",
  description: "Envía una prueba a la dirección verificada de tu cuenta.",
  subject: "Asunto",
  body: "Mensaje",
  subjectRequired: "Escribe un asunto.",
  subjectTooLong: "Reduce el asunto a un máximo de 180 caracteres.",
  bodyRequired: "Escribe tu mensaje.",
  bodyTooLong: "Reduce el mensaje a un máximo de 60 000 caracteres.",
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
  saveFailed:
    "No se pudo guardar el borrador en esta pestaña. Copia el asunto y el mensaje antes de recargar la página.",
  testSubject: "Prueba: {{subject}}",
  previewTitle: "Vista previa del correo",
  previewAction: "Ver el correo",
  previewAhead: "Escribe el mensaje para ver aquí cómo quedará el correo.",
  editDraft: "Editar el borrador",
  from: "De {{sender}}",
  chooseRecipients: "Elegir destinatarios",
  recipientsAhead:
    "Abre primero la vista previa y luego elige quién recibirá el correo.",
  counting: "Contando destinatarios…",
  countZero: "No has seleccionado a nadie.",
  countOne: "Has seleccionado a 1 persona.",
  countMany: "Has seleccionado a {{count}} personas.",
  nothingSent: "Todavía no se ha enviado ningún correo a los suscriptores.",
  testOptions: "Más: enviarme una prueba",
  localTestOptions: "Prueba en este equipo",
  localTestAction: "Guardar la prueba en este equipo",
  sendTitle: "Enviar boletín",
  sendUnavailable:
    "En este entorno de prueba está desactivado el envío a los suscriptores.",
  sendNext:
    "Revisa una vez más el asunto y el número de destinatarios antes de enviar.",
  reviewSend: "Revisar antes del envío",
  reviewTitle: "Revisión del envío",
  backToRecipients: "Volver a los destinatarios",
  confirmTitle: "¿Enviar este boletín?",
  confirm: "¿Poner «{{subject}}» en cola para {{count}} personas?",
  confirmOne: "¿Poner «{{subject}}» en cola para 1 persona?",
  cancel: "Cancelar",
  confirmButton: "Confirmar y poner en cola",
  audienceChanged:
    "Cambió el número de destinatarios. Revisa la selección antes de enviar.",
  queueFailed: "No se pudo poner el boletín en cola. Inténtalo otra vez.",
  queuedTitle: "Boletín en cola",
  queued: "«{{subject}}» está en cola para {{count}} destinatarios.",
  queue: "Ver los correos pendientes",
  tryAgain: "Intentar otra vez",
  individual: "Elegir direcciones individuales",
  noAddresses: "No hay direcciones que coincidan con la búsqueda.",
  previous: "Direcciones anteriores",
  nextPage: "Más direcciones",
  sharedAudience:
    "Aquí están los suscriptores de la plataforma. Para llegar a clientes concretos, selecciona sus direcciones una por una.",
  everyone: "Todos los suscriptores de la plataforma",
  bodyHint:
    "Separa los párrafos con una línea vacía. **negrita**, > cita, [enlace](https://…). Un enlace en negrita en su propia línea se convierte en botón. Empieza con «Preview: …» para elegir la línea que se ve en la bandeja. Si hay varios textos, pon encima de cada uno un título como «=== es active ===»: idioma y después active, churned o never. Cada idioma necesita un texto para todos («=== es ===») o los tres.",
  testTo: "Enviar la prueba a",
  testToHint: "Otra dirección para la prueba, sin contar los clics.",
  textIncomplete:
    "Faltan textos. Cada idioma necesita un texto para todos o uno para active, otro para churned y otro para never.",
  linkModelUnknown: "El texto enlaza a un modelo que no existe: {{model}}.",
  version: "Texto mostrado",
  groups: {
    active: "Con plan activo",
    churned: "Tuvieron un plan",
    never: "Nunca tuvieron plan",
  },
};
