import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: {
    now: "Práve je príliš veľká návštevnosť",
    today: "Dnes je príliš veľká návštevnosť",
    share: "Tvoj bezplatný podiel na dnes sa minul",
    shareSmall: "Dnešný bezplatný podiel už nestačí",
    running: "Na poslednú správu ešte odpovedáme",
    open: "Bezplatný čet je opäť otvorený",
    openShare: "Máš nový bezplatný podiel",
  },
  reason: {
    now: "Zadarmo nás teraz používa viac ľudí, než stíhame obslúžiť.",
    day: "Dnes prišlo viac ľudí, než stíhame obslúžiť zadarmo.",
    sameForAll: "Platí to pre všetkých.",
    sameForReturning: "Platí to pre všetkých.",
    sameForOthers: "Platí to pre všetkých.",
    modelsChat: "Bezplatný čet s väčšími modelmi je pozastavený pre všetkých.",
    modelsAny:
      "Bezplatné používanie väčších modelov je pozastavené pre všetkých.",
    shareWhy:
      "Návštevnosť je veľká, preto dnes každý dostáva menší bezplatný podiel.",
    deviceWhy: "Bezplatný čet má denný podiel pre každé zariadenie a sieť.",
    runningWhy:
      "Táto odpoveď míňa zvyšok tvojich bezplatných kreditov. Keď skončí, môžeš odoslať túto správu.",
    wasPaused: "Pre veľkú návštevnosť bol pozastavený.",
  },
  credits: {
    none: "Okrem toho už tento mesiac nemáš žiadne bezplatné kredity.",
    renewed: "V rovnakom čase sa obnovia aj tvoje bezplatné kredity.",
    keep: "Tvoje bezplatné kredity ({{balance}}) ti zostávajú na ďalšie dni.",
    keepUnknown: "Zvyšok bezplatných kreditov ti zostáva na ďalšie dni.",
  },
  when: {
    again: "Znova sa otvorí {{when}}.",
    latest: "Pokračovať môžeš najneskôr {{when}}.",
    soon: "o menej ako minútu",
    todayAt: "dnes o {{time}}",
    tomorrowAt: "zajtra o {{time}}",
    dateAt: "{{date}} o {{time}}",
  },
  action: {
    sendNow: "Odoslať správu",
    autoSend: "Odoslať potom moju správu",
    keepOpen: "Nechaj túto stránku otvorenú",
    sending: "Tvoja správa sa odosiela.",
    skip: "Nečakaj: {{plan}}, {{price}}/mes.",
    signUp: "Vytvoriť účet",
    account: "{{credits}} kreditov mesačne zadarmo, čet zostane",
    tryModel: "Pokračovať s {{model}}",
    notify: "Daj mi vedieť e-mailom",
    booked: "Hotovo. Napíšeme ti {{when}}.",
  },
  message: "{{title}}. {{text}}",
  bar: "Veľa ľudí: čet stojí",
};
