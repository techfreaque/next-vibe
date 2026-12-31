import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    financeThresholds: "Hranice finančných upozornení",
  },
  supplierBankGap: {
    message:
      "Počet zaplatených dokladov od {{supplier}} čakajúcich na spárovanie s výpisom: {{count}}. Najstarší je z {{since}}.",
    action: "Skontroluj pripojenie banky a pohyby čakajúce na schválenie.",
  },
  alertMail: {
    review: "Skontroluj zostatky a limity v sekcii Financie.",
    evidence: "Diagnostické údaje",
    balance: "Zostatok",
    threshold: "Limit",
    elapsed: "Uplynulé hodiny",
    runway: "Odhad zostávajúcich hodín",
    spend: "Výdavky",
    cost: "Náklady poskytovateľa",
    charged: "Prijaté od zákazníkov",
    billed: "Účtované kredity",
    count: "Objednávky bez platby",
    rate: "Podiel",
    average: "Nedávny denný priemer",
    disputes: "Spory",
    refunds: "Vrátené platby",
    cancellations: "Zrušenia",
    cap: "Strop výdavkov",
    margin: "Čistá marža",
    ownerUsageIncluded: "Z toho spotreba vlastníka",
    marginCause: "Dôvod nedosiahnutia cieľovej marže",
    marginCauses: {
      shownPrice: "Náklady nad zobrazenou cenou",
      paidPrice: "Cena platenej spotreby nepokrýva cieľovú maržu",
      ledgerMargin: "Zaúčtovaná spotreba pod cieľovou maržou",
      absorbed: "Neúspešné alebo neúčtované požiadavky",
      unsettled: "Doklady od poskytovateľa chýbajú v evidencii",
      unexplained: "Nevysvetlené zrážky zo zostatku",
    },
    host: "Hostiteľ",
    listedCost: "Náklady podľa cenníka",
    billedCost: "Účtované náklady",
    listPriceSubject:
      "Hostitelia, ktorí účtujú viac než naša cenníková cena: {{count}}",
    marginSubject:
      "Počet položiek pod cieľovou čistou maržou {{target}}: {{count}}",
    window: "Obdobie (UTC)",
    provider: "Poskytovateľ",
    model: "Model",
    absorbed: "Pokryté náklady",
    verify:
      "Pred zmenou cien skontroluj vrátené platby, dobitia a zaúčtované neúspešné volania u poskytovateľa.",
    reconciliation: "Zosúladenie zostatku",
    atCost: "Účtované za nákladovú cenu",
    ledger: "Evidované náklady",
    wallet: "Odpísané zo zostatku",
    unexplained: "Nevysvetlený rozdiel",
    attempts: "Pokusy",
    unavailable: "Zostatok u poskytovateľa sa nepodarilo načítať.",
    exhausted:
      "Poskytovateľ odmieta požiadavky, pretože jeho limit je vyčerpaný.",
    topUp:
      "Over zostatok a limit API kľúča. Podľa potreby dobi zostatok alebo zvýš limit.",
  },
  dailyDigest: {
    unverified: "Príjmy za mesiac nie sú potvrdené (čaká sa na {{sources}}).",
    net: "Čisté príjmy za mesiac: {{amount}}",
    awaiting: "{{provider}}: čaká sa na {{source}}, nezapočítané",
    fallback:
      "{{provider}}: náhradné údaje z vlastných platobných záznamov môžu byť neúplné. API vyžaduje {{key}}.",
    cost: "Náklady na poskytovateľov za mesiac: {{amount}}",
    zeroCost:
      "Náklady na poskytovateľov za mesiac: {{amount}}. Výdavky zatiaľ neboli merané.",
    fees: "Poplatky spracovateľom platieb za mesiac: {{amount}}",
    refunds:
      "Vrátené platby za mesiac: {{customer}} zákaznícke, {{protective}} ochranné",
    margin: "Marža AI vychádza zo spotreby a je zobrazená vo finančnom grafe.",
    spend: "Výdavky na poskytovateľov za 24 h: {{amount}}",
    missingSpend:
      "Výdavky na poskytovateľov za 24 h ešte neboli merané. Treba dve merania zostatku na poskytovateľa.",
    balance: "{{provider}}: zostáva {{amount}}",
    flat: "{{provider}}: mesačný paušál {{amount}} je započítaný do nákladov. Zostáva {{credits}} kreditov plánu.",
    calls:
      "{{provider}}: bez API. Odhad podľa evidovaného počtu účtovaných volaní: {{count}}.",
    native: "{{provider}}: zostáva {{count}} {{unit}}",
    noBalance: "{{provider}}: zostatok nie je dostupný ({{reason}})",
    neverRun: "nikdy nespustené",
    cap: "Dnešný bezplatný limit: {{used}} / {{limit}} kreditov ({{percent}})",
    liability:
      "Záväzok z kreditov: {{credits}} kreditov v hodnote {{amount}} v používateľských peňaženkách ({{holders}})",
    pool: "Bezplatný fond: zostáva {{credits}} kreditov v rámci limitu",
    active:
      "Aktivita za 24 h: prihlásení používatelia {{users}}, peňaženky {{wallets}}, minuté kredity {{credits}}",
    noBreaches: "Žiadne prekročenie prahov za 24 h",
    breaches: "Prekročenia prahov za 24 h: {{count}}",
    critical: "KRITICKÉ",
    warning: "UPOZORNENIE",
    credentials: "prístupové údaje k API",
    ledger: "evidencia platieb Whop",
  },
  profit: {
    periodInvalid:
      "Dátum konca musí byť rovnaký alebo neskorší ako dátum začiatku.",
    periodFrom: "Od",
    periodTo: "Do",
    run: "Zobraziť výkaz",
    back: "Späť",
    openFullPl: "Celý výkaz ziskov a strát",
    loading: "Načítava sa mesačný výsledok…",
    selectCompany: "Vyberte firmu pre zobrazenie mesačného výsledku.",
    unallocatedRevenue:
      "Zaúčtované výnosy bez priradenia k modelom: {{amount}}",
    estimatedCosts: "Odhadované náklady na modely: {{amount}}",
    usageValue: "Platená spotreba ocenená známymi nákupnými cenami: {{amount}}",
    estimatedMargin: "Odhadovaná marža zo spotreby: {{amount}}",
    marginUnknown:
      "Marža nie je dostupná. Chýbajú údaje o financovaní alebo hodnote platenej spotreby.",
    missingPrice:
      "Pri {{credits}} spotrebovaných kreditoch chýba potvrdená nákupná cena.",
    title: "Mesačný výkaz ziskov a strát",
    description:
      "Skontrolujte zaúčtované výnosy, náklady a výsledok za zvolený mesiac.",
    revenue: "Čisté výnosy",
    expenses: "Náklady",
    net: "Čistý zisk alebo strata",
    empty: "Za tento mesiac nie sú zaúčtované žiadne výnosy ani náklady.",
    areas: "Zdroje nákladov",
    signedExpenseAreas:
      "Storná a ostatné dobropisy znižujú náklady. Záporná suma znamená, že v tomto mesiaci prevýšili zaúčtované náklady.",
    openLedger: "Zobraziť účtovné zápisy",
    noAccounts: "Žiadne pohyby.",
    estimatesHint:
      "Odhady v USD podľa spotreby najviac {{limit}} modelov u priradených poskytovateľov. Prehľad vynecháva paušály a náklady bez údajov o spotrebe.",
    estimatesEmpty:
      "Pre tento výber nie sú k dispozícii odhady nákladov na modely.",
    unknownModel: "Neidentifikovaný model",
    paid: "Zakúpené kredity: {{amount}}",
    free: "Bezplatný limit: {{amount}}",
    gifted: "Darované kredity: {{amount}}",
    unknownFunding: "Neznámy zdroj financovania: {{amount}}",
    missing:
      "Chýbajú presné údaje o nákladoch na {{credits}} spotrebovaných kreditov.",
  },
  suppliers: {
    bankTransaction: "Banková transakcia",
    bankLoading: "Načítava sa banková transakcia…",
    bankUnavailable: "Overená banková transakcia nie je dostupná.",
    previewBankLink: "Skontrolovať priradenie dokladu",
    linkToBankBill: "Priradiť doklad",
    bankDraftBill: "Faktúra z bankovej transakcie (nepovinné)",
    sponsorshipSource: "Sponzorstvo tvorcu",
    confirmSeparateBankBill:
      "Potvrdzujem, že ide o samostatný výdavok mimo návrhov z banky",
    possibleBankDuplicate:
      "Faktúra vytvorená z bankového dokladu má podobné údaje. Vyberte ju na priradenie dokladu alebo potvrďte, že ide o samostatný výdavok.",
    monthlyReview: "Mesačný náhľad zdrojov",
    monthlyReviewHint:
      "Skontrolujte uložené merania a potvrdené doklady o predplatbách za tento mesiac. Pri neúplných intervaloch môžu údaje chýbať.",
    counterTotal: "Spotreba podľa počítadla (USD): {{amount}}",
    estimatedTotal: "Odhadovaná spotreba (USD): {{amount}}",
    unclassifiedTotal: "Spotreba bez určeného podkladu (USD): {{amount}}",
    readingCoverage:
      "Počet meraní: {{readings}}. Chýbajú náklady za interval: {{missing}}.",
    receiptTotal:
      "Potvrdené predplatby: {{amount}} v {{count}} dokladoch, zaúčtovaných: {{posted}}.",
    noReceipts: "Za tento mesiac nie sú potvrdené doklady o predplatbách.",
    ledgerPrepaid: "Zaúčtovaný zostatok predplatieb",
    estimates: "Odhadované náklady na modely",
    estimatesHint:
      "{{limit}} najvyšších odhadov podľa spotreby u priradených poskytovateľov. Prehľad vynecháva paušály a náklady bez údajov o spotrebe.",
    month: "Mesiac (RRRR-MM)",
    monthly: "Zaúčtované mesačné náklady",
    noMonthly: "Za tento mesiac nie sú zaúčtované žiadne náklady.",
    area: {
      referral: "Provízie za odporúčanie",
      provider: "Poskytovatelia",
      processor: "Spracovanie platieb",
      sponsorship: "Sponzorstvo",
      supplier: "Ostatné doklady od dodávateľov",
      unallocated: "Nepriradené",
    },
    spendBasis: {
      counter: "Počítadlo spotreby poskytovateľa",
      "balance-delta": "Odhad podľa zmeny zostatku",
      "usage-estimate": "Odhad podľa internej spotreby",
    },
    title: "Doklady od dodávateľov",
    description:
      "Skontrolujte zostatky u poskytovateľov a dodávateľské doklady.",
    record: "Evidovať dodávateľský doklad",
    recordDescription:
      "Pred vytvorením faktúry alebo účtovného zápisu skontrolujte pôvodný doklad.",
    company: "Spoločnosť",
    vendor: "Dodávateľ",
    chooseSupplier: "Vybrať dodávateľa",
    operation: "Operácia",
    provider: "Poskytovateľ",
    reference: "Referencia dokladu",
    invoiceReference: "Číslo dodávateľskej faktúry",
    servicePeriodStart: "Začiatok obdobia služby (RRRR-MM-DD)",
    servicePeriodEnd: "Koniec obdobia služby (RRRR-MM-DD)",
    date: "Dátum účtovania (RRRR-MM-DD)",
    gross: "Suma vrátane dane",
    tax: "Potvrdená suma dane",
    currency: "Mena (EUR, USD alebo PLN)",
    memo: "Opis",
    preview: "Len náhľad",
    debit: "Účet Má dať alebo nákladový účet",
    credit: "Účet Dal",
    result: "Výsledok",
    balances: "Zostatky u poskytovateľov",
    observed: "Zistený zostatok",
    interval: "Náklady za posledný interval bez overeného podkladu",
    unavailable: "Nedostupné",
    recent: "Posledné doklady",
    noBindings: "Tejto spoločnosti nie je priradený žiadny poskytovateľ.",
    noEvidence: "Zatiaľ ste nezaevidovali žiadny dodávateľský doklad.",
    loading: "Načítavajú sa doklady od dodávateľov…",
    selectCompany: "Vyberte firmu pre zobrazenie dokladov od dodávateľov.",
    run: "Zobraziť doklady od dodávateľov",
    previewEvidence: "Zobraziť náhľad dokladu",
    invalidReasons: {
      referralPayout: "Táto žiadosť o výplatu neexistuje.",
      vendor: "Vyberte dodávateľa.",
      payoutRecipient:
        "E-mail dodávateľa sa musí zhodovať s overeným e-mailom príjemcu výplaty.",
      binding: "Vyberte aktívneho dodávateľa a službu na prepojenie.",
      reference: "Zadajte referenciu dokladu.",
      providerNotBound:
        "Táto služba nie je v tejto spoločnosti prepojená s dodávateľom.",
      servicePeriod: "Zadajte začiatok a koniec obdobia služby, začiatok skôr.",
      fields: "Zadajte dátum, menu, sumu, popis a účty.",
      vendorInactive: "Tento dodávateľ je neaktívny.",
      currency: "Priame zaúčtovanie musí byť v mene spoločnosti.",
      period: "Tento dátum nepokrýva žiadne otvorené účtovné obdobie.",
      accounts:
        "Tieto účty k zaúčtovaniu nesedia: MD náklad alebo náklad budúcich období, D banka, pokladnica alebo náklad budúcich období.",
      prepaidBalance:
        "Účet nákladov budúcich období k tomuto dátumu túto sumu nepokrýva.",
      billLine: "Suma a daň netvoria platnú položku faktúry.",
      bankDraft:
        "Bankový návrh potrebuje položku faktúry a referenciu faktúry.",
      posting: "Zaúčtovanie sa nepodarilo. Skontrolujte účty a obdobie.",
    },
    conflict: "Táto referencia je už priradená k inému dokladu.",
    taxHint: "Zadajte 0, ak pôvodný doklad potvrdzuje, že sa daň neuplatňuje.",
    referralHint:
      "Vyberte dodávateľa s overenou e-mailovou adresou príjemcu. Z dokladu o provízii opíšte sumu s daňou, menu a daň. Žiadosť o výplatu uvádza iba kredity.",
    evidenceHint:
      "Použite pôvodné potvrdenie alebo výpis. Samotný zostatok u poskytovateľa nestačí.",
    openBill: "Otvoriť faktúru",
    openJournal: "Otvoriť účtovný zápis",
    banked:
      "Zistené zostatky a náklady slúžia na kontrolu. Historické náklady môžu byť odhadnuté.",
    kind: {
      processorFee: "Použitie overeného poplatku za spracovanie platby",
      fundBill: "Dodávateľská faktúra za predplatbu",
      bind: "Priradenie poskytovateľa",
      bill: "Dodávateľská faktúra",
      fund: "Dobitie predplateného zostatku",
      consume: "Čerpanie predplateného zostatku",
      paid: "Evidencia uhradeného nákladu",
      sponsorship: "Použitie záznamu o sponzorstve",
      referral: "Pripraviť doklad k provízii",
    },
    outcome: {
      linked: "Dodávateľský doklad je priradený",
      preview: "Náhľad je overený",
      bound: "Poskytovateľ je priradený",
      bill: "Návrh faktúry je vytvorený",
      posted: "Zápis je zaúčtovaný",
      replayed: "Doklad je už zaevidovaný",
      review:
        "Vyžaduje sa kontrola. Samotný zdrojový záznam nedokladá vyrovnanie v mene spoločnosti ani daň.",
    },
  },
  openRouterReconciliation: {
    window: "{{from}} – {{to}} UTC",
    modelDay: "{{day}} · {{model}}",
    title: "Porovnanie fakturácie OpenRouter",
    failed: "Aktivitu sa nepodarilo porovnať.",
    empty: "V tomto období UTC nie je žiadna aktivita ani evidovaný náklad.",
    row: "OpenRouter {{provider}} USD · evidencia {{ledger}} USD · rozdiel {{delta}} USD · {{requests}} požiadaviek",
    gap: "Rozdiel fakturácie OpenRouter pre {{model}} dňa {{day}} UTC. OpenRouter {{provider}} USD, evidencia {{ledger}} USD, rozdiel {{delta}} USD.",
  },
  openUncensoredReconciliation: {
    window: "OpenUncensored za {{day}} (UTC). {{outcome}}",
    balanceGap: "Chýba jeden z odpočtov zostatku o polnoci UTC.",
    invalidBalance:
      "Jeden z odpočtov zostatku o polnoci UTC sa nepodarilo overiť.",
    credentialChanged: "Medzi odpočtami sa zmenil kľúč API.",
    fundingUnresolved:
      "Dobitia a úpravy zostatku za toto obdobie nie sú potvrdené.",
    missingAttempts: "Údaje o nákladoch na pokusy chýbajú alebo sú neúplné.",
    partialComparison:
      "Z peňaženky sa minulo {{actual}}. Evidované pokusy stáli {{recorded}} ({{drift}}). Na overenie hranice 5 % chýbajú náklady na niektoré pokusy.",
    withinLimit:
      "Zo zostatku sa odpočítalo {{actual}}. Zaznamenané pokusy stáli {{recorded}}. Odchýlka {{drift}} je v rámci hranice 5 %.",
    drift:
      "Zo zostatku sa odpočítalo {{actual}}. Zaznamenané pokusy stáli {{recorded}}. Absolútna odchýlka {{drift}} presahuje 5 %.",
    zeroSpend:
      "Zo zostatku sa nič neodpočítalo. Zaznamenané pokusy stáli {{recorded}}.",
    readFailed: "Údaje na porovnanie nákladov sa nepodarilo načítať.",
  },
  spendAlert: {
    coveredWithinRounding:
      "Naše zaznamenané využitie pokrýva platbu s odchýlkou zodpovedajúcou zaokrúhľovaniu dokladov.",
    timingWithinRounding:
      "Zaznamenané využitie a poplatky v spracovaní pokrývajú platbu s odchýlkou zodpovedajúcou zaokrúhľovaniu dokladov.",
    checkKeyActivity:
      "V prehľade poskytovateľa skontrolujte využitie tohto kľúča za rovnaké obdobie a porovnajte ho s miestnou evidenciou.",
    checkWalletActivity:
      "Skontrolujte pohyby v peňaženke poskytovateľa za rovnaké obdobie a porovnajte ich s miestnou evidenciou.",
    debitWindow: "Porovnávané obdobie: {{window}}.",
    ledgerEstimate:
      "Odhad nákladov podľa našej evidencie využitia: {{amount}}.",
    titleUnexplained: "Nevysvetlené výdavky u poskytovateľa",
    titleUnverified: "Výdavky u poskytovateľa na overenie",
    titleTiming: "Výdavky u poskytovateľa s platbami v spracovaní",
    titleExplained: "Výdavky u poskytovateľa zodpovedajú nášmu využitiu",
    remaining:
      "V miestnej evidencii využitia zostáva z tejto platby nevysvetlených {{amount}}.",
    ledgerUnavailable:
      "Miestna evidencia využitia nebola dostupná. Na overenie zostáva {{amount}}.",
    timingOnly:
      "Platbu vysvetľuje zaznamenané využitie a poplatky v spracovaní.",
    ourUsage: "Platbu vysvetľuje naše zaznamenané využitie.",
    breakdown:
      "Vysvetlené naším využitím: {{explained}}. Nevysvetlené: {{unexplained}}. V spracovaní alebo účtované oneskorene: {{timing}}.",
    modelDayBilling:
      "Poskytovateľ účtuje podľa modelu a dňa v UTC. Peňaženka zobrazuje celkovú platbu.",
    sharedKey:
      "Vývojové a produkčné prostredie používajú rovnaký kľúč poskytovateľa. Evidencia zahŕňa iba toto prostredie.",
    walletScope:
      "Porovnanie vychádza z peňaženky poskytovateľa a miestnej evidencie. Peňaženku môžu používať aj iné kľúče alebo prostredia.",
    keyScope:
      "Porovnanie vychádza z počítadla využitia sledovaného kľúča a evidencie tohto prostredia.",
    receiptsExplained:
      "Záznamy o účtovaní od poskytovateľa vysvetľujú nárast používania služby {{provider}}.",
    receiptCost: "Za toto obdobie je v záznamoch poskytovateľa spolu {{cost}}.",
    explained:
      "Účtovná evidencia vysvetľuje nárast spotreby u poskytovateľa {{provider}}.",
    unexplained: "Možné zneužitie kľúča poskytovateľa {{provider}}.",
    ledgerAboveProvider:
      "{{provider}} zaúčtoval {{spend}}. Evidencia uvádza vyššie náklady.",
    underRecorded: "Evidencia vykazuje príliš nízke náklady na {{provider}}.",
    estimateGap:
      "Poskytovateľ vykázal náklady o {{gap}} vyššie, než uvádza evidencia. Evidencia zahŕňa odhadované náklady vo výške {{estimated}}.",
    cap: "Výdavky za {{hours}} h: {{spend}} ({{rate}}/h, limit {{cap}}/h).",
    drain:
      "Hodinové výdavky {{rate}}/h sú {{ratio}}-násobkom priebežného priemeru {{baseline}}/h za posledných {{coveredHours}} h s dostupnými údajmi. Povolený násobok: {{limit}}.",
    dailyCap:
      "Z peňaženky sa {{day}} (UTC) odpísalo {{spend}}. Denný limit je {{cap}}.",
    dailyDrain:
      "Z peňaženky sa {{day}} (UTC) odpísalo {{spend}}. To je {{ratio}}-násobok denného priemeru {{baseline}} z {{days}} dní s dostupnými údajmi. Limit je {{limit}}-násobok.",
    ledgerCost:
      "Evidované náklady na poskytovateľov za toto obdobie: {{cost}}.",
    absorbedCost:
      "Z toho {{cost}} pripadá na pokusy, ktoré poskytovateľ vyúčtoval, no žiadnemu používateľovi sme ich neúčtovali (náklad nesieme sami).",
    topWallets: "Peňaženky s najvyššou spotrebou kreditov: {{wallets}}.",
  },
  category: "Financie",
  documents: {
    status: "Stav",
    activeFilters: "{{label}} sú aktívne",
    loadFailed: "Doklady sa nepodarilo načítať",
    loadFailedHint: "Skúste zoznam načítať znova.",
    scopeDenied: "K vybraným dokladom nemáte prístup.",
    retry: "Načítať znova",
    openAction: "Otvoriť",
    pickAction: "Vybrať",
    pageSingle: "Strana {{page}} z {{pages}} · {{total}} výsledok",
    clearCompany: "Zrušiť filter firmy",
    clearCustomer: "Zrušiť filter zákazníka",
    pageTotals: "Spolu · {{currency}}",
    pageDocumentCount: "Počet dokladov na tejto strane: {{count}}",
    search: "Vyhľadať doklady",
    matches: "Nájdené doklady ({{count}})",
    emptyTitle: "Filtrom nezodpovedajú žiadne doklady",
    emptyHint: "Upravte vyhľadávanie alebo filtre a skúste to znova.",
    allCompanies: "Všetky dostupné firmy",
    chooseCompany: "Vybrať firmu",
    allCustomers: "Všetci zákazníci",
    chooseCustomer: "Vybrať zákazníka",
    apply: "Použiť filtre",
    clear: "Zrušiť filtre",
    page: "Strana {{page}} z {{pages}} · Počet výsledkov: {{total}}",
    previous: "Predchádzajúca strana",
    next: "Nasledujúca strana",
    select: "Vybrať {{reference}}",
    open: "Otvoriť {{reference}}",
    noReference: "Bez referencie",
    invoices: "Odberateľské faktúry",
    bills: "Dodávateľské faktúry",
    estimates: "Cenové ponuky",
    heading: "Obchodné doklady",
  },
  tags: {
    finance: "financie",
    vibeSense: "vibe-sense",
  },
  enums: {
    source: {
      stripe: "Stripe",
      nowpayments: "NOWPayments",
      whop: "Whop",
      openrouter: "OpenRouter",
      nanoGpt: "NanoGPT",
      venice: "Venice",
      uncensoredAi: "uncensored.ai",
      gab: "Gab AI",
      freedomGpt: "FreedomGPT",
      modelsLab: "ModelsLab",
      aimlApi: "AI/ML API",
      edenAi: "Eden AI",
      mojeek: "Mojeek",
      yep: "Yep",
      brave: "Brave Search",
      kagi: "Kagi",
      openUncensored: "OpenUncensored",
    },
    provider: {
      all: "Všetci poskytovatelia",
    },
    eventKind: {
      charge: "Platba",
      refund: "Vrátenie platby",
      protectiveRefund: "Ochranné vrátenie platby",
      dispute: "Spor o platbu",
      cancellation: "Zrušenie",
      payout: "Výplata",
      fee: "Poplatok spracovateľa platieb",
    },
    runStatus: {
      ok: "OK",
      skipped: "Vynechané",
      failed: "Zlyhalo",
    },
    alertType: {
      lowBalance: "Nízky predplatený zostatok",
      negativeMargin: "Záporná marža",
      thinMargin: "Nízka marža",
      balanceDrain: "Rýchly úbytok zostatku",
      spendSpike: "Náhly nárast výdavkov",
      refundSpike: "Náhly nárast vrátených platieb",
      disputeSpike: "Náhly nárast sporov o platby",
      cancellationSpike: "Nárast počtu ukončených platených predplatných",
      supplierBankGap: "Doklady dodávateľov bez bankovej platby",
      billingGap: "Rozdiel vo fakturácii",
      checkoutStall: "Platby sa nedokončujú",
    },
    severity: {
      warning: "Upozornenie",
      critical: "Kritické",
    },
    threshold: {
      openrouterAutoTopUpFloorUsd:
        "Prah upozornenia na automatické dobitie OpenRouter (USD)",
      openrouterAutoTopUpGraceHours:
        "Lehota na automatické dobitie OpenRouter (hodiny)",
      gabLowBalanceCredits: "Minimálny zostatok Gab AI (kredity)",
      uncensoredAiLowBalanceUsd:
        "Minimálny zostatok na API kľúčoch uncensored.ai (USD)",
      freedomGptLowBalanceCredits: "Minimálny zostatok FreedomGPT (kredity)",
      nanoGptAutoTopUpFloorUsd:
        "Prah upozornenia na automatické dobitie NanoGPT (USD)",
      nanoGptAutoTopUpGraceHours:
        "Lehota na automatické dobitie NanoGPT (hodiny)",
      veniceAutoTopUpFloorUsd:
        "Prah upozornenia na automatické dobitie Venice (USD)",
      modelsLabLowBalanceUsd:
        "Minimálny zostatok ModelsLab (USD, ručné dobitie)",
      aimlApiAutoTopUpFloorUsd:
        "Prah upozornenia na automatické dobitie AI/ML API (USD)",
      aimlApiAutoTopUpGraceHours:
        "Lehota na automatické dobitie AI/ML API (hodiny)",
      edenAiLowBalanceUsd: "Minimálny zostatok Eden AI (USD)",
      mojeekLowBalanceUsd: "Minimálny zostatok Mojeek (USD)",
      yepLowBalanceUsd: "Minimálny zostatok Yep (USD)",
      braveLowBalanceUsd: "Minimálny zostatok Brave Search (USD)",
      kagiLowBalanceUsd: "Minimálny zostatok Kagi (USD)",
      openUncensoredLowBalanceUsd: "Minimálny zostatok OpenUncensored (USD)",
      veniceAutoTopUpGraceHours:
        "Lehota na automatické dobitie Venice (hodiny)",
      marginFloorPct: "Minimálna marža (%)",
      drainMultiplier:
        "Násobok rýchleho čerpania (priemer za predchádzajúce obdobie)",
      hourlySpendCapUsd: "Hodinový limit výdavkov na poskytovateľa ($/h)",
      minSpikeUsd: "Najnižšie výdavky na vyhodnotenie nárastu ($)",
      refundRatePct: "Limit podielu vrátených platieb (% všetkých platieb)",
      disputeCountDaily: "Spory za deň",
      cancellationMultiplier:
        "Nárast počtu zrušení (násobok priemeru za predchádzajúce obdobie)",
      cancellationMin: "Najnižší počet zrušení na vyhodnotenie nárastu",
      billingGapPct: "Limit rozdielu vo fakturácii (% nad fakturovanou sumou)",
      alertDedupHours: "Interval opakovania upozornenia (hodiny)",
      minRevenueUsd: "Minimálne denné výnosy na vyhodnotenie marže ($)",
      minCostUsd: "Minimálne denné náklady na vyhodnotenie marže ($)",
    },
    scope: {
      all: "Všetko",
      balances: "Iba zostatky u poskytovateľov",
      revenue: "Iba tržby",
    },
    costCoverage: {
      complete: "Úplné",
      partial: "Čiastočné údaje o nákladoch",
      none: "Náklady nie sú známe",
    },
    metric: {
      stripeRevenue: "Peňažné príjmy cez Stripe (hrubé, $)",
      nowpaymentsRevenue: "Peňažné príjmy cez NOWPayments (hrubé, $)",
      netRevenue: "Čisté peňažné príjmy po vrátených platbách ($)",
      refunds: "Vrátené platby zákazníkom ($)",
      customerRefundRate: "Podiel platieb vrátených zákazníkom",
      protectiveRefunds: "Ochranné vrátenia ($)",
      upstreamCost: "Výdavky na poskytovateľov podľa zmien zostatku ($)",
      internalBilled: "Spotrebované kredity v cenníkovej cene ($)",
      grossMarginUsd: "Krycia marža, starší výpočet ($)",
      grossMarginPct: "Krycia marža, starší výpočet (%)",
      providerSpend: "Výdavky na poskytovateľa ($)",
      providerBalance: "Zostávajúci zostatok u poskytovateľa ($)",
      providerBalanceNative:
        "Zostávajúci zostatok u poskytovateľa (kredity poskytovateľa)",
      providerCost:
        "Náklady na poskytovateľov podľa našich záznamov využitia ($)",
      costTotal: "Celkové náklady na všetkých poskytovateľov ($)",
      costPaid: "Náklady na poskytovateľov pri platenom využití ($)",
      costFree: "Náklady na poskytovateľov pri bezplatnom využití ($)",
      consumedList: "Spotrebované kredity v cenníkovej cene ($)",
      earned:
        "Výnosy zo spotrebovaných platených kreditov v ich nákupnej cene ($)",
      freeList: "Spotrebované bezplatné kredity v cenníkovej cene ($)",
      aiMarginUsd:
        "Marža AI: výnosy po odpočítaní nákladov na poskytovateľov ($)",
      aiMarginPct: "Marža AI (% z výnosov)",
      paidMarginUsd: "Marža plateného používania ($)",
      paidMarginPct: "Marža plateného používania (%)",
      alerts: "Vyvolané upozornenia",
    },
  },
  marginGuard: {
    title: "Strážca marže poskytovateľov",
    titleShort: "Strážca marže",
    description:
      "Denná kontrola posledného uzavretého dňa UTC: výdavky z peňaženky každého poskytovateľa oproti našej evidencii plus pokusy na naše náklady a zaznamenaný náklad každého modelu oproti účtovaným kreditom. Pošle e-mail na hi@ a thea@, keď niečo klesne pod 30 % čistej marže.",
    taskName: "Strážca marže poskytovateľov",
    taskDescription:
      "Denne: označí každého poskytovateľa a model pod 30 % čistej marže za posledný uzavretý deň UTC.",
    fields: {
      dryRun: {
        label: "Skúšobný beh",
        description: "Vypočítať a zobraziť, bez e-mailu",
      },
    },
    response: {
      windowFrom: "Začiatok obdobia (UTC)",
      windowTo: "Koniec obdobia (UTC)",
      providersChecked: "Skontrolovaní poskytovatelia",
      modelsChecked: "Skontrolované modely",
      belowTarget: "Pod 30 % čistého alebo nad cenníkovou cenou",
      reconcile: "Zosúladenie peňaženky a náklady, ktoré nesieme sami",
      alertsSent: "Odoslané upozornenia",
    },
    success: {
      title: "Kontrola marže hotová",
      description:
        "Poskytovatelia a modely skontrolované voči cieľu 30 % netto",
    },
  },
  ingest: {
    runway: {
      autoTopUpDue:
        "Zostatok klesol pod hranicu {{amount}} pre automatické dobitie. Skontrolujte, či už bolo dobitie pripísané.",
      autoTopUpFailed:
        "Posledné automatické dobitie zlyhalo. Skontrolujte spôsob platby za dobitia pri poklese zostatku pod {{amount}}.",
      balance:
        "Pri výdavkoch {{rate}} za hodinu vydrží zostatok {{balance}} u poskytovateľa {{provider}} ešte približne {{hours}} h.",
      assigned:
        "Pri výdavkoch {{rate}} za hodinu vydrží kredit {{balance}} na aktívnych kľúčoch API u poskytovateľa {{provider}} ešte približne {{hours}} h.",
      unverified:
        "Aktuálny zostatok sa nepodarilo overiť. Skontrolujte zostatok a nedávne čerpanie u poskytovateľa.",
      assign: "Priraďte {{amount}} z peňaženky účtu k aktívnemu kľúču API.",
      topUp: "Dobite kredit alebo zistite, ktoré požiadavky spôsobujú výdavky.",
    },
    title: "Import finančných údajov",
    titleShort: "Importovať",
    description:
      "Načíta skutočné tržby zo Stripe, Whop a NOWPayments aj zostatky u poskytovateľov bez zmien v zdrojových účtoch. Vypočíta dennú maržu a vytvorí upozornenia. Žiadne peniaze sa neprevedú.",
    task: {
      balancesName: "Synchronizácia zostatkov poskytovateľov",
      revenueName: "Synchronizácia tržieb",
      balances:
        "Každých 15 minút načíta zostatky poskytovateľov, spočíta výdavky a upozorní na rýchle čerpanie alebo náhle nárasty.",
      revenue:
        "Denne načíta tržby zo Stripe, Whop a NOWPayments, zhrnie maržu a upozorní na vrátené platby, platobné spory a nízku maržu.",
    },
    fields: {
      scope: {
        label: "Rozsah",
        description: "Údaje na načítanie",
      },
      dryRun: {
        label: "Skúšobný režim",
        description: "Načítať a vypočítať údaje bez zápisu a odosielania",
      },
      windowDays: {
        label: "Obdobie tržieb (dni)",
        description:
          "Počet dní spätne na opätovné načítanie tržieb. Predvolená hodnota: 3.",
      },
      backfillFrom: {
        label: "Doplniť údaje od dátumu (YYYY-MM-DD)",
        description:
          "Prepočíta tržby a denné súhrny od tohto dátumu UTC po koncový dátum. Skúšobný režim zobrazí náhľad. Pri bežnom importe nechajte pole prázdne.",
      },
      backfillTo: {
        label: "Doplniť údaje do dátumu (YYYY-MM-DD)",
        description: "Posledný deň prepočtu v UTC. Predvolený je dnešok.",
      },
    },
    response: {
      dryRun: "Skúšobný režim",
      ranAt: "Čas spustenia",
      sources: "Zdroje",
      days: "Denné peňažné príjmy a výdavky na poskytovateľov",
      alertsRaised: "Vyvolané upozornenia",
      alertsSuppressed: "Potlačené duplicitné upozornenia",
      alerts: "Upozornenia",
    },
    widget: {
      hint: "Načíta iba naše vlastné účty. Zdroj bez rozhrania API vynechá a zaznamená dôvod.",
      submit: "Spustiť import",
      submitting: "Prebieha načítanie…",
      result: "Výsledok importu",
      resultDry: "Skúšobný režim bez zápisu údajov a bez odosielania",
      events: "Počet riadkov: {{count}}",
      margin:
        "Denné peňažné príjmy a výdavky na poskytovateľov. Údaje o peňažných tokoch.",
      dayLine: "Príjmy: {{cash}} · Výdavky na poskytovateľov: {{cost}}",
      costUnknown: "náklady nie sú známe",
      alerts: "Upozornenia: vyvolané {{raised}}, potlačené {{suppressed}}",
    },
  },
  status: {
    title: "Financie",
    titleShort: "Náklady a marža",
    description:
      "Tržby a náklady na poskytovateľov: zostatky, marža, upozornenia a prahy.",
    response: {
      lastIngestAt: "Posledný pokus o synchronizáciu",
      lastSuccessfulIngestAt: "Posledná úspešná synchronizácia zdroja",
      asOf: "Čas kontroly stavu",
      sources: "Zdroje",
      week: "Posledných 7 dní",
      days: "Denná marža AI a peňažné toky",
      alerts: "Nedávne upozornenia",
      thresholds: "Prahové hodnoty",
      quotaRoutes: "Trasy s kvótou plánu",
    },
    widget: {
      back: "Späť",
      title: "Financie",
      refresh: "Obnoviť",
      runIngest: "Spustiť import",
      loading: "Načítavajú sa finančné údaje…",
      lastIngest: "Posledný pokus o synchronizáciu: {{when}}",
      lastSuccessful: "Posledná úspešná synchronizácia: {{when}}",
      snapshot: "Posledné načítanie od poskytovateľa: {{when}}",
      stale: "Neaktuálny zostatok",
      noBalance: "Zostatok nebol nahlásený",
      noSources: "Žiadny finančný zdroj zatiaľ neposkytol údaje.",
      never: "nikdy",
      neverRun: "Zatiaľ nespustené",
      margin: {
        title: "Marža AI (posledných 7 dní)",
        earned: "Výnosy zo spotrebovaných platených kreditov",
        cost: "Náklady na poskytovateľov",
        margin: "Marža AI",
        pct: "Marža AI (%)",
        paidPct: "Marža plateného používania (%)",
        basis:
          "Výnosy zodpovedajú spotrebovaným plateným kreditom v ich nákupnej cene. Náklady zahŕňajú používanie u poskytovateľov vrátane bezplatných kreditov v cenníkovej hodnote {{free}}.",
        cash: "Čisté peňažné príjmy: {{net}}, poplatky spracovateľa platieb: {{fees}}. Peňažný tok bez odpočítania nákladov na poskytovateľov.",
        cashDay: "Príjmy: {{net}}",
        empty: "Za posledných 7 dní nebolo zaznamenané žiadne využitie.",
        missingPct: "Bez výnosov",
      },
      quota: {
        title: "Tempo čerpania kvóty plánu",
        usage:
          "{{provider}}: tento mesiac použitých {{used}} z {{plan}} kreditov. Limit tempa {{pace}}, rezerva {{reserve}}.",
        open: "Otvorená: trasy špičkových modelov používajú kredity z plánu",
        pace: "Pozastavená: predbieha mesačné tempo, s plynutím mesiaca sa znova otvorí",
        exhausted: "Zatvorená: zostala len rezerva",
        stale: "Zatvorená: údaj o pláne je zastaraný",
        noReading: "Zatvorená: zatiaľ bez údaja o pláne",
        other: "Zatvorená",
        burn: "Vyčerpanie na konci mesiaca: limit tempa zvýšený na rezervu",
        resets: "Kredity expirujú {{when}}",
      },
      providers: {
        title: "Zostatky u poskytovateľov",
        lastSpend: "Výdavky od poslednej kontroly: {{amount}}",
        lastSpendEstimate:
          "Odhadované výdavky od poslednej kontroly: {{amount}}",
        previousDaySpend: "Poplatky za API za deň {{day}} (UTC): {{amount}}",
        lastNativeSpend:
          "Poplatky za API do konca poslednej úplnej hodiny: {{amount}}",
        noSpend: "Výdavky zatiaľ neboli zmerané",
      },
      revenue: {
        title: "Zdroje tržieb",
        fallback: "Náhradný zdroj: vlastná evidencia",
      },
      alerts: {
        title: "Nedávne upozornenia",
        empty: "Žiadne zaznamenané upozornenia",
      },
      thresholds: {
        title: "Prahové hodnoty",
        hint: "Predvolené hodnoty platia, kým nenastavíte vlastnú hodnotu. Upozornenie sa zopakuje najviac raz za zvolené obdobie.",
        custom: "Vlastné",
        default: "Predvolené",
        edit: "Upraviť",
      },
    },
  },
  thresholds: {
    title: "Nastaviť finančnú prahovú hodnotu",
    titleShort: "Nastaviť prahovú hodnotu",
    description:
      "Nastavte vlastný prah upozornenia. Po vypnutí vlastného nastavenia sa použije predvolená hodnota.",
    fields: {
      key: {
        label: "Prahová hodnota",
        description: "Limit, ktorý chcete zmeniť",
      },
      value: { label: "Hodnota", description: "Nový limit" },
      enabled: {
        label: "Použiť túto hodnotu",
        description: "Vypnuté: použije sa predvolená hodnota",
      },
      note: {
        label: "Poznámka",
        description: "Dôvod nastavenia limitu",
        placeholder: "Napr. týždeň spustenia, očakávané vrátenia platieb",
      },
    },
    response: { key: "Uložená prahová hodnota" },
    widget: {
      back: "Späť",
      hint: "Zmeny sa použijú pri nasledujúcom importe.",
    },
  },
  series: {
    title: "Finančné časové rady",
    titleShort: "Financie",
    description:
      "Časové rady finančného monitorovania: tržby podľa spracovateľa platieb, čisté tržby, náklady, marža, výdavky a zostatky u poskytovateľov a upozornenia.",
    fields: {
      resolution: {
        label: "Časové rozlíšenie",
        description: "Dĺžka časového intervalu",
      },
      range: { label: "Rozsah", description: "Časové obdobie na načítanie" },
      lookback: {
        label: "Intervaly pred začiatkom rozsahu",
        description: "Počet intervalov pred začiatkom rozsahu",
      },
      metric: {
        label: "Ukazovateľ",
        description: "Časový rad, ktorý chcete zobraziť",
      },
      provider: {
        label: "Poskytovateľ",
        description: "Filtrovať výdavky na poskytovateľov a ich zostatky",
      },
      costProvider: {
        label: "Poskytovateľ na filtrovanie nákladov",
        description:
          "ID poskytovateľa API na priradenie nákladov, napríklad openrouter, nano-gpt alebo unattributed",
      },
      result: {
        label: "Časový rad",
        description: "Časové rady finančných údajov",
      },
      meta: { label: "Metadáta", description: "Metadáta spracovania" },
    },
  },
  errors: {
    validation: {
      title: "Neplatné vstupné údaje",
      description: "Skontrolujte zvýraznené polia",
    },
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Prihláste sa ako správca.",
    },
    forbidden: {
      title: "Iba pre správcov",
      description: "Finančné nástroje vyžadujú oprávnenie správcu",
    },
    notFound: {
      title: "Záznam sa nenašiel",
      description: "Záznam neexistuje.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Záznam sa medzičasom zmenil. Obnovte údaje a skúste to znova.",
    },
    server: {
      title: "Chyba servera",
      description: "Požiadavku sa nepodarilo dokončiť.",
    },
    network: {
      title: "Chyba siete",
      description: "Požiadavka sa nedostala na server.",
    },
    unknown: {
      title: "Neznáma chyba",
      description: "Nastala neočakávaná chyba.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Najprv uložte alebo zrušte zmeny",
    },
    invalidThreshold: "Zadajte nezápornú hodnotu prahu",
    ingestFailed: "Import finančných údajov zlyhal: {{error}}",
    backfill: {
      invalidRange:
        "Zadajte platný počiatočný dátum (YYYY-MM-DD), ktorý je najneskôr v deň konca rozsahu.",
      tooWide:
        "Obdobie na doplnenie údajov je príliš dlhé. Najvyšší počet dní na jedno spustenie: {{max}}.",
    },
  },
  success: {
    title: "Hotovo",
    description: "Uložené",
  },
};
