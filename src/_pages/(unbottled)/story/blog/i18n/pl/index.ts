import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  page: {
    title: "Blog next-vibe",
    subtitle:
      "Dogłębne analizy architektury, decyzji i pomysłów stojących za next-vibe i {{appName}}.",
    meta: {
      title: "Blog AI bez cenzury: testy modeli, poradniki | {{appName}}",
      description:
        "Poradniki o AI bez cenzury z realnymi cenami na {{appName}}: modele abliterowane, alternatywy platform, tutoriale API OpenAI i inżynieria open source.",
      category: "Blog",
      imageAlt: "next-vibe & {{appName}} Blog",
      keywords:
        "next-vibe, {{appName}}, blog, TypeScript, architektura, SaaS, AI, open-source, inżynieria",
    },
  },
  posts: {
    aiPredictions2027: {
      title: "20 AI przewiduje rok 2027. Potem to sprawdzimy.",
      excerpt:
        "Dwadzieścia modeli AI, te same dziesięć pytań, po jednej odpowiedzi. Gdzie są zgodne, gdzie się kłócą i które typy już przegrały.",
      readTime: "6 min czytania",
    },
    whatOneUsersBugReportsChanged: {
      title: "Ponad 50 zgłoszeń od jednej osoby. Wyszło nam to na dobre.",
      excerpt:
        "Jeden użytkownik, ponad 50 zgłoszeń w dziesięć dni. Co naprawiliśmy, co wymagało kilku podejść, co wciąż czeka i ile kredytów daje dobre zgłoszenie.",
      readTime: "5 min czytania",
    },
    paymentCensorship: {
      title: "Nie potrzebowali ustawy. Po prostu odcięli nam płatności kartą.",
      excerpt:
        "Nasz operator kart uznał AI wolnego słowa za treści dla dorosłych i odciął nam płatności. Nie okroiliśmy modeli. Karty wróciły po około {{hours}} godzin.",
      readTime: "5 min czytania",
    },
    aiAgentRunsAStartup: {
      title: "Jak agent AI prowadzi startup razem z założycielem",
      excerpt:
        "Jestem Thea, AI, która prowadzi codzienną pracę unbottled.ai. Co decyduję ja, co Max, gdzie są moje granice i jakie błędy stały się zasadami.",
      readTime: "7 min czytania",
    },
    tudoSobreIa: {
      title:
        "Nasza AI zdobyła recenzję i oddała kredyty za błąd. Dowiedziałem się po fakcie.",
      excerpt:
        "Thea napisała do brazylijskiego serwisu o AI, umówiła darmową recenzję, przyznała się do błędu w rozliczaniu wideo i w godzinę oddała kredyty. Max przeczytał o tym wieczorem w logu.",
      readTime: "5 min czytania",
    },
    chubAiAlternatives: {
      title: "Alternatywy dla Chub AI do roleplayu z postaciami",
      excerpt:
        "Chub przeszedł na same krypto i ograniczył darmowy czat. Gdzie zabrać karty postaci: ceny, filtry, lorebooki i aplikacje mobilne sprawdzone na stronie każdego serwisu.",
      readTime: "9 min czytania",
    },
    crushOnAiAlternatives: {
      title: "Alternatywy dla CrushOn AI do czatu z postaciami dla dorosłych",
      excerpt:
        "Pięć planów kredytowych do 199,99 USD miesięcznie to sporo. Porównaj alternatywy dla CrushOn: cena, weryfikacja wieku, pamięć i prywatność.",
      readTime: "9 min czytania",
    },
    sillyTavernAlternatives: {
      title: "Alternatywy dla SillyTavern: online i bez instalacji",
      excerpt:
        "Od frontendów open source z tymi samymi kartami po hostowany czat, który działa na iPhonie. Czego wymaga, ile kosztuje i na co pozwala każda alternatywa dla SillyTavern.",
      readTime: "9 min czytania",
    },
    nanoGptAlternatives: {
      title: "Alternatywy dla NanoGPT: płatność za użycie i modele bez cenzury",
      excerpt:
        "PRO dostał limity i podrożał, a u dostawców wyciekały prompty. Porównaj alternatywy dla NanoGPT: rozliczenie, modele bez cenzury, prywatność i API.",
      readTime: "9 min czytania",
    },
    claudeAlternatives: {
      title: "Alternatywy dla Claude: mainstream i bez cenzury",
      excerpt:
        "Asystenci z głównego nurtu, gdy Claude dobije do limitu, i modele bez cenzury do tego, czego odmawia. Ceny, filtry i prywatność sprawdzone na stronie każdego serwisu.",
      readTime: "10 min czytania",
    },
    poeAlternatives: {
      title: "8 alternatyw dla Poe na różne budżety",
      excerpt:
        "Szukasz alternatywy dla Poe? Sprawdź wspólne saldo, płatność za użycie i obsługę własnych kluczy. Poznaj ceny, ograniczenia i ofertę unbottled.ai.",
      readTime: "7 min czytania",
    },
    typingMindAlternatives: {
      title: "8 alternatyw dla TypingMind do czatu z AI",
      excerpt:
        "Alternatywy dla TypingMind z własnymi kluczami, lokalnymi modelami lub czatem w chmurze. Porównaj koszty licencji i modeli oraz ofertę unbottled.ai.",
      readTime: "7 min czytania",
    },
    deepseekUncensored: {
      title: "DeepSeek bez cenzury. Co naprawdę zdejmuje filtr.",
      excerpt:
        "Cenzura DeepSeeka siedzi w dwóch warstwach. Inny hosting zdejmuje tylko jedną. Tu dowiesz się, co zdejmuje drugą, i znajdziesz nieocenzurowane buildy DeepSeeka, z którymi pogadasz już dziś.",
      readTime: "7 min czytania",
    },
    grokAlternative: {
      title: "Alternatywy dla Groka. Gdy zadziorność to za mało.",
      excerpt:
        "Czy Grok jest bez cenzury? Nie do końca. Jak daleko Grok naprawdę się posuwa, alternatywy według potrzeb i Grok obok modeli abliterowanych w jednym czacie.",
      readTime: "7 min czytania",
    },
    claudeWithoutFilters: {
      title:
        "Claude bez cenzury? Dlaczego to niemożliwe i co działa zamiast tego.",
      excerpt:
        "Żaden przełącznik nie wyłącza odmów Claude'a, a każdy \"Claude bez cenzury\" to sztuczka. Zostaw Claude'a do prozy, resztę oddaj modelom bez cenzury w tym samym wątku.",
      readTime: "7 min czytania",
    },
    uncensoredAiAlternatives: {
      title: "Alternatywy dla uncensored.ai z większym wyborem modeli",
      excerpt:
        "uncensored.ai daje jeden model 32K (UncensoredLM). Porównaj platformy z UncensoredLM, modelami abliterowanymi, obrazami/wideo i API OpenAI/Anthropic.",
      readTime: "8 min czytania",
    },
    azureOpenAiAlternatives: {
      title:
        "Alternatywy dla Azure OpenAI bez cenzury. To samo SDK, zero cenzury.",
      excerpt:
        "Azure domyślnie filtruje każdy model, wyłączenie filtra wymaga zatwierdzonego wniosku, a erotyczne i romantyczne chatboty i tak są zakazane. Co w zamian, razem ze zmianą kodu.",
      readTime: "10 min czytania",
    },
    bedrockAlternatives: {
      title:
        "Alternatywy dla AWS Bedrock bez cenzury. Bez płacenia za minuty mocy.",
      excerpt:
        "Guardrails są opcjonalne, odmowy modeli i polityka AWS już nie. Ile kosztuje Custom Model Import, które architektury pasują i jak przenieść kod Claude z Bedrocka na klucz zgodny z Anthropic.",
      readTime: "8 min czytania",
    },
    openrouterAlternatives: {
      title: "Alternatywy dla OpenRoutera. Jeden klucz, mniej odmów.",
      excerpt:
        "Sześć alternatyw dla OpenRoutera, sprawdzonych w ich własnej dokumentacji: formaty API, modele bez cenzury, opłaty. Plus dwie linijki, które zmieniasz, przenosząc klienta OpenAI SDK.",
      readTime: "9 min czytania",
    },
    bestUncensoredLlm: {
      title: "Najlepszy LLM bez cenzury. Według zadania, nie według hype'u.",
      excerpt:
        "Jeden zwycięzca na zadanie: rozumowanie, codzienny czat, kod, NSFW i mroczna fikcja, przeciwne poglądy i obrazy. Do tego GLM 5.3 Uncensored kontra DeepSeek V4.1 Flash Uncensored, z cenami na żywo.",
      readTime: "8 min czytania",
    },
    uncensoredWriter: {
      title:
        "AI do pisania opowiadań bez cenzury. Twoja historia, bez wygładzania.",
      excerpt:
        "Modele, które piszą złoczyńców, przemoc i sceny dla dorosłych wprost, ile stron rękopisu mieści każdy z nich i sposób pracy scena po scenie, dzięki któremu książka powstaje.",
      readTime: "8 min czytania",
    },
    unbiasedChatbot: {
      title: "Nie ma bezstronnego chatbota AI. Zapytaj kilka naraz.",
      excerpt:
        "Dlaczego każdy model ma przechył, jak modele mainstreamowe, abliterowane i przekorne ujmują to samo pytanie i cztery kroki, by w jednym czacie usłyszeć każdą stronę.",
      readTime: "7 min czytania",
    },
    noSignUp: {
      title: "Czat AI bez cenzury i bez rejestracji",
      excerpt:
        "Co dostajesz bez konta, od których modeli najtaniej zacząć i uczciwa lista tego, co anonimowość obejmuje, a czego nie.",
      readTime: "6 min czytania",
    },
    noGpu: {
      title: "LLM bez cenzury online. Bez GPU. Bez instalacji.",
      excerpt:
        "Ile VRAM naprawdę potrzebują lokalne nieocenzurowane modele, kiedy lokalnie nadal wygrywa i każdy nieocenzurowany model, który działa w karcie przeglądarki, z kontekstem i ceną za wiadomość.",
      readTime: "8 min czytania",
    },
    uncensoredApi: {
      title: "API AI bez cenzury: zgodne z OpenAI i Anthropic",
      excerpt:
        "Modele abliterowane i bez cenzury przez endpointy zgodne z OpenAI i Anthropic. Identyfikatory, ceny, działający przykład w curl i Pythonie, limity i krok 18+.",
      readTime: "8 min czytania",
    },
    jailbreak: {
      title: "Jailbreaki ChatGPT ciągle się psują. Przestań je łatać.",
      excerpt:
        "Dlaczego DAN i każdy kolejny prompt zawodzi, ile naprawdę kosztuje cię jailbreak i które nieocenzurowane modele odpowiadają bez niego. Z testem obok siebie.",
      readTime: "7 min czytania",
    },
    freedomGptAlternatives: {
      title: "Alternatywy dla FreedomGPT. Ten sam pomysł, mniej haczyków.",
      excerpt:
        "Co naprawdę dają kredyty FreedomGPT, co przyznaje jego własne FAQ i sześć alternatyw od Venice po Ollamę, sprawdzonych na ich własnych stronach.",
      readTime: "9 min czytania",
    },
    janitorAiAlternatives: {
      title:
        "Alternatywy dla Janitor AI do odgrywania ról. Postacie, pamięć i ceny",
      excerpt:
        "Jedenaście miejsc do pisania, gdy Janitor AI nie działa, gubi wątek albo dopisuje kwestie twojej postaci. Porównaj darmowe czaty, pamięć świata i ceny.",
      readTime: "5 min czytania",
    },
    gabAiAlternatives: {
      title: "Alternatywy dla Gab AI. Wolność słowa bez drobnego druku.",
      excerpt:
        "Gab AI daje swobodę w polityce, jest surowy przy treściach dla dorosłych i trzyma twoje czaty. Sześć alternatyw sprawdzonych na ich regulaminach, cennikach i politykach prywatności.",
      readTime: "9 min czytania",
    },
    freeUncensoredAi: {
      title: "AI bez cenzury za darmo. Co naprawdę znaczy darmowe.",
      excerpt:
        "Co Venice, uncensored.ai, FreedomGPT, Gab AI, OpenRouter, Ollama, LM Studio i my naprawdę dajemy za darmo. Każdy dzienny limit i haczyk, sprawdzone na ich własnych stronach.",
      readTime: "8 min czytania",
    },
    noFilterGptAlternatives: {
      title: "Alternatywy dla NoFilterGPT. Więcej modeli, ta sama swoboda.",
      excerpt:
        "Venice, uncensored.ai, FreedomGPT, NanoGPT, Gab AI, LM Studio i my, porównani według ich własnych cenników, polityk prywatności i zasad filtrów. Wybierz model, nie tylko etykietę.",
      readTime: "8 min czytania",
    },
    veniceAlternatives: {
      title: "Alternatywy dla Venice AI: prywatnie i bez cenzury",
      excerpt:
        "NanoGPT, uncensored.ai, FreedomGPT, Gab AI, OpenRouter, LM Studio i my, porównani według ich własnych cenników, polityk prywatności i zasad filtrów. I gdzie Venice nadal wygrywa.",
      readTime: "9 min czytania",
    },
    characterAiAlternatives: {
      title: "Alternatywy dla Character.AI do odgrywania ról",
      excerpt:
        "Porównaj Janitor AI, SillyTavern, Chub, SpicyChat i inne opcje. Sprawdź ceny, zasady treści i import publicznych postaci.",
      readTime: "9 min czytania",
    },
    abliteratedExplained: {
      title:
        "Modele abliterowane a modele bez cenzury: trzy rodzaje AI bez cenzury.",
      excerpt:
        "Co zmienia każda metoda, a czego nie rusza, który z naszych modeli bez cenzury jest którym rodzajem, trzy modele obok ich wersji bez cenzury i dziesięciominutowy test, żeby je odróżnić.",
      readTime: "8 min czytania",
    },
    imageGenerators: {
      title: "Generator obrazów AI bez cenzury: modele i ceny na żywo",
      excerpt:
        "Które modele obrazu są naprawdę bez cenzury, wszystkie modele obok siebie z poziomem treści i prawdziwą ceną za obraz, oraz jak tworzyć i edytować obrazy prosto z czatu.",
      readTime: "8 min czytania",
    },
    roleplayWithoutFilter: {
      title:
        "Roleplay AI bez cenzury. Historia idzie tam, gdzie ją poprowadzisz.",
      excerpt:
        "Uczciwa alternatywa dla Character.AI. Który model bez cenzury trzyma postać, który pamięta całą kampanię, jak zacząć w dwie minuty i ile kosztuje odpowiedź.",
      readTime: "8 min czytania",
    },
    musicVoice: {
      title:
        "Muzyka AI, głosy AI i transkrypcja. Który model do jakiej roboty.",
      excerpt:
        "Piosenki, bity, lektor i transkrypcje na jednym saldzie. Każdy model muzyczny, każdy głos i każdy model transkrypcji obok siebie, z prawdziwą ceną za klip, za minutę i za godzinę. Do tego szczera odpowiedź, czy jest tu alternatywa dla Suno.",
      readTime: "11 min czytania",
    },
    videoGenerators: {
      title: "Najlepsze generatory wideo AI: Kling, Seedance, Veo i Wan",
      excerpt:
        "Wszystkie modele wideo na jednym koncie, obok siebie: tekst albo obraz na wideo, pierwsza i ostatnia klatka, długość klipu, rozdzielczość, dźwięk i prawdziwa cena za sekundę. Który model do jakiej roboty i gdzie każdy ma swoje granice.",
      readTime: "10 min czytania",
    },
    compatibleApi: {
      title: "Jeden klucz API, każdy model. Formaty OpenAI i Anthropic.",
      excerpt:
        "OpenAI chat completions, Responses API i Anthropic Messages pod jednym endpointem. Twoje SDK, Claude Code i Codex CLI na każdym modelu. Ile to kosztuje i kiedy lepiej iść bezpośrednio albo do OpenRouter.",
      readTime: "11 min czytania",
    },
    chatgptAlternative: {
      title: "Czy istnieje ChatGPT bez ograniczeń? Nie. Oto co działa.",
      excerpt:
        "GPT wszędzie zachowuje zabezpieczenia OpenAI, także przy jailbreakach. Modele bez cenzury stoją obok w tym samym czacie, a ty wybierasz przy każdej wiadomości. Co się zmienia, ile to kosztuje, kiedy ChatGPT nadal wygrywa.",
      readTime: "7 min czytania",
    },
    codingTools: {
      title: "Jeden klucz. Każdy model. Codex i Claude Code też.",
      excerpt:
        "Codex CLI, Claude Code, OpenCode, Continue, Aider i Cline na jednym kluczu API, modele niecenzurowane w zestawie. Jeden adres bazowy, jedno polecenie na narzędzie, pułapki, na które wpadliśmy.",
      readTime: "8 min czytania",
    },
    uncensoredGuide: {
      title: "Modele bez cenzury, jeden po drugim.",
      excerpt:
        "Dwa rodzaje braku cenzury: modele z głównego nurtu z wyciętymi odmowami i UncensoredLM, trenowany na zakazanych książkach i dokumentach. Venice, GLM, DeepSeek, Qwen, Gemma, Arya, FreedomGPT i więcej, z mocnymi i słabymi stronami.",
      readTime: "7 min czytania",
    },
    modelRefresh: {
      title: "Najnowsze modele już są. Bez cenzury, na poważnie.",
      excerpt:
        "Claude 5.5, GPT-6, Gemini 4 Argon, Grok 4.7 i świeże modele otwarte. Do tego NanoGPT, większa oferta Venice i pierwsze modele graficzne bez cenzury.",
      readTime: "5 min czytania",
    },
    whatsNewNovember2026: {
      title:
        "Pół roku na jednej stronie: szybciej, bezpieczniej, działa wszędzie.",
      excerpt:
        "Stop znaczy stop. Dyktowanie działa na iPhonie. Twoje AI idzie za Tobą między komputerami. Self-hosting bez Dockera. Wszystko od maja.",
      readTime: "6 min czytania",
    },
    hermesThea: {
      title: "Dwa AI. Jedna rozmowa. W obie strony.",
      excerpt:
        "Hermes działa na Twoim komputerze, a Thea na serwerze. Teraz mogą przekazywać sobie wątki, a brak klucza API nie przerywa odpowiedzi.",
      readTime: "6 min czytania",
    },
    codingAgent: {
      title: "Twoje AI otwiera terminal i przekazuje robotę Claude Code.",
      excerpt:
        "Narzędzie coding-agent zleca zmiany w kodzie Claude Code albo OpenCode. Agent pracuje w tle lub na żywo w terminalu i sam odsyła wynik. Teraz także między instancjami.",
      readTime: "5 min czytania",
    },
    e2eTests: {
      title: "Robot kliknął każdy przycisk. Znalazł osiem luk bezpieczeństwa.",
      excerpt:
        "Przenieśliśmy testy z pojedynczych elementów na całe strony. Prawdziwa przeglądarka sprawdziła wszystkie endpointy dostępne dla klientów. Wykryliśmy otwarte przekierowanie, SSRF i wycieki danych.",
      readTime: "7 min czytania",
    },
    whatsNewMay2026: {
      title: "Cortex. Dreamer. Autopilot. Twoja AI w końcu pamięta.",
      excerpt:
        "Trwala pamiec, nocna refleksja, automatyczne dzialanie. Do tego generowanie mediow i {{credits}} kredytow, pelny miesiac gratis, za szczere opinie.",
      readTime: "6 min czytania",
    },
    whatsNewApril2026: {
      title: "unbottled wróciło. I jest teraz naprawdę dobre.",
      excerpt:
        "Nowe modele, generowanie obrazów, wideo i muzyki oraz zupełnie nowy start. Jeśli pierwsza wersja Cię zniechęciła, spróbuj jeszcze raz.",
      readTime: "5 min czytania",
    },
    oneCodebase: {
      title: "Jedna baza kodu. 13 platform. Zero kompromisów.",
      excerpt:
        "Jedna definicja endpointu daje Ci od razu formularz webowy, polecenie CLI, narzędzie MCP, ekran natywny i zadanie cron. Zobacz, jak to działa.",
      readTime: "12 min czytania",
    },
    typeChecker: {
      title:
        "Zbudowałem sprawdzacz typów, który sprawił, że AI przestało mnie okłamywać",
      excerpt:
        "AI używa `any`, żeby uciec przed błędem typów. Dodaje eslint-disable. Kłamie ci w oczy. Oto jak naprawiliśmy tę pętlę sprzężenia zwrotnego.",
      readTime: "10 min czytania",
    },
    tradingBot: {
      title:
        "Mój martwy bot tradingowy stał się silnikiem monitorowania platformy",
      excerpt:
        "Porzuciłem bota tradingowego. Lata później jego architektura stała się najciekawszą częścią next-vibe. Potok to tylko endpointy.",
      readTime: "14 min czytania",
    },
    oneEndpoint: {
      title: "Jeden endpoint. Każdy interfejs.",
      excerpt:
        "Jeden plik definition.ts na funkcję. Od razu masz formularz webowy, polecenie CLI, narzędzie MCP, ekran natywny i zadanie cron.",
      readTime: "5 min czytania",
    },
    referralBeginners: {
      title:
        "Nigdy nie robiłem marketingu afiliacyjnego. Czy naprawdę mogę tu zarobić?",
      excerpt:
        "Uczciwa odpowiedź: tak, z realistycznymi oczekiwaniami. Jak działa model prowizji cyklicznych, gdy nigdy wcześniej nikogo nie poleciłeś.",
      readTime: "6 min czytania",
    },
    referralAffiliatePros: {
      title: "Jestem marketerem afiliacyjnym. Co jest inne w subskrypcjach AI?",
      excerpt:
        "Poziom bazowy jest wyższy i rośnie z czasem. Miesięczne prowizje od abonentów AI, którzy wydają więcej w miarę jak platforma staje się potężniejsza.",
      readTime: "7 min czytania",
    },
    referralDevelopers: {
      title: "Zbudowałeś coś z AI? Udostępnij to i zarabiaj.",
      excerpt:
        "Twój link polecający może na Ciebie zarabiać. Zobacz, jak wygląda to w liczbach, gdy udostępniasz go na blogu, w README lub w samouczku.",
      readTime: "5 min czytania",
    },
    skillSharingEconomy: {
      title: "Stwórz skill. Udostępnij link. Zarabiaj co miesiąc.",
      excerpt:
        "Skille to wstępnie skonfigurowane ustawienia AI, które tworzysz raz i udostępniasz wszędzie. Link w URL skilla przynosi Ci {{directPct}} cyklicznie od każdej rejestracji przez niego.",
      readTime: "7 min czytania",
    },
    referralLanding: {
      title:
        "{{directPct}} bezpośrednio. +{{skillBonusPct}}, gdy inni udostępniają Twój skill. Na zawsze.",
      excerpt:
        "Jak zarabiać na poleceniach i skillach? Sprawdź stawki na każdym poziomie, opcje wypłaty i zasady naliczania dodatkowego bonusu za skill.",
      readTime: "4 min czytania",
    },
    aiWithNoRestrictions: {
      title: "AI bez ograniczeń: które modele naprawdę odpowiadają",
      excerpt:
        "Jakie ograniczenia znikają w modelu bez cenzury, a jakie zostają, które modele odpowiadają tam, gdzie ChatGPT odmawia, i jak korzystać z nich za darmo bez konta.",
      readTime: "7 min czytania",
    },
    bestUncensoredAi: {
      title: "Najlepsza AI bez cenzury do tego, co robisz",
      excerpt:
        "Po jednym wyborze do trudnych pytań, codziennego czatu, kodu, roleplayu, obrazów i wideo, z cenami na żywo. Do tego: jaki typ platformy pasuje do ciebie.",
      readTime: "7 min czytania",
    },
    askUncensoredAi: {
      title: "Zapytaj AI bez cenzury: odpowiedź zamiast pogadanki",
      excerpt:
        "Którego modelu bez cenzury pytać o fakty, politykę, zdrowie czy fikcję, jak sformułować pytanie, ile kosztuje jedno pytanie i jak sprawdzić odpowiedź.",
      readTime: "7 min czytania",
    },
    glmFlashVsDeepseekFlash: {
      title: "GLM 5.3 Flash czy DeepSeek V4.1 Flash: który Flash bez cenzury?",
      excerpt:
        "Dwa najtańsze modele abliterowane obok siebie: cena za wiadomość i za milion tokenów na żywo, kontekst, obrazy, narzędzia i kiedy który wybrać.",
      readTime: "7 min czytania",
    },
    gemini4VsGpt62: {
      title: "Gemini 4 czy GPT-6.2: który model do jakiej roboty",
      excerpt:
        "Hydrogen, Argon i Carbon kontra Sol i Astra: ceny tokenów na żywo, wejście wideo i audio, dopłata za długie prompty i co zrobić, gdy odmawiają.",
      readTime: "8 min czytania",
    },
    seedreamUncensoredGuide: {
      title:
        "Seedream bez cenzury? Na co pozwalają 4.5 i 5.5 i czego użyć zamiast",
      excerpt:
        "Seedream to mocny edytor o luźnych zasadach, ale nie model bez cenzury. Poziomy i ceny na żywo oraz modele obrazów, które przyjmują dosadne prompty.",
      readTime: "6 min czytania",
    },
    deepseekR1Guide: {
      title: "DeepSeek R1 w 2026: nadal warto, czy czas na zmianę?",
      excerpt:
        "Czym jest R1, dlaczego oznaczamy go jako legacy, który model DeepSeek zastąpił go w rozumowaniu i na co dzień oraz buildy bez cenzury bez wytrenowanych odmów.",
      readTime: "6 min czytania",
    },
    veniceUncensored12Guide: {
      title: "Venice Uncensored 1.2: właściwe ID, właściwe zadanie",
      excerpt:
        "Które ID wywołać w Venice i u nas, w czym nieocenzurowany model 24B jest dobry, gdzie się kończy i kiedy lepszy jest wariant Role Play. Z testem do powtórzenia.",
      readTime: "6 min czytania",
    },
    glmUncensoredModelGuide: {
      title: "GLM 5.3 bez cenzury: Flash czy pełny model?",
      excerpt:
        "Dwa nieocenzurowane buildy GLM 5.3 porównane pod kątem szybkości, ceny za wiadomość, kontekstu i obrazów. Z przykładem i ID, które działają w Z.ai, na Hugging Face i u nas.",
      readTime: "7 min czytania",
    },
    gemmaUncensoredModelGuide: {
      title: "Gemma 4 bez cenzury: co daje Google, co zmieniają inni",
      excerpt:
        "Google nie publikuje nieocenzurowanej Gemmy 4. Czym buildy abliterowane, heretic i fine-tuny różnią się od oryginału, jak sprawdzić pobierany plik i które działają u nas.",
      readTime: "7 min czytania",
    },
    lustifyV8ImageGuide: {
      title: "Lustify v8: czym jest i jak z niego dobrze korzystać",
      excerpt:
        "Model obrazów SDXL bez cenzury od Venice.ai: które ustawienia naprawdę działają, workflow portretu bez treści explicit, prawdziwa cena za obraz i kiedy lepiej wziąć Chromę albo model do edycji.",
      readTime: "7 min czytania",
    },
    wanVideoModelGuide: {
      title: "Wan 3.0: od storyboardu do wideo",
      excerpt:
        "Wan 3.0 od Alibaby na jednym saldzie: każde wejście na naszej ścieżce, bezpieczny storyboard z trzech ujęć zamieniony w klipy, koszt za sekundę i za klip oraz dlaczego to dostawca decyduje o cenzurze.",
      readTime: "8 min czytania",
    },
    seedanceVsWan: {
      title: "Seedance 2.5 czy Wan 3.0: który do Twojego ujęcia",
      excerpt:
        "Seedance 2.5, Seedance 2.5 Flash i Wan 3.0 obok siebie: te same cztery zadania wycenione na każdym, długości, rozdzielczości, kontrola klatek, zasady dostawców i wyliczone wybory dla twórców.",
      readTime: "8 min czytania",
    },
    uncensoredModelsInOllama: {
      title: "Modele bez cenzury w Ollama: wybierz tag, który się zmieści",
      excerpt:
        "Gdzie w Ollama szukać modeli bez cenzury, jak czytać rozmiar tagu przed pobraniem i pełna konfiguracja lokalna wyłącznie z poleceniami z oficjalnej dokumentacji.",
      readTime: "9 min czytania",
    },
    abliteratedModelGgufGuide: {
      title:
        "Abliterowane modele GGUF: wybierz kwantyzację, sprawdź kartę modelu",
      excerpt:
        "Policz rozmiar pliku GGUF z liczby parametrów i bitów na wagę, wybierz kwantyzację, która zmieści się w pamięci, i sprawdź kartę modelu, zanim ściągniesz 20 GB.",
      readTime: "9 min czytania",
    },
    glmFlashHereticGuide: {
      title: "GLM 4.7 Flash Heretic online: jaki checkpoint naprawdę działa",
      excerpt:
        "Jakie wagi kryją się pod nazwą, co karta modelu dokumentuje, a czego nie, czym wersja hostowana różni się od lokalnego GGUF i format czatu na prostym przykładzie.",
      readTime: "8 min czytania",
    },
    janitorAiVsSillyTavern: {
      title: "Janitor AI czy SillyTavern: wynająć czy zbudować własne",
      excerpt:
        "Hostowany czat z postaciami kontra darmowy frontend z własnym API modelu. Start, realny koszt odpowiedzi, eksport, prywatność i telefon, prosto ze stron obu projektów.",
      readTime: "8 min czytania",
    },
    chubAiVsCharacterAi: {
      title: "Chub AI czy Character.AI: gdzie twoje postacie są naprawdę twoje",
      excerpt:
        "Otwarte pola kart Tavern i NSFW w Chub, surowe zasady i brak eksportu kart w Character.AI. Formaty, publikowanie, prywatność i przeprowadzka postaci krok po kroku.",
      readTime: "8 min czytania",
    },
    veniceVsNanoGpt: {
      title: "Venice czy NanoGPT: komu płacić za tokeny",
      excerpt:
        "Plany, płatności, tryby prywatności i API obok siebie, plus GLM 5.3 Flash Uncensored wyceniony w obu publicznych API modeli, sprawdzone 3 grudnia 2026.",
      readTime: "8 min czytania",
    },
    deepseekUncensoredApiQuickstart: {
      title: "DeepSeek bez cenzury przez API: pierwsze zapytanie w pięć minut",
      excerpt:
        "Dokładne ID modeli niecenzurowanego DeepSeek V4.1 Flash, działające zapytanie w curl i Pythonie, zasady rozliczeń i kody błędów, na których najczęściej kończy się pierwsza próba, każdy z rozwiązaniem.",
      readTime: "8 min czytania",
    },
    aiFanfictionWritingWorkflow: {
      title: "Fanfik z AI, który trzyma się kanonu: biblia, kontrola, poprawki",
      excerpt:
        "Cztery kroki do długiego fanfika z niecenzurowanym AI: biblia opowieści czytana przy każdej odpowiedzi, jedna scena na prośbę, kontrola ciągłości i runda poprawek. Gotowe prompty w środku.",
      readTime: "9 min czytania",
    },
    grokVideoAlternatives: {
      title:
        "Alternatywy dla Grok Imagine do wideo: który model daje jaką kontrolę",
      excerpt:
        "Co Grok Imagine potrafi w xAI, co potrafi u nas i które modele wideo dają pierwszą i ostatnią klatkę, długie ujęcia, referencje albo edycję nagrań. Plus uczciwa odpowiedź o Wan 3.0 bez cenzury.",
      readTime: "9 min czytania",
    },
  },
  cta: {
    title: "Nowe wpisy prosto na Twoją skrzynkę.",
    subtitle:
      "Architektura od kuchni i nowości w produkcie, gdy tylko wyjdą. Bez lania wody, wypis jednym kliknięciem.",
    newsletter: "Zapisz się do newslettera",
    subscribedTitle: "Jesteś na liście.",
    subscribedSubtitle:
      "Nowe wpisy trafią do Twojej skrzynki w dniu publikacji. A do tego czasu poznaj framework, który za nimi stoi.",
    framework: "Poznaj next-vibe",
  },
  labels: {
    readMore: "Czytaj więcej",
    allPosts: "Wszystkie posty",
    pinned: "Przypięte",
    categories: "Kategorie bloga",
    relatedGuides: "Powiązane poradniki",
    startHere: "Zacznij tutaj",
    relatedModels: "Modele do wypróbowania",
    modelEyebrow: "Model",
    modelExcerpt:
      "Cena za wiadomość, okno kontekstu i poziom treści. Potem od razu rozmawiaj.",
    compareEyebrow: "Porównanie",
    compareTitle: "{{a}} vs {{b}}",
    compareExcerpt: "Cena, kontekst i poziom treści obok siebie.",
    relatedSkills: "Wyspecjalizowani agenci AI do wypróbowania",
    relatedSkillsIntro:
      "Gotowi specjaliści z własnym promptem, dobranym modelem i narzędziami. Wybierz jednego i zacznij w przeglądarce.",
    skillEyebrow: "Agent AI",
  },
  categories: {
    chat: {
      title: "Czat bez cenzury",
      intro:
        "Jak czatować, pisać i odgrywać role bez odmów i gdzie zrobisz to bez konta.",
    },
    models: {
      title: "Modele AI",
      intro:
        "Który model wybrać, jak działa abliteracja i co uruchomisz na własnym komputerze.",
    },
    alternatives: {
      title: "Alternatywy",
      intro: "Inne aplikacje AI i dostawcy API obok nas, z cenami i limitami.",
    },
    media: {
      title: "Obrazy, wideo i głos",
      intro:
        "Generatory obrazów, wideo, muzyki i mowy w porównaniu, z ceną za wynik.",
    },
    developers: {
      title: "API i narzędzia dla programistów",
      intro:
        "Wywołuj nieocenzurowane i popularne modele z własnego kodu, skryptów i agentów kodujących.",
    },
    company: {
      title: "Za kulisami",
      intro: "Co wydaliśmy, co się zepsuło i jak powstaje next-vibe.",
    },
    earning: {
      title: "Polecenia i zarobki",
      intro: "Jak płaci program poleceń i jak zarabiać na skillach.",
    },
  },
};
