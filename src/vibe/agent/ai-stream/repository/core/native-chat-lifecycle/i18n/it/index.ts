import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  steerUnknown:
    "L’agente locale potrebbe aver ricevuto il messaggio. Controlla la chat prima di inviarlo di nuovo.",
  steerUnavailable:
    "L’agente locale non può ricevere il messaggio in questo momento. Attendi che finisca di rispondere.",
  steerConflict: "Questo ID è già associato a un altro messaggio.",
  cancelUnknown:
    "L’agente locale potrebbe aver ricevuto la richiesta di interruzione. Controlla la chat prima di riprovare.",
  cancelUnavailable:
    "Non è stato possibile contattare l’agente locale per interrompere la risposta.",
  lost: "La connessione con l’agente locale si è interrotta. Il testo già generato è stato salvato.",
};
