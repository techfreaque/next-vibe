import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Odoslať schválené newslettre",
  description:
    "Posiela newslettre, ktoré schváliš: rovnomerne a cez deň podľa času čitateľa. Úloha beží každú minútu.",
  dryRun: "Ukázať iba plán",
  dryRunHint: "Ukáže, koľko e-mailov odíde v ktorej hodine. Nič neodošle.",
  maxPerHour: "Najviac e-mailov za hodinu",
  firstHour: "E-maily v prvej hodine",
  checkAfter: "Kontrolovať vrátené e-maily a sťažnosti po tomto počte",
  maxBouncePercent: "Zastaviť nad týmto podielom vrátených (%)",
  maxComplaintPercent: "Zastaviť nad týmto podielom sťažností (%)",
  sent: "Odoslané teraz",
  waiting: "Ešte čaká",
  paused: "Zastavené",
  plan: "Plán",
  hour: "Hodina (UTC)",
  active: "S aktívnym plánom",
  churned: "Mali plán",
  never: "Nikdy nemali plán",
  total: "Spolu",
  done: "Hotovo.",
  failed: "Newsletter sa nepodarilo odoslať. Skús to znova.",
  pausedTitle: "Newsletter zastavený",
  pausedMail:
    "„{{subject}}“ sa zastavil po {{sent}} e-mailoch: vrátených {{bounced}}, sťažností {{complained}}. Zvyšok čaká. Ak chceš pokračovať, zvýš limit v úlohe „newsletter-send“.",
};
