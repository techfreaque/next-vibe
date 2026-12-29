import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Completa il pagamento",
  back: "Torna ai piani",
  loading: "Caricamento del modulo di pagamento",
  failed: "Il modulo di pagamento non si è caricato.",
  openHosted: "Paga sulla pagina di Whop",
  pay: "Paga {{price}}",
  paying: "Pagamento in corso…",
  perMonth: "{{price}} al mese, si rinnova finché non disdici",
  perYear: "{{price}} all’anno, si rinnova finché non disdici",
  once: "{{price}} una tantum",
  declined:
    "Il pagamento non è andato a buon fine. Controlla i dati o prova un’altra carta.",
  endpointTitle: "Pagamento con carta",
  description: "Paga un ordine aperto con i dati del modulo di pagamento",
  closed: "Questo ordine è chiuso. Scegli di nuovo il tuo piano.",
  signIn: "Accedi per pagare.",
  notStarted:
    "Non è stato possibile avviare il pagamento. Non ti è stato addebitato nulla. Riprova.",
  paid: "Pagato",
};
