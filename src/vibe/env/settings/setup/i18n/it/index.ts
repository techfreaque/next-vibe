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
    inProgress:
      "La configurazione di questa istanza è già iniziata. Accedi come admin per completarla.",
    start: "Avvia la configurazione",
    signIn: "Accedi come admin",
  },
  readOnly: {
    title: "Qui le impostazioni sono di sola lettura",
    body: "Questa istanza prende le impostazioni dall'ambiente di deploy, quindi questa pagina non può salvarle. Impostale dove fai il deploy, poi riavvia.",
  },
  admin: {
    title: "Crea l'amministratore",
    shippedPassword:
      "Questa installazione usava ancora la password di fabbrica. Chiunque può trovarla, quindi non vale più. Scegline una tua e vai avanti. I tuoi dati restano.",
    body: "Questo account gestisce tutta l'installazione. Scegli la tua email e una password tua.",
    code: "Codice monouso",
    codeHint:
      "È nel log del server, insieme al link a questa pagina. Cambia a ogni avvio.",
    email: "Email",
    password: "Password",
    confirm: "Ripeti la password",
    save: "Salva e continua",
    saving: "Creazione dell'account",
    created: "Amministratore creato",
    log: "Questa installazione non è ancora di nessuno. Codice monouso: {{code}} Crea l'amministratore qui: {{url}}",
    errors: {
      code: "Il codice è sbagliato. Copialo dal log del server.",
      newCode: "Troppi tentativi. Ora nel log del server c'è un codice nuovo.",
      emailTaken: "Questa email è già di un altro account. Usane un'altra.",
      closed: "Questa installazione ha già un amministratore. Accedi.",
      failed: "L'account non è stato creato. Il motivo è nel log del server.",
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
