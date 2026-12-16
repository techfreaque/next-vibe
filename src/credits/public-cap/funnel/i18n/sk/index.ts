import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    credits: "kredity",
    freeTier: "bezplatný prístup",
  },
  get: {
    title: "Upozornenie bezplatného prístupu",
    titleShort: "Upozornenie",
    description:
      "Stav tvojho bezplatného prístupu práve teraz: fáza tejto hodiny, tvoja úroveň, jej denný limit a ďalší krok, ktorý ti pridá kredity.",
    stage: "Fáza v tejto hodine",
    nextSlotAt: "Ďalšie hodinové okno",
    tier: "Tvoja bezplatná úroveň",
    prompt: "Ďalší krok",
    promptReason: "Prečo teraz",
    freeAllowance: "Bezplatné kredity mesačne",
    freeLeft: "Zostávajúce bezplatné kredity",
    dailyLimit: "Denný limit v špičke",
    nextDailyLimit: "Denný limit po ďalšom kroku",
    notifyAvailable: "E-mail, keď sa uvoľní kapacita",
    success: {
      title: "Stav bezplatného prístupu načítaný",
      description: "Stav tvojho bezplatného prístupu je aktuálny.",
    },
  },
  post: {
    title: "Udalosť upozornenia",
    titleShort: "Udalosť",
    description:
      "Zaznamená, že sa upozornenie bezplatného prístupu zobrazilo, použilo alebo zavrelo, alebo naplánuje e-mail na otvorenie ďalšieho hodinového okna.",
    metric: {
      label: "Udalosť",
      description: "zobrazené, kliknuté, zavreté alebo upozornenie",
    },
    stage: {
      label: "Fáza",
      description: "Hodinová fáza, v ktorej sa upozornenie zobrazilo",
    },
    prompt: {
      label: "Upozornenie",
      description: "signup, newsletter, plan alebo slotFull",
    },
    clientEventId: "Identifikátor udalosti",
    recorded: "Zaznamenané",
    notifyAt: "E-mail odíde o",
    success: {
      title: "Zaznamenané",
      description: "Udalosť je zaznamenaná.",
    },
  },
  errors: {
    notifyUnavailable:
      "Upozornenia e-mailom potrebujú účet s adresou, na ktorú vieme doručiť.",
    validation: {
      title: "Neplatná požiadavka",
      description: "Skontroluj hodnoty udalosti, fázy a upozornenia.",
    },
    network: {
      title: "Chyba siete",
      description: "Spojenie sa prerušilo. Skús to znova.",
    },
    unauthorized: {
      title: "Nie si prihlásený",
      description: "Prihlás sa, aby si to mohol použiť.",
    },
    forbidden: {
      title: "Nepovolené",
      description: "Tvoj účet to nemôže používať.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Pre túto požiadavku sa nič nenašlo.",
    },
    server: {
      title: "Chyba servera",
      description:
        "Stav bezplatného prístupu sa nepodarilo načítať ani uložiť. Skús to o chvíľu.",
    },
  },
  prompt: {
    dismiss: "Zavrieť",
    used: "Tento mesiac je minutých {{used}} z tvojich {{allowance}} bezplatných kreditov.",
    busy: "Špička pri bezplatnom prístupe.",
    signup: {
      title: "Registrácia zadarmo: +{{bonus}} kreditov mesačne a uložené chaty",
      benefit:
        "S účtom dostaneš každý mesiac {{bonus}} kreditov navyše a chaty máš na každom zariadení.",
      limited:
        "Špička: hosť má {{limit}} bezplatných kreditov denne, s bezplatným účtom {{next}}.",
      cta: "Zaregistrovať sa zadarmo",
    },
    newsletter: {
      title: "Potvrď newsletter: +{{bonus}} kreditov mesačne",
      benefit: "Newsletter ti každý mesiac pridá na účet {{bonus}} kreditov.",
      limited:
        "Špička: účet má {{limit}} bezplatných kreditov denne, s newsletterom {{next}}.",
      consent:
        "Prihlási {{email}} na odber. Jedným klikom v e-maile ho potvrdíš, jedným klikom sa odhlásiš.",
      cta: "Získať +{{bonus}} kreditov",
      claiming: "Prihlasuje sa...",
      pending: "Už len krok: klikni na odkaz, ktorý sme poslali na {{email}}.",
    },
    plan: {
      title: "Starter: {{credits}} kreditov mesačne za {{price}}",
      benefit: "Platené kredity nikdy nečakajú na bezplatné limity.",
      limited:
        "Špička: bezplatné používanie má strop {{limit}} kreditov denne. Platené kredity nie.",
      cta: "Chcem Starter",
    },
  },
  widget: {
    stage: {
      normal: "Normálne",
      prompt: "Veľa ľudí",
      limited: "Denné limity zapnuté",
      slotFull: "Táto hodina je plná",
      exhausted: "Na dnes minuté",
    },
    tier: {
      guest: "Hosť",
      account: "Účet",
      accountNewsletter: "Účet + newsletter",
    },
    nextSlot: "Ďalšie okno {{time}}",
    none: "Teraz nie je čo pridať.",
  },
};
