import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Facturación",
  tags: {
    payment: "pago",
    invoice: "factura",
    ar: "cuentas por cobrar",
    creditNote: "factura rectificativa",
  },
  post: {
    title: "Crear factura rectificativa",
    titleShort: "Factura rectificativa",
    description:
      "Emite un abono total o parcial sobre una factura contabilizada. El abono revierte la cuenta por cobrar, los ingresos y el IVA correspondientes.",
    form: {
      title: "Crear factura rectificativa",
      description: "Rectifica una factura ya emitida",
    },
    response: {
      success: "Factura rectificativa creada",
      message: "Mensaje de estado",
      creditNote: {
        title: "Factura rectificativa",
        subtitle: "Datos de la factura rectificativa",
        id: "ID de la factura rectificativa",
        invoiceId: "ID de la factura original",
        companyId: "ID de la empresa",
        currency: "Moneda",
        status: "Estado",
        amount: "Importe",
        reason: "Motivo",
        createdAt: "Fecha de creación",
        updatedAt: "Última modificación",
      },
    },
    errors: {
      invalidCorrection:
        "Introduce un precio menor que reduzca el total de la factura.",
      alreadyCorrected:
        "El precio de este artículo ya se corrigió. Abre la nota de crédito para ver el cambio.",
      creditLines:
        "Introduce cantidades positivas y utiliza los tipos de IVA de la factura original.",
      creditLimit: "Es más de lo que aún puedes abonar en esta factura.",
      originalPosting:
        "Concilia el asiento de la factura original antes de emitir un abono.",
      posting:
        "Revisa la moneda de la empresa, el periodo contable abierto y las cuentas del asiento original.",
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
        title: "No se puede rectificar la factura",
        description:
          "Solo puedes rectificar facturas pendientes de pago o ya pagadas",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Hay cambios sin guardar",
      },
    },
    success: {
      title: "Operación completada",
      description: "Factura rectificativa creada y asiento contable registrado",
    },
    widget: {
      correctionHint: "Introduce el precio correcto.",
      correctPrice: "Corregir el precio de la factura",
      chooseLine: "¿Qué artículo tiene el precio incorrecto?",
      newPrice: "Precio unitario correcto sin IVA",
      openAfter: "Pendiente tras la corrección {{amount}}",
      sentNote: "Nota de abono enviada",
      resendNote: "Volver a enviar",
      prepareSupplement: "Preparar una factura por la diferencia",
      openAfterSupplement:
        "Cuando emitas la factura adicional, el cliente te deberá {{amount}} en total.",
      supplementHint:
        "Factura por separado los {{amount}} adicionales. Los pagos que ya registraste se quedan en la factura original.",
      supplementLine: "{{item}} (diferencia de precio de {{reference}})",
      sendNote: "Enviar nota de crédito",
      readFailed: "No se ha podido cargar la factura seleccionada",
      retryRead: "Volver a cargar la factura",
      number: "Número de la factura rectificativa",
      amountLabel: "{{label}} · {{amount}}",
      available: "Importe disponible para abono",
      dismiss: "Cerrar",
      namedSource: "Factura original {{reference}}",
      sourceInvoice: "Factura original",
      changeInvoice: "Cambiar de factura",
      openNamedNote: "Abrir la factura rectificativa {{reference}}",
      openNote: "Abrir la factura rectificativa",
      itemsHint:
        "Ajusta la cantidad o el precio de cada línea que quieras abonar. Podrás revisar los importes antes de emitir la factura rectificativa.",
      remainsAfter: "Total corregido de la factura {{amount}}",
      settleCredit: "Devolver o conservar",
      reviewCredit: "Revisar la factura rectificativa",
      backToItems: "Volver a las líneas",
      reviewStep: "Líneas que se abonarán",
      openNamedSource: "Abrir la factura {{reference}}",
      openSource: "Abrir la factura original",
      chooseInvoice: "Seleccionar una factura emitida",
      modes: {
        amount: "Un importe",
        items: "Líneas seleccionadas",
        full: "Factura completa",
      },
      amountQuestion: "¿Cuánto cobraste de más?",
      amountHint: "Con IVA incluido. El IVA se corrige a la vez.",
      amountLimit:
        "Puedes abonar {{amount}} como máximo. Escribe un importe menor.",
      amountLine: "Corrección de precio de {{reference}}",
      partial: "Líneas seleccionadas",
      creditTotal: "Importe del abono",
      unavailable: "Ya no queda importe por abonar en esta factura.",
      issue: "Emitir factura rectificativa",
      issued: "Factura rectificativa emitida",
      back: "Atrás",
      submit: "Crear factura rectificativa",
    },
  },
  invoiceId: {
    label: "ID de la factura",
    description: "Factura que quieres rectificar",
    placeholder: "Introduce el ID de la factura",
  },
  companyId: {
    label: "ID de la empresa",
    description: "Empresa que emite la factura rectificativa",
    placeholder: "Introduce el ID de la empresa",
  },
  reason: {
    label: "Motivo",
    description: "Motivo por el que rectificas la factura",
    placeholder: "Explica por qué rectificas la factura",
  },
  lineItems: {
    label: "Líneas",
    description:
      "Indica las líneas que quieres abonar. Si no indicas ninguna, se abona el importe total.",
    placeholder: "",
  },
};
