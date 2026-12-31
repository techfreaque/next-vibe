import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  step: {
    title: "Che cosa vuoi gestire?",
    body: "Scegli quello che si adatta meglio, anche più di uno. Nel prossimo passo puoi cambiare tutto.",
    search: "Dillo a parole tue, per esempio: un panificio con due negozi",
    noMatch: "Niente corrisponde. Ecco tutto:",
    firstDayLabel: "Il primo giorno:",
    picked: "Attiva: {{names}}",
    pickedNothing: "Non attiva nulla. Scegli nel prossimo passo.",
    needs: "{{name}} si aggiunge perché serve a {{by}}.",
    continueLabel: "Continua",
    self: "Scelgo io i moduli",
  },
  privateAi: {
    name: "IA privata",
    sentence: "Il tuo team ha la sua chat IA, sul tuo server.",
    firstDay: "Fai domande sui tuoi file.",
    words: "chat, chatgpt, assistente, team, file, privata, ia",
  },
  freelancer: {
    name: "Libero professionista",
    sentence: "Lavori per i clienti e sbrighi da te le scartoffie.",
    firstDay: "Scrivi la tua prima fattura.",
    words:
      "freelance, professionista, autonomo, fattura, fatture, clienti, designer, fotografo, copywriter, coach, traduttore",
  },
  shop: {
    name: "Negozio o bar",
    sentence: "Vendi al banco.",
    firstDay: "Aggiungi un prodotto, apri la cassa e vendilo.",
    words:
      "negozio, panificio, panetteria, bar, caffè, ristorante, edicola, cassa, banco, magazzino, parrucchiere",
  },
  wholeCompany: {
    name: "Tutta l'azienda",
    sentence:
      "Vendite, acquisti, magazzino, progetti, personale e contabilità in un solo posto.",
    firstDay: "Scrivi una fattura e ritrovala nella contabilità.",
    words:
      "azienda, impresa, ditta, erp, tutto, contabilità, personale, dipendenti, magazzino",
  },
  developer: {
    name: "Sviluppatore",
    sentence: "Crei la tua app. È attiva solo l'IA.",
    firstDay: "Fatti creare uno strumento: diventa pagina, comando e API.",
    words:
      "sviluppatore, codice, programmare, app, api, software, creare, framework",
  },
  empty: {
    name: "Vuoto",
    sentence: "Sai già cosa vuoi. È tutto spento.",
    firstDay: "Attiva il primo modulo.",
    words: "vuoto, niente, proprio, minimo, zero",
  },
};
