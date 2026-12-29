import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/it";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  title: "Costi fornitori a nostro carico",
  titleShort: "A nostro carico",
  description:
    "Quanto i fornitori hanno fatturato per tentativi di generazione non addebitati a nessun utente, per giorno UTC e fornitore.",
  tag: "Finanza",
  fields: {
    days: {
      label: "Giorni",
      description: "Giorni UTC mostrati, oggi incluso (da 1 a 90)",
    },
  },
  response: {
    windowFrom: "Dal (UTC)",
    windowTo: "Al (UTC)",
    totalAbsorbedUsd: "A nostro carico",
    totalAttempts: "Tentativi non addebitati",
    sharePct: "Quota non pagata dei costi di utilizzo",
    unsettledAttempts: "In attesa del controllo sul registro",
    days: "Per giorno e fornitore",
    waived: "Nessuna risposta, nessun addebito",
    models: "Modelli coinvolti",
  },
  widget: {
    range: "{{days}} giorni",
    loading: "Caricamento dei costi a nostro carico",
    window: "Dal {{from}} al {{to}} (UTC)",
    shareHint:
      "Quota dei tentativi non pagati sul loro costo più l’utilizzo coperto dal registro dei crediti. Gli importi scoperti e gli addebiti annullati si contano a parte.",
    unsettledHint:
      "Il task di regolazione li controlla circa 2 ore dopo la fine",
    waivedTotal: "{{amount}} · Richieste: {{charges}}",
    waiver: {
      nothingDelivered: "Vuota, non riuscita o scaduta",
      providerRefusal: "Rifiutata dal fornitore",
    },
    columns: {
      reason: "Motivo",
      charges: "Richieste",
      day: "Giorno (UTC)",
      provider: "Fornitore",
      model: "Modello",
      absorbed: "A nostro carico",
      attempts: "Tentativi",
      share: "Quota",
    },
    compactWaived: "{{provider}} · {{model}} · Richieste: {{charges}}",
    compactDay: "{{day}} · {{provider}}",
    compactAttempts: "Tentativi: {{attempts}} · quota: {{share}}",
    empty: {
      title: "Nessun costo a nostro carico nel periodo",
      message:
        "Ogni tentativo controllato è finito nel registro di un utente, oppure non ne è ancora stato registrato nessuno.",
    },
    scope:
      "A nostro carico: il fornitore ha fatturato il tentativo, ma nessuna voce del registro lo ha addebitato. Vale per interruzioni prima del primo chunk, reinvii del guard, job media falliti ed embedding non addebitati. Importi in USD del fornitore, prima del nostro ricarico. Gli avvisi finanziari e il controllo margine li contano accanto al registro.",
  },
  success: {
    title: "Costi a nostro carico caricati",
    description:
      "Tentativi dei fornitori non addebitati per giorno e fornitore",
  },
  errors: {
    validation: {
      title: "Controlla il periodo",
      description: "Scegli da 1 a 90 giorni.",
    },
    forbidden: {
      title: "Serve l'accesso admin",
      description: "Solo gli admin vedono i costi dei fornitori.",
    },
    server: {
      title: "Impossibile caricare i costi fornitori a nostro carico",
      description: "Ricarica il report.",
    },
  },
  figures: {
    absorbed: "Costi dei fornitori che nessuno ha pagato",
    share: "Quota dei costi dei fornitori che nessuno ha pagato",
    overTime: "Costi dei fornitori non pagati nel tempo",
    byModel: "Costi dei fornitori non pagati per modello",
  },
};
