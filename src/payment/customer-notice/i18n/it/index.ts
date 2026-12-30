import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  emailTemplate: {
    name: "Avviso di fatturazione",
    description:
      "Email di pagamento che inviamo noi: ricevuta con fattura, rimborso con nota di credito, rinnovo non riuscito, disdetta, piano terminato",
    category: "Pagamenti",
    preview: {
      kind: {
        planChangeScheduled: "Cambio di piano programmato",
        planChangeReminder: "Il tuo piano sta per cambiare",
        partialCryptoCredit: "Pagamento in criptovaluta accreditato",
        label: "Tipo",
        description: "L'evento di pagamento di cui parla l'email",
        receipt: "Ricevuta",
        refund: "Rimborso",
        delayedPaymentFailed: "Pagamento in attesa non riuscito",
        paymentFailed: "Pagamento del rinnovo non riuscito",
        cancelScheduled: "Piano disdetto, attivo fino a fine periodo",
        planEndsSoon: "Piano pagato una volta in scadenza",
        renewalReminder: "Promemoria di rinnovo",
        planEnded: "Piano terminato",
      },
      privateName: {
        label: "Nome",
        description: "Nome del cliente",
      },
      itemName: {
        label: "Piano o pacchetto",
        description: "Cosa ha pagato il cliente",
      },
      amount: {
        label: "Importo",
        description: "Importo formattato (ricevuta e rimborso)",
      },
      date: {
        label: "Data",
        description:
          "Giorno del pagamento, del rimborso, fine del periodo di tolleranza o fine dell'accesso",
      },
      processorName: {
        label: "Gestore dei pagamenti",
        description: "Nome sull'estratto conto della carta",
      },
      documentUrl: {
        label: "Link al documento",
        description: "Link alla fattura o alla nota di credito",
      },
      accountUrl: {
        label: "Link all'account",
        description: "Link alla pagina abbonamento del cliente",
      },
    },
  },

  email: {
    planChangeScheduled: {
      internalTitle: "Cambio di abbonamento programmato",
      subject: "Cambio di piano programmato",
      headline: "Cambio di piano programmato",
      previewText:
        "Il {{date}} passerai al piano {{itemName}}. Quel giorno ti verranno addebitati {{amount}}.",
      body: "Il {{date}} passerai al piano {{itemName}}. Quel giorno ti verranno addebitati {{amount}}.",
      next: "Oggi non paghi nulla. Fino al cambio mantieni il piano e i crediti attuali. Puoi annullare il cambio dalla pagina dell’abbonamento prima che entri in vigore.",
      cta: "Gestisci l’abbonamento",
    },
    planChangeReminder: {
      subject: "Il tuo piano sta per cambiare",
      headline: "Il tuo piano sta per cambiare",
      previewText:
        "Il {{date}} passerai al piano {{itemName}}. Quel giorno ti verranno addebitati {{amount}}.",
      body: "Il {{date}} passerai al piano {{itemName}}. Quel giorno ti verranno addebitati {{amount}}.",
      next: "Puoi annullare il cambio dalla pagina dell’abbonamento prima che entri in vigore.",
      cta: "Gestisci l’abbonamento",
    },
    partialCryptoCredit: {
      reference: "Riferimento NOWPayments {{itemName}}.",
      details:
        "Abbiamo ricevuto {{received}} su {{expected}} {{currency}}. Mancano {{shortfall}} {{currency}}. Abbiamo assegnato {{amount}} crediti su {{fullCredits}} a questo acquisto.",
      active:
        "Il piano è stato attivato per il normale periodo di fatturazione. Il prossimo rinnovo sarà a prezzo pieno.",
      remainderHelp: "Contatta l’assistenza per saldare l’importo rimanente",
      subject: "Il pagamento in criptovaluta è stato convertito in crediti",
      previewText: "Abbiamo aggiunto {{amount}} crediti al tuo saldo.",
      headline: "Pagamento in criptovaluta accreditato",
      body: "Abbiamo ricevuto meno dell’importo indicato al momento del pagamento. Ci dispiace per il disagio. Abbiamo aggiunto {{amount}} crediti per l’importo ricevuto.",
      next: "L’acquisto originale rimane incompleto. Puoi usare i crediti dal tuo saldo. Riferimento NOWPayments {{itemName}}.",
      cta: "Vedi i tuoi crediti",
    },
    greeting: "Ciao {{privateName}},",
    greetingNoName: "Ciao,",
    processor:
      "I nostri pagamenti con carta passano da {{processorName}}, quindi sull'estratto conto vedrai l'addebito a nome di {{processorName}}.",
    help: "Domande? Rispondi a questa email.",
    signoff: "Il team di {{appName}}",
    receipt: {
      subject: "La tua ricevuta {{appName}}",
      previewText: "Abbiamo ricevuto {{amount}} per {{itemName}}.",
      headline: "Pagamento ricevuto",
      body: "Il {{date}} abbiamo ricevuto {{amount}} per {{itemName}}. Grazie!",
      next: "La tua fattura è pronta. Piano e crediti ti aspettano nel tuo account.",
      documentCta: "Vedi la fattura",
      cta: "Apri il tuo account",
    },
    refund: {
      subject: "Il tuo rimborso {{appName}}",
      previewText: "Ti abbiamo rimborsato {{amount}} per {{itemName}}.",
      headline: "Rimborso effettuato",
      body: "Il {{date}} ti abbiamo rimborsato {{amount}} per {{itemName}}.",
      next: "I soldi tornano sulla carta con cui hai pagato. La tua banca può impiegare da 5 a 10 giorni lavorativi per mostrarli.",
      documentCta: "Vedi la nota di credito",
      cta: "Apri il tuo account",
    },
    delayedPaymentFailed: {
      subject: "Il tuo pagamento per {{appName}} non è andato a buon fine",
      previewText: "Il pagamento non è riuscito. Puoi provare un altro metodo.",
      headline: "Il pagamento non è riuscito",
      body: "Il pagamento in elaborazione non è andato a buon fine.",
      next: "Vai al tuo account per controllare l’abbonamento o i crediti e scegliere un altro metodo di pagamento.",
      cta: "Vai al tuo account",
    },
    paymentFailed: {
      subject: "Il rinnovo di {{appName}} non è andato a buon fine",
      previewText: "Aggiorna la carta per non perdere {{itemName}}.",
      headline: "Il pagamento del rinnovo non è passato",
      body: "Non siamo riusciti ad addebitare {{itemName}} sulla tua carta. Il piano resta attivo fino al {{date}}.",
      next: "Aggiorna il metodo di pagamento nel tuo account entro quella data per tenere il piano e i crediti mensili.",
      cta: "Aggiorna il metodo di pagamento",
    },
    planCreditExpiry:
      "I crediti inclusi nel piano scadono alla fine del periodo per cui li hai ricevuti. Nei piani annuali, i crediti di ogni mese scadono alla fine del relativo mese di abbonamento. I crediti del piano che non usi non passano al periodo successivo. I crediti permanenti, compresi quelli dei pacchetti acquistati a parte, restano sul tuo account e non scadono mai.",
    cancelScheduled: {
      subject: "Il tuo piano {{appName}} non si rinnoverà",
      previewText: "{{itemName}} resta attivo fino al {{date}}.",
      headline: "Il tuo piano è disdetto",
      body: "{{itemName}} non si rinnoverà e non ti addebiteremo più nulla. Il piano resta attivo fino al {{date}}.",
      next: "Puoi scegliere di nuovo un piano quando vuoi con lo stesso account.",
      cta: "Apri il tuo account",
    },
    renewalReminder: {
      subject: "Il tuo piano {{appName}} si rinnova il {{date}}",
      previewText:
        "{{itemName}} si rinnova il {{date}}. Se vuoi tenerlo, non devi fare nulla.",
      headline: "Il tuo piano si rinnova a breve",
      body: "{{itemName}} si rinnova il {{date}}. Quel giorno addebitiamo di nuovo la tua carta e i crediti mensili si ricaricano.",
      bodyWithAmount:
        "{{itemName}} si rinnova il {{date}}. Quel giorno addebitiamo {{amount}} sulla tua carta e i crediti mensili si ricaricano.",
      next: "Resti con noi? Non devi fare nulla. Per fermare il rinnovo, apri la pagina dell'abbonamento prima del {{date}}.",
      cta: "Apri l'abbonamento",
    },
    planEndsSoon: {
      subject: "Il tuo piano {{appName}} termina il {{date}}",
      previewText:
        "{{itemName}} è attivo fino al {{date}}. Per continuare basta un pagamento.",
      headline: "Il tuo piano sta per terminare",
      body: "{{itemName}} è attivo fino al {{date}}. L'hai pagato una sola volta, quindi non addebitiamo nulla in automatico.",
      next: "Vuoi continuare? Paga ora i prossimi 30 giorni: iniziano quando finiscono quelli attuali. Altrimenti lascialo scadere.",
      cta: "Continua con il piano",
    },
    planEnded: {
      subject: "Il tuo piano {{appName}} è terminato",
      previewText: "{{itemName}} è terminato.",
      headline: "Il tuo piano è terminato",
      body: "{{itemName}} è terminato il {{date}} e non ti verrà più addebitato.",
      next: "Puoi scegliere di nuovo un piano quando vuoi con lo stesso account.",
      cta: "Vedi i piani",
    },
  },
};
