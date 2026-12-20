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
    "Account gratuito: {{freeCreditsSignedIn}} crediti al mese, {{freeCreditsMax}} con la newsletter.",
  bonusGuestLink: "Registrati gratis",
  bonusAccount:
    "Conferma la tua email: +{{bonusCredits}} crediti gratis, {{freeCreditsMax}} al mese in totale.",
  emailPlaceholder: "tu@esempio.it",
  invalidEmail: "Inserisci un indirizzo email valido.",
  subscribe: "Iscriviti",
  alreadyIn: "Sei già in lista. Controlla la tua casella di posta.",
  success: "Ci siamo quasi. Controlla la tua casella di posta per confermare.",
  error: "Operazione non riuscita. Riprova.",
  privacy: "Disiscrizione in un clic, in qualsiasi momento.",
  loggedInHint: "La invieremo all'email del tuo account.",
  pending: {
    title: "Controlla la posta per confermare",
    bodyWithEmail: "Abbiamo inviato il link di conferma a {{email}}.",
    body: "Il link di conferma è nella tua casella di posta.",
    bonus: "Un clic attiva +{{bonusCredits}} crediti gratis al mese.",
    resend: "Invia di nuovo l'email",
    resending: "Invio in corso…",
    resent: "Inviata. Controlla anche lo spam se non la vedi.",
  },
  subscribedNotice: {
    title: "Sei iscritto.",
    bonus:
      "+{{bonusCredits}} crediti gratis al mese sono già attivi sul tuo account.",
    body: "Nuovi modelli e novità di prodotto arrivano direttamente nella tua casella di posta.",
    manage: "Gestisci o annulla l'iscrizione",
  },
};
