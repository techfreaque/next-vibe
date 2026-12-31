import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "Imagen",
    upscale: "Ampliar",
    ai: "IA",
  },
  post: {
    title: "Ampliar imagen",
    titleShort: "Ampliar",
    dynamicTitle: "Ampliación {{scale}}x",
    dynamicTitleSize: "Ampliar a {{width}} x {{height}}",
    description:
      "Amplía una imagen a 2x o 4x su resolución y afina los detalles sin cambiar el contenido, o a un tamaño exacto. Pasa inputMediaUrl (una imageUrl de generate_image, una URL HTTP(S) absoluta de imagen o una ruta de storage o de subida de Cortex) y scale (2 o 4, por defecto 2). Para un tamaño exacto pasa targetWidth y/o targetHeight (hasta 8192): se usa el factor más pequeño que lo alcanza y luego se redimensiona exacto (se mantiene el centro y, si cambia la proporción, los bordes se recortan por igual; un solo lado mantiene la forma). Un objetivo no mayor que la imagen es solo redimensionar: gratis. format webp (por defecto), jpeg o png. El paso con IA necesita al menos 256x256 píxeles. Devuelve imageUrl, width, height, appliedScale y creditCost. Copia las rutas de archivo carácter por carácter de un imageUrl, videoUrl, audioUrl o fileUrl que se te haya mostrado; nunca escribas ni reconstruyas un ID de archivo.",
    form: {
      title: "Ampliar imagen",
      description: "Elige una imagen y un factor",
    },
    inputMediaUrl: {
      label: "URL de la imagen",
      description:
        "La imagen que quieres ampliar: un enlace a un archivo PNG, JPEG o WebP, o una de tus imágenes generadas.",
      placeholder: "https://",
      previewFailed:
        "No se pudo cargar la vista previa. Pega un enlace directo a un archivo de imagen (PNG, JPEG o WebP), no una página web ni un enlace para compartir.",
    },
    scale: {
      label: "Factor de ampliación",
      description:
        "2x duplica el ancho y el alto. 4x los cuadruplica; las imágenes muy grandes se limitan a unos 16 megapíxeles.",
      x2: "2x",
      x4: "4x",
    },
    targetWidth: {
      label: "Ancho exacto",
      description: "Ancho final en píxeles. Déjalo vacío para usar el factor.",
    },
    targetHeight: {
      label: "Alto exacto",
      description: "Alto final en píxeles. Un solo lado mantiene la forma.",
    },
    format: {
      label: "Formato de archivo",
      description:
        "PNG conserva cada píxel. Los archivos WebP pesan mucho menos. JPEG se abre en cualquier programa.",
      options: {
        png: "PNG",
        webp: "WebP",
        jpeg: "JPEG",
      },
    },
    backButton: {
      label: "Atrás",
    },
    submitButton: {
      label: "Ampliar imagen",
      loadingText: "Ampliando...",
    },
    response: {
      imageUrl: "Imagen ampliada",
      creditCost: "Créditos usados",
      width: "Ancho en píxeles",
      height: "Alto en píxeles",
      appliedScale: "Factor usado",
    },
    errors: {
      validation_failed: {
        title: "Revisa los datos",
        description: "Añade la URL de una imagen y elige 2x o 4x.",
      },
      network_error: {
        title: "Error de red",
        description: "No se pudo conectar con el servicio de ampliación.",
      },
      unauthorized: {
        title: "Inicia sesión",
        description: "Inicia sesión para ampliar imágenes.",
      },
      forbidden: {
        title: "No permitido",
        description: "No tienes permiso para usar esta herramienta.",
      },
      not_found: {
        title: "Imagen no encontrada",
        description: "No se encontró la imagen.",
      },
      server_error: {
        title: "Error del servidor",
        description: "Algo falló al ampliar la imagen.",
      },
      unknown_error: {
        title: "Error desconocido",
        description: "No se pudo ampliar la imagen.",
      },
      unsaved_changes: {
        title: "Cambios sin guardar",
        description: "Guarda primero tus cambios.",
      },
      conflict: {
        title: "Conflicto",
        description: "Otra solicitud cambió esto al mismo tiempo.",
      },
      providerUnavailable:
        "La ampliación no está disponible en este servidor ahora mismo.",
      imageUnavailable:
        "La imagen no está disponible. Se eliminó o pertenece a un chat que no puedes abrir. Usa una imagen de este chat o vuelve a subirla.",
      imageUnreachable:
        "No se pudo descargar la imagen de {{host}} (estado {{status}}). Usa un enlace directo al archivo de imagen.",
      notAnImage: "Este archivo no es una imagen PNG, JPEG ni WebP.",
      tooSmall:
        "La imagen mide {{width}}x{{height}} píxeles. Para ampliarla necesita al menos 256x256.",
      tooLarge: "El archivo de imagen pesa más de {{limit}} MB.",
      upscaleFailed: "No se pudo ampliar la imagen: {{error}}",
      contentRejected: "El proveedor rechazó esta imagen.",
      noImage:
        "El proveedor no devolvió ninguna imagen. No se te ha cobrado nada.",
      resizeFailed:
        "No se pudo redimensionar la imagen. No se te ha cobrado nada.",
    },
    success: {
      title: "Imagen ampliada",
      description: "Tu imagen, más grande y más nítida, está lista.",
    },
  },
  widget: {
    perImage: "{{amount}} créditos / imagen",
    size: "{{width}} x {{height}} px",
    download: "Descargar",
    creating: "Ampliando tu imagen...",
    open: "Abrir a tamaño completo",
  },
};
