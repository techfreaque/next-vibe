import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  localCheckout: {
    waiting: "Čakáme na platbu",
    description:
      "Dokončite platbu na karte Whop. Výsledok sa tu zobrazí automaticky.",
    open: "Otvoriť platbu cez Whop",
    failed: "Platba zamietnutá",
    closed: "Táto objednávka je uzavretá",
  },
  errors: {
    notConfigured: "Platby kartou cez Whop ešte nie sú nastavené.",
    productNotFound: "Tento produkt sa teraz nedá kúpiť kartou.",
    userNotFound: "Účet sa nenašiel.",
    checkoutFailed: "Platbu kartou sa nepodarilo otvoriť: {{error}}",
    webhookInvalidSignature: "Podpis webhooku Whop je neplatný.",
    webhookInvalidPayload: "Webhook Whop sa nepodarilo prečítať: {{error}}",
    membershipFailed: "Členstvo Whop sa nepodarilo načítať: {{error}}",
    cancelFailed:
      "Plán sa teraz nepodarilo zrušiť, preto sa stále obnovuje. Skús to o minútu znova alebo nám napíš a zrušíme ho my.",
    catalogFailed: "Katalóg Whop sa nepodarilo zosynchronizovať: {{error}}",
  },
};
