import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Alternatívy k uncensored.ai (2026): Chat, Modely a API",
    description:
      "Porovnaj alternatívy k uncensored.ai: {{appName}} s UncensoredLM, abliterovanými modelmi, štúdiom médií a kreditmi zadarmo, Venice, NanoGPT a LM Studio.",
    category: "Porovnanie",
    imageAlt: "Porovnanie alternatív k uncensored.ai vedľa seba",
    keywords:
      "alternatívy uncensored.ai, alternatíva uncensored.ai, UncensoredLM alternatíva, AI chat bez cenzúry, API AI bez cenzúry, {{appName}}",
  },
  hero: {
    backToBlog: "Späť na blog",
    category: "Porovnanie",
    readTime: "8 min čítania",
    title: "Alternatívy k uncensored.ai s viacerými modelmi a médiami",
    subtitle:
      "{{count}} alternatív a {{appName}}, porovnaných podľa ich vlastných stránok s cenami, API a pravidlami súkromia.",
  },
  intro: {
    lead: "uncensored.ai ponúka jeden model bez servítky (UncensoredLM) s 32K kontextom a fixný plán Pro. Ak potrebuješ aj abliterované modely na kód a analýzu, generovanie obrázkov či videa alebo štandardné multimodelové API, aplikácia s jedným modelom ti rýchlo prestane stačiť.",
    p2: "Tu sú reálne alternatívy overené priamo na stránkach poskytovateľov. Údaje konkurencie k {{date}}, uncensored.ai opätovne overené {{uaiDate}}. Plná otvorenosť: UncensoredLM prevádzkujeme cez API uncensored.ai priamo v {{appName}} popri {{veniceModels}} modeloch Venice a top mainstreamových modeloch, takže férovo uvádzame aj silné stránky uncensored.ai.",
  },
  uai: {
    title: "Čo ponúka uncensored.ai",
    intro:
      "Z vlastných stránok a balíkov aplikácie uncensored.ai, overené {{uaiDate}}.",
    model:
      "Model: jeden model (uncensored-lm) s kontextovým oknom 32 768 tokenov. Žiadny výber abliterovaných ani mainstreamových modelov.",
    price:
      "Cena: bezplatný limit odpovedí za deň (predvolene 3 odpovede denne). Pro stojí {{proPrice}} mesačne alebo {{annualPrice}} ročne s inzerovanou doživotnou cenou.",
    api: "API: telo požiadavky v štýle OpenAI na Supabase endpointe za {{apiPrice}} na požiadavku (1 $ = 20 kreditov, minimum 5 $), účtované zvlášť od Pro.",
    media:
      "Médiá: hlasový režim a analýza obrázkov či dokumentov v aplikácii. Generovanie obrázkov ani videa nie je zverejnené.",
    privacy:
      "Súkromie: uvádza, že dáta nepredáva ani neprenajíma a AI požiadavky posielajú iba text bez mena a e-mailu. Úplné lehoty uchovávania neboli {{uaiDate}} dostupné, pretože právne stránky vyžadujú klientske vykreslenie.",
    why: "Prečo ľudia hľadajú alternatívu: chcú dlhší kontext, silnejšie modely na kód a uvažovanie, generovanie obrázkov a videa alebo jedno štandardné OpenAI a Anthropic API.",
  },
  criteria: {
    title: "Čo porovnať pred prechodom",
    intro: "Päť konkrétnych bodov rozhodne o najlepšej voľbe.",
    models:
      "Modely: jeden vlastný model, alebo abliterované váhy a špičkové mainstreamové modely v jednom čete?",
    context:
      "Kontext: 32K tokenov stačí na krátke otázky, no romány, kód a dlhý roleplay vyžadujú 128K až 1M.",
    api: "API: fixná cena za požiadavku verzus účtovanie za tokeny a priama kompatibilita s OpenAI a Anthropic SDK.",
    media:
      "Médiá: či okrem textu potrebuješ aj generovanie obrázkov bez cenzúry, video klipy, hlas alebo prepis audia.",
    privacy:
      "Súkromie: lokálna inkognito história v prehliadači, jasná retencia alebo lokálny beh na vlastnej GPU.",
  },
  table: {
    title: "Všetky platformy vedľa seba",
  },
  us: {
    title: "{{appName}}: {{modelCount}} četových modelov vrátane UncensoredLM",
    intro:
      "Nechaj si UncensoredLM a pridaj abliterované modely, špičkové mainstreamové AI a mediálne nástroje na jeden zostatok.",
    models:
      "V aktuálnom katalógu je {{totalModels}} modelov: {{modelCount}} na čet ({{uncensored}} bez cenzúry, {{mainstream}} bežných a {{open}} otvorených) a {{mediaCount}} na tvorbu obrázkov, videí a hudby, syntézu reči a prepis zvuku. {{ownModel}} je trénovaný na knihách a dokumentoch zakázaných na mainstreamovom internete, čoho výsledkom je model s opačnými politickými názormi.",
    switch:
      "Prepínaj modely uprostred vlákna: spýtaj sa {{ownModel}} a hneď over kód alebo fakty cez Claude, GPT, Gemini či abliterovaný 1M model.",
    media:
      "Médiá v cene balíka: generovanie obrázkov bez cenzúry, video, hlas, hudba aj prepis reči z rovnakých kreditov.",
    price:
      "Cena: {{guestCredits}} kreditov zadarmo mesačne bez účtu, {{freeCredits}} s bezplatným účtom, {{maxCredits}} s newsletterom. Plány od {{subPrice}} mesačne.",
    api: "API: OpenAI Chat Completions, Responses a Anthropic Messages na jednom kľúči, odomknuté pri každom pláne od {{apiSubPrice}} mesačne.",
    weak: "Kde vyhráva uncensored.ai: ak denne intenzívne četuješ výhradne s UncensoredLM, jeho paušálny plán Pro za {{proPrice}} a mobilná hlasová appka môžu vyjsť lacnejšie než platba za správu.",
    versusLink: "{{appName}} vs. uncensored.ai: kompletné porovnanie",
    ownLink: "Pozri parametre a aktuálnu cenu {{ownModel}}",
    hubLink: "AI bez cenzúry: všetky modely s kontextom a cenou",
  },
  list: {
    title: "{{count}} alternatív, jedna po druhej",
    intro:
      "Overené na oficiálnych stránkach jednotlivých služieb k {{date}}. Modely, filtre, súkromie a platné ceny.",
    heading: "{{number}}. {{name}}: {{kind}}",
    models: "Modely:",
    filter: "Filter:",
    privacy: "Súkromie:",
    price: "Cena:",
    priceValue: "Zadarmo: {{free}}. Platené: {{plans}}.",
    pro: "Najväčšia výhoda:",
    con: "Háčik:",
    forWho: "Vyber si ju, ak:",
    versusLink: "{{appName}} vs. {{name}}: kompletné porovnanie",
    visit: "Navštíviť {{name}}",
  },
  privacy: {
    title: "Súkromie: sľuby v cloude verzus lokálna kontrola",
    intro:
      "Skontroluj, kde sa ukladá história a ktorý server spracúva tvoje prompty.",
    uai: "uncensored.ai odstraňuje údaje účtu z požiadaviek na model a šifruje správy medzi používateľmi, no API vyžaduje účet a kredity.",
    us: "Na {{appName}} zostávajú inkognito čety lokálne v prehliadači bez registrácie. Vymazaním dát prehliadača zmiznú.",
    transit:
      "Každá hostovaná služba posiela prompt na server modelu. Iba lokálne nástroje ako LM Studio či Ollama udržia všetky tokeny v tvojom počítači.",
    callout:
      "Lokálna história v prehliadači bráni uloženiu na firemný server, ale inferenčný server prompt stále spracuje na vytvorenie odpovede.",
  },
  faq: {
    title: "Časté otázky",
    best: {
      q: "Aká je najlepšia alternatíva k uncensored.ai?",
      a: "Ak chceš zachovať UncensoredLM a pridať abliterované modely, mainstreamovú AI, obrázky, video a OpenAI/Anthropic API na jednom mieste, {{appName}} je najpriamejší prechod. Pre súkromie v prehliadači s vlastnými modelmi je tu Venice, na platbu kryptom za tokeny NanoGPT a pre plný offline režim LM Studio.",
    },
    sameModel: {
      q: "Môžem ďalej používať UncensoredLM na inej platforme?",
      a: "Áno. {{appName}} ponúka {{ownModel}} priamo vedľa {{uncensored}} modelov bez cenzúry a {{mainstream}} mainstreamových modelov v jednom čete bez dvoch predplatných.",
    },
    free: {
      q: "Ktorá alternatíva má lepší bezplatný prístup?",
      a: "uncensored.ai má predvolene 3 bezplatné odpovede denne. {{appName}} dáva {{guestCredits}} kreditov zadarmo mesačne bez účtu, {{freeCredits}} s účtom a {{maxCredits}} s newsletterom. LM Studio je zadarmo na vlastnej GPU.",
    },
    api: {
      q: "Ktorá alternatíva má lepšie API bez cenzúry?",
      a: "uncensored.ai účtuje {{apiPrice}} za požiadavku pre jeden 32K model na vlastnom endpointe. {{appName}}, Venice, NanoGPT a OpenRouter ponúkajú štandardné OpenAI-kompatibilné API pre desiatky modelov a {{appName}} podporuje aj Anthropic Messages.",
    },
    media: {
      q: "Vedia alternatívy generovať obrázky alebo video?",
      a: "Áno. {{appName}}, Venice aj NanoGPT pridávajú k četu bez cenzúry generovanie obrázkov, videa a zvuku, zatiaľ čo uncensored.ai sa zameriava na text a hlasový režim.",
    },
    private: {
      q: "Môžem si alternatívu vyskúšať bez registrácie?",
      a: "Áno. Na {{appName}} spustíš inkognito čet okamžite s {{guestCredits}} kreditmi zadarmo a lokálnou históriou v prehliadači. LM Studio a Ollama bežia lokálne bez účtu.",
    },
    kindsLink: "Abliterované, ladené alebo vlastné dáta: tri typy modelov",
    apiLink: "API pre AI bez cenzúry: kompatibilné s OpenAI a Anthropic",
  },
  cta: {
    title: "Nechaj si UncensoredLM. Pridaj Claude, GPT a abliterované modely.",
    subtitle:
      "{{guestCredits}} kreditov zadarmo mesačne bez účtu. Vyskúšaj {{ownModel}}, abliterované modely aj špičkovú AI na jednej karte.",
    start: "Spustiť inkognito čet",
    models: "Pozrieť modely bez cenzúry",
  },
};
