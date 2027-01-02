// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/sk";
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "Obrázok",
    generation: "Tvorba",
    ai: "AI",
  },
  post: {
    refusalRetry: {
      action: "Skúsiť s necenzurovaným modelom",
      running: "{{model}} vytvára obrázok...",
      usedModel: "Použitý model: {{model}}",
      cancel: "Zrušiť",
    },
    title: "Vytvoriť obrázok",
    titleShort: "Vytvoriť obrázok",
    dynamicTitle: "Obrázok: {{prompt}}",
    description:
      "Vytvor nový obrázok z opisu, uprav jeden dodaný obrázok vhodným modelom alebo orež nahratý obrázok pomocou crop_image.",
    form: {
      title: "Tvorba obrázkov",
      description: "Zadaj, aký obrázok chceš vytvoriť.",
    },
    prompt: {
      label: "Zadanie",
      description: "Opíš, ako má obrázok vyzerať.",
      placeholder: "Fotorealistický západ slnka nad horským jazerom…",
    },
    model: {
      label: "Model",
      description:
        "ID modelu na tvorbu obrázkov. Ak pole necháš prázdne, použije sa predvolený model používateľa. Dostupné modely nájdeš v nástroji models (modelType=image).",
    },
    approxCost: "~kreditov",
    size: {
      label: "Veľkosť",
      description: "Vyber rozmery výsledného obrázka.",
      square1024: "Štvorec (1024 × 1024)",
      landscape1792: "Na šírku (1792 × 1024)",
      portrait1792: "Na výšku (1024 × 1792)",
    },
    quality: {
      label: "Kvalita",
      description: "Vyber kvalitu výsledného obrázka.",
      standard: "Štandard",
      hd: "HD",
    },
    aspectRatio: {
      label: "Pomer strán",
      description:
        'Pomer strán môže byť 16:9 alebo 21:9 na šírku, 9:16 na výšku, prípadne 4:3, 3:4, 3:2, 2:3 či 1:1. Ak pole necháš prázdne, použije sa uložené predvolené nastavenie zo Studia; "auto" neposiela žiadny pomer a rozhodne model. Model použije najbližší podporovaný pomer. Pri opise výsledku sa riaď skutočnou šírkou, výškou a pomerom strán vo výstupe. Qwen Edit pri úprave predlohy vždy zachová jej formát a túto hodnotu ignoruje, preto ju vtedy nechaj prázdnu.',
    },
    inputMediaUrl: {
      label: "URL referenčného obrázka",
      description:
        "Voliteľná priama URL adresa obrazového súboru (PNG, JPEG, WebP alebo GIF), cesta k prílohe z chatu alebo k súboru nahranému v Cortexe na úpravu či zmenu štýlu existujúceho obrázka. Zadaj priamy obrazový súbor, nie odkaz na webovú stránku. Skopíruj celú URL alebo celú cestu presne tak, ako je: samotný názov súboru nie je odkaz. Pri generovaní z textu ju nechaj prázdnu a nikdy si nevymýšľaj zástupnú URL. Funguje iba s modelmi, ktoré prijímajú obrázky.",
      placeholder: "https://example.com/image.jpg",
    },
    download: "Stiahnuť",
    slowProvider:
      "{{vendor}} je teraz pomalší ako zvyčajne. Tvoj obrázok ešte čaká v rade a zobrazí sa tu hneď, ako bude hotový.",
    dimensionSeparator: "×",
    backButton: {
      label: "Späť",
    },
    format: {
      label: "Formát",
      square: "Štvorec",
      landscape: "Na šírku",
      portrait: "Na výšku",
      wide: "Širokouhlý",
    },
    moreOptions: "Ďalšie možnosti",
    availableBalance: "Zostatok: {{count}} kreditov",
    enterPromptReason: "Zadajte popis na vytvorenie obrázka.",
    submitButton: {
      text: "Vytvoriť obrázok",
      label: "Vytvoriť obrázok",
      withCost: "Vytvoriť obrázok · {{cost}}",
      loadingText: "Vytvára sa…",
    },
    response: {
      imageUrl: "URL vytvoreného obrázka",
      creditCost: "Spotrebované kredity",
      jobId: "ID asynchrónnej úlohy",
      width: "Šírka (px)",
      height: "Výška (px)",
      outputAspectRatio: "Pomer strán",
      slowProvider: "Pomalý poskytovateľ",
    },
    errors: {
      unknownModelId:
        "ID modelu pre obrázky je neznáme. Zavolaj models s modelType=image a skopíruj presnú hodnotu poľa id zvoleného modelu do model. Na úpravu obrázka pridaj inputType=image a uvidíš len modely, ktoré prijímajú obrázok. Ak ešte nebol vybraný kompatibilný model, pred ďalším pokusom požiadaj používateľa o výber.",
      closestModelIds: "Podobné ID: {{ids}}.",
      promptTooLong:
        "{{model}} prijme prompt s najviac {{limit}} znakmi. Tvoj má {{length}}. Skráť ho alebo vyber model s vyšším limitom.",
      venicePromptTooLong:
        "Skráť opis obrázka pre Venice na najviac {{limit}} znakov. Teraz má {{length}}.",
      referenceAspectRatio:
        "Referenčný obrázok je pás v pomere {{shape}} ({{width}}×{{height}} px). {{model}} berie len pomery od {{min}} do {{max}}. Orež ho alebo vyber menej extrémny obrázok.",
      referenceTooSmall:
        "Referenčný obrázok má len {{width}}×{{height}} px. {{model}} potrebuje aspoň {{minSide}} px na stranu. Použi väčší obrázok.",
      referenceTooFewPixels:
        "Referenčný obrázok má len {{width}}×{{height}} px. {{model}} potrebuje spolu aspoň {{minPixels}} pixelov. Použi väčší obrázok.",
      referenceTooLarge:
        "Referenčný obrázok má {{width}}×{{height}} px, viac ako {{maxMegapixels}} megapixelov, ktoré {{model}} prijme. Zmenši ho alebo použi menší obrázok.",
      providerRejectedInput:
        "Poskytovateľ obrázkov odmietol jeden zo vstupov tejto požiadavky ako neplatný (HTTP {{status}}). Nič sa nestrhlo. Skús iný referenčný obrázok alebo vyber iný model.",
      referenceNotImage:
        "Odkaz z {{host}} otvára webovú stránku, nie súbor obrázka. Použi priamy odkaz na obrázok (pravý klik, kopírovať adresu obrázka) alebo obrázok nahraj.",
      referenceUnreachable:
        "Odkaz na obrázok z {{host}} sa nenačíta (HTTP {{status}}). Skontroluj odkaz alebo obrázok nahraj. Nič sme ti nezaúčtovali.",
      referenceUnavailable:
        "Obrázková predloha už nie je dostupná. Mohla byť odstránená alebo môže patriť do chatu, ku ktorému nemáš prístup. Použi obrázok z tohto chatu alebo ho nahraj znova.",
      referenceFileTooLarge:
        "Obrázková predloha má {{sizeMb}} MB. {{model}}, poskytovateľ tohto modelu, prijíma súbory do {{maxMb}} MB. Nič sa nestrhlo. Ulož ju ako JPEG alebo použi menší obrázok.",
      referenceUnreadable:
        "{{model}} túto obrázkovú predlohu neprečíta. Nič sme ti nezaúčtovali. Ulož ju ako PNG alebo JPEG a nahraj znova, alebo vyber iný model.",
      validation_failed: {
        title: "Chyba overenia",
        description: "Skontroluj zadanie a nastavenia.",
      },
      network_error: {
        title: "Chyba siete",
        description: "Nepodarilo sa pripojiť k službe na tvorbu obrázkov.",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Ak chceš vytvárať obrázky, prihlás sa.",
      },
      forbidden: {
        title: "Prístup zakázaný",
        description: "Na použitie tejto funkcie nemáš oprávnenie.",
      },
      not_found: {
        title: "Nenašlo sa",
        description: "Požadovaný model sa nenašiel",
      },
      server_error: {
        title: "Chyba servera",
        description: "Pri tvorbe obrázka nastala neočakávaná chyba.",
      },
      unknown_error: {
        title: "Neznáma chyba",
        description: "Nastala neznáma chyba",
      },
      unsaved_changes: {
        title: "Neuložené zmeny",
        description: "Pred vytvorením obrázka si ulož zmeny.",
      },
      conflict: {
        title: "Konflikt",
        description: "Pri tvorbe obrázka nastal konflikt.",
      },
      notAnImageModel:
        "Vybraný model nevie vytvárať obrázky. Zvoľ model na tvorbu obrázkov.",
      notConfigured:
        "Chýba konfigurácia služby {{label}}. Pridaj {{envKey}} do súboru .env. Kľúč získaš na {{url}}.",
      providerUnavailable:
        "Služba {{label}} je dočasne nedostupná. Iný model si môžeš vybrať na {{url}}.",
      insufficientCredits:
        "Nedostatok kreditov. Zostatok: {{balance}}. Potrebné množstvo: {{minimum}}.",
      balanceCheckFailed: "Nepodarilo sa overiť zostatok kreditov",
      unsupportedSize:
        "Model {{model}} nepodporuje veľkosť {{size}}. Podporované veľkosti: {{supported}}",
      unsupportedQuality:
        "Model {{model}} nepodporuje kvalitu {{quality}}. Dostupné úrovne kvality: {{supported}}",
      unsupportedAspectRatio:
        "Model {{model}} nepodporuje pomer strán {{aspectRatio}}. Podporované pomery: {{supported}}",
      modelNoReferenceImage:
        "{{model}} nepodporuje referenčné obrázky. Vyber si model, ktorý chceš použiť so svojím obrázkom: {{models}}.",
      noImageReferenceModel:
        "{{model}} nepodporuje referenčné obrázky. Žiadny tu dostupný model ich nedokáže použiť.",
      referenceEditPrice: "{{credits}} kreditov pri predvolených nastaveniach",
      referenceEditEstimate:
        "približne {{credits}} kreditov podľa počtu použitých tokenov",
      generationFailed: "Obrázok sa nepodarilo vytvoriť.",
      generationFailedWithReason: "Obrázok sa nepodarilo vytvoriť: {{error}}",
      contentRejected:
        "Filter obsahu poskytovateľa obrázkov odmietol tento prompt: {{error}}. Tento model odmietne rovnaký prompt znova, preto ho neposielaj bez zmeny. Dôvodom môže byť aj priložený referenčný súbor, vtedy samotná zmena promptu nepomôže. Modely s voľnejšími pravidlami obsahu: {{models}}. Ponúkni jeden z nich alebo prompt preformuluj. Kredity sa ti neodpočítali.",
      contentRejectedNoAlternative:
        "Filter obsahu poskytovateľa obrázkov odmietol tento prompt: {{error}}. Tento model odmietne rovnaký prompt znova, preto ho neposielaj bez zmeny. Dôvodom môže byť aj priložený referenčný súbor, vtedy samotná zmena promptu nepomôže. Prompt raz preformuluj. Po druhom odmietnutí zmeň referenčný súbor alebo model, namiesto ďalších pokusov. Kredity sa ti neodpočítali.",
      providerPromptRejected:
        "Poskytovateľ obrázkov túto požiadavku odmietol. Upravte zadanie alebo vyberte iný model. Žiadne kredity sme neodpočítali.",
      modelRefusedWithAlternatives:
        "Model {{model}} túto požiadavku odmietol podľa svojich pravidiel obsahu. Žiadne kredity sme neodpočítali. Necenzurované modely, ktoré to zvládnu: {{models}}.",
      modelRefused:
        "Model {{model}} túto požiadavku odmietol podľa svojich pravidiel obsahu. Upravte zadanie alebo vyberte iný model. Žiadne kredity sme neodpočítali.",
      providerUsagePolicyRestricted:
        "Poskytovateľ obrázkov obmedzil prístup k tomuto modelu podľa svojich pravidiel používania. Neodpočítali sa žiadne kredity.",
      providerRequestBlocked:
        "Poskytovateľ obrázkov blokuje požiadavky z vášho účtu do {{until}}. Blokáciu uplatnil poskytovateľ, nie my. Dovtedy vyberte iný model obrázkov. Žiadne kredity sme neodpočítali.",
      providerAccountUnavailable:
        "Tento model je teraz nedostupný pre problém na našej strane. Vyber iný model alebo to skús neskôr. Nestrhli sme ti žiadne kredity.",
      providerOutage:
        "Poskytovateľ obrázkov má výpadok alebo je preťažený: {{error}}. Skús to znova o minútu alebo vyber iný model. Kredity sa ti neodpočítali.",
      providerError: "Chyba služby na tvorbu obrázkov: {{error}}",
      noImageUrl: "Poskytovateľ nevrátil adresu obrázka.",
      noImageGenerated:
        "Model nevrátil obrázok. Mohol odmietnuť zadanie, napríklad pre zbrane, skutočné osoby alebo postavy chránené autorským právom, alebo daný typ požiadavky nepodporuje. Skús zadanie preformulovať alebo vyber iný model. Tento model tvorí obrázky len z textu a obrázkové predlohy nevyužíva. Kredity sa ti neodpočítali.",
      blankImage:
        "Model vrátil úplne čierny obrázok, preto sme ho zahodili. Nič sme ti neúčtovali. Skús to znova alebo vyber iný model.",
      blankImageEdit:
        "{{model}} vrátil úplne čierny obrázok, preto sme ho zahodili. Nič sme ti neúčtovali. Keď zopakuješ rovnakú úpravu, obrázok môže byť znova čierny. Tieto modely upravujú obrázky cez iného poskytovateľa: {{models}}. Vyber si jeden z nich alebo zmeň pokyn.",
      creditsFailed: "Kredity za vytvorenie obrázka sa nepodarilo odpočítať.",
      apiKeyNotConfigured: "Nie je nastavený kľúč API.",
      externalServiceError: "Chyba externej služby: {{message}}",
      requestAborted: "Požiadavka sa zrušila.",
      requestTimedOut: "Čas na vytvorenie obrázka vypršal.",
      requestFailed: "Požiadavka zlyhala: {{message}}",
      pollFailed: "Požiadavka na zistenie stavu zlyhala s kódom {{status}}.",
      nonJsonResponse:
        "Poskytovateľ vrátil odpoveď v inom formáte ako JSON (HTTP {{status}}): {{body}}",
    },
    success: {
      title: "Obrázok je hotový",
      description: "Obrázok sa podarilo vytvoriť",
    },
  },
  models: modelTranslations,
};
