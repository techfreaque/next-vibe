import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    models: "Modely",
  },
  endpointCategories: {
    ai: "AI",
  },
  enums: {
    modelType: {
      text: "Text",
      image: "Obrázok",
      video: "Video",
      audio: "Zvuk",
    },
    content: {
      mainstream: "Bežné modely",
      open: "Otvorené modely",
      uncensored: "Bez cenzúry",
    },
    intelligence: {
      quick: "Rýchly",
      smart: "Inteligentný",
      brilliant: "Pokročilý",
    },
  },
  get: {
    title: "Katalóg modelov",
    titleShort: "Katalóg modelov",
    description:
      "Prehľad všetkých modelov AI. Filtrujte podľa typu (text, obrázok, video, zvuk), úrovne obsahu a inteligencie. Pri modeloch na tvorbu videa uvádza supportedDurations podporované dĺžky v sekundách, supportedAspectRatios pomery strán a supportedFrameImages podporované vstupné snímky. first_frame slúži na animáciu počiatočného obrázka, last_frame určuje záverečný obrázok. allowedPassthroughParameters uvádza ďalšie voľby modelu (napr. negative_prompt a cfg_scale) a generateAudio informuje, či model vytvára aj zvuk. Pri volaní generate_video zadajte ID modelu v parametri model. Model AI dostane 40 modelov na stránku: pomôcka uvedie, koľko ich je, a page ukáže ďalšie.",
    dynamicTitle: "Počet modelov: {{count}}",
    dynamicTitleNone: "Nenašiel sa žiadny model",
    searchWords: {
      imageEditing: "upraviť úprava editor retušovať zmeniť fotka obrázkov",
    },
    hints: {
      page: "Modely {{from}} až {{to}} z {{count}}. Pre ďalšie nastavte page na {{next}} alebo zúžte hľadanie.",
      lastPage:
        "Modely {{from}} až {{to}} z {{count}}. Toto je posledná stránka.",
      none: "Slovám „{{query}}“ nezodpovedá žiadny model (prehľadaných: {{count}}). Skúste jedno slovo, napríklad názov alebo výrobcu, alebo hľadajte bez slov: typ Obrázok so vstupom Obrázok ukáže všetky modely, ktoré upravujú obrázky.",
      noneInFilters:
        "Všetkým týmto filtrom naraz nevyhovuje žiadny model. Jeden z nich vynechajte.",
      closest:
        "Všetkým slovám z „{{query}}“ nezodpovedá žiadny model. Tieto sú najbližšie.",
    },

    fields: {
      query: {
        label: "Hľadať",
        description:
          "Slová z názvu modelu, od výrobcu alebo z toho, čo model vie, napr. 'gemini', 'coding', 'uncensored', 'úprava obrázkov', 'image-to-video'. Hľadajú sa všetky slová a zobrazia sa najlepšie zhody. Nechajte prázdne, ak chcete zoznam iba podľa typu a vstupu.",
        placeholder: "napr. GPT, Gemini, programovanie, bez cenzúry…",
      },
      modelType: {
        label: "Typ",
        description:
          "Filtrovať podľa typu modelu: text (čet alebo LLM), image (tvorba obrázkov), video alebo audio (syntéza reči, prepis či hudba). Prázdne pole zobrazí všetky typy.",
        placeholder: "Všetky typy",
      },
      inputType: {
        label: "Vstup",
        description:
          "Len modely, ktoré prijímajú tento druh vstupu. Typ Obrázok spolu so vstupom Obrázok ukáže modely, ktoré vedia upraviť hotový obrázok.",
        placeholder: "Akýkoľvek vstup",
      },
      contentLevel: {
        label: "Úroveň obsahu",
        description:
          "Filtrovať podľa pravidiel obsahu. Mainstream = bežné bezpečnostné filtre. Open = menej obmedzení. Uncensored = nulová cenzúra platformy.",
        placeholder: "Všetky úrovne",
      },
      intelligence: {
        label: "Inteligencia",
        description:
          "Minimálna úroveň inteligencie: quick (rýchlosť a efektivita), smart (vyvážená kvalita) alebo brilliant (hĺbkové uvažovanie).",
        placeholder: "Všetky úrovne",
      },
      page: {
        label: "Strana",
        description:
          "Ktorú stránku po 40 modelov vrátiť, počítané od 1. Prázdne pole znamená prvú.",
      },
    },

    response: {
      models: "Modely",
      totalCount: "Spolu",
      matchedCount: "Nájdené",
      currentPage: "Strana",
      totalPages: "Stránky",
      hint: "Nápoveda",
      model: {
        id: "ID modelu",
        name: "Názov",
        provider: "Poskytovateľ",
        type: "Typ",
        engine: "Hlasový modul",
        description: "Opis",
        contextWindow: "Kontext",
        parameterCount: "Parametre",
        intelligence: "Inteligencia",
        content: "Obsah",
        price: "Cena (kredity)",
        priceUnit: "Základ ceny",
        supportsTools: "Nástroje",
        utilities: "Schopnosti",
        inputs: "Vstupy",
        outputs: "Výstupy",
        supportedDurations: "Trvanie (s)",
        supportedAspectRatios: "Pomery strán",
        supportedResolutions: "Rozlíšenia",
        supportedFrameImages: "Typy referenčných snímok",
        generateAudio: "Generuje zvuk",
        supportedSizes: "Presné veľkosti",
        allowedPassthroughParameters: "Ďalšie parametre",
      },
    },

    priceUnit: {
      characters: "za {{amount}} znakov ({{per1k}} kreditov za 1 000 znakov)",
      audioSeconds: "za {{amount}} sekúnd zvuku",
      image: "za obrázok",
      clip: "za klip",
      clipSeconds: "za {{seconds}}-sekundový klip",
      request: "za požiadavku",
      message:
        "za správu (cca {{input}} vstupných + {{output}} výstupných tokenov)",
    },
    errors: {
      server: {
        title: "Chyba servera",
        description:
          "Zlyhalo získanie zoznamu modelov. Prosím skúste to znova.",
      },
      network: {
        title: "Chyba siete",
        description:
          "Sieťové pripojenie zlyhalo. Prosím skontrolujte si pripojenie.",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Nastala neočakávaná chyba.",
      },
      validation: {
        title: "Chyba overenia",
        description: "Neplatné parametre filtra.",
      },
      unauthorized: {
        title: "Bez oprávnenia",
        description: "Musíte byť prihlásený pre zobrazenie modelov.",
      },
      forbidden: {
        title: "Prístup zakázaný",
        description: "Nemáte povolenie na prístup k tomuto zdroju.",
      },
      notFound: {
        title: "Nenájdené",
        description: "Nenašli sme žiadne modely.",
      },
      conflict: {
        title: "Konflikt",
        description: "Žiadaj konflikt.",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máš neuložené zmeny.",
      },
    },

    success: {
      title: "Načítané modely",
      description: "Zoznam modelov AI sa načítal.",
    },

    browser: {
      subtitle:
        "Všetky modely platformy s cenou, kontextovým oknom a úrovňou obsahu.",
      adminSubtitle:
        "Aktuálne modely s cenou. Hlasy jedného modulu majú spoločnú kartu, staršie verzie sú medzi povolenými modelmi.",
      voices: "Hlasy: {{count}}",
      emptyTitle: "Týmto filtrom nezodpovedá žiadny model",
      emptyHint:
        "Vyberte iný typ alebo úroveň obsahu, alebo vymažte vyhľadávanie.",
      clearFilters: "Zrušiť filtre",
      toolCalls: "Volania nástrojov",
      context: "Kontext {{size}}",
      supportsTools: "✓ nástroje",
      noModels: "Žiadne modely sa nezhodujú s vašimi filtrami.",
      allLabel: "Všetky",
      free: "Bezplatne",
      credits: "približne {{cost}} kreditov",
      ctx: "ctx",
    },
  },
};
