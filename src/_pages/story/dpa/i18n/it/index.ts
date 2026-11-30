import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Accordo sul trattamento dei dati: {{appName}}",
    category: "Note legali",
    description:
      "Accordo sul trattamento dei dati ai sensi dell'art. 28 GDPR per i clienti business di {{appName}}: hosting in Germania, sub-responsabili, misure di sicurezza, cancellazione.",
    imageAlt: "Accordo sul trattamento dei dati",
    keywords:
      "accordo sul trattamento dei dati, DPA, nomina a responsabile del trattamento, art. 28 GDPR, sub-responsabili, {{appName}} GDPR",
  },
  printAriaLabel: "Stampa l'accordo sul trattamento dei dati",
  onThisPage: "In questa pagina",
  printButton: "Stampa",
  title: "Accordo sul trattamento dei dati",
  lastUpdated: "Versione 1.0, 30 novembre 2026",
  bindingVersionNotice:
    "Questa traduzione è fornita a titolo informativo. Fa fede la versione in lingua tedesca.",
  template: {
    title: "Modello per i clienti business",
    body: "Questo è il nostro accordo standard ai sensi dell'articolo 28 del GDPR per i clienti che usano {{appName}} per finalità professionali e con esso trattano dati personali di altre persone, per esempio di dipendenti, clienti o contatti. Diventa vincolante quando entrambe le parti lo hanno firmato.",
    howTo:
      "Per stipularlo, inviaci la ragione sociale, l'indirizzo e la persona di riferimento. Riceverai una copia controfirmata da noi:",
  },
  sections: {
    parties: {
      title: "Parti",
      intro: "Il presente accordo è stipulato tra:",
      controllerLabel: "Titolare del trattamento (Cliente)",
      controllerValue:
        "Ragione sociale, indirizzo e persona di riferimento come indicati nella copia firmata.",
      processorLabel: "Responsabile del trattamento (Fornitore)",
      processorService: "Gestore di {{appName}}",
    },
    subject: {
      title: "Oggetto e durata",
      matter:
        "Il Fornitore gestisce per il Cliente la piattaforma di IA {{appName}} sulla base delle Condizioni di servizio (contratto principale). Nel farlo, il Fornitore tratta dati personali per conto del Cliente. Il presente accordo stabilisce gli obblighi di protezione dei dati di entrambe le parti per tale trattamento.",
      duration:
        "L'accordo si applica finché il Cliente usa la piattaforma sulla base del contratto principale. Termina con la cancellazione dell'account del Cliente. Gli obblighi relativi alla cancellazione e alla riservatezza restano in vigore anche dopo.",
    },
    scope: {
      title: "Natura, finalità, dati e interessati",
      purposeTitle: "Natura e finalità del trattamento",
      purpose: {
        storage:
          "Conservazione dell'account, delle chat, dei ricordi e dei file caricati e generati del Cliente sui server del Fornitore in Germania.",
        ai: "Inoltro del contenuto di ogni richiesta all'IA al fornitore del modello scelto dal Cliente e restituzione della risposta.",
        media:
          "Generazione, conservazione e fornitura di immagini, video, musica e voce, e trascrizione di registrazioni vocali.",
        search:
          "Esecuzione di ricerche web e caricamento di pagine web quando all'IA viene chiesto di fare una ricerca.",
        email:
          "Invio delle email necessarie alla piattaforma, per esempio codici di registrazione e ricevute.",
      },
      dataTitle: "Tipi di dati personali",
      data: {
        account:
          "Dati dell'account degli utenti del Cliente: nome, indirizzo email, impostazioni.",
        content:
          "Contenuti inseriti dal Cliente: messaggi, prompt, note, ricordi e gli eventuali dati personali in essi contenuti.",
        files: "File caricati e immagini, video e audio generati.",
        voice: "Registrazioni vocali inviate per la trascrizione.",
        usage:
          "Dati di utilizzo: consumo di crediti, marche temporali, log tecnici e indirizzi IP.",
        billing: "Dati di fatturazione: piano, pagamenti, fatture.",
      },
      specialCategories:
        "La piattaforma non è concepita per categorie particolari di dati personali (articolo 9 del GDPR). Se il Cliente inserisce tali dati, è responsabile di disporre di una base giuridica e di scegliere un fornitore di modelli adatto.",
      subjectsTitle: "Categorie di interessati",
      subjects: {
        users:
          "Gli utenti della piattaforma del Cliente, per esempio i dipendenti.",
        mentioned:
          "Le persone i cui dati il Cliente inserisce nella piattaforma, per esempio clienti, contatti o candidati.",
      },
    },
    instructions: {
      title: "Istruzioni",
      documented:
        "Il Fornitore tratta i dati soltanto su istruzione documentata del Cliente. Le istruzioni sono contenute nel contratto principale e nel presente accordo e vengono impartite dal Cliente tramite l'uso della piattaforma, per esempio scegliendo un modello, avviando una richiesta all'IA, condividendo una cartella o cancellando dati. Ulteriori istruzioni devono essere impartite in forma testuale.",
      unlawful:
        "Se il Fornitore ritiene che un'istruzione violi la normativa sulla protezione dei dati, ne informa senza ingiustificato ritardo il Cliente e può sospenderne l'esecuzione finché il Cliente non la conferma o la modifica.",
      noOwnUse:
        "Il Fornitore non usa i dati del Cliente per finalità proprie. In particolare, non li usa per addestrare o perfezionare (fine-tuning) modelli di IA e non li vende né li concede in licenza a terzi. Un trattamento al di fuori delle istruzioni avviene solo se lo impone il diritto dell'UE o tedesco; in tal caso il Fornitore ne informa preventivamente il Cliente, salvo che la legge lo vieti.",
    },
    confidentiality: {
      title: "Riservatezza",
      content:
        "Il Fornitore garantisce che ogni persona che ha accesso ai dati sia vincolata alla riservatezza, per contratto o per obbligo di legge. Tale obbligo permane anche dopo la cessazione della sua attività.",
    },
    security: {
      title: "Sicurezza del trattamento",
      intro:
        "Il Fornitore adotta le misure tecniche e organizzative richieste dall'articolo 32 del GDPR. Le misure in vigore al momento della firma sono elencate nell'allegato alla fine del presente accordo.",
      changes:
        "Il Fornitore può adeguare le misure al progresso tecnico, purché il livello di protezione non scenda al di sotto di quello descritto nell'allegato.",
    },
    subprocessors: {
      title: "Sub-responsabili",
      authorisation:
        "Il Cliente concede un'autorizzazione generale per i sub-responsabili elencati nell'informativa sulla privacy. L'elenco indica per ciascun sub-responsabile la finalità, i dati, il paese e un link alla sua informativa sulla privacy.",
      listLink: "Elenco aggiornato dei sub-responsabili",
      changes:
        "Il Fornitore informa il Cliente di ogni aggiunta o sostituzione prevista di un sub-responsabile aggiornando l'elenco e avvisando il Cliente via email con almeno 14 giorni di anticipo. Entro tale termine il Cliente può opporsi per un motivo rilevante attinente alla protezione dei dati. Se non si trova una soluzione, ciascuna parte può recedere dalla parte del servizio interessata.",
      obligations:
        "Il Fornitore ricorre solo a sub-responsabili che presentano garanzie sufficienti per la protezione dei dati e li vincola per contratto a obblighi di protezione dei dati. Molti fornitori di IA offrono solo le proprie condizioni standard; quando non è possibile un accordo individuale, si applicano le loro condizioni pubblicate e le loro condizioni sul trattamento dei dati. L'informativa sulla privacy indica per ciascun fornitore cosa dichiara pubblicamente sulla conservazione delle richieste e sul loro uso per l'addestramento.",
      choice:
        "I fornitori di modelli di IA ricevono dati solo quando il Cliente sceglie uno dei loro modelli. Il Cliente decide, con la scelta del modello, quali fornitori ricevono una richiesta.",
    },
    transfers: {
      title: "Trasferimenti verso paesi terzi",
      content:
        "La piattaforma e i suoi dati sono ospitati in Germania. Alcuni fornitori di IA, di ricerca e di pagamento hanno sede fuori dall'UE, principalmente negli USA. Un trasferimento verso di essi avviene solo quando il Cliente usa una funzione che si basa su di essi, nel caso dei modelli di IA solo quando il Cliente sceglie un modello di quel fornitore. Quando il fornitore le offre, il trasferimento si basa sulle clausole contrattuali standard della Commissione europea. Alcuni fornitori di IA non offrono garanzie di questo tipo; l'informativa sulla privacy li indica, insieme al paese di ciascun fornitore, così il Cliente può evitare i loro modelli.",
    },
    assistance: {
      title: "Assistenza al Cliente",
      rights:
        "Il Fornitore assiste il Cliente nel rispondere alle richieste degli interessati. Per la maggior parte avviene in autonomia: gli utenti possono esportare i propri dati e cancellare il proprio account nelle impostazioni. Per tutto il resto il Fornitore presta assistenza su richiesta.",
      breach:
        "Il Fornitore informa il Cliente senza ingiustificato ritardo dopo essere venuto a conoscenza di una violazione dei dati personali che riguarda i dati del Cliente e fornisce le informazioni di cui il Cliente ha bisogno per adempiere ai propri obblighi di notifica.",
      dpia: "Su richiesta, il Fornitore assiste il Cliente nelle valutazioni d'impatto sulla protezione dei dati e nelle consultazioni con le autorità di controllo, nella misura in cui riguardano il trattamento oggetto del presente accordo.",
    },
    deletion: {
      title: "Cancellazione e restituzione dei dati",
      export:
        "Il Cliente può esportare in qualsiasi momento dalle impostazioni i dati del proprio account, le chat e i ricordi come file JSON, insieme ai link per scaricare i file caricati e generati.",
      erase:
        "Con la cancellazione dell'account, il Fornitore cancella immediatamente dal sistema in uso i dati dell'account, le chat e i ricordi del Cliente. I file caricati e generati vengono cancellati automaticamente entro un'ora. Le copie di backup vengono sovrascritte a rotazione e spariscono al più tardi dopo 35 giorni.",
      retained:
        "I dati che il Fornitore deve conservare per legge, per esempio fatture e registrazioni dei pagamenti ai sensi della normativa fiscale e commerciale tedesca (8 anni), vengono conservati per il periodo previsto dalla legge senza collegamento all'account e poi cancellati.",
    },
    audits: {
      title: "Prove e verifiche",
      content:
        "Il Fornitore mette a disposizione del Cliente le informazioni necessarie per dimostrare il rispetto del presente accordo. Attualmente il Fornitore non dispone di certificazioni proprie, come la ISO 27001. Il Cliente può effettuare una verifica, o farla effettuare da un revisore vincolato alla riservatezza, con un congruo preavviso, durante il normale orario lavorativo e senza disturbare l'operatività. Il Cliente sostiene i propri costi.",
    },
    final: {
      title: "Responsabilità e disposizioni finali",
      liability: "La responsabilità è disciplinata dall'articolo 82 del GDPR.",
      precedence:
        "In caso di contrasto tra il presente accordo e il contratto principale in materia di protezione dei dati, prevale il presente accordo. Le modifiche richiedono la forma testuale.",
      law: "Il presente accordo è regolato dal diritto tedesco. Se una disposizione dovesse risultare invalida, il resto dell'accordo resta valido.",
    },
    toms: {
      title: "Allegato: misure tecniche e organizzative",
      intro: "Misure in vigore al 30 novembre 2026:",
      items: {
        location:
          "Ubicazione: tutti i dati della piattaforma sono conservati su server virtuali presi in affitto da Hostinger in data center in Germania. Il controllo dell'accesso fisico è garantito dal gestore del data center.",
        serverAccess:
          "Accesso ai server: accesso amministrativo solo con chiavi SSH, accesso con password bloccato salvo da un unico indirizzo fisso, blocco automatico dopo ripetuti tentativi di accesso falliti.",
        network:
          "Rete: un firewall sull'host espone solo le porte web e SSH. Database, archivio file e cache non sono raggiungibili da internet.",
        transport:
          "Cifratura in transito: tutte le connessioni alla piattaforma usano HTTPS (TLS). Le connessioni tra i nostri sistemi sono cifrate.",
        passwords: "Le password sono conservate solo come hash Argon2id.",
        appAccess:
          "Controllo degli accessi nell'app: autorizzazioni basate sui ruoli; le cartelle private sono visibili solo al proprietario; le funzioni di amministrazione sono riservate al gestore.",
        separation:
          "Separazione: ogni record è legato al proprio account e l'accesso viene verificato a ogni richiesta.",
        minimisation:
          "Minimizzazione dei dati: i fornitori di IA e di ricerca ricevono il contenuto della richiesta, ma non l'indirizzo email né l'ID dell'account dell'utente.",
        availability:
          "Disponibilità: il database e l'archivio file vengono copiati in continuo, così la piattaforma continua a funzionare se un componente si guasta.",
        backups:
          "Backup: un backup giornaliero è conservato su hardware controllato dal gestore in Germania, con 7 versioni giornaliere e 4 settimanali.",
        certificates:
          "Certificazioni: il Fornitore non dispone di certificazioni proprie. Le certificazioni del fornitore di hosting sono indicate sul suo sito web.",
      },
    },
    signatures: {
      title: "Firme",
      intro: "Firmato da entrambe le parti:",
      place: "Luogo, data: ____________________",
      name: "Nome: ____________________",
      signature: "Firma: ____________________",
    },
  },
};
