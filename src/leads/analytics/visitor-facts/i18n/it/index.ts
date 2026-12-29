import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Aggiorna i dati dei visitatori",
  description:
    "Tiene aggiornati i numeri del report di acquisizione, così si apre subito",
  tag: "Visitatori",
  rebuild: "Ricalcola tutto",
  rebuildHint: "Ripassa tutti i visitatori, non solo quelli nuovi o cambiati",
  written: "Visitatori aggiornati",
  removed: "Visitatori rimossi",
  done: "I dati dei visitatori sono aggiornati",
  errors: {
    title: "Aggiornamento interrotto",
    admin: "Accedi come admin per eseguirlo",
    input: "Controlla il valore del ricalcolo completo",
    server:
      "Impossibile leggere i visitatori. Il report mostra ancora i numeri giusti, solo più lentamente.",
  },
};
