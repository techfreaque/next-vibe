import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Odoslať adresy do IndexNow",
    titleShort: "IndexNow",
    description:
      "Oznámi vyhľadávačom Bing, Yandex, Seznam, Naver a Yep nové alebo zmenené adresy z mapy webu. Spúšťa sa iba v produkcii. Už odoslané adresy preskočí.",
    tag: "SEO",
    fields: {
      force: {
        label: "Znova odoslať všetko",
        description:
          "Znova odošle každú adresu z mapy webu vrátane tých, ktoré sa nezmenili.",
      },
      dryRun: {
        label: "Skúšobný beh",
        description: "Spočíta čakajúce adresy bez toho, aby ich odoslal.",
      },
    },
    response: {
      status: "Stav",
      host: "Hostiteľ",
      totalUrls: "Adresy v mape webu",
      pendingUrls: "Čakajúce adresy",
      submittedUrls: "Odoslané adresy",
      requests: "Odoslané požiadavky",
    },
    errors: {
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Ak chcete odoslať adresy, prihláste sa ako správca.",
      },
      forbidden: {
        title: "Len pre správcov",
        description: "Adresy do IndexNow môžu odosielať iba správcovia.",
      },
      server: {
        title: "Odoslanie zlyhalo",
        description:
          "IndexNow odmietol požiadavku alebo sa nepodarilo vytvoriť mapu webu. Skontrolujte záznamy servera.",
      },
      unknown: {
        title: "Neočakávaná chyba",
        description: "Pri odosielaní adries sa vyskytla chyba.",
      },
      validation: {
        title: "Neplatné údaje",
        description: "Skontrolujte zadané možnosti.",
      },
      keyUnreachable: {
        title: "Súbor s kľúčom nie je dostupný",
        description:
          "Server pri načítaní kľúča IndexNow z koreňa webu nevrátil stav 200 s očakávaným kľúčom. Žiadne adresy sa neodoslali. Skontrolujte záznamy servera.",
      },
      network: {
        title: "IndexNow nie je dostupný",
        description:
          "API IndexNow neodpovedalo. Pri ďalšom spustení sa čakajúce adresy odošlú znova.",
      },
    },
    success: {
      title: "Hotovo",
      description: "Odoslanie cez IndexNow sa skončilo.",
    },
  },
  widget: {
    intro:
      "Zistite, ktoré stránky z mapy webu ešte treba odoslať službe IndexNow.",
    url: "Adresa stránky",
    urlHelp:
      "Ak chcete skontrolovať celú mapu webu, nechajte pole prázdne. Môžete zadať aj úplnú adresu alebo cestu, napríklad /en-GLOBAL/story.",
    checkUrl: "Skontrolovať túto stránku",
    checkSitemap: "Skontrolovať čakajúce adresy",
    working: "Kontroluje sa mapa webu…",
    submissionOptions: "Možnosti odoslania",
    clearUrl: "Ak chcete odoslať zmeny v mape webu, vymažte adresu stránky.",
    submitHelp: "Vyhľadávače môže upozorniť iba ostrá verzia webu.",
    submit: "Odoslať nové a zmenené adresy",
    cancel: "Zrušiť",
    indexingNote:
      "IndexNow ukazuje, že adresa bola odoslaná. O jej zaradení do indexu rozhodujú vyhľadávače.",
    checkedUrl: "Skontrolovaná stránka",
    inSitemap: "Je v mape webu a čaká na odoslanie",
    alreadySent: "Táto verzia bola odoslaná službe IndexNow",
    outsideSitemap: "Táto stránka nie je v mape webu",
  },
  enums: {
    status: {
      submitted: "Odoslané",
      unchanged: "Žiadne nové adresy",
      dryRun: "Mapa webu skontrolovaná",
      notProduction: "Preskočené mimo produkcie",
    },
  },
  task: {
    description:
      "Každých 15 minút odošle nové alebo zmenené adresy z mapy webu do IndexNow pre Bing, Yandex a partnerské vyhľadávače.",
  },
};
