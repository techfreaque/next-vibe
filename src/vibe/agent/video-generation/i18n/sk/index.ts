import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Video",
    generation: "Tvorba",
    ai: "AI",
  },
  post: {
    capabilities: {
      textOnly: "Iba text",
      startFrame: "Úvodný obrázok",
      startEndFrame: "Úvodný a záverečný obrázok",
      startFrameRequired: "Vyžaduje úvodný obrázok",
      guideImages: "Predlohy",
      sourceVideo: "Upravuje video",
      audio: "Zvuková stopa",
      maxSeconds: "Do {{seconds}} s",
      uncensored: "Bez cenzúry",
      open: "Mierna moderácia",
      mainstream: "Moderovaný",
      removeFrames: "Odobrať obrázky",
      textOnlyWithImage:
        "{{model}} prijíma iba text. Odober obrázok alebo vyber model s úvodným obrázkom.",
      noEndFrameWithImage:
        "{{model}} neprijíma záverečný obrázok. Odober ho alebo vyber model s úvodným aj záverečným obrázkom.",
    },
    title: "Vytvoriť video",
    titleShort: "Vytvoriť video",
    dynamicTitle: "Video: {{prompt}}",
    description:
      "Použi presné id z výstupu models (modelType=video). Ak model vynecháš, použije sa uložený predvolený model. Vytvorí video z textového zadania. V nástroji models (modelType=video) nájdeš modely aj ich možnosti: supportedDurations (dĺžky klipu v sekundách), supportedAspectRatios (pomery strán) a supportedFrameImages (first_frame a last_frame pri tvorbe z obrázka). Cez frameReferences môžeš určiť úvodný záber rolou 'first' a záverečný rolou 'last'. Oba musia mať adresu obrázka. Na záverečný záber model potrebuje podporu last_frame. Položka s rolou 'reference' alebo bez roly môže obsahovať obrazovú, zvukovú alebo video predlohu. Pri modeloch, ktoré to podporujú, môžeš zadať aj negativePrompt. Výsledok obsahuje videoUrl. Cesty k súborom kopíruj znak po znaku z imageUrl, videoUrl, audioUrl alebo fileUrl, ktorú si dostal; ID súboru nikdy nepíš ani neskladaj z pamäti.",
    form: {
      title: "Tvorba videa",
      description: "Zadaj, aké video chceš vytvoriť.",
    },
    prompt: {
      label: "Zadanie",
      description: "Opíš, ako má video vyzerať.",
      placeholder: "Filmový záber horského jazera pri západe slnka…",
    },
    model: {
      label: "Vzor",
      description:
        "ID modelu na tvorbu videa. Ak pole necháš prázdne, použije sa predvolený model používateľa. Dostupné modely a ich možnosti nájdeš v nástroji models (modelType=video).",
    },
    duration: {
      label: "Trvanie",
      description: "Dĺžka vygenerovaného videoklipu",
      short: "Krátke (asi 5 s)",
      medium: "Stredné (asi 10 s)",
      long: "Dlhé (asi 15 s)",
    },
    aspectRatio: {
      label: "Pomer strán",
      description:
        'Pomer strán výsledného videa. Prázdne pole použije uložené predvolené nastavenie zo Studia; "auto" neposiela žiadny pomer a rozhodne model.',
    },
    resolution: {
      label: "Rozlíšenie",
      description: "Rozlíšenie výsledného videa",
    },
    frameReferences: {
      label: "Referenčné zábery",
      description:
        "Každá predloha má tvar { url, role }. Zadaj priame URL adresy mediálnych súborov, cesty k prílohám z chatu alebo k súborom nahraným v Cortexe, nie odkazy na webové stránky. Skopíruj celú adresu URL alebo cestu doslovne: samotný názov súboru nie je odkaz. Pre úvodný záber použi adresu obrázka s rolou 'first', pre záverečný záber s rolou 'last'. Podporované zábery vybraného modelu nájdeš v models (modelType=video) v poli supportedFrameImages. Obrázok, zvuk alebo video môžeš použiť ako predlohu s rolou 'reference' alebo bez roly. Pri zvuku a videu musí pole inputs obsahovať 'audio' alebo 'video'.",
      placeholder: "https://example.com/first-frame.jpg",
    },
    negativePrompt: {
      label: "Čo má vo videu chýbať",
      description:
        "Opíš, čo má vo videu chýbať. Túto možnosť používajú iba modely s podporou parametra negative_prompt alebo negativePrompt.",
      placeholder: "rozmazanie, nízka kvalita, skreslenie…",
    },

    download: "Stiahnuť",
    generatingNote: "Tvorba videa môže trvať 1 až 3 minúty",
    backButton: {
      label: "Späť",
    },
    submitButton: {
      text: "Vytvoriť video",
      label: "Vytvoriť video",
      loadingText: "Vytvára sa…",
    },
    response: {
      videoUrl: "URL vytvoreného videa",
      creditCost: "Spotrebované kredity",
      durationSeconds: "Trvanie v sekundách",
      jobId: "ID asynchrónnej úlohy",
    },
    errors: {
      promptTooLong:
        "{{model}} prijme prompt s najviac {{limit}} znakmi. Tvoj má {{length}}. Skráť ho alebo vyber model s vyšším limitom.",
      referenceNotImage:
        "Odkaz z {{host}} otvára webovú stránku, nie súbor obrázka. Použi priamy odkaz na obrázok (pravý klik, kopírovať adresu obrázka) alebo obrázok nahraj.",
      referenceUnreachable:
        "Odkaz na obrázok z {{host}} sa nenačíta (HTTP {{status}}). Skontroluj odkaz alebo obrázok nahraj. Nič sme ti nestrhli.",
      modelDiscontinued:
        "Poskytovateľ model {{model}} stiahol a už negeneruje. Vyber iný video model. Nič sme ti nestrhli.",
      referenceStagingFailed:
        "Poskytovateľ videa nedokázal prijať vstupný obrázok. Skús to znova alebo vyber iný video model. Nič sme ti nestrhli.",
      referenceUnavailable:
        "Vstupný obrázok už nie je dostupný. Mohol byť odstránený alebo môže patriť do chatu, ku ktorému nemáš prístup. Použi obrázok z tohto chatu alebo ho nahraj znova.",
      validation_failed: {
        title: "Chyba overenia",
        description: "Skontroluj zadanie a nastavenia.",
      },
      network_error: {
        title: "Chyba siete",
        description: "Nepodarilo sa pripojiť k službe na tvorbu videa.",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Ak chceš vytvárať videá, prihlás sa.",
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
        description: "Pri tvorbe videa nastala neočakávaná chyba.",
      },
      unknown_error: {
        title: "Neznáma chyba",
        description: "Nastala neznáma chyba",
      },
      unsaved_changes: {
        title: "Neuložené zmeny",
        description: "Pred spustením tvorby si ulož zmeny.",
      },
      conflict: {
        title: "Konflikt",
        description: "Pri tvorbe videa nastal konflikt.",
      },
      notAVideoModel:
        "Vybraný model nevie vytvárať videá. Zvoľ model na tvorbu videa.",
      notConfigured:
        "Chýba konfigurácia služby {{label}}. Pridaj {{envKey}} do súboru .env. Kľúč získaš na {{url}}.",
      providerUnsupported: "{{label}} zatiaľ nemá podporu",
      pickedModelUnavailable:
        "{{model}} teraz nemôže tvoriť videá, lebo ho neponúka žiadny poskytovateľ. Tieto modely to zvládnu: {{models}}. Vyber jeden a skús to znova.",
      modelUnavailable: "Tento model je dočasne nedostupný. Vyber si iný.",
      insufficientCredits:
        "Nedostatok kreditov. Zostatok: {{balance}}. Potrebné množstvo: {{minimum}}.",
      balanceCheckFailed: "Nepodarilo sa overiť zostatok kreditov",
      unsupportedDuration:
        "Model {{model}} nepodporuje dĺžku {{duration}}. Dostupné dĺžky: {{supported}}",
      unsupportedAspectRatio:
        "Model {{model}} nepodporuje pomer strán {{aspectRatio}}. Podporované pomery: {{supported}}",
      unsupportedResolution:
        "Model {{model}} nepodporuje rozlíšenie {{resolution}}. Dostupné rozlíšenia: {{supported}}",
      generationFailed: "Generovanie videa zlyhalo: {{error}}",
      providerError: "Chyba poskytovateľa videa: {{error}}",
      noVideoUrl: "Poskytovateľ nevrátil adresu videa.",
      generationFailedUnknown:
        "Video sa nepodarilo vytvoriť. Poskytovateľ neuviedol dôvod.",
      providerErrorUnknown:
        "Služba na tvorbu videa zlyhala bez chybového hlásenia.",
      nonJsonResponse:
        "Poskytovateľ videa vrátil odpoveď v inom formáte ako JSON (HTTP {{status}}): {{body}}",
      providerHttpError: "Poskytovateľ videa vrátil HTTP {{status}}: {{body}}",
      jobFailedStatus: "Tvorba videa sa skončila so stavom {{status}}.",
      requestAborted: "Tvorba videa sa prerušila.",
      requestTimedOut: "Čas na vytvorenie videa vypršal.",
      providerPolicyRefused:
        "Poskytovateľ videa žiadosť odmietol pre svoje pravidlá týkajúce sa obsahu. Neodpočítali sme žiadne kredity.",
      providerPolicyRefusedTool:
        "Poskytovateľ videa žiadosť odmietol pre svoje pravidlá týkajúce sa obsahu. Neodpočítali sme žiadne kredity. Povedz používateľovi dôvod odmietnutia. S ďalším pokusom počkaj, kým určí, čo chce zmeniť.",
      contentRejected:
        "Filter obsahu poskytovateľa videa odmietol tento prompt: {{error}}. Tento model odmietne rovnaký prompt znova, preto ho neposielaj bez zmeny. Modely s miernejším filtrovaním: {{models}}. Ponúkni jeden z nich alebo prompt preformuluj. Kredity sa ti neodpočítali.",
      contentRejectedNoAlternative:
        "Filter obsahu poskytovateľa videa odmietol tento prompt: {{error}}. Tento model odmietne rovnaký prompt znova, preto ho neposielaj bez zmeny. Prompt preformuluj. Kredity sa ti neodpočítali.",
      providerAccountUnavailable:
        "Tento model je teraz nedostupný pre problém na našej strane. Vyber iný model alebo to skús neskôr. Nestrhli sme ti žiadne kredity.",
      providerOutage:
        "Poskytovateľ videa má výpadok alebo je preťažený: {{error}}. Skús to znova o minútu alebo vyber iný model. Kredity sa ti neodpočítali.",
      consentRequired:
        "Poskytovateľ videa vyžaduje potvrdenie súhlasu pri použití skutočnej tváre: {{error}}. Použi obrázok bez tváre skutočnej osoby alebo vyber iný model. Kredity sa ti neodpočítali.",
      storageFailed:
        "Video sa vytvorilo, ale nepodarilo sa ho uložiť. Kredity sa ti neodpočítali. Skús to znova.",
      creditsFailed: "Kredity za vytvorenie videa sa nepodarilo odpočítať.",
      referenceImagesUnsupported:
        "{{model}} prijme jeden obrázok a video ním začne. Pošli jeden obrázok alebo vyber video model, ktorý zvládne viac. Nič sme ti nestrhli.",
      audioReferenceUnsupported:
        "{{model}} nepodporuje zvukovú predlohu. Pozri pole inputs v models (modelType=video) a vyber model s podporou 'audio' alebo zvukovú predlohu odstráň. Nič sme ti nezaúčtovali.",
      videoReferenceUnsupported:
        "{{model}} nepodporuje videopredlohu. Pozri pole inputs v models (modelType=video) a vyber model s podporou 'video' alebo videopredlohu odstráň. Nič sme ti nezaúčtovali.",
      imageRequiredForModel:
        "{{model}} animuje obrázok. Pridaj úvodný obrázok a potom generuj znova.",
      inputMediaRequired:
        "Tento model potrebuje adresu vstupného obrázka. Vlož odkaz na obrázok, ktorý chceš rozhýbať.",
      imageInputUnsupported:
        "Videomodel {{model}} odmietol vstupný obrázok. Vyber model, ktorý prijíma úvodný obrázok (parameter model v generate_video ukazuje, čo ktorý model prijíma), alebo obrázok odober.",
      modelTextOnly:
        "{{model}} prijíma iba text, žiadny úvodný obrázok. Modely s úvodným obrázkom: {{models}}. Odober obrázok alebo vyber jeden z nich. Nič ti nebolo stiahnuté.",
      modelNoEndFrame:
        "{{model}} prijíma úvodný obrázok, ale nie záverečný. Modely s úvodným aj záverečným obrázkom: {{models}}. Odober záverečný obrázok alebo vyber jeden z nich. Nič ti nebolo stiahnuté.",
    },
    success: {
      title: "Video je hotové",
      description: "Video sa podarilo vytvoriť",
    },
  },
};
