import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Pripojenie banky",
  description:
    "Iba na čítanie. Vyberte banku, potvrďte účet v hlavnej knihe a schváľte prístup v banke. Import sa spustí po návrate.",
  company: "Spoločnosť",
  ledgerAccount: "Bankový účet v hlavnej knihe",
  bankCountry: "Krajina banky",
  bankName: "Názov banky",
  psu: "Typ prihlásenia do banky",
  personal: "Osobný bankový účet",
  business: "Firemné",
  start: "Spustiť autorizáciu banky",
  ready: "Autorizácia je pripravená",
  continueDescription:
    "Pred pokračovaním skontrolujte vybranú banku a účet hlavnej knihy.",
  starting: "Spúšťa sa autorizácia…",
  authorize: "Pokračovať do banky",
  unavailable:
    "Autorizáciu banky sa nepodarilo spustiť. Skúste to znova o chvíľu.",
  bankUnavailable:
    "Táto banka nie je dostupná pre zvolenú krajinu alebo typ prihlásenia. Vráťte sa a skontrolujte svoj výber.",
  invalidAuthorizationResponse:
    "Enable Banking neposkytol platný odkaz na autorizáciu. Skúste to znova alebo kontaktujte správcu.",
  redirectNotRegistered:
    "Adresa na presmerovanie nie je zaregistrovaná v Enable Banking. Požiadajte správcu, aby ju pridal v ovládacom paneli.",
  applicationAccessDenied:
    "Enable Banking zamietol aplikácii prístup. Požiadajte správcu, aby v ovládacom paneli skontroloval aktiváciu a oprávnenia aplikácie.",
  noLinkedAccounts:
    "Enable Banking vyžaduje prepojený účet. Prepojte svoj bankový účet s aplikáciou v ovládacom paneli a skúste to znova.",
  authorizationRequestRejected:
    "Enable Banking zamietol žiadosť o autorizáciu. Požiadajte správcu, aby si v ovládacom paneli pozrel podrobnosti žiadosti.",
  forbidden: "K tejto spoločnosti a bankovému účtu nemáte prístup.",
  invalidAccount: "Súhlas banky nie je dostupný alebo už vypršal.",
  expiryTitle: "Platnosť súhlasu banky čoskoro vyprší",
  bankStep: "1 zo 4 · Vyberte banku",
  ledgerStep: "2 zo 4 · Vyberte účtovný účet",
  authorizeStep: "3 zo 4 · Povoľte prístup na čítanie",
  next: "Vybrať účtovný účet",
  back: "Späť na výber banky",
  createAccount: "Vytvoriť nový bankový účet v hlavnej knihe",
  noLedger:
    "Táto firma ešte nemá bankový účet v hlavnej knihe. Jeden sme vám pripravili.",
  search: "Vyhľadajte banku",
  noBanks:
    "Žiadna banka nevyhovuje výberu. Skúste iný názov, krajinu alebo typ účtu.",
  loading: "Načítava sa zoznam bánk…",
  unconfigured:
    "Požiadajte správcu servera, aby nastavil identifikátor aplikácie Enable Banking a podpisový kľúč.",
  directoryUnavailable:
    "Zoznam bánk momentálne nie je dostupný. Skúste ho načítať znova.",
  retry: "Skúsiť znova",
  newLedgerName: "Banka {{bank}}",
  ledgerHint:
    "Každý pohyb z tejto banky sa zaúčtuje na tento účet v hlavnej knihe.",
  ledgerSuggested: "Navrhnuté, lebo názov sedí s vašou bankou.",
  ledgerCode: "Číslo účtu",
  ledgerName: "Názov účtu",
  creatingLedger: "Vytvára sa…",
  createLedgerAction: "Vytvoriť a použiť",
  cancel: "Zrušiť",
  authorizeHint:
    "Banka sa otvorí v tejto karte. Po schválení prístupu na čítanie sa vrátite sem a import sa spustí sám.",
  accountNumber: "Účet {{ordinal}}",
  accountTypes: {
    current: "Bežný účet",
    savings: "Sporiaci účet",
    card: "Kartový účet",
    loan: "Úverový účet",
  },
};
