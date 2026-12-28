import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Configura {{appName}}",
    description: "Prima configurazione della tua istanza self-hosted.",
  },
  stepOf: "Passo {{current}} di {{total}}",
  back: "Indietro",
  continue: "Avanti",
  getKey: "Ottieni una chiave",
  restart: {
    title: "Applico le tue impostazioni",
    reload: "Ricarica la pagina",
  },
  welcome: {
    title: "La tua istanza è attiva.",
    body: "Proteggila con il tuo accesso admin, collega un'IA e inizi a chattare. Bastano due minuti.",
    inProgress:
      "La configurazione di questa istanza è già iniziata. Accedi come admin per completarla.",
    failed:
      "L'accesso admin predefinito non ha funzionato. Se l'hai già cambiato, accedi con il tuo.",
    start: "Avvia la configurazione",
    starting: "Avvio in corso",
    signIn: "Accedi come admin",
  },
  readOnly: {
    title: "Qui le impostazioni sono di sola lettura",
    body: "Questa istanza prende le impostazioni dall'ambiente di deploy, quindi questa pagina non può salvarle. Impostale dove fai il deploy, poi riavvia.",
  },
  admin: {
    confirm: "Ripeti la password",
    save: "Salva e continua",
    errors: {
      email: "Inserisci un indirizzo email valido.",
      passwordShort: "Usa almeno 8 caratteri.",
      passwordDefault: "Scegli una password tua, non quella predefinita.",
      mismatch: "Le password non coincidono.",
    },
  },
  extras: {
    skipFinish: "Salta e completa",
    finish: "Completa la configurazione",
    errors: {
      s3Incomplete:
        "Lo storage S3 richiede endpoint, regione, bucket ed entrambe le chiavi.",
    },
  },
  done: {
    title: "Tutto pronto.",
    body: "La tua istanza è configurata ed è tua.",
    admin: "Accesso admin: {{email}}",
    aiUnbottled: "IA: il tuo account unbottled.ai",
    aiKeys: "IA: le tue chiavi dei provider",
    aiClaude: "IA: Claude Code su questo computer",
    aiNone:
      "Nessuna IA collegata per ora. Per chattare serve un provider. Puoi aggiungerlo quando vuoi nelle impostazioni admin.",
    start: "Inizia a chattare",
    later: "Puoi cambiare tutto più avanti nelle impostazioni admin.",
  },
};
