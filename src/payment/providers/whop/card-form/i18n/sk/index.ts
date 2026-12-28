import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Dokončiť platbu",
  back: "Späť na plány",
  loading: "Načítavame platobný formulár",
  failed: "Platobný formulár sa nenačítal.",
  openHosted: "Zaplatiť na stránke Whop",
  pay: "Zaplatiť {{price}}",
  paying: "Prebieha platba…",
  perMonth: "{{price}} mesačne, obnovuje sa, kým to nezrušíte",
  perYear: "{{price}} ročne, obnovuje sa, kým to nezrušíte",
  once: "{{price}} jednorazovo",
  declined: "Platba neprešla. Skontrolujte údaje alebo skúste inú kartu.",
  endpointTitle: "Platba kartou",
  description: "Zaplatí otvorenú objednávku údajmi z platobného formulára",
  closed: "Táto objednávka je uzavretá. Vyberte si plán znova.",
  signIn: "Na zaplatenie sa prihláste.",
  notStarted:
    "Platbu sa nepodarilo spustiť. Nič sme vám nestrhli. Skúste to znova.",
  paid: "Zaplatené",
};
