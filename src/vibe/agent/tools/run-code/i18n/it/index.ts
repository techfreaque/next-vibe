import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Esegui Python",
    titleShort: "Python",
    description:
      "Trasforma i tuoi dati in fogli di calcolo, documenti, PDF o grafici, e ordinali o ripuliscili con Python.",
    aiDescription:
      "Esegue Python 3 in una sandbox sui file Cortex dell'utente. Serve a creare o convertire file (Excel .xlsx, Word .docx, PDF, CSV, JSON, grafici in PNG) e a pulire, filtrare, unire, ordinare o riassumere dati. Pronti da importare: pandas, numpy, scipy, openpyxl, xlsxwriter, python-docx (import docx), pypdf, matplotlib, lxml, pillow, cryptography, pycryptodome (import Crypto), reportlab (PDF). Niente shell, sottoprocessi o thread. Niente ffmpeg: qui non si elaborano audio e video. Non ci sono font di sistema: in Pillow usa ImageFont.load_default(size=24) e in reportlab registra matplotlib.get_data_path()/fonts/ttf/DejaVuSans.ttf per le lettere polacche, slovacche, greche o cirilliche. Niente rete e niente pip: scarica prima i dati con fetch-url (saveTo), poi leggili qui. File: il Cortex compare ai suoi percorsi abituali. Ogni file di testo sotto /documents e /memories è presente. I file archiviati (xlsx, pdf...) e i percorsi /uploads/... e /gens/... vengono caricati quando il codice li cita come stringa letterale o quando li elenchi in files (una cartella porta con sé i suoi file). Salva i risultati sotto /documents/ (ad es. /documents/exports/report.xlsx): i file nuovi o modificati lì vengono salvati nel Cortex e restituiti con un link per il download. Tutto ciò che viene scritto altrove (cartella di lavoro /work, /tmp) va perso. Crea prima una nuova cartella: os.makedirs(\"/documents/exports\", exist_ok=True). Nelle chat pubbliche e in incognito, e con la memoria disattivata, il Cortex è disattivato: passa i tuoi URL di file in files (compaiono sotto /inputs/) e scrivi i risultati in /outputs/. Ogni chiamata usa un interprete nuovo (nessuno stato tra le chiamate). Le chiamate vengono eseguite una dopo l'altra, anche se le invii insieme: riunisci in un solo script i passaggi che non richiedono di vedere un risultato precedente. Limiti per esecuzione: 120 secondi di CPU, 1,5 GB di memoria, 5 minuti, 50 file di output da massimo 50 MB ciascuno. Attese e sleep contano nei 5 minuti. Un'esecuzione fermata non salva file e restituisce solo la fine di ciò che ha stampato: dividi il lavoro che può superare un limite in più chiamate che salvano ciascuna un risultato intermedio in /documents/. stdout e stderr vengono restituiti (un output lungo viene tagliato al centro; per leggere il testo di un file usa cortex-read, che lo restituisce a pagine), un errore Python torna come error con il traceback. Link di download: mostra sempre ogni link come link markdown [nome file](url), mai tra backtick o in un blocco di codice. Il link funziona nel browser con la sessione dell'utente (cookie), con un clic o in una nuova scheda; non è pensato per strumenti fetch o altre sessioni.",
    dynamicTitle: "Python: {{path}}",
    status: {
      loading: "In esecuzione...",
      done: "Fatto",
    },
    tags: {
      code: "Codice",
      files: "File",
    },
    fields: {
      code: {
        label: "Codice Python",
        description:
          "Sorgente Python 3. Leggi e scrivi i file Cortex ai loro percorsi, salva i risultati sotto /documents/. Se uno strumento restituisce l’ID di un’attività, attendi il risultato con await-task. Evita sleep e i cicli di controllo nel codice Python.",
        placeholder:
          'import pandas as pd\ndf = pd.read_csv("/documents/data.csv")\ndf.to_excel("/documents/data.xlsx", index=False)',
      },
      files: {
        label: "File aggiuntivi",
        description:
          "Percorsi Cortex (file o cartelle) o tuoi URL di file da caricare. I percorsi citati nel codice si caricano anche senza.",
        placeholder: "/uploads/documents/.../sales-xlsx.md",
      },
    },
    submitButton: {
      label: "Esegui",
      loadingText: "In esecuzione...",
    },
    response: {
      ok: { text: "Terminato senza errori" },
      stdout: { content: "Output" },
      stderr: { content: "Errori e avvisi" },
      error: { content: "Errore Python" },
      outputFiles: {
        path: { content: "File" },
        size: { text: "Dimensione" },
        mimeType: { content: "Tipo" },
        created: { text: "Nuovo" },
        downloadUrl: { content: "Scarica" },
      },
      notes: { content: "Note" },
      cpuSeconds: { text: "Secondi di CPU" },
      wallMs: { text: "Durata (ms)" },
      queuePosition: { text: "Posizione in coda" },
    },
    notes: {
      loaded: "Caricato {{path}}",
      loadedAs: "Caricato {{source}} come {{path}}",
      inputNotFound:
        "{{source}} non esiste o non è tuo. Controlla il percorso con cortex-list.",
      existsNotLoaded:
        "{{path}} esiste ma non è stato caricato. Indicalo in files ed esegui di nuovo il codice.",
      moreFilesNotLoaded:
        "Altri {{count}} file che potrebbero servire al codice non sono stati caricati: il massimo per esecuzione è {{limit}}. Indica in files quelli che ti servono.",
      inputNotAllowed: "{{source}} non si può aprire in Python.",
      inputTooLarge:
        "{{source}} non è stato caricato: ogni esecuzione accetta al massimo {{limit}} MB di file di input. I file indicati in files vengono caricati per primi: riesegui solo con quelli necessari, in più esecuzioni se sono ancora troppi.",
      inputWithoutCortex:
        "{{source}} non è stato caricato: questa chat non ha il Cortex. Passa invece un tuo URL di file.",
      saveFailed: "{{path}} non è stato salvato: {{reason}}",
      outputSkipped: "{{path}} non è stato salvato (limite: {{limit}}).",
      discarded:
        "Non salvato (scritto fuori da /documents e /memories): {{paths}}. Scrivi i file da conservare sotto /documents/.",
      discardedWithoutCortex:
        "Non salvato (scritto fuori da /outputs): {{paths}}. Scrivi i file da conservare sotto /outputs/.",
      gap: {
        process:
          "La sandbox non può avviare altri programmi, neanche riprovando. Fai questo passaggio in Python.",
        mediaProcess:
          "La sandbox non ha ffmpeg e non può avviare altri programmi, neanche riprovando. Per audio o video usa gli strumenti multimediali: {{tools}}.",
        thread:
          "La sandbox non può avviare thread, neanche riprovando. Esegui il lavoro un passo alla volta.",
        font: "La sandbox non ha font di sistema. In Pillow usa ImageFont.load_default(size=24).",
        module:
          "Questo modulo non è nella sandbox e qui pip non funziona. Usa un pacchetto citato nella descrizione dello strumento o metti il tuo codice nello script.",
        pdfModule:
          "Per i PDF la sandbox ha solo pypdf e reportlab, e qui pip non funziona. Leggi, dividi o unisci i PDF con pypdf e creane di nuovi con reportlab. La sandbox non può trasformare le pagine PDF in immagini.",
        network:
          "La sandbox non ha rete, neanche riprovando. Scarica prima i dati con fetch-url e saveTo, poi leggi qui il file salvato.",
        networkWithoutCortex:
          "La sandbox non ha rete, neanche riprovando. Scarica prima i dati con fetch-url e saveTo, metti in files il link ottenuto e leggi il file in /inputs/.",
        networkAddress: "Usa fetch-url per questo indirizzo: {{address}}",
      },
    },
    widget: {
      code: "Codice",
      output: "Output",
      noOutput: "Nessun output",
      files: "File",
      download: "Scarica",
      failed: "Errore Python",
      stats: "{{cpu}} s di CPU, {{ms}} ms",
      queued:
        "In coda: posizione {{position}}. Parte appena la sandbox si libera.",
    },
    errors: {
      validation: {
        title: "Controlla i dati",
        description: "Inserisci codice Python (fino a 100.000 caratteri)",
      },
      network: {
        title: "Offline",
        description: "Impossibile raggiungere il server",
      },
      unauthorized: {
        title: "Accesso non effettuato",
        description:
          "Crea un account gratuito per eseguire codice sui tuoi file",
      },
      forbidden: {
        title: "Non consentito",
        description: "Qui non puoi eseguire codice",
      },
      notFound: {
        title: "Non trovato",
        description: "Un file indicato non esiste",
      },
      server: {
        title: "Errore del server",
        description: "La sandbox ha avuto un problema. Riprova.",
      },
      unknown: { title: "Errore", description: "Qualcosa è andato storto" },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Prima salva o annulla",
      },
      conflict: {
        title: "Conflitto",
        description: "Un file è cambiato mentre il codice girava",
      },
      inputsFailed: "Non è stato possibile caricare i tuoi file. Riprova.",
      printedBeforeStop:
        "Le ultime righe stampate dallo script prima dello stop:\n{{output}}",
      nothingPrinted:
        "Prima dello stop lo script non aveva stampato nulla. Nei cicli lunghi stampa l'avanzamento con print: al prossimo stop vedrai fin dove è arrivato.",
      limitsLine:
        "Limiti per esecuzione: {{cpuSeconds}} secondi di CPU, {{memoryMb}} MB di memoria, {{wallSeconds}} secondi in totale (attese e sleep contano), nessuna rete. Ogni chiamata avvia un interprete nuovo: dividi il lavoro lungo in più chiamate che salvano il risultato intermedio in /documents/ e leggono quello precedente.",
      cpuLimit:
        "Fermato: questa esecuzione ha usato {{used}} secondi di CPU e ogni esecuzione può usarne {{seconds}}. Qui Python gira in WebAssembly, circa alla metà della velocità di un computer normale. Sostituisci i cicli Python su byte o righe con operazioni su array di numpy o pandas, oppure elabora meno dati per esecuzione. {{limits}}",
      memoryLimit:
        "Fermato: questa esecuzione ha usato {{used}} MB di memoria e ogni esecuzione può usarne {{megabytes}}. Leggi solo le colonne che ti servono o dividi i dati in parti. {{limits}}",
      wallLimit:
        "Fermato dopo {{seconds}} secondi. Il codice è rimasto in attesa o ha impiegato troppo. {{limits}}",
      outputLimit:
        "L'esecuzione ha prodotto più output di quanto la sandbox possa restituire. Scrivi meno file o file più piccoli.",
      crashed:
        "La sandbox Python si è fermata all'improvviso. Riprova; se succede di nuovo, semplifica il codice.",
      cancelled: "Interrotto: chi ha avviato l'esecuzione l'ha annullata.",
      unavailable:
        "La sandbox Python non è disponibile su questo server in questo momento. Riprova tra un minuto.",
    },
    success: {
      title: "Codice eseguito",
      description: "Output e file sono qui sotto",
    },
  },
};
