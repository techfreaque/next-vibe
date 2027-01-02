import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    openRepaymentsByEmployee: "Dlžné podľa zamestnancov",
    openRepaymentsTotal: "Dlžné zamestnancom",
  },
  category: "Výdavky a cesty",
  tags: {
    expenses: "Výdavky",
  },
  enums: {
    reportStatus: {
      draft: "Koncept",
      submitted: "Odoslané",
      approved: "Schválené",
      refused: "Zamietnuté",
      posted: "Zaúčtované",
      paid: "Preplatené",
      cancelled: "Zrušené",
    },
    paidBy: {
      employee: "Zamestnanec (preplatiť)",
      company: "Firma",
    },
    reportScope: {
      openRepayments: "Ešte treba preplatiť",
      all: "Všetky vyúčtovania",
      mine: "Moje vyúčtovania",
      toApprove: "Čaká na teba",
      toPost: "Na zaúčtovanie",
      toReimburse: "Na preplatenie",
    },
  },
  fields: {
    companyId: {
      label: "Firma",
      description: "Firma, ku ktorej vyúčtovania výdavkov patria.",
    },
    reportId: {
      label: "Vyúčtovanie výdavkov",
      description: "Vyúčtovanie, ktoré sa má otvoriť.",
    },
    lineId: {
      label: "Položka výdavku",
      description: "Položka, ktorá sa odstráni.",
    },
    employeeId: {
      label: "Zamestnanec",
      description:
        "Kto peniaze vynaložil. Nechajte prázdne, ak vyúčtovávate vlastné výdavky.",
      placeholder: "Vyberte zamestnanca",
    },
    employeeFilter: {
      description: "Len vyúčtovania tohto zamestnanca.",
    },
    title: {
      label: "Názov",
      description:
        "Čoho sa výdavky týkajú, napr. pracovnej cesty alebo mesiaca.",
      placeholder: "Veľtrh v Nitre, marec",
    },
    currency: {
      label: "Mena",
      description: "Mena dokladov. Predvolená je mena firmy.",
      placeholder: "Mena firmy",
    },
    expenseDate: {
      label: "Dátum",
      description: "Dátum na doklade.",
    },
    description: {
      label: "Popis",
      description: "Čo sa kúpilo, napr. lístok na vlak z Bratislavy do Košíc.",
      placeholder: "Lístok na vlak z Bratislavy do Košíc",
    },
    merchant: {
      label: "Obchodník",
      description:
        "Komu sa platilo: obchod, letecká spoločnosť alebo reštaurácia.",
      placeholder: "ZSSK",
    },
    accountId: {
      label: "Nákladový účet",
      description:
        "Účet, na ktorý sa náklad zaúčtuje (cestovné, stravovanie, kancelária). Prázdne = ostatné prevádzkové náklady.",
      placeholder: "Vyberte nákladový účet",
    },
    amount: {
      label: "Suma (s DPH)",
      description: "Celková suma na doklade vrátane DPH.",
    },
    taxRate: {
      label: "Sadzba DPH %",
      description:
        "Sadzba DPH na doklade, napr. 23 alebo 19. 0, ak doklad DPH nemá.",
    },
    paidBy: {
      label: "Zaplatil",
      description:
        "Zamestnanec = platil zo svojho a dostane preplatené. Firma = platené firemnou kartou alebo v hotovosti z pokladne.",
    },
    dimensionId: {
      label: "Nákladové stredisko alebo projekt",
      description: "Dimenzia, pod ktorou sa náklad vykazuje.",
      placeholder: "Vyberte dimenziu",
    },
    projectId: {
      label: "Projekt",
      description: "Projekt, na ktorý sa náklad účtuje.",
    },
    refusedReason: {
      label: "Dôvod",
      description: "Prečo sa vyúčtovanie vracia zamestnancovi.",
      placeholder: "Chýba doklad za hotel.",
    },
    postingDate: {
      label: "Dátum zaúčtovania",
      description: "Dátum účtovného zápisu. Predvolene dnes.",
    },
    companyPaidAccountId: {
      label: "Zaplatené z účtu",
      description:
        "Firemná karta, bankový účet alebo pokladňa, z ktorých boli zaplatené položky hradené firmou.",
      placeholder: "Vyberte kartu alebo bankový účet",
    },
    bankAccountId: {
      label: "Vyplatiť z",
      description:
        "Bankový účet alebo pokladňa, z ktorých peniaze odchádzajú. Prázdne = hlavný bankový účet.",
      placeholder: "Vyberte bankový účet",
    },
    paidAt: {
      label: "Dátum úhrady",
      description: "Deň, keď zamestnanec dostane peniaze. Predvolene dnes.",
    },
    scope: {
      label: "Zobrazenie",
      description: "Ktoré vyúčtovania sa zobrazia.",
    },
    status: {
      label: "Stav",
      description: "Len vyúčtovania v tomto stave.",
    },
    search: {
      label: "Hľadať",
      description: "Číslo, názov alebo zamestnanec.",
      placeholder: "Hľadať podľa čísla, názvu alebo zamestnanca",
    },
    page: {
      label: "Strana",
      description: "Strana zoznamu.",
    },
    pageSize: {
      label: "Na stranu",
      description: "Počet vyúčtovaní na stranu.",
    },
  },
  response: {
    openAmount: "Zostáva preplatiť",
    id: "ID",
    count: "Vyúčtovania",
    currentPage: "Strana",
    pageSizeApplied: "Na stranu",
    pageCount: "Strany",
    selectedCompanyId: "Firma",
    canCreate: "Môže vytvoriť vyúčtovanie výdavkov",
    canRecordBills: "Môže zaevidovať dodávateľské faktúry",
    canManageEmployees: "Môže spravovať zamestnancov",
    canWrite: "Môže upravovať",
    reportNumber: "Číslo",
    title: "Názov",
    employeeName: "Zamestnanec",
    status: "Stav",
    currency: "Mena",
    total: "Spolu",
    taxAmount: "DPH",
    netAmount: "Bez DPH",
    reimbursableTotal: "Na preplatenie",
    companyPaidTotal: "Zaplatila firma",
    firstExpenseDate: "Dátum",
    lineCount: "Položky",
    submittedAt: "Odoslané",
    approvedAt: "Schválené",
    refusedReason: "Dôvod zamietnutia",
    journalEntryNumber: "Účtovný zápis",
    postedAt: "Zaúčtované",
    paymentJournalEntryNumber: "Zápis úhrady",
    paidAt: "Preplatené",
    createdAt: "Vytvorené",
    receiptCount: "Doklady",
    receiptsRequired: "Doklady povinné",
    lines: "Položky výdavkov",
    report: "Vyúčtovanie výdavkov",
    canEdit: "Môže upravovať",
    canSubmit: "Môže odoslať",
    canDecide: "Môže rozhodnúť",
    canPost: "Môže zaúčtovať",
    canReimburse: "Môže preplatiť",
    canCancel: "Môže zrušiť",
  },
  create: {
    title: "Nové vyúčtovanie výdavkov",
    titleShort: "Nové vyúčtovanie",
    description:
      "Založte vyúčtovanie výdavkov pre seba alebo, ako vlastník, admin či účtovník, pre zamestnanca.",
    success: {
      title: "Vyúčtovanie vytvorené",
      description: "Pridajte položky a priložte doklady.",
    },
    widget: {
      send: "Odoslať na schválenie",
      receiptRequired: "Pridaj fotku alebo PDF dokladu.",
      forWhom: "Kto zaplatil?",
      forMe: "Ja",
      receipt: "Doklad",
      more: "Viac",
      titleHelp: "Napíš, za čo si zaplatil.",
      amountHelp: "Zadaj sumu aspoň 0,01.",
      taxHelp: "Zadaj sadzbu dane od 0 do 100 %.",
      receiptTooLarge: "Vyber menší súbor.",
      receiptUnreadable: "Vyber čitateľnú fotku alebo PDF.",
      savedAmount: "Rozpracovaný výdavok {{amount}} je uložený",
      trip: "Pracovná cesta",
      saveReceipt: "Uložiť doklad",
      savedForTrip:
        "Doklad je uložený pri ceste. Preplatí sa spolu s diétami, keď cestu vyúčtuješ.",
      savedReady: "Doklad je priložený. Výdavok môžeš poslať na schválenie.",
      savedNeedsAmount:
        "Doklad je priložený. Pred odoslaním výdavku doplň sumu.",
      savedNeedsReceipt: "Pred odoslaním výdavku prilož doklad.",
      submit: "Uložiť koncept",
      tripTitle: "Pridať doklad k ceste",
    },
  },
  list: {
    title: "Vyúčtovania výdavkov",
    titleShort: "Vyúčtovania výdavkov",
    description:
      "Vyúčtovania podľa stavu: vaše, tie, čo čakajú na vaše schválenie, a tie na zaúčtovanie alebo preplatenie.",
    success: {
      title: "Vyúčtovania načítané",
      description: "Zoznam vyúčtovaní je zobrazený.",
    },
  },
  get: {
    title: "Vyúčtovanie výdavkov",
    titleShort: "Vyúčtovanie",
    description:
      "Vyúčtovanie s položkami, dokladmi, schválením a účtovnými zápismi.",
    success: {
      title: "Vyúčtovanie načítané",
      description: "Vyúčtovanie je zobrazené.",
    },
  },
  update: {
    title: "Upraviť vyúčtovanie",
    titleShort: "Upraviť",
    description: "Zmeňte názov alebo menu, kým je vyúčtovanie koncept.",
    success: {
      title: "Vyúčtovanie uložené",
      description: "Zmeny sú uložené.",
    },
    widget: {
      submit: "Uložiť",
    },
  },
  lineAdd: {
    title: "Pridať výdavok",
    titleShort: "Pridať výdavok",
    description:
      "Pridajte do vyúčtovania jeden doklad: dátum, za čo, sumu s DPH, sadzbu DPH a kto platil.",
    success: {
      title: "Výdavok pridaný",
      description: "Súčty vyúčtovania sú prepočítané.",
    },
    widget: {
      submit: "Pridať výdavok",
    },
  },
  lineRemove: {
    title: "Odstrániť výdavok",
    titleShort: "Odstrániť",
    description: "Odstráňte položku z konceptu alebo zamietnutého vyúčtovania.",
    success: {
      title: "Výdavok odstránený",
      description: "Súčty vyúčtovania sú prepočítané.",
    },
    widget: {
      chooseExpense: "Otvorte výkaz a vyberte výdavok, ktorý chcete odstrániť.",
      consequence: "Položka sa vymaže a súčty sa prepočítajú.",
      submit: "Odstrániť položku",
    },
  },
  submit: {
    title: "Odoslať na schválenie",
    titleShort: "Odoslať",
    description:
      "Vyúčtovanie ide nadriadenému. Položky sú zamknuté, kým ho neschváli alebo nezamietne.",
    success: {
      title: "Vyúčtovanie odoslané",
      description: "Tvoj výdavok čaká na schválenie.",
    },
    widget: {
      consequence:
        "Pošli výdavok na kontrolu. Ak ti ho vrátia, môžeš ho upraviť.",
      submit: "Odoslať",
    },
  },
  approve: {
    title: "Schváliť vyúčtovanie",
    titleShort: "Schváliť",
    description:
      "Schváľte odoslané vyúčtovanie. Môže to len nadriadený zamestnanca, vlastník alebo admin, nikdy samotný zamestnanec.",
    success: {
      title: "Vyúčtovanie schválené",
      description: "Účtovníctvo ho teraz môže zaúčtovať.",
    },
    widget: {
      approvedFor: "Schválené {{amount}}: {{name}}.",
      consequence:
        "Sumy sú potvrdené. Ďalší krok: účtovníctvo vyúčtovanie zaúčtuje.",
      submit: "Schváliť",
    },
  },
  refuse: {
    title: "Zamietnuť vyúčtovanie",
    titleShort: "Zamietnuť",
    description:
      "Vráťte odoslané vyúčtovanie zamestnancovi s odôvodnením. Môže ho opraviť a odoslať znova.",
    success: {
      title: "Vyúčtovanie zamietnuté",
      description: "Zamestnanec vidí dôvod a môže vyúčtovanie opraviť.",
    },
    widget: {
      consequence: "Vyúčtovanie sa vráti zamestnancovi s vaším odôvodnením.",
      submit: "Zamietnuť",
    },
  },
  post: {
    title: "Zaúčtovať do hlavnej knihy",
    titleShort: "Zaúčtovať",
    description:
      "Zaúčtujte schválené vyúčtovanie: náklady a DPH na vstupe na stranu MD, záväzok voči zamestnancovi a firemnú kartu na stranu D.",
    success: {
      title: "Vyúčtovanie zaúčtované",
      description: "Účtovný zápis je zaúčtovaný.",
    },
    widget: {
      consequence:
        "Vznikne jeden vyrovnaný účtovný zápis. Položky, ktoré platil zamestnanec, sa stanú záväzkom voči nemu.",
      companyPaidHint:
        "Niektoré položky zaplatila firma. Vyberte kartu, bankový účet alebo pokladňu.",
      submit: "Zaúčtovať",
    },
  },
  reimburse: {
    title: "Preplatiť zamestnancovi",
    titleShort: "Preplatiť",
    description:
      "Vráťte zamestnancovi peniaze: záväzok sa vyrovná voči bankovému účtu.",
    success: {
      title: "Zamestnancovi preplatené",
      description: "Vyúčtovanie je uzavreté.",
    },
    widget: {
      consequence:
        "Zaúčtuje sumu na preplatenie zo záväzkov voči zamestnancom na banku a uzavrie vyúčtovanie.",
      submit: "Preplatiť",
    },
  },
  cancel: {
    title: "Zrušiť vyúčtovanie",
    titleShort: "Zrušiť",
    description:
      "Zrušte vyúčtovanie, ktoré ešte nie je zaúčtované. Zaúčtované vyúčtovanie sa opravuje stornovacím zápisom.",
    success: {
      title: "Vyúčtovanie zrušené",
      description: "Vyúčtovanie zostáva v zozname ako zrušené.",
    },
    widget: {
      consequence: "Vyúčtovanie sa uzavrie a nič sa nezaúčtuje.",
      submit: "Zrušiť vyúčtovanie",
    },
  },
  repayment: {
    mark: "Označiť ako zaplatené",
    explain:
      "Označ sumu až po úhrade. Dátum platby sa uloží. Platbu môžeš zaúčtovať samostatne.",
    marked: "Označené ako zaplatené",
    markedDescription: "Platba je zaznamenaná.",
    markedAmount: "Suma {{amount}} pre {{name}} je označená ako zaplatená.",
    changed:
      "Dlžná suma sa zmenila. Znova otvor zoznam a skontroluj novú sumu.",
    book: "Zaúčtovať platbu",
  },
  widget: {
    unnamedApprover:
      "Výdavok môže skontrolovať osoba s právom na schvaľovanie. Opýtaj sa vo firme, kto schvaľuje výdavky.",
    approvers: "Kto môže schváliť výdavok?",
    approverNames: "Výdavok môžu schváliť: {{names}}.",
    noApprover:
      "Tento výdavok zatiaľ nemôže schváliť nikto ďalší. Požiadaj firmu, aby udelila právo schvaľovať ďalšej osobe.",
    manageApprovers: "Spravovať prístup vo firme",
    approvalQueue:
      "Vidíš výdavky, ktoré môžeš schváliť. Svoje nájdeš v časti „{{mine}}“.",
    back: "Späť",
    loading: "Načítavajú sa vyúčtovania…",
    retry: "Skúsiť znova",
    noCompany: "Najprv založte firmu alebo sa pripojte k existujúcej.",
    newReport: "Nové vyúčtovanie",
    allReports: "Všetky vyúčtovania",
    openReport: "Otvoriť vyúčtovanie",
    empty: "Zatiaľ žiadne vyúčtovania.",
    reimbursementTitle: "Preplácanie výdavkov zamestnancov",
    useBillsHint:
      "Doklady a faktúry za firemné nákupy zaevidujte medzi prijatými faktúrami.",
    addEmployeeHint:
      "Pred podaním žiadosti o preplatenie výdavkov pridajte aktívneho zamestnanca.",
    linkEmployeeHint:
      "Požiadajte správcu firmy, aby prepojil váš účet s aktívnym zamestnancom. Potom môžete podať žiadosť.",
    recordBill: "Zaevidovať prijatú faktúru",
    openEmployees: "Otvoriť zamestnancov",
    emptyHint: "Založte vyúčtovanie, pridajte doklady a odošlite ho.",
    nothingToApprove: "Na vaše schválenie nič nečaká.",
    nothingToPost: "Žiadne schválené vyúčtovania na zaúčtovanie.",
    nothingToReimburse: "Nikto nečaká na preplatenie.",
    select: "Otvoriť vyúčtovanie",
    edit: "Upraviť",
    addLine: "Pridať výdavok",
    removeLine: "Odstrániť",
    submit: "Odoslať",
    approve: "Schváliť",
    refuse: "Zamietnuť",
    post: "Zaúčtovať",
    reimburse: "Preplatiť",
    cancel: "Zrušiť vyúčtovanie",
    openJournal: "Účtovný zápis",
    openPayment: "Zápis úhrady",
    openEmployee: "Zamestnanec",
    details: "Vyúčtovanie",
    amounts: "Sumy",
    accounting: "Účtovníctvo",
    noLines: "Zatiaľ žiadne výdavky. Pridajte prvý doklad.",
    noValue: "Nezadané",
    colDate: "Dátum",
    colDescription: "Popis",
    colAccount: "Účet",
    colPaidBy: "Zaplatil",
    colTax: "DPH",
    colAmount: "Suma",
    refusedTitle: "Zamietnuté",
    receiptsMissing: "Pred odoslaním priložte aspoň jeden doklad.",
    blocked: "Tento krok teraz pre toto vyúčtovanie nie je možný.",
  },
  errors: {
    validation: {
      title: "Skontrolujte údaje",
      description: "Niektoré polia chýbajú alebo sú neplatné.",
    },
    network: {
      title: "Problém s pripojením",
      description: "Server je nedostupný. Skúste to znova.",
    },
    unauthorized: {
      title: "Prihláste sa",
      description:
        "Prihláste sa, aby ste mohli pracovať s vyúčtovaniami výdavkov.",
    },
    forbidden: {
      title: "Nepovolené",
      description: "Vaša rola vo firme to nepovoľuje.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Toto vyúčtovanie neexistuje alebo k nemu nemáte prístup.",
    },
    server: {
      title: "Chyba servera",
      description: "Na našej strane sa niečo pokazilo. Skúste to znova.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Stalo sa niečo neočakávané. Skúste to znova.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Najprv zmeny uložte alebo zahoďte.",
    },
    conflict: {
      title: "Teraz to nejde",
      description:
        "Vyúčtovanie sa medzitým zmenilo. Obnovte stránku a skúste to znova.",
    },
    notSelfService: "Môžete pracovať len s vlastnými vyúčtovaniami.",
    selfApproval: "Vlastné vyúčtovanie nemôžete schváliť ani zamietnuť.",
    notApprover:
      "O tomto vyúčtovaní rozhoduje len nadriadený zamestnanca, vlastník alebo admin.",
    notFinance: "To môže len vlastník, admin alebo účtovník.",
    wrongStatus:
      "Vyúčtovanie je v stave {{status}}. Tento krok teraz nie je možný.",
    notEditable:
      "Položky sa dajú meniť len v koncepte alebo v zamietnutom vyúčtovaní.",
    noLines: "Najprv pridajte aspoň jeden výdavok.",
    receiptMissing: "Pred odoslaním priložte aspoň jeden doklad.",
    refuseReason: "Uveďte, prečo vyúčtovanie zamietate.",
    noEmployee:
      "Vyberte zamestnanca, ktorý peniaze minul. Pre vlastné výdavky musí správca prepojiť vaše prihlásenie v sekcii Zamestnanci.",
    employeeInvalid: "Tento zamestnanec nepracuje pre túto firmu.",
    accountInvalid: "Vyberte aktívny nákladový účet tejto firmy.",
    dimensionInvalid: "Vyberte aktívnu dimenziu tejto firmy.",
    projectInvalid: "Vyberte projekt tejto firmy.",
    lineNotFound: "Táto položka nie je vo vyúčtovaní.",
    companyPaidAccountRequired:
      "Niektoré položky zaplatila firma. Vyberte kartu, bankový účet alebo pokladňu, z ktorých sa platilo.",
    companyPaidAccountInvalid:
      "Vyberte bankový účet, pokladňu alebo účet krátkodobých záväzkov tejto firmy.",
    employeePayableMissing:
      "Chýba účet záväzkov voči zamestnancom. Vytvorte účet pasív s podtypom „Záväzky voči zamestnancom (výdavky)“ (EMPLOYEE_PAYABLE) alebo tento podtyp nastavte na existujúcom účte.",
    postingReversed:
      "Zaúčtovanie tohto výkazu bolo stornované. Pred vyplatením ho zaúčtujte znova.",
    paidBeforePosting:
      "Dátum platby je pred dátumom zaúčtovania {{date}}. Vyberte {{date}} alebo neskorší dátum.",
    periodClosed:
      "Pre {{date}} nie je otvorené účtovné obdobie. Otvorte obdobie alebo vyberte iný dátum.",
    posting:
      "Účtovný zápis sa nepodarilo zaúčtovať. Skontrolujte účty a pri cudzej mene aj výmenný kurz.",
    nothingToReimburse: "Nie je čo preplatiť: všetky položky zaplatila firma.",
    bankAccountInvalid:
      "Vyberte aktívny bankový účet alebo pokladňu tejto firmy.",
    tripCurrency:
      "Doklady z tejto cesty sú v {{currency}}. Zadajte sumu, ktorú vám strhli v {{currency}}.",
  },
  trip: {
    belongs: "Doklady z cesty: {{destination}}",
    sentTogether:
      "Čakajú tu, kým sa cesta nevyúčtuje. Potom pribudne stravné a všetko sa odošle spolu.",
    open: "Otvoriť cestu",
    back: "Späť na cestu",
    perDiem: "Stravné za cestu",
    mileage: "Kilometrovné za vlastné auto",
  },
};
