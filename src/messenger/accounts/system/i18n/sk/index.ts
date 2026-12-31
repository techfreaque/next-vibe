import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Odchádzajúca pošta",
  description:
    "Z tejto adresy aplikácia posiela nové heslá, faktúry a oznámenia. Údaje nájdete v nastaveniach svojej schránky.",
  tag: "pošta",
  submit: "Poslať skúšobný e-mail a uložiť",
  sending: "Posiela sa skúšobný e-mail",
  ready: "E-maily odchádzajú z {{sender}} cez {{server}}.",
  none: "Zatiaľ žiadny e-mailový účet. Dovtedy nikto nedostane e-mailom nové heslo ani faktúru.",
  sent: "Skúšobný e-mail odišiel na {{email}} a účet je uložený. Pozrite si doručenú poštu aj spam.",
  captured:
    "Toto je vývojový server: všetky ostatné e-maily zostávajú v .tmp/mail-sink a neposielajú sa.",
  unavailable: "Teraz to nie je dostupné.",
  fields: {
    sender: {
      label: "Adresa odosielateľa",
      hint: "Túto adresu uvidí príjemca.",
    },
    senderName: {
      label: "Meno odosielateľa",
      hint: "Napríklad názov vašej firmy.",
    },
    host: {
      label: "Server odchádzajúcej pošty (SMTP)",
      hint: "Napríklad smtp.example.com",
    },
    port: { label: "Port", hint: "Zvyčajne 587, niekedy 465." },
    username: {
      label: "Používateľské meno",
      hint: "Často je to samotná e-mailová adresa.",
    },
    password: {
      label: "Heslo",
      hint: "Niektoré schránky tu chcú heslo aplikácie.",
    },
  },
  mail: {
    subject: "Skúšobný e-mail od {{name}}",
    text: "Funguje to: {{name}} vie posielať e-maily.",
  },
  errors: {
    login:
      "{{server}} odmietol meno alebo heslo. Niektoré schránky chcú heslo aplikácie. ({{detail}})",
    unreachable:
      "{{server}} je nedostupný. Skontrolujte server a port. ({{detail}})",
    sender: "{{server}} neprijíma túto adresu odosielateľa. ({{detail}})",
    other: "Skúšobný e-mail neodišiel. Nič sa neuložilo. ({{detail}})",
  },
};
