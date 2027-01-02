import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Facturación",
  tags: {
    payment: "pago",
    invoice: "factura",
  },
  post: {
    title: "Emitir factura",
    titleShort: "Emitir factura",
    description:
      "La factura recibe su número definitivo y pasa a tu contabilidad. Después solo podrás anularla o corregirla con una nota de crédito.",
    form: {
      title: "Emitir factura",
      description: "Tras emitirla se generará un enlace para el cliente.",
    },
    response: {
      success: "Factura emitida",
      message: "Mensaje de Estado",
      viewUrl: "Vista al cliente URL",
    },
    errors: {
      invoiceLines:
        "Añade líneas con un total positivo antes de emitir la factura.",
      posting:
        "Revisa el total de la factura, la moneda de la empresa, el periodo contable y las cuentas de registro.",
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Inicia sesión para continuar",
      },
      validation: {
        title: "Error de validación",
        description: "Parámetros inválidos",
      },
      server: {
        title: "Error del servidor",
        description: "Ocurrió un error interno del servidor",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error desconocido",
      },
      network: {
        title: "Error de red",
        description: "Ocurrió un error de red",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes acceso",
      },
      notFound: {
        title: "No encontrado",
        description: "Factura no encontrada",
      },
      conflict: {
        title: "Conflicto",
        description: "La facturación no figura en el proyecto de estatuto",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Hay cambios sin guardar",
      },
    },
    success: {
      title: "Factura emitida",
      description: "El enlace de consulta está listo para compartir.",
    },
  },
  invoiceId: {
    label: "Factura ID",
    description: "ID de la factura para enviar",
    placeholder: "Introduce el ID de la factura",
  },
  delivery: {
    share: "Compartir factura",
    description:
      "Copia el enlace para el cliente o envíalo al correo registrado en la factura.",
    send: "Enviar por correo",
    confirmDescription:
      "Envía el enlace de la factura al destinatario confirmado.",
    recipient: "Destinatario de la factura",
    noRecipient:
      "La factura no tiene un destinatario válido. Puedes copiar el enlace.",
    status: "Estado del correo",
    notIssued: "Solo se pueden compartir facturas emitidas.",
    recipientChanged:
      "El destinatario cambió o no está disponible. Abre de nuevo la opción Compartir factura.",
    emailSubject: "Factura {{number}}",
    emailText:
      "{{company}} ha emitido la factura {{number}}. Ábrela aquí:\n{{url}}",
    states: {
      ready: "Listo para enviar",
      pending:
        "El envío está en curso o pendiente de confirmación. Los nuevos intentos están pausados.",
      accepted: "El servidor de correo aceptó el mensaje.",
      retryable:
        "No se contactó con el servidor de correo. Puedes volver a intentarlo.",
      uncertain:
        "No se pudo confirmar el resultado del envío. Consulta al destinatario antes de compartir el enlace por separado.",
    },
  },
  widget: {
    customerMissing:
      "Esta factura no tiene cliente y nadie puede recibirla. Créala de nuevo con un cliente.",
    emailFailed: "La factura está emitida, pero el correo no salió: {{reason}}",
    issued: "Factura {{number}} emitida.",
    sentTo: "Enviada a {{email}}.",
    emailTo: "Enviar a",
    explain:
      "El cliente recibe la factura en PDF. Después ya no se puede modificar.",
    explainEInvoice:
      "El cliente recibe una factura electrónica (ZUGFeRD): un PDF que su programa también puede leer. Después ya no se puede modificar.",
    issueOnly: "Emitir sin enviar",
    issueAndSend: "Emitir y enviar",
    back: "Atrás",
    submit: "Emitir factura",
    sent: "Aún no se ha enviado.",
    copy: "Copiar enlace para el cliente",
    copied: "Enlace copiado",
    copyError:
      "No se pudo copiar el enlace. Selecciona y copia la dirección de arriba.",
    viewUrl: "Enlace de vista al cliente",
  },
};
