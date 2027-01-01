import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Condividi come immagine",
  hint: "Tocca un messaggio per toglierlo o rimetterlo. L’immagine nasce sul tuo dispositivo, non viene caricato nulla.",
  preview: "Anteprima dell’immagine",
  above: "Altri sopra",
  below: "Altri sotto",
  loading: "Caricamento…",
  you: "Tu",
  onlyAttachment: "Allegato",
  quick: {
    answer: "Questa risposta",
    screen: "Quello che vedo",
    all: "Tutti i caricati ({{count}})",
  },
  none: "Scegli almeno un messaggio.",
  making: "Creo l’immagine…",
  one: "Pronta. Nell’immagine c’è tutto quello che hai scelto.",
  several:
    "Troppo lunga per una sola immagine: saranno {{count}}. Il taglio cade tra un messaggio e l’altro, mai a metà. Si può copiare solo un’immagine.",
  small:
    "Un messaggio è più lungo di quanto possa esserlo un’immagine. C’è tutto, ma il testo è più piccolo.",
  long: "Pronta. Le app di chat rimpiccioliscono immagini così lunghe. Inviala come file e resta nitida.",
  dark: "Immagine scura",
  attachments: "Mostra l’immagine allegata",
  referral: "Mostra il tuo link di invito",
  thread: "Mostra il link a questa chat",
  share: "Condividi",
  save: "Salva",
  copy: "Copia",
  copied: "Copiata",
  retry: "Riprova",
  failed: {
    make: "Non è stato possibile creare l’immagine.",
    copy: "Il browser non ha permesso la copia. Salva l’immagine.",
    share: "Il menu di condivisione non si è aperto. Salva l’immagine.",
  },
};
