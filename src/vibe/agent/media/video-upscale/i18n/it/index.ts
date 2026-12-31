import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Aumenta la risoluzione del video",
  description:
    "Migliora la risoluzione di un video esistente. Controlla il prezzo prima di iniziare.",
  source: "Video originale",
  sourceHelp:
    "Incolla il percorso di un file salvato o un link HTTPS diretto al video.",
  resolution: "Risoluzione finale",
  credits: "Crediti",
  maxCreditsHelp:
    "Lascia il campo vuoto per un preventivo gratuito. Per procedere, indica il numero di crediti del preventivo.",
  result: "Video a risoluzione maggiore",
  failed: "Non è stato possibile aumentare la risoluzione del video.",
  unavailable:
    "L’aumento della risoluzione video non è disponibile su questa istanza.",
  sourceFailed: "Scegli un video a cui puoi accedere, fino a {{limit}} MB.",
  sourceTooLarge:
    "Il video pesa {{size}} MB. Per aumentare la risoluzione il limite è {{limit}} MB.",
  invalidClip:
    "Scegli un video MP4, MOV o WebM di massimo {{seconds}} secondi.",
  quoteChanged:
    "Il preventivo è ora di {{credits}} crediti. Controlla di nuovo il prezzo.",
  preview: "Controlla il prezzo",
  confirm: "Aumenta la risoluzione",
  running: "Elaborazione in corso…",
  quoted: "Costo stimato: {{credits}} crediti",
  charged: "Crediti addebitati: {{credits}}",
  download: "Scarica il video",
  higherResolution:
    "Scegli una risoluzione più alta di quella del video originale.",
  dimensions: "Dimensioni: {{width}} × {{height}}",
  resultUnavailable: "Il link al video elaborato non è disponibile.",
};
