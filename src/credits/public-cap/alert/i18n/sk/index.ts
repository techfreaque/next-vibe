import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  mail: {
    subject: "Denný limit bezplatného plánu je využitý na {{percent}}",
    hourly: "Bezplatný plán: {{trigger}}",
    full: "Hodinový limit je vyčerpaný",
    refused: "Hodinový limit odmietol požiadavky",
    step: "Aktuálna časť limitu je vyčerpaná",
    reopen: "Požiadavky čakali na ďalšiu hodinu",
    usage:
      "Využitých {{used}} z {{cap}} spoločných denných kreditov ({{percent}}).",
    checked: "Kontrola o {{time}} UTC.",
    reset: "Denný limit sa obnoví o {{time}} UTC.",
    cost: "Odhad nákladov poskytovateľa: využitých {{used}}, pri plnom limite {{cap}}.",
    coverage:
      "Cenu poskytovateľa poznáme pri {{priced}} z {{total}} kreditov. Zvyšok je odhadnutý štandardnou sadzbou pred prirážkou.",
    raise: "Denný limit zvýšiš príkazom {{command}}.",
    top: "Najväčšia spotreba kreditov",
    pools: "Skupiny",
    users: "Prihlásené účty",
    leads: "Návštevníci",
    consumers: "{{group}} s evidovanou spotrebou: {{count}}",
    effect:
      "Po vyčerpaní denného limitu môžu návštevníci a účty bez platených kreditov znova využívať zostatok bezplatných kreditov po obnovení. Platené kredity fungujú ďalej.",
    early:
      "Požiadavka môže byť odmietnutá skôr, ak jej odhadovaná cena prevyšuje zostávajúci limit.",
    slots: "Hodinové limity (UTC) sa uvoľňujú v {{steps}} častiach",
    elapsed: "Prvé evidované prekročenie alebo odmietnutie po {{minutes}} min",
    refusals: "Odmietnutia",
    stepWait: "Čakania na ďalšiu časť",
    reopenWait: "Čakania na ďalšiu hodinu",
  },
  quotaAlertTitle: "Upozornenie na limit bezplatných kreditov",
  action: "Skontrolovať čerpanie",
  description:
    "Keď sa vyčerpá 80 % alebo 100 % denného limitu bezplatných kreditov, Thea pošle prevádzkovému tímu e-mail.",
  alertsSent: "Odoslané upozornenia",
  success: {
    title: "Čerpanie je skontrolované",
    description: "Kontrola sa skončila.",
  },
  errors: {
    failed: {
      title: "Čerpanie sa nepodarilo skontrolovať",
      description: "Príčinu nájdete v záznamoch servera.",
    },
  },
};
