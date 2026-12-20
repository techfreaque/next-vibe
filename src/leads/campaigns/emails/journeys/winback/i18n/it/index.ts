import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  initial: {
    subject: "abbiamo notato che te ne sei andato",
    previewText: "nessun rancore, volevamo solo chiedere",
    greeting: "Ciao,",
    noticed:
      "Abbiamo notato che il tuo abbonamento è terminato. Nessuna vendita forzata: volevamo solo scriverti una volta per sapere se avremmo potuto fare qualcosa meglio.",
    whatChanged:
      "Se te ne sei andato per un motivo preciso, ci farebbe davvero piacere saperlo. Rispondi pure a questa email.",
    noHardFeelings:
      "Se invece non faceva per te, va benissimo così. Invieremo solo qualche altro messaggio e poi non ti disturberemo più.",
    signature: "Il team di unbottled.ai",
  },
  followup1: {
    subject: "ecco cosa è cambiato da quando te ne sei andato",
    previewText: "qualche novità che vale la pena conoscere",
    greeting: "Ciao,",
    improvements:
      "Da quando hai disdetto abbiamo rilasciato diversi miglioramenti importanti che potrebbero risolvere ciò che non funzionava per te.",
    specificChange:
      "Le risposte ora sono tre volte più veloci. Abbiamo aggiunto nuovi modelli e ricostruito l'interfaccia in base ai feedback degli abbonati.",
    openDoor:
      "Se qualcosa di tutto questo ti interessa, offriamo 14 giorni di prova gratuita per chi torna. Senza vincoli.",
    signature: "Il team di unbottled.ai",
  },
  followup2: {
    subject: "offerta dedicata per il tuo ritorno",
    previewText: "30% di sconto sul tuo primo mese di ritorno",
    greeting: "Ciao,",
    specialOffer:
      "Vogliamo renderti semplice tornare e provare ciò che abbiamo costruito. Per i prossimi 7 giorni offriamo il 30% di sconto sul primo mese per chi riattiva l'abbonamento.",
    offerDetails:
      "Usa il codice COMEBACK30 al checkout. Nessun vincolo: disdici quando vuoi, esattamente come prima.",
    signature: "Il team di unbottled.ai",
  },
  followup3: {
    subject: "ultimo messaggio da parte nostra",
    previewText: "dopo questo non ti disturbiamo più",
    greeting: "Ciao,",
    lastAttempt:
      "Questa è l'ultima email che ti inviamo per invitarti a tornare su unbottled.ai. Non vogliamo risultare invadenti.",
    honesty:
      "Se mai vorrai di nuovo accesso a un'IA senza censura per creare contenuti, fare ricerca, scrivere o qualsiasi altra cosa, noi siamo qui. L'offerta qui sotto resta sempre valida.",
    signature: "Il team di unbottled.ai",
  },
  nurture: {
    subject: "grande aggiornamento su unbottled.ai",
    previewText: "abbiamo fatto molta strada",
    greeting: "Ciao,",
    majorUpdate:
      "È passato un po' di tempo da quando eri abbonato. Abbiamo introdotto miglioramenti importanti: nuovi modelli, prestazioni più veloci, interfaccia ridisegnata e accesso API per utenti esperti.",
    gentleInvite:
      "Se stai cercando un'IA capace e senza restrizioni, saremmo felici di riaverti con noi. La prova gratuita è ancora disponibile.",
    signature: "Il team di unbottled.ai",
  },
  reactivation: {
    subject: "siamo sempre qui se ti serviamo",
    previewText: "un'ultima nota",
    greeting: "Ciao,",
    longTime:
      "È passato molto tempo da quando eri abbonato a unbottled.ai. Continuiamo a costruire la stessa cosa: una piattaforma di IA che rispetta la tua intelligenza e il tuo tempo.",
    finalOffer:
      "Se un giorno deciderai di tornare a un'IA senza restrizioni, ci troverai qui. Nessuna pressione e nessun'altra email dopo questa.",
    signature: "Il team di unbottled.ai",
  },
};
