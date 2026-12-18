import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "Imagen",
    crop: "Recortar",
    ai: "IA",
  },
  post: {
    title: "Recortar imagen",
    titleShort: "Recortar imagen",
    dynamicTitle: "Recortar a {{ratio}}",
    description:
      "Recorta y redimensiona una imagen sin IA. Gratis. Pasa inputMediaUrl: la imageUrl exacta de una imagen creada aquí o subida por este usuario (los enlaces externos se rechazan). Pasos opcionales, en este orden: 1) recortar un área con x, y (esquina superior izquierda, por defecto 0), cropWidth y cropHeight en píxeles del original. 2) aspectRatio como An:Al (p. ej. 9:16) y/o targetWidth/targetHeight (hasta 8192). fit decide cómo se logra la nueva forma: crop (por defecto) recorta los bordes por igual y mantiene el centro, pad encaja la imagen entera y rellena el resto con background (#rrggbb, #rrggbbaa o transparent), stretch escala ancho y alto por separado. Un solo lado objetivo mantiene la forma. format webp (por defecto) o png. Devuelve imageUrl, width, height, sourceWidth y sourceHeight. Copia la ruta carácter por carácter de un imageUrl o fileUrl que se te haya mostrado; nunca escribas ni reconstruyas un ID de archivo.",
    inputMediaUrl: {
      label: "Imagen",
      description:
        "Enlace a una de tus imágenes: creada o subida en tus chats o en el estudio.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    x: {
      label: "Izquierda (x)",
      description:
        "Píxeles desde el borde izquierdo hasta el área de recorte. Por defecto 0.",
    },
    y: {
      label: "Arriba (y)",
      description:
        "Píxeles desde el borde superior hasta el área de recorte. Por defecto 0.",
    },
    cropWidth: {
      label: "Ancho del recorte",
      description: "Ancho del área de recorte en píxeles del original.",
    },
    cropHeight: {
      label: "Alto del recorte",
      description: "Alto del área de recorte en píxeles del original.",
    },
    aspectRatio: {
      label: "Proporción",
      description: "Nueva forma como ancho:alto, por ejemplo 9:16 o 4:5.",
      placeholder: "9:16",
    },
    fit: {
      label: "Ajuste",
      description:
        "Cómo se logra la nueva forma: recortar bordes, añadir márgenes o estirar.",
      options: {
        crop: "Recortar bordes (centro intacto)",
        pad: "Añadir márgenes",
        stretch: "Estirar",
      },
    },
    targetWidth: {
      label: "Ancho final",
      description: "Ancho exacto en píxeles. Solo: el alto sigue la forma.",
    },
    targetHeight: {
      label: "Alto final",
      description: "Alto exacto en píxeles. Solo: el ancho sigue la forma.",
    },
    background: {
      label: "Color de margen",
      description:
        "Rellena los márgenes con fit pad: #rrggbb, #rrggbbaa o transparent.",
      placeholder: "#000000",
    },
    format: {
      label: "Formato de archivo",
      description:
        "PNG conserva cada píxel. Los archivos WebP pesan mucho menos.",
      options: {
        png: "PNG",
        webp: "WebP",
      },
    },
    backButton: {
      label: "Volver",
    },
    submitButton: {
      label: "Recortar imagen",
      loadingText: "Recortando...",
    },
    response: {
      imageUrl: "Imagen recortada",
      width: "Ancho en píxeles",
      height: "Alto en píxeles",
      sourceWidth: "Ancho original",
      sourceHeight: "Alto original",
    },
    errors: {
      validation_failed: {
        title: "Revisa los datos",
        description:
          "Añade un enlace de imagen. Los tamaños son píxeles enteros y la proporción va como 9:16.",
      },
      network_error: {
        title: "Error de red",
        description: "No se pudo conectar con el servidor.",
      },
      unauthorized: {
        title: "Inicia sesión",
        description: "Inicia sesión para recortar imágenes.",
      },
      forbidden: {
        title: "No permitido",
        description: "No tienes permiso para usar esta herramienta.",
      },
      not_found: {
        title: "Imagen no encontrada",
        description: "La imagen no existe o no es tuya.",
      },
      server_error: {
        title: "Error del servidor",
        description: "Algo falló al recortar la imagen.",
      },
      unknown_error: {
        title: "Error desconocido",
        description: "No se pudo recortar la imagen.",
      },
      unsaved_changes: {
        title: "Cambios sin guardar",
        description: "Guarda primero tus cambios.",
      },
      conflict: {
        title: "Conflicto",
        description: "Otra solicitud cambió esto al mismo tiempo.",
      },
      imageUnavailable:
        "No se pudo abrir la imagen. Usa la imageUrl exacta de una imagen que creaste o subiste aquí.",
      imageNotStoredHere:
        "No se pudo abrir la imagen: en este chat no hay ningún archivo con ese ID. Tus imágenes guardadas aquí, de la más reciente a la más antigua:\n{{files}}\nCopia una de estas rutas tal cual.",
      notAnImage:
        "Este archivo no es una imagen PNG, JPEG, WebP, GIF ni AVIF, o tiene más de {{megapixels}} megapíxeles.",
      fileTooLarge: "La imagen pesa más de {{limit}} MB.",
      badRatio:
        "{{ratio}} no es una proporción. Escríbela como ancho:alto, por ejemplo 9:16.",
      boxIncomplete:
        "Un recorte necesita cropWidth y cropHeight (x e y valen 0 por defecto).",
      boxOutside:
        "El recorte se sale de la imagen. La imagen mide {{width}} x {{height}} píxeles: x + cropWidth e y + cropHeight deben quedar dentro.",
      ratioConflict:
        "targetWidth y targetHeight dan otra forma que aspectRatio. Envía solo uno o valores que coincidan.",
      tooLarge:
        "El resultado superaría {{limit}} píxeles por lado. La imagen mide {{width}} x {{height}} píxeles.",
      cropFailed: "No se pudo recortar la imagen. Inténtalo de nuevo.",
      storeFailed:
        "No se pudo guardar la imagen recortada. Inténtalo de nuevo.",
    },
    success: {
      title: "Imagen recortada",
      description: "Tu imagen recortada está lista.",
    },
  },
  widget: {
    size: "{{width}} x {{height}} px",
    from: "de {{width}} x {{height}} px",
    free: "Gratis",
    download: "Descargar",
    open: "Abrir a tamaño completo",
    cropping: "Recortando tu imagen...",
  },
};
