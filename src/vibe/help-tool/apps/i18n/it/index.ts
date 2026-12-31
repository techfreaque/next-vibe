import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "App",
  description: "Aggiungi le app che ti servono e togli le altre.",
  search: "Un'app o il tuo lavoro, per esempio: panificio",
  noMatch: "Nessun risultato per queste parole. Ecco tutto:",
  setsTitle: "Pacchetti pronti",
  setsHelp:
    "Un pacchetto segna le app adatte al tuo lavoro. Decidi su ognuna prima che cambi qualcosa.",
  firstDayLabel: "Il primo giorno:",
  onlyYou:
    "Se togli un'app, sparisce solo per te. I dati restano e puoi rimetterla quando vuoi.",
  forEveryone: "Per toglierla a tutti, apri la sua scheda e disattivala.",
  open: "Apri",
  add: "Aggiungi",
  remove: "Togli per me",
  more: "Altro su {{app}}",
  hidden: "Nascosta per te",
  off: "Disattivata per tutti",
  contains: "Cosa contiene",
  installation: "Per tutta l'installazione",
  switchOff: "Disattiva per tutti",
  switchOffHelp:
    "Nessuno qui potrà più aprirla. I dati restano e tornano appena la riattivi.",
  switchOffAlso: "Si disattivano anche: {{names}}",
  switchOnHelp:
    "Aggiungendola la attivi per tutti qui. I dati di prima tornano subito.",
  switchOnAlso: "Si attiva per tutti anche: {{names}}",
  belongs:
    "Questa app fa parte di ogni installazione. Puoi nasconderla per te.",
  locked: "Su questo server nessuno può disattivare le app per tutti.",
  marked: "Selezionate ({{count}}): {{names}}",
  markedNone: "Ancora niente di selezionato.",
  yours: "Già aggiunta",
  haveAll: "Hai già tutte le app che hai scelto.",
  adds: "Aggiunge {{count}} app: {{names}}",
  addsOne: "Aggiunge 1 app: {{name}}",
  addCount: "Aggiungi {{count}} app",
  addOne: "Aggiungi 1 app",
  clear: "Deseleziona tutto",
  cancel: "Annulla",
  save: "Salva le mie app",
  error: "Salvataggio non riuscito. Riprova.",
  unavailable: "Impossibile caricare le app.",
  retry: "Riprova",
  step: {
    title: "Cosa vuoi gestire?",
    body: "Prendi il pacchetto più adatto, o più d'uno, e segna o togli qualsiasi app. Potrai cambiare tutto in Impostazioni, App.",
    next: "Continua",
    skip: "Salta per ora",
  },
  sets: {
    shop: {
      name: "Negozio o bar",
      sentence: "Vendi al banco.",
      firstDay: "Aggiungi un prodotto, apri la cassa e vendilo.",
      words:
        "negozio, panificio, panetteria, bar, caffè, ristorante, edicola, cassa, banco, magazzino, parrucchiere",
    },
    freelancer: {
      name: "Libero professionista",
      sentence: "Lavori per i clienti e sbrighi da te le scartoffie.",
      firstDay: "Scrivi la tua prima fattura.",
      words:
        "freelance, professionista, autonomo, fattura, fatture, clienti, designer, fotografo, copywriter, coach, traduttore",
    },
    trades: {
      name: "Artigiani e riparazioni",
      sentence: "Fai il preventivo, lavori dal cliente e mandi la fattura.",
      firstDay: "Scrivi il primo preventivo.",
      words:
        "idraulico, elettricista, falegname, imbianchino, muratore, officina, meccanico, riparazione, artigiano, edilizia, giardiniere",
    },
    agency: {
      name: "Agenzia",
      sentence: "Un team lavora a progetti e fattura le ore.",
      firstDay: "Crea un progetto e segna le prime ore.",
      words:
        "agenzia, marketing, design, studio, web, consulenza, consulenti, progetti, ore, team, architetti, ingegneri, pubblicità",
    },
    wholesale: {
      name: "Ingrosso e vendita online",
      sentence: "Compri merce, la tieni in magazzino e spedisci gli ordini.",
      firstDay: "Inserisci il primo ordine.",
      words:
        "ingrosso, distributore, commercio, magazzino, spedizione, negozio online, ecommerce, import, export, fornitore, ordini, logistica",
    },
    practice: {
      name: "Studio professionale",
      sentence:
        "Segui pazienti o clienti, conservi i loro documenti e fatturi.",
      firstDay: "Inserisci il primo paziente o cliente.",
      words:
        "medico, dentista, studio, terapeuta, fisioterapia, psicologo, veterinario, avvocato, notaio, pazienti, clinica",
    },
    townHall: {
      name: "Municipio",
      sentence:
        "I cittadini chiedono, l'ufficio risponde e archivia ogni pratica.",
      firstDay: "Rispondi alla prima richiesta.",
      words:
        "comune, municipio, città, cittadini, ufficio, amministrazione, ente pubblico, sindaco, scuola",
    },
    club: {
      name: "Associazione",
      sentence: "Segui i soci, incassi le quote e li tieni informati.",
      firstDay: "Inserisci il primo socio.",
      words:
        "associazione, club, soci, quote, donazioni, sport, parrocchia, fondazione, volontari, onlus",
    },
    creator: {
      name: "Creator",
      sentence: "Pubblichi, ti fai un pubblico e ci guadagni.",
      firstDay: "Guarda chi ti legge e scrivi loro.",
      words:
        "creator, blogger, youtube, podcast, influencer, autore, newsletter, video, streamer, artista, musicista, contenuti",
    },
    privateAi: {
      name: "IA privata",
      sentence: "Una chat IA per te e il tuo team che conosce i vostri file.",
      firstDay: "Fai domande sui tuoi file.",
      words: "chat, chatgpt, assistente, team, file, privata, ia",
    },
    developer: {
      name: "Sviluppatore",
      sentence: "Costruisci la tua app e ti serve solo l'IA.",
      firstDay: "Fatti creare uno strumento: diventa pagina, comando e API.",
      words:
        "sviluppatore, codice, programmare, app, api, software, creare, framework",
    },
    wholeCompany: {
      name: "Tutta l'azienda",
      sentence:
        "Vendite, acquisti, magazzino, progetti, personale e contabilità in un solo posto.",
      firstDay: "Scrivi una fattura e ritrovala nella contabilità.",
      words:
        "azienda, impresa, ditta, erp, tutto, contabilità, personale, dipendenti, magazzino",
    },
  },
};
