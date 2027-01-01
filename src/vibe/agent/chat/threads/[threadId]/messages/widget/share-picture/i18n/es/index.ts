import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Compartir como imagen",
  hint: "Toca un mensaje para quitarlo o volver a ponerlo. La imagen se crea en tu dispositivo, no se sube nada.",
  preview: "Vista previa de la imagen",
  above: "Más arriba",
  below: "Más abajo",
  loading: "Cargando…",
  you: "Tú",
  onlyAttachment: "Archivo adjunto",
  quick: {
    answer: "Esta respuesta",
    screen: "Lo que veo",
    all: "Todo lo cargado ({{count}})",
  },
  none: "Elige al menos un mensaje.",
  making: "Creando la imagen…",
  one: "Lista. Todo lo que elegiste está en la imagen.",
  several:
    "Es demasiado largo para una sola imagen, así que serán {{count}}. Se cortan entre mensajes, nunca por la mitad. Solo se puede copiar una imagen.",
  small:
    "Un mensaje es más largo de lo que puede ser una imagen. Está completo, pero con letra más pequeña.",
  long: "Lista. Las apps de chat reducen las imágenes tan largas. Envíala como archivo y se verá nítida.",
  dark: "Imagen oscura",
  attachments: "Mostrar la imagen que adjuntaste",
  referral: "Mostrar tu enlace de referido",
  thread: "Mostrar el enlace a este chat",
  share: "Compartir",
  save: "Guardar",
  copy: "Copiar",
  copied: "Copiada",
  retry: "Reintentar",
  failed: {
    make: "No se pudo crear la imagen.",
    copy: "Tu navegador no permitió copiar. Guarda la imagen.",
    share: "No se abrió el menú para compartir. Guarda la imagen.",
  },
};
