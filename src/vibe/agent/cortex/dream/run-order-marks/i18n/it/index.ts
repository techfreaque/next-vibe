import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Correggi i contrassegni dei messaggi",
  description:
    "La memoria salta i messaggi scritti da un'esecuzione automatica. Qui si toglie il contrassegno dai messaggi scritti da una persona, per un periodo in cui è stato messo per errore.",
  failed: "Impossibile controllare i contrassegni.",
  complete: "Contrassegni controllati.",
  dryRun: "Conta soltanto",
  dryRunHelp: "Conta e non modifica nulla.",
  from: "Da",
  fromHelp: "Inizio del periodo, per esempio 2026-01-01T00:00:00Z.",
  to: "A",
  toHelp:
    "Fine del periodo. Scegli il momento da cui i contrassegni erano di nuovo giusti.",
  marked: "Messaggi contrassegnati",
  typed: "Scritti da una persona",
  people: "Persone",
  byRun: "Scritti da un'esecuzione, il contrassegno resta",
  unclear: "Non chiari, il contrassegno resta",
  cleared: "Contrassegni tolti",
};
