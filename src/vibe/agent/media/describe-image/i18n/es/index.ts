import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "Imagen",
    vision: "Visión",
    ai: "IA",
  },
  post: {
    title: "Describir imagen",
    titleShort: "Describir imagen",
    dynamicTitle: "Describe: {{filename}}",
    description:
      "Descubre con palabras qué muestra una imagen. La mira el modelo de visión de tus ajustes.",
    aiDescription:
      "Describe una imagen con el modelo de visión que elegiste en los ajustes. Copia las rutas de archivo carácter por carácter de un imageUrl, videoUrl, audioUrl o fileUrl que se te haya mostrado; nunca escribas ni reconstruyas un ID de archivo. Solo admite fileUrl y context: no existe el campo model y una llamada no puede elegir otro modelo.",
    fileUrl: {
      label: "Imagen URL",
      description:
        "URL o ruta obligatoria de la imagen. Copia literalmente la ruta del archivo adjunto, la ruta de Cortex, imageUrl o la URL HTTP(S) directa de la imagen (no una página web); no llames a describe_image sin una.",
    },
    context: {
      label: "Contexto",
      description: "Contexto opcional para guiar la descripción",
      placeholder: "Describir esta imagen centrándose en...",
    },
    submitButton: {
      label: "Describir imagen",
      loadingText: "Describiendo...",
    },
    response: {
      text: "Descripción",
      model: "Modelo utilizado",
      creditCost: "Créditos utilizados",
    },
    errors: {
      validation_failed: {
        title: "Error de validación",
        description:
          "Sube la imagen o proporciona un enlace directo a una imagen de acceso público.",
      },
      network_error: {
        title: "Error de red",
        description: "No conectado al servicio de visión",
      },
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Por favor, inicie sesión para usar esta característica",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Usted no tiene permiso para usar esta característica",
      },
      not_found: {
        title: "No encontrado",
        description: "La imagen no fue encontrada",
      },
      remoteDownloadTimedOut:
        "Se agotó el tiempo de descarga de la imagen. Sube la imagen o comparte otro enlace directo al archivo original.",
      server_error: {
        title: "Error del servidor",
        description:
          "Un error inesperado ocurrió durante la descripción de la imagen",
      },
      unknown_error: {
        title: "Error desconocido",
        description: "Ocurrió un error desconocido",
      },
      unsaved_changes: {
        title: "Cambios sin guardar",
        description: "Por favor, guarde sus cambios antes de describir",
      },
      conflict: {
        title: "Conflicto",
        description: "Se produjo un conflicto",
      },
      noVisionModel: "No se configura ningún modelo de visión de imagen",
      descriptionFailed: "Fallado para describir la imagen: {{error}}",
      contentRefused:
        "{{model}} se negó a describir esta imagen. Estos modelos pueden describirla: {{models}}. Pide al usuario que elija uno como modelo de imagen y vuelve a intentarlo.",
      pickedModelUnavailable:
        "Tu modelo de imagen {{model}} no puede usarse aquí ahora mismo. Estos modelos describen imágenes: {{models}}. Elige uno y vuelve a intentarlo.",
      insufficientCredits:
        "Créditos insuficientes. Saldo: {{balance}}, mínimo requerido: {{minimum}}.",
      balanceCheckFailed: "Fallado para comprobar su saldo de crédito",
      creditsFailed: "Fallado para deducir créditos",
    },
    success: {
      title: "Imagen descrita",
      description: "La imagen ha sido descrita con éxito",
    },
  },
};
