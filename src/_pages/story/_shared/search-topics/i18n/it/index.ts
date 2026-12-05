import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  related: "Guide e confronti sul tema",
  topics: {
    home: {
      title: "Chat AI senza censura: scegli il modello",
      description:
        "Avvia una chat AI senza censura nel browser con crediti ospite gratuiti. Scegli il modello e conserva la cronologia in incognito sul tuo dispositivo.",
      heading: "Come si avvia una chat senza censura?",
      answer:
        "Apri una chat in incognito e scegli un modello senza censura. Conferma una sola volta di avere almeno 18 anni. Puoi usare i crediti da ospite senza creare un account.",
      link: "Apri la chat AI senza censura",
    },
    guest: {
      title: "Chat AI senza censura e senza account",
      description:
        "Prova l’AI senza censura senza fornire email o carta. Scopri come funzionano i crediti ospite, dove resta la cronologia e quando serve un account.",
      heading: "Cosa faccio se esaurisco i crediti da ospite?",
      answer:
        "I crediti da ospite si rinnovano ogni mese. Puoi aspettare il rinnovo o aprire un account gratuito per ricevere altri crediti. La cronologia in incognito resta in questo browser.",
      link: "Chatta senza registrarti",
    },
    api: {
      title: "API LLM senza censura con gli SDK OpenAI e Anthropic",
      description:
        "Usa modelli senza censura con gli SDK di OpenAI o Anthropic. Trovi gli ID, i costi per token, una richiesta di esempio e i passaggi per ottenere la chiave.",
      heading: "Come invio la prima richiesta API?",
      answer:
        "Con un acquisto attivi l’accesso API. Crea una chiave, imposta l’indirizzo qui sotto nel tuo SDK e usa un ID della tabella. Prima di chiamare un modello senza censura, conferma una volta di avere almeno 18 anni.",
      link: "Usa l’API LLM senza censura",
    },
    platforms: {
      title: "Confronta le AI senza censura: chat, API e prezzi",
      description:
        "Confronta i servizi AI senza censura per chat da ospite, giochi di ruolo e API. Verifica prezzi, modelli e quali dati conserva ogni servizio.",
      heading: "Da quale piattaforma conviene partire?",
      answer:
        "Per una prova nel browser, cerca un servizio con accesso da ospite. Se sviluppi un’app, verifica gli ID dei modelli, la fatturazione e l’accesso API. Per lavorare in locale, scegli modelli con pesi scaricabili.",
      link: "Confronta le piattaforme AI senza censura",
    },
    gpt5: {
      title: "OpenAI GPT-5: scheda del modello e successore",
      description:
        "Consulta le specifiche del GPT-5 originale di OpenAI e scopri quale modello lo ha sostituito su {{appName}}. Confronta contesto, input supportati e costi.",
      heading: "Posso ancora scegliere il GPT-5 originale?",
      answer:
        "No. Su {{appName}} GPT-5 è stato ritirato: chat e chiamate API che lo richiedono passano al successore indicato sopra. Qui restano le specifiche originali come riferimento. Per una chat senza censura, scegli un modello senza censura dall’elenco.",
      link: "Consulta la scheda di GPT-5 e del successore",
    },
    lustify: {
      title: "Lustify v8: immagini senza censura e costo per immagine",
      description:
        "Genera immagini senza censura da testo con Lustify v8. Verifica il prezzo per immagine, gli input supportati e come creare un ritratto nel browser.",
      heading: "Cosa serve a Lustify v8 per creare un’immagine?",
      answer:
        "Descrivi a parole il soggetto, la luce e l’inquadratura. Lustify v8 genera un’immagine per richiesta. Per partire da una foto esistente, scegli un modello di fotoritocco.",
      link: "Vedi il modello Lustify v8 e il suo prezzo",
    },
    venice: {
      title: "Venice Uncensored 1.2: chat, ID API e prezzo",
      description:
        "Prova Venice Uncensored 1.2 in chat. Controlla prezzo, contesto e ID per l’API e scopri quando scegliere la variante Role Play.",
      heading: "Quale versione di Venice mi conviene usare?",
      answer:
        "Usa Venice Uncensored 1.2 per le conversazioni e le prime stesure. Per dialoghi lunghi nei panni di un personaggio, scegli la variante Role Play. Per le richieste API, copia l’ID riportato nella scheda.",
      link: "Consulta la scheda di Venice Uncensored 1.2",
    },
    deepseek: {
      title: "DeepSeek R1 o V4 Pro? Confronta prezzi e contesto",
      description:
        "Confronta DeepSeek R1 e V4 Pro per costo, contesto e ragionamento. Scopri cosa sostituisce R1 su {{appName}} e dove trovare DeepSeek senza censura.",
      heading: "Posso ancora usare DeepSeek R1?",
      answer:
        "Su {{appName}} R1 è stato ritirato: chat e chiamate API che lo richiedono ora girano su DeepSeek V4.1 Flash. Per ragionamenti lunghi scegli V4 Pro, con 1 milione di token di contesto contro i 164.000 di R1. Per risposte senza censura usa DeepSeek V4.1 Flash Uncensored.",
      link: "Confronta DeepSeek R1 e V4 Pro",
    },
  },
};
