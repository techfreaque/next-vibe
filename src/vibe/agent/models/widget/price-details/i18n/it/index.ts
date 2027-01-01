import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  unit: {
    answer: "Crediti per risposta",
    picture: "Crediti per immagine",
    clip: "Crediti per brano",
    video: "Crediti per video",
    voice: "Crediti per la lettura ad alta voce",
    sound: "Crediti per la trascrizione",
  },
  example: {
    chat: "Il tuo prossimo messaggio qui",
    short: "Una domanda breve",
    long: "Una risposta in una chat lunga",
    tools: "Un compito con ricerca web o file",
    fixed: "Ogni risposta, breve o lunga",
    fixedTools: "Una risposta con una ricerca web",
    picture: "Un’immagine",
    pictures: "Dieci immagini",
    clip: "Un brano",
    clips: "Cinque brani",
    seconds: "{{count}} secondi di video",
    message: "Un messaggio breve",
    minuteSpeech: "Un minuto di voce",
    minuteSound: "Un minuto di audio",
    minutesSound: "Dieci minuti di audio",
  },
  note: {
    answerCached:
      "Le chat lunghe costano di più: il modello rilegge tutto a ogni risposta. Quello che ha già letto costa il {{percent}} in meno.",
    answer:
      "Le chat lunghe costano di più: il modello rilegge tutto a ogni risposta.",
    fixed:
      "La lunghezza non conta. Ogni ricerca web o file è un passaggio in più e costa di nuovo lo stesso.",
    picture: "Paghi per immagine. La lunghezza del testo non conta.",
    clip: "Paghi per brano. La lunghezza del testo non conta.",
    video: "Paghi al secondo. Una risoluzione più alta può costare di più.",
    voice: "Paghi per ogni carattere letto ad alta voce.",
    sound: "Paghi per ogni secondo di audio.",
    soundVaries:
      "Il prezzo finale può variare un po’: addebitiamo quello che indica il fornitore.",
    free: "Questo modello è gratis. Non consuma crediti.",
    unknown: "Non conosciamo il prezzo di questo modello.",
  },
  rates: {
    title: "Per 1 milione di token (750.000 parole)",
    reads: "Leggere",
    cached: "Rileggere",
    stores: "Salvare per rileggere",
    writes: "Scrivere",
    draws: "Disegnare",
    characters: "1.000 caratteri",
  },
  unknown: "Prezzo sconosciuto",
};
