import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Čím sa líšia provízie z predplatného AI?",
    description:
      "Pre skúsených affiliate partnerov: prečo opakované odmeny z predplatného AI vychádzajú dlhodobo lepšie než väčšina jednorazových partnerských programov.",
    category: "Partnerský program",
    imageAlt: "Graf rastu opakovaného príjmu v čase",
    keywords:
      "affiliate marketing s AI, opakovaná provízia, partnerský program SaaS, odporúčanie unbottled.ai",
  },
  hero: {
    backToBlog: "Späť na blog",
    category: "Pre skúsených partnerov",
    readTime: "6 min čítania",
    title: "Robím affiliate marketing. Čím sa líši predplatné AI?",
    subtitle:
      "Partnerské programy už poznáš. Tu je dôvod, prečo si tento zaslúži tvoju pozornosť.",
  },
  recurringMath: {
    title: "Ako sa počíta opakovaný príjem",
    p1: "Väčšina partnerských programov platí jednorazovo. Pri predaji dostaneš podiel z nákupu, pri skúšobnej verzii pevnú odmenu za prechod na platenú. {{appName}} vypláca {{directPct}} z každej platby za predplatné každý mesiac, kým odporúčaný používateľ platí. Výpočet preto vyzerá inak.",
    p2: "Základom je Starter za {{planPrice}} mesačne. Pri sadzbe {{directPct}} dostaneš {{planEarn}} mesačne za odporúčanie. Ďalšie nákupy túto sumu zvyšujú.",
    powerUserTitle: "Vyššia spotreba, vyššia provízia",
    powerUserBody:
      "Vývojári a nároční používatelia nad rámec plánu používajú agentov, API aj tvorbu obrázkov a videa. Podľa potreby dokupujú kredity. Používateľ s mesačnými výdavkami {{powerSpend}} ti prináša {{powerEarn}} mesačne. Toľko zarobíš za {{powerVsPlan}} bežných predplatiteľov.",
    floorTitle: "S platformou rastie príjem na používateľa",
    floorBody:
      "Keď {{appName}} pridáva modely, funkcie a ďalšie typy výstupov, existujúci predplatitelia môžu míňať viac. Odporúčanie spred šiestich mesiacov tak môže dnes zarábať viac bez ďalšej práce.",
    tableHeaderProfile: "Typ používateľa",
    tableHeaderSpend: "Mesačná spotreba",
    tableHeaderYouEarn: "Tvoj mesačný zárobok",
    row1Profile: "Predplatiteľ plánu Starter",
    row1Spend: "{{planPrice}}",
    row1Earn: "{{planEarn}}",
    row2Profile: "Starter + 1 balík kreditov",
    row2Spend: "{{plusPackSpend}}",
    row2Earn: "{{plusPackEarn}}",
    row3Profile: "Aktívny používateľ: Starter a {{heavyPacks}} bal.",
    row3Spend: "{{heavySpend}}",
    row3Earn: "{{heavyEarn}}",
    row4Profile: "Náročný používateľ: Starter a {{powerPacks}} bal.",
    row4Spend: "{{powerSpend}}",
    row4Earn: "{{powerEarn}}",
  },
  structure: {
    title: "Úplný prehľad provízií",
    p1: "Priame odporúčanie: {{directPct}} z každej platby ľudí, ktorých odporučíš priamo. Provízia trvá po celý čas, kým platia.",
    p2: "Bonus za zručnosť: Ak sa niekto zaregistruje cez odkaz iného člena na tvoju zverejnenú zručnosť, ako autor dostávaš {{skillBonusPct}} z platieb navyše k {{directPct}}, ktoré získa člen. Zručnosti sú zdieľateľné nastavenia AI a vytvoriť ich môže každý. Ak používateľ nájde tvoju zručnosť v katalógu a zdieľa ju, provízia sa ti pripíše automaticky. Platforma pozná autora, takže zdieľania nemusíš evidovať ručne.",
    p3: "Reťazec odporúčaní: Ďalších {{uplinePct}} sa delí až medzi 5 úrovní. Každá ďalšia úroveň dostáva polovicu predchádzajúcej. Odporúčania tvojich priamych členov ti prinášajú približne {{skillBonusPct}}, nasledujúce približne {{level3Pct}} a tak ďalej. Najvyššia celková výplata všetkým príjemcom je približne {{totalPct}} z jednej platby.",
    p4: "Provízie z ďalších úrovní rýchlo klesajú. Najviac prináša {{directPct}} za priame odporúčanie a {{skillBonusPct}} za zručnosť. Stav na kvalitných priamych odporúčaniach a užitočných zručnostiach.",
  },
  audience: {
    title: "Komu sa platforma hodí",
    intro:
      "{{appName}} spája AI bez cenzúry, {{modelCount}} modelov, výber filtrov, otvorený kód a dôraz na súkromie. Najviac to oceňujú tieto skupiny:",
    group1Title: "Vývojári a technickí používatelia",
    group1Body:
      "Už platia za viaceré nástroje AI a chcú menej obmedzení. Zvyknú zostať dlhšie, míňajú viac a odporúčajú službu ďalej vo svojich komunitách. Tu sa oslovovanie oplatí najviac.",
    group2Title: "Používatelia, ktorým záleží na súkromí",
    group2Body:
      "Používatelia Signalu a VPN aj ľudia, ktorí si svoje služby hostujú sami. Osloví ich otvorený kód a história v režime inkognito, ktorá zostáva v prehliadači. Uzavretým platformám nedôverujú.",
    group3Title: "Tvorcovia obsahu",
    group3Body:
      "Autori, tvorcovia na YouTube a blogeri používajú AI na koncepty, výskum či scenáre. Modely bez cenzúry sa im hodia pri beletrii, náročných zadaniach alebo sporných témach.",
    group4Title: "Záujemcovia o AI bez technického zázemia",
    group4Body:
      "Ľudia, ktorí sledujú AI, ale strácajú sa v ponuke. Osloví ich jedna platforma s veľkými bežnými modelmi aj alternatívami bez cenzúry. Pomáhajú konkrétne návody.",
  },
  promotion: {
    title: "Obsah, ktorý vedie k registráciám",
    angle1Title: "„Porovnal som 10 nástrojov AI. Tento som si nechal.“",
    angle1Body:
      "V tejto kategórii privádzajú najviac odporúčaní porovnania. Začni výberom modelov, cenou a kontrolou nad filtrami. Ukáž rozdiel oproti službám s jediným modelom.",
    angle2Title: "Vývojárske komunity",
    angle2Body:
      "README na GitHube, vývojárske Discordy, r/LocalLLaMA a Hacker News. Technickí používatelia zvyknú míňať viac a odporúčať ďalej vo svojich komunitách. Zverejni aj zručnosť. Zarábaš, keď ju zdieľajú iní.",
    angle3Title: "Komunity pre súkromie a vlastný hosting",
    angle3Body:
      "r/selfhosted, fóra o súkromí a Mastodon. Títo používatelia oceňujú otvorený kód a vlastný hosting. Uzavretým platformám sa vyhýbajú.",
    angle4Title: "Návody s konkrétnym použitím",
    angle4Body:
      "Ukáž, ako použiť {{appName}} na konkrétnu úlohu, napríklad programovanie, písanie alebo výskum. Konkrétne návody privádzajú viac ľudí než všeobecné recenzie AI.",
  },
  payouts: {
    title: "Ako prebieha výplata",
    p1: "Minimálna výplata je {{minPayout}}. To zodpovedá {{payoutPlanMonths}} mesiacom predplatného Starter alebo približne {{payoutPowerMonths}} mesiacom od jedného náročného používateľa.",
    p2: "Výplata v BTC alebo USDC sa spracuje do 48 hodín od schválenia. Na kredity môžeš zárobok zmeniť okamžite. Bankový účet nepotrebuješ.",
    p3: "Prehľad ukazuje návštevy, registrácie, obrat a zárobky podľa kódu v reálnom čase. Pre rôzne kampane si vytvor viac kódov.",
  },
  close: {
    title: "Pre koho sa program oplatí",
    p1: "Program nemusí ponúkať najvyššiu jednorazovú odmenu. Prináša opakované provízie v rastúcej kategórii a náročných používateľov s vyššou spotrebou.",
    p2: "Ak tieto skupiny už oslovuješ, vyskúšaj jeden kód a jeden článok.",
    createCode: "Vytvoriť odporúčací kód",
    joinDiscord: "Pridať sa na Discord",
  },
};
