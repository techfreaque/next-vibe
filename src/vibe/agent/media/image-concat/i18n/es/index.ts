import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "Imagen",
    concat: "Combinar",
    ai: "IA",
  },
  post: {
    title: "Combinar imágenes",
    titleShort: "Combinar imágenes",
    dynamicTitle: "Combinar {{count}} imágenes",
    description:
      "Junta varias imágenes en una: en fila, en columna o en cuadrícula. Gratis.",
    aiDescription:
      "Combina de 2 a 12 imágenes en una sola, en el orden indicado: una al lado de otra (layout horizontal, por defecto), apiladas (vertical) o en filas y columnas (grid, columns opcional). Las imágenes se escalan a la altura (horizontal, grid) o al ancho (vertical) de la más pequeña; no se recorta nada. Opcional: gap en píxeles (0-400) y background como #rrggbb, #rrggbbaa o transparent (por defecto #000000). format webp (por defecto), jpeg o png. Pasa imageUrls: los valores exactos de imageUrl de imágenes creadas aquí o subidas por este usuario (o un enlace https público; los archivos ajenos se rechazan). Sin IA, gratis. El resultado sirve como un único inputMediaUrl para generate_image. Devuelve imageUrl, width, height e imageCount. Copia las rutas de archivo carácter por carácter de un imageUrl, videoUrl, audioUrl o fileUrl que se te haya mostrado; nunca escribas ni reconstruyas un ID de archivo.",
    imageUrls: {
      label: "Imágenes en orden",
      description:
        "Un enlace de imagen por línea; la primera va a la izquierda o arriba. Solo tus imágenes: archivos creados o subidos en tus chats o en el estudio. También sirve un enlace https público.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    layout: {
      label: "Disposición",
      description:
        "Una al lado de otra, apiladas o en cuadrícula. Todas las imágenes quedan con la misma altura (apiladas: el mismo ancho).",
      options: {
        horizontal: "Lado a lado",
        vertical: "Apiladas",
        grid: "Cuadrícula",
      },
    },
    columns: {
      label: "Columnas de la cuadrícula",
      description:
        "Imágenes por fila en la cuadrícula. Vacío: lo más cuadrada posible (4 imágenes = 2 x 2).",
    },
    gap: {
      label: "Separación (px)",
      description: "Espacio entre las imágenes, de 0 a 400 píxeles.",
    },
    background: {
      label: "Fondo",
      description:
        "Usa #rgb, #rrggbb, #rrggbbaa o transparent para las separaciones y las celdas vacías.",
      placeholder: "#000000",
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
      label: "Volver",
    },
    submitButton: {
      label: "Combinar imágenes",
      loadingText: "Combinando...",
    },
    response: {
      imageUrl: "Imagen combinada",
      width: "Ancho en píxeles",
      height: "Alto en píxeles",
      imageCount: "Imágenes combinadas",
    },
    errors: {
      validation_failed: {
        title: "Revisa tus imágenes",
        description:
          "Indica entre 2 y 12 enlaces de imagen y una disposición, separación y fondo válidos.",
      },
      network_error: {
        title: "Error de red",
        description: "No se pudo conectar con el servidor.",
      },
      unauthorized: {
        title: "Inicia sesión",
        description: "Inicia sesión para combinar imágenes.",
      },
      forbidden: {
        title: "No permitido",
        description: "No tienes permiso para usar esta herramienta.",
      },
      not_found: {
        title: "Imagen no encontrada",
        description: "Una de las imágenes no existe o no es tuya.",
      },
      server_error: {
        title: "Error del servidor",
        description: "Algo falló al combinar las imágenes.",
      },
      unknown_error: {
        title: "Error desconocido",
        description: "No se pudieron combinar las imágenes.",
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
        "No se pudo abrir la imagen {{position}}. Usa la imageUrl exacta de una imagen que creaste o subiste aquí.",
      notAnImage:
        "La imagen {{position}} no es PNG, JPEG, WebP, GIF ni AVIF, o tiene más de {{megapixels}} megapíxeles.",
      fileTooLarge: "La imagen {{position}} pesa más de {{limit}} MB.",
      tooLarge:
        "Con esta separación la imagen combinada sale demasiado grande. Usa menos separación o menos imágenes.",
      combineFailed:
        "No se pudieron combinar las imágenes. Inténtalo de nuevo.",
      storeFailed:
        "No se pudo guardar la imagen combinada. Inténtalo de nuevo.",
    },
    success: {
      title: "Imágenes combinadas",
      description: "Tus imágenes ya son un solo archivo.",
    },
  },
  widget: {
    images: "{{count}} imágenes",
    size: "{{width}} x {{height}} px",
    free: "Gratis",
    download: "Descargar",
    open: "Abrir a tamaño completo",
    combining: "Combinando tus imágenes...",
  },
};
