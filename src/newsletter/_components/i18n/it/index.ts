import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  parentalConsent:
    "Se hai meno di 16 anni, per iscriverti alla newsletter serve il consenso di un genitore o di chi esercita la responsabilità genitoriale.",
  heading: "Iscriviti alla newsletter",
  subheadingPublic:
    "Nuovi modelli senza censura e novità di prodotto, zero spam.",
  subheadingLoggedIn:
    "Nuovi modelli senza censura e novità di prodotto, zero spam.",
  bonusGuest:
    "Fino a {{freeCreditsSignedIn}} crediti gratuiti al mese con un account, o fino a {{freeCreditsMax}} con il bonus della newsletter.",
  bonusGuestLink: "Registrati gratis",
  bonusAccount:
    "Gli account idonei possono ricevere {{bonusCredits}} crediti gratuiti in più al mese con un’iscrizione confermata, fino a {{freeCreditsMax}} in totale.",
  emailPlaceholder: "tu@esempio.it",
  invalidEmail: "Inserisci un indirizzo email valido.",
  subscribe: "Iscriviti",
  success: "Ci siamo quasi. Controlla la tua casella di posta per confermare.",
  error: "Operazione non riuscita. Riprova.",
  privacy: "Disiscrizione in un clic, in qualsiasi momento.",
  loggedInHint: "La invieremo all'email del tuo account.",
  pending: {
    title: "Controlla la posta per confermare",
    bodyWithEmail: "Abbiamo inviato il link di conferma a {{email}}.",
    body: "Il link di conferma è nella tua casella di posta.",
    bonus:
      "Gli account idonei possono ricevere {{bonusCredits}} crediti gratuiti in più al mese",
    resend: "Invia di nuovo l'email",
    resending: "Invio in corso…",
    resent: "Inviata. Controlla anche lo spam se non la vedi.",
  },
  subscribedNotice: {
    title: "Sei iscritto.",
    body: "Nuovi modelli e novità di prodotto arrivano direttamente nella tua casella di posta.",
    manage: "Gestisci o annulla l'iscrizione",
  },
};
