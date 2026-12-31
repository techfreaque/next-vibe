import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Aumentar la resolución del vídeo",
  description:
    "Mejora la resolución de un clip que ya tienes. Consulta el precio antes de empezar.",
  source: "Vídeo original",
  sourceHelp:
    "Pega la ruta de un archivo guardado o un enlace HTTPS directo al vídeo.",
  resolution: "Resolución de salida",
  credits: "Créditos",
  maxCreditsHelp:
    "Déjalo en blanco para calcular el precio gratis. Indica los créditos del presupuesto para iniciar el proceso.",
  result: "Vídeo con mayor resolución",
  failed: "No se ha podido aumentar la resolución del vídeo.",
  unavailable: "Esta instancia no permite aumentar la resolución de vídeos.",
  sourceFailed: "Abre un vídeo al que tengas acceso de hasta {{limit}} MB.",
  sourceTooLarge:
    "El vídeo pesa {{size}} MB. Para aumentar la resolución, el límite es de {{limit}} MB.",
  invalidClip: "Elige un clip MP4, MOV o WebM de hasta {{seconds}} segundos.",
  quoteChanged:
    "El precio estimado ahora es de {{credits}} créditos. Vuelve a consultarlo.",
  preview: "Consultar precio",
  confirm: "Aumentar resolución",
  running: "Procesando…",
  quoted: "Coste estimado: {{credits}} créditos",
  charged: "Créditos cobrados: {{credits}}",
  download: "Descargar vídeo",
  higherResolution: "Elige una resolución superior a la del vídeo original.",
  dimensions: "Tamaño del vídeo: {{width}} × {{height}}",
  resultUnavailable: "El enlace al vídeo terminado no está disponible.",
};
