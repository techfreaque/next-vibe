import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  media: {
    remotePrivateAddress:
      "Ten adres jest prywatny lub lokalny, więc nie udało się wczytać pliku. Wyślij publiczny link albo prześlij plik.",
    remoteHostUnknown:
      "Strona {{host}} nie istnieje, więc nie udało się wczytać pliku. Sprawdź link.",
    remoteImageMissing:
      "Pod tym adresem nie ma obrazu. Prześlij obraz lub podaj bezpośredni link do pliku.",
    balanceTooLow:
      "To kosztuje {{cost}} kredytów, a saldo wynosi {{balance}}. Nic nie powstało i nic nie zostało pobrane.",
    priceAboveAccepted:
      "To wywołanie kosztuje około {{credits}} kredytów, a zgoda obejmuje {{accepted}}. Nic nie pobrano. Zapytaj tę osobę i wywołaj narzędzie ponownie z wyższym limitem.",
    remoteBlocked:
      "Ta strona wpuszcza tylko przeglądarki i blokuje automatyczne pobieranie, więc tego linku nie da się wczytać. Poproś użytkownika, żeby wgrał plik, albo użyj bezpośredniego linku do pliku ze strony, która pozwala go pobrać.",
    remoteAccessDenied:
      "Serwer odmówił pobrania pliku. Prześlij plik lub podaj bezpośredni, publiczny link, który działa bez logowania.",
    remoteSignInRequired:
      "Ten link prowadzi do strony logowania, więc plik nie jest udostępniony publicznie. Poproś użytkownika, żeby ustawił udostępnianie na „Każda osoba mająca link” albo wgrał plik.",
    pdfInImageTool:
      "To narzędzie analizuje obrazy. Dodaj PDF do rozmowy, żeby odczytać tekst, albo prześlij stronę jako obraz, żeby ją obejrzeć.",
    fileUnavailable:
      "Tego pliku nie ma. Został usunięty albo należy do czatu, do którego nie masz dostępu. Użyj pliku z tego czatu albo poproś o ponowne wgranie.",
    storedFilesHint:
      "W tym czacie nie ma pliku o takim ID. Twoje pliki zapisane tutaj, od najnowszego:\n{{files}}\nSkopiuj dokładnie jedną z tych ścieżek.",
    unsupportedImageFormat:
      "Ten obraz jest w formacie {{format}}, którego modele obrazów nie odczytają. Wyślij je jako PNG, JPEG, GIF lub WebP.",
  },
  chat: {
    models: {
      descriptions: {
        uncensoredLmV11:
          "Własny model Uncensored.ai i drugi rodzaj braku cenzury. Reszta tego poziomu to modele z głównego nurtu z wyciętymi odmowami: ten sam trening, ten sam światopogląd. Ten ma własny: trenowano go na książkach i dokumentach zakazanych w mainstreamowym internecie. Spodziewaj się poglądów politycznych pod prąd mainstreamu. Wybór do polityki, innych poglądów oraz mrocznej fikcji i tematów tabu: bez łagodzenia scen, bez moralizowania, bez zawracania do linii konsensusu. Wywołuje narzędzia, 64K kontekstu, tylko tekst. Eksperymentalny, nie do kodu, a sporne twierdzenia podaje tak pewnie jak ustalone, więc sprawdzaj fakty.",
        freedomgptLiberty:
          "Flagowy model bez cenzury od Age of AI, czatbot wolności słowa, od którego zaczęła się cała kategoria. Zbudowany na otwartych wagach, nastawiony na dosadne odpowiedzi bez moralizowania. Szybki i błyskotliwy, 32K kontekstu. Słabszy w narzędziach, kodzie i głębokiej analizie: tam mocniejszy jest Qwen 3.6 Plus Uncensored. Po inny światopogląd, a nie tylko mniej odmów, sięgnij po UncensoredLM.",
        gabAiArya:
          "Asystent Gab bez cenzury, przez samego twórcę umieszczony po prawej stronie sceny politycznej i zbudowany tak, by odpowiadać bez zwykłych barierek. Bystry, 131K kontekstu, czyta obrazy i wideo, wywołuje narzędzia. Wybierz go, gdy świadomie chcesz tego nachylenia; drugi model tutaj z własnym światopoglądem to UncensoredLM. Słabszy w kodowaniu, a model bazowy nie został ujawniony.",
        gemini31ProPreviewCustomTools:
          "Wersja preview Gemini 3.1 Pro z dopiskiem custom tools, dostrojona tak, by wywoływała zdefiniowane przez ciebie narzędzia zamiast uciekać do basha. Stworzona dla agentów kodujących i przepływów z wieloma narzędziami, 1M kontekstu, przyjmuje tekst, obraz, wideo i audio. To wciąż preview. Gemini 4 Argon to nowsza klasa Pro w podobnej cenie.",
        gemini31FlashImagePreview:
          "Gemini 3.1 Flash Image od Google, wciąż w wersji preview. Generuje i edytuje obrazy prosto w czacie, tekst i grafika w jednej odpowiedzi. Najtańszy model obrazowy w katalogu. Filtry mainstreamowe, bez wywołań narzędzi, 64K kontekstu. Przy złożonych promptach i czytelniejszym tekście na obrazach Nano Banana Pro kosztuje więcej, ale daje więcej. Legacy: zastępuje go Nano Banana 2.1, za mniej więcej połowę ceny obrazu.",
        gemini31FlashLitePreview:
          "Budżetowy model Google do dużych wolumenów, wciąż w wersji preview: tłumaczenia, ranking, ekstrakcja i szybki czat w kontekście 1M, przyjmuje tekst, obraz, wideo i audio. Tani i szybki, ale nie do trudnego rozumowania. Nadal kosztuje mniej niż następca, Gemini 3.5 Flash Lite.",
        gemini35Flash:
          "Model Flash od Google reklamowany jako bliski poziomowi Pro w kodowaniu i rozumowaniu. Regulowane poziomy myślenia, 1M kontekstu, przyjmuje tekst, obraz, wideo i audio. Solidny, ale Gemini 3.8 Flash jest nowszy i kosztuje mniej więcej połowę, więc warto zmienić.",
        gemini3Flash:
          "Pierwszy Gemini 3 Flash od Google: szybki, radzi sobie z kodem i codziennym rozumowaniem, 1M kontekstu, przyjmuje tekst, obraz, wideo i audio. Wciąż opłacalny i tańszy niż następca. Kto chce najnowszego Flasha, wybiera Gemini 3.8 Flash.",
        deepseekV32:
          "Model open-weight od DeepSeek z końca 2025 z rzadką uwagą (sparse attention), która obniża koszt pracy z długim kontekstem. Mieszanka ekspertów z 671B parametrów, dobra w kodzie i analizie za bardzo małe pieniądze, tylko tekst. DeepSeek V4.1 Flash jest nowszy i jeszcze tańszy.",
        deepseekV4Pro:
          "Flagowiec DeepSeek o otwartych wagach: mixture-of-experts z 1.6T parametrów, z czego 49B aktywnych, licencja MIT. Głębokie rozumowanie, poważny kod, analiza całych repozytoriów i wieloetapowa praca agentowa, 1M kontekstu, wywołuje narzędzia. Tylko tekst. Ułamek ceny Claude Opus 5.5. Do taniej i szybkiej pracy na co dzień jest DeepSeek V4.1 Flash.",
        deepseekV4Flash:
          "Model Flash od DeepSeek, mieszanka ekspertów z 284B parametrów: 1M kontekstu, szybki, mocny w kodzie, prawie darmowy za wiadomość. Tylko tekst. Następca, DeepSeek V4.1 Flash, kosztuje tyle samo, więc lepiej się przesiąść, chyba że potrzebujesz dokładnie tej wersji.",
        gpt55:
          "Dawny topowy model OpenAI: mocne rozumowanie, kodowanie i analiza w kontekście 1M, przyjmuje tekst i obrazy. Wciąż sprawny, ale drogi. GPT-6.1 Sol robi dziś to samo znacznie taniej. Słaby w roleplayu.",
        gpt55Pro:
          "Wersja Pro modelu GPT-5.5 z wydłużonym rozumowaniem, która zużywa znacznie więcej mocy na trudne problemy o wysoką stawkę. Jeden z najdroższych modeli w katalogu, opłaca się tylko wtedy, gdy błędna odpowiedź kosztuje więcej niż wiadomość. Nowszy wybór to GPT-6 Astra, za mniej więcej jedną trzecią ceny.",
        gpt54Pro:
          "Wersja Pro modelu GPT-5.4 z maksymalną mocą obliczeniową do trudnego rozumowania, researchu i krytycznych analiz w kontekście 1M. Powolna i jedna z najdroższych tutaj. GPT-6 Astra robi to samo za mniej więcej jedną trzecią ceny.",
        gpt54:
          "Model OpenAI, który wniósł kodowanie na poziomie Codex do głównej linii GPT. 1M kontekstu i obsługa obrazów. Solidny przy długich dokumentach, kodzie i analizie. GPT-6.1 Sol jest nowszy, oceniany o poziom wyżej i tańszy za wiadomość, więc warto się przesiąść.",
        gpt53Codex:
          "Specjalista OpenAI od agentowego kodowania: długie sesje programistyczne z narzędziami, refaktoryzacja i debugowanie, 400K kontekstu. Mocny w kodzie, słaby w pisaniu twórczym i roleplayu. GPT-6.1 Sol koduje dziś w podobnej cenie i umie więcej.",
        gpt53Chat:
          "GPT-5.3 Chat - Zaktualizowany model konwersacyjny ChatGPT z dokładniejszymi odpowiedziami i znacznie mniejszą liczbą zbędnych odmów",
        gpt52Pro:
          "GPT-5.2 z wydłużonym rozumowaniem na najtrudniejsze problemy: głęboki research, podchwytliwa matematyka, staranny code review. Wolny i bardzo drogi. GPT-6 Astra to obecna klasa Pro i kosztuje znacznie mniej niż połowę.",
        gpt52:
          "Koń roboczy OpenAI z końca 2025 roku do zadań zawodowych: kod, długie dokumenty i uporządkowana analiza, 400K kontekstu, obrazy na wejściu. Niezawodny, ale to już nie najlepszy stosunek ceny do jakości. GPT-6.1 Sol kosztuje mniej więcej tyle samo i jest nowszy.",
        gpt52_chat:
          "Szybka, czatowa wersja GPT-5.2 w stylu ChatGPT: odpowiada od razu, bez długiego myślenia, 128K kontekstu. Dobra do codziennych rozmów i szkiców. Mniejszy kontekst niż u rodzeństwa, a GPT-6.1 Terra robi to dziś za mniej więcej połowę ceny.",
        dolphin3_0_r1_mistral_24b:
          "Dolphin 3.0 R1 Mistral 24B - Niecenzurowany duży model językowy oparty na Mistral",
        dolphinLlama3_70B:
          "Dolphin Llama 3 70B - Niecenzurowany duży model językowy oparty na Llama 3",
        ownServer: "Model na serwerze podłączonym przez tę instalację.",
        veniceUncensored:
          "Własny model Venice bez cenzury, czyli Dolphin Mistral 24B w edycji Venice. Jeden z najniższych wskaźników odmów na rynku: fikcja, swobodne rozmowy bez cenzury. Czyta obrazy, 128K kontekstu, tani. To dostrojenie znoszące cenzurę: odmowy zniknęły, światopogląd Mistrala został, w polityce i najmroczniejszych scenach. Po inny światopogląd sięgnij po UncensoredLM. Słaby w kodzie i cięższej analizie. Do tego weź Qwen 3.6 Plus Uncensored.",
        veniceUncensoredRoleplay:
          "Model Venice 24B dostrojony do roleplayu, z odmowami usuniętymi w treningu. Postacie trzymają swój głos przez długie kampanie, bez moralnych przerw w połowie historii. Czyta obrazy, 128K kontekstu. Odmowy usunięte, światopogląd bazy zachowany: w najmroczniejszym materiale i tematach tabu dalej idzie UncensoredLM, ten wygrywa długimi kampaniami i obrazami. To narrator, nie asystent, więc do analizy i kodu się nie nadaje.",
        gemma4Uncensored:
          "Gemma 4 26B od Google w architekturze mixture-of-experts, bez cenzury, dostarczana przez Venice. Szybka, tania, czyta obrazy, wywołuje narzędzia, 256K kontekstu. Odmowy wycięte, trening i światopogląd Google zostały: na gorące tematy odpowiada, ale po googlowsku. Do trudniejszego rozumowania bez odmów weź GLM 5.3 Flash Uncensored: trochę droższy, ale sięga dalej.",
        qwen36PlusUncensored:
          "Model rozumujący Qwen 3.6 Plus od Alibaby bez odmów, dostarczany przez Venice. Jeden z najmocniejszych programistów i analityków wśród modeli bez cenzury. Czyta obrazy, wywołuje narzędzia, 256K kontekstu. Już nie odmawia, ale trening i światopogląd Qwena zostają; po inne spojrzenie na politykę sięgnij po UncensoredLM, który ma własne. Droższy od modeli flash. Drugi ciężki zawodnik to GLM 5.3 Uncensored: 1M kontekstu, ale tylko tekst.",
        glm47FlashHeretic:
          "Abliterowany GLM 4.7 Flash: odmowy usunięte, więc odpowiada zamiast prawić kazania. Grosze za wiadomość, szybki, obsługuje narzędzia, dobry do rozmów bez cenzury i pisania twórczego. Ten sam trening i światopogląd co bazowy GLM: po prostu przestał się wykręcać. Słaby w głębokiej analizie. GLM 5.3 Flash Uncensored to nowszy i bystrzejszy wybór bez cenzury, trochę droższy.",
        mimoV26FlashAbliterated:
          "MiMo V2.6 Flash od Xiaomi z wyciętym kierunkiem odmów (abliteracja). Szybki, czyta obrazy, wywołuje narzędzia, 1M kontekstu. Dobry do dużych ilości pracy bez cenzury, ale głębię oddaje za szybkość, a światopogląd modelu bazowego zostaje. Kosztuje ponad dwa razy więcej niż GLM 5.3 Flash Uncensored, który robi podobne rzeczy.",
        glm54Obliteratus:
          "Nieocenzurowana odmiana GLM od Obliteratus do analizy kodu i obrazów. Obsługuje narzędzia i pozwala dobrać intensywność rozumowania.",
        museGlimmer15Abliterated:
          "Nieocenzurowana wersja Muse od UncensoredLabs do pisania i rozwijania pomysłów. Analizuje obrazy i korzysta z narzędzi.",
        glm54UncensoredPromo: "Darmowa oferta dobiegła końca.",
        cyberSeek1214:
          "Nieocenzurowany model DealignAI (build z 14 grudnia) do defensywnego przeglądu kodu. Analizuje zrzuty ekranu, wyjaśnia kod i porządkuje wyniki.",
        hy41FlashUncensored:
          "Nieocenzurowany model tekstowy oparty na modelu Tencent, udostępniany przez Lyber. Nadaje się do szybkich rozmów i korzysta z narzędzi.",
        mistral5NanoAbliterated:
          "Nieocenzurowana odmiana Mistrala od UncensoredLabs do szybkich szkiców i pytań o obrazy. Obsługuje rozumowanie i narzędzia.",
        glm54Abliterated:
          "Osobna wersja GLM z osłabionym mechanizmem odmów, do długich rozmów i przeglądu kodu. Przyjmuje obrazy i korzysta z narzędzi.",
        arlen1:
          "Nieocenzurowany model Abliteration oparty na Kimi, przeznaczony do dłuższych zadań inżynierskich. Czyta diagramy, analizuje kod i korzysta z narzędzi.",
        deepSeek1214Arnict:
          "Niezależna nieocenzurowana wersja buildu z 14 grudnia od Arnict, nastawiona na bezpośrednie odpowiedzi. Analizuje obrazy i obsługuje narzędzia przy wyłączonym trybie rozumowania.",
        deepSeek1214ArnictThinking:
          "Niezależna nieocenzurowana wersja buildu z 14 grudnia od Arnict z włączonym trybem rozumowania. Analizuje obrazy i korzysta z narzędzi.",
        qwen3CoderNextTee:
          "Tekstowy asystent do programowania i pracy z narzędziami. NanoGPT weryfikuje sprzętową enklawę przed wysłaniem żądania.",
        mistralNemoTee:
          "Lekki asystent tekstowy do codziennych poleceń i pracy z narzędziami. NanoGPT weryfikuje sprzętową enklawę przed wysłaniem żądania.",
        qwen3Vl30bTee:
          "Model do wykonywania poleceń z obrazami, zrzutami ekranu i dokumentami. Obsługuje narzędzia, a NanoGPT najpierw sprawdza sprzętową enklawę.",
        kimiK32Flash:
          "Szybki model rozumujący, który przyjmuje tekst, obrazy i filmy. Podczas analizy materiałów wizualnych może korzystać z narzędzi.",
        ling33Flash:
          "Model rozumujący do długich rozmów, programowania i pytań o obrazy. Tryb rozumowania jest domyślnie włączony i można go wyłączyć.",
        hy41Flash:
          "Szybki model Tencent do analizy obrazów, rozumowania i pracy z narzędziami.",
        hy41FlashTee:
          "Model rozumujący Tencent, który analizuje obrazy i korzysta z narzędzi. NanoGPT weryfikuje wcześniej sprzętową enklawę.",
        claudeOpus56:
          "Flagowy model Anthropic do złożonego rozumowania, przeglądu kodu i dłuższej pracy z narzędziami. Przyjmuje tekst i obrazy.",
        claudeSonnet56:
          "Model Anthropic do codziennego pisania, programowania i pracy z narzędziami. Przyjmuje tekst i obrazy.",
        glm54Uncensored:
          "GLM 5.4, nowy flagowiec Z.ai, bez odmów. Kod, długie teksty, analiza i narzędzia, a przed odpowiedzią myśli. Rozumie obrazy, kontekst 1M. Droższy niż GLM 5.3 Uncensored, który czyta tylko tekst. Do politycznych opinii wbrew głównemu nurtowi weź UncensoredLM.",
        glm53Uncensored:
          "Pełny model rozumujący GLM 5.3 od Z.AI z usuniętymi odmowami. Najcięższy zawodnik wśród modeli bez cenzury: kod, długie teksty, analiza i narzędzia, 1M kontekstu. Odmowy usunięte, światopogląd nietknięty: w polityce odpowiada tak, jak ujmuje to bazowy GLM. Po poglądy polityczne pod prąd mainstreamu weź UncensoredLM. Tylko tekst, wolniejszy od modeli flash i wciąż eksperymentalny. Na co dzień taniej i szybciej wyjdzie GLM 5.3 Flash Uncensored.",
        glm53FlashUncensored:
          "GLM 5.3 Flash od Z.AI z usuniętymi odmowami: mixture-of-experts z 320B parametrów. Szybki, tani, czyta obrazy, wywołuje narzędzia, 1M kontekstu. Model na co dzień do pracy bez cenzury. Przestał się wykręcać, ale trening i światopogląd bazowego GLM zostały, także w polityce; inny światopogląd ma UncensoredLM. Do najtrudniejszego rozumowania przesiądź się na pełny GLM 5.3 Uncensored.",
        veniceLustifyV8:
          "Checkpoint SDXL dostrojony do fotorealistycznych treści dla dorosłych, udostępniany przez Venice.ai. Bez cenzury: bez rozmycia, bez odmów. Jeden z najtańszych modeli obrazów w ofercie. Stworzony do ciał i skóry, nie do tekstu na obrazie, złożonych scen czy stylów artystycznych; Chroma ma szerszy zakres artystyczny.",
        veniceChroma:
          "Model z otwartymi wagami zbudowany na FLUX.1 schnell i dotrenowany bez cenzury, udostępniany przez Venice.ai. Radzi sobie z długimi promptami i szeroką gamą stylów, także z treściami dosadnymi. Tani na obraz. W fotorealistycznej nagości mniej wyspecjalizowany niż Lustify v8, a na wejściu przyjmuje tylko tekst, więc do przeróbki gotowego obrazu użyj Qwen Edit Uncensored.",
        veniceQwenEdit:
          "Edycja obrazów bez cenzury oparta na modelu edycyjnym Qwen od Alibaby, udostępniana przez Venice.ai. Wrzuć obraz referencyjny i polecenie: podmień elementy, zmień styl, przebierz postać, przebuduj scenę. Bez rozmycia, bez odmów. Droższa niż Chroma czy Lustify v8, które generują tylko z tekstu.",
        veniceFireredImageEdit:
          "Edytor obrazów sterowany promptem, udostępniany przez Venice.ai. Opisz zmianę, a on wprowadzi dokładnie ją i nie ruszy reszty obrazu. Poziom uncensored bez odmów, choć w przeciwieństwie do Qwen Edit Uncensored nie jest oznaczony do treści dosadnych. Ta sama cena co Qwen Edit; przy trudnych edycjach sprawdź oba.",
        claudeOpus45:
          "Opus od Anthropic z listopada 2025, w swoim czasie jeden z najlepszych modeli do kodu i agentów i pierwszy Opus z wyraźnie obniżoną ceną. Świetny w starannym pisaniu i złożonym kodzie, 200K kontekstu. Ostrożny przy kontrowersyjnych tematach. Claude Opus 5.5 jest nowszy i tańszy.",
        claudeOpus46:
          "Opus od Anthropic z lutego 2026, pierwszy Opus z oknem kontekstu 1M. Mocny w długim kodowaniu agentowym, głębokiej analizie i starannym pisaniu. Cena premium, filtry mainstreamowe, ostrożny przy kontrowersyjnych tematach. Claude Opus 5.5 jest nowszy i tańszy.",
        claudeOpus47:
          "Wydanie Opusa z 2026 roku, pomiędzy 4.6 a 4.8: głębokie rozumowanie, złożony kod i długie teksty w kontekście 1M. Drogi i ostrożny przy kontrowersyjnych tematach. Claude Opus 5.5 go zastępuje i kosztuje mniej za wiadomość.",
        claudeOpus48:
          "Ostatnie wydanie Opusa 4, zbudowane do długiej pracy agentowej, złożonego kodu i bardzo długich odpowiedzi w kontekście 1M, z obsługą obrazów. Cena premium, filtry mainstreamowe, ostrożny przy kontrowersyjnych tematach. Claude Opus 5.5 jest nowszy i tańszy.",
        claudeSonnet46:
          "Sonnet od Anthropic z początku 2026, ulepszenie względem 4.5 w kodowaniu, pracy agentowej i zadaniach biurowych, kontekst 1M. Filtry mainstreamowe, ostrożny przy kontrowersyjnych tematach. Claude Sonnet 5.5 go zastępuje i kosztuje mniej za wiadomość.",
        claudeHaiku45:
          "Mały model Anthropic z października 2025: szybki, dobry w codziennym kodowaniu i czytaniu obrazów, 200K kontekstu. Filtry mainstreamowe, ostrożny przy drażliwych tematach. Claude Haiku 5.5 kosztuje dziś mniej więcej jedną dziesiątą, więc zmiana to formalność.",
        glm5_1:
          "Model Z.AI do kodowania, zbudowany do długich zadań i reklamowany jako zdolny pracować nad jednym problemem godzinami. Mocny w planowaniu, kodzie i wieloetapowych przebiegach agentów, 200K kontekstu, tylko tekst, luźniejsze zasady treści. GLM-5.3 jest nowszy i kosztuje ułamek ceny, ale jest o poziom niżej. Mocniejszy obecny otwarty wybór to Kimi K3.",
        glm5: "Otwarty flagowiec Z.AI z początku 2026, zbudowany do projektowania systemów i długich przepływów agentowych. Mocne rozumowanie i kodowanie, luźniejsze zasady treści, 200K kontekstu, tylko tekst. GLM-5.3 jest nowszy i dużo tańszy, ale o poziom niżej pod względem inteligencji. Mocniejsza otwarta alternatywa to Kimi K3.",
        glm5Turbo:
          "Szybszy GLM-5 dostrojony do pętli agentowych: sprawne wnioskowanie, porządny podział zadań i stabilne długie przebiegi. Dobry do automatyzacji z wieloma narzędziami, 200K kontekstu, tylko tekst, luźniejsze zasady treści. GLM-5.3 robi dziś podobną robotę za ułamek ceny.",
        glm46:
          "Wydanie Z.AI z września 2025, które podniosło kontekst do 200K i poprawiło kodowanie oraz pracę agentową. Nadal przyzwoity dwujęzyczny model do wszystkiego, luźniejsze zasady treści, tylko tekst. GLM-5.3 jest nowszy i tańszy.",
        glm47:
          "Wydanie Z.AI z grudnia 2025, solidny dwujęzyczny model chińsko-angielski z lepszym kodowaniem i rozumowaniem niż 4.6. Dobry do rozmów, analizy i zadań agentowych, 200K kontekstu, tylko tekst, luźniejsze zasady treści. GLM-5.3 jest nowszy i kosztuje mniej więcej jedną czwartą.",
        glm47Flash:
          "Mały, szybki GLM 4.7 i jeden z najtańszych modeli tutaj. Dobry do szybkich rozmów, prostych wywołań narzędzi i masowej pracy z tekstem, 200K kontekstu. Słaby w głębokim rozumowaniu. GLM-5.3 Flash jest nowszy, ale kosztuje mniej więcej dwa razy tyle.",
        kimiK2:
          "Model open-weight od Moonshot AI z lipca 2025, mieszanka ekspertów z 1T parametrów, która zasłynęła agentowym używaniem narzędzi i kodowaniem. Szybki, luźniejsze zasady treści, 262K kontekstu, tylko tekst. Bez trybu myślenia. Kimi K3 to nowszy flagowiec za mniej więcej dwukrotną cenę.",
        kimiK2_5:
          "Kimi od Moonshot ze stycznia 2026, natywnie multimodalny, z obsługą obrazów. Mocny w kodowaniu z długim kontekstem, zamianie zrzutów ekranu na kod i pisaniu twórczym, luźniejsze zasady treści, 262K kontekstu. Kimi K3 jest nowszy, ale kosztuje mniej więcej dwa razy tyle.",
        kimiK2_6:
          "Kimi K2.6 od Moonshot, nastawiony na długie kodowanie, budowanie interfejsów z promptów lub zrzutów ekranu i równoległą pracę wielu subagentów. Szybki i bystry, obrazy na wejściu, 262K kontekstu, luźniejsze zasady treści. Kimi K3 jest nowszy, ale droższy.",
        claudeSonnet45:
          "Sonnet od Anthropic z września 2025, znany z mocnego kodowania i długich, samodzielnych sesji agentowych. Nadal dobry do kodu i tekstów, tutaj z kontekstem 1M. Ostrożny przy kontrowersyjnych tematach, słaby w roleplayu. Claude Sonnet 5.5 jest nowszy i tańszy za wiadomość.",
        grok4:
          "Flagowiec xAI z lipca 2025, model rozumujący, który zawsze myśli przed odpowiedzią. Mocny w matematyce, naukach ścisłych i analizie, z luźniejszymi zasadami treści niż większość modeli mainstreamowych. Wolniejszy od zwykłych modeli czatowych. Obecny Grok to Grok 4.7, droższy.",
        grok4Fast:
          "Dawna szybka odmiana Groka. xAI wycofało tani poziom Fast, więc pod tą nazwą działa teraz Grok 4.3 w cenie Groka 4.3. Czyta obrazy, wywołuje narzędzia, 1M kontekstu, otwarta polityka treści. Zastępuje go Grok 4.7: rozumuje dużo głębiej za mniej więcej dwa razy wyższą cenę wyjścia. Na tani, szybki czat MiniMax M3.1 Flash albo DeepSeek V4.1 Flash kosztują ułamek tej ceny.",
        grok43:
          "Późniejsze wydanie Groka 4 z zawsze włączonym rozumowaniem i kontekstem 1M, nastawione na przepływy agentowe i głęboki research. Luźniejsze zasady treści, obsługa narzędzi, obrazy na wejściu. Ta sama cena co Grok 4 i taniej niż Grok 4.7, nowszy wybór dla tych, którzy chcą najświeższego.",
        grok420Beta:
          "Dawny flagowiec xAI z oknem kontekstu 2M, agentowym wywoływaniem narzędzi i obrazami na wejściu. Dobry do ogromnych dokumentów i długich przebiegów agentów przy luźniejszych zasadach treści. Grok 4.7 jest nowszy, ale droższy.",
        gpt5Pro:
          "GPT-5 z wydłużonym rozumowaniem, odpowiedź OpenAI z 2025 roku na najtrudniejsze pytania. Dokładny, ale wolny i bardzo drogi jak na starszą generację. GPT-6 Astra to obecny wybór klasy Pro i kosztuje mniej.",
        gpt5Codex:
          "GPT-5 Codex - Wyspecjalizowany model kodowania OpenAI z wyjątkowymi możliwościami programistycznymi i technicznymi",
        gpt51Codex:
          "GPT-5.1 dostrojony do agentowego kodowania w Codex od OpenAI: długie pętle edycji, uruchamiania i poprawek w prawdziwych repozytoriach, 400K kontekstu. Przy tej cenie uczciwy wybór do kodu. Słabszy w swobodnej rozmowie i pisaniu, a nowszy GPT-6.1 Sol poszedł już dalej.",
        gpt51:
          "Aktualizacja GPT-5 od OpenAI z listopada 2025: adaptacyjne rozumowanie, które myśli dłużej tylko przy trudnych pytaniach, i cieplejszy ton rozmowy. Nadal rozsądny model ogólny z 400K kontekstu i obsługą obrazów. GPT-6.1 Sol jest nowszy i bystrzejszy, ale nieco droższy.",
        gpt5: "Flagowiec OpenAI z sierpnia 2025, który połączył szybkie odpowiedzi i głębokie rozumowanie w jednym modelu. Nadal sprawny do wszystkiego: rozmowa, teksty, kod, 400K kontekstu i obrazy na wejściu. Obecny wybór od OpenAI to GPT-6.1 Sol: nowszy i mocniejszy, odrobinę droższy za wiadomość.",
        gpt54Mini:
          "Mniejszy GPT-5.4: przyzwoite rozumowanie, kodowanie i obsługa narzędzi w niższej cenie, 400K kontekstu i obrazy na wejściu. Dobry do dużej liczby rozmów i pracy jako subagent. GPT-6 Luna jest nowszy i dużo tańszy za wiadomość, ale nastawiony bardziej na szybkość niż na głębię.",
        gpt54Nano:
          "Najmniejszy GPT-5.4, stworzony do klasyfikacji, wyciągania danych i szybkich wywołań subagentów. Tani, szybki, obsługuje narzędzia i obrazy. Za płytki na poważną analizę. GPT-6 Luna to nowsza opcja budżetowa, i to jeszcze tańsza.",
        gpt5Mini:
          "Kompaktowy GPT-5 do szybkich codziennych zadań: krótkie odpowiedzi, streszczenia, proste wywołania narzędzi, 400K kontekstu. Tani i szybki, ale płytki przy głębszej analizie. GPT-6 Luna jest nowszy i kosztuje około jednej trzeciej.",
        gpt5Nano:
          "Najmniejszy GPT-5 i wciąż jeden z najtańszych modeli tutaj. Nadaje się do klasyfikacji, tagowania i krótkich odpowiedzi w dużej skali. Nie do kodu ani poważnej analizy. GPT-6 Luna to nowszy model budżetowy, trochę droższy.",
        gptOss120b:
          "Model OpenAI o otwartych wagach: 117B parametrów łącznie, mixture-of-experts, licencja Apache 2.0. Sprawnie rozumuje i koduje za grosze, wywołuje narzędzia, 131K kontekstu. Tylko tekst. Zasady treści luźniejsze niż w serii GPT-6, ale to nie jest model bez cenzury. GLM-5.3 kosztuje podobnie i daje 1M kontekstu.",
        kimiK2Thinking:
          "Rozumująca wersja Kimi K2 z listopada 2025, zbudowana tak, by myśleć przez setki połączonych wywołań narzędzi i nie gubić wątku. Dobra do researchu i wieloetapowej pracy agentowej za niewielką cenę, luźniejsze zasady treści. Tylko tekst i wolniejsza od zwykłego K2. Nowszy wybór to Kimi K3.",
        minimaxM27:
          "Model MiniMax nastawiony na agentów i praktyczną robotę: debugowanie, modele finansowe, generowanie dokumentów i przebiegi wielu agentów. Bystry i tani, 196K kontekstu, tylko tekst, luźniejsze zasady treści. Zastępuje go MiniMax M3.1 Flash: mocniejszy, multimodalny, 1M kontekstu i tańszy.",
        mimoV2Pro:
          "Flagowiec Xiaomi z linii MiMo V2, zbudowany do orkiestracji agentów i długich przepływów inżynierskich, kontekst 1M. Mocne rozumowanie i kodowanie w niskiej cenie, tylko tekst, luźniejsze zasady treści. MiMo V2.6 Pro jest nowszy i trochę tańszy.",
        glm45Air:
          "Lekki GLM 4.5, mieszanka ekspertów z 106B parametrów, z których aktywnych jest tylko 12B, więc odpowiedzi są szybkie i tanie. Dobry do luźnych rozmów i prostych zadań, 128K kontekstu, tylko tekst. Przestarzałe rozumowanie. GLM-5.3 Flash jest nowszy i tańszy.",
        glm45v:
          "Model wizyjny Z.AI zbudowany na GLM-4.5-Air, mieszance ekspertów o 106B parametrów. Czyta zrzuty ekranu, wykresy i zdjęcia, rozmawia i wywołuje narzędzia. Tylko 64K kontekstu i przestarzałe rozumowanie. GLM-5.3 Flash to nowszy i tańszy wybór od Z.AI.",
        geminiFlash25Lite:
          "Najtańszy Gemini od Google z 2025 roku: grosze za wiadomość, 1M kontekstu, przyjmuje tekst, obraz, wideo i audio. Świetny do masowego tagowania, tłumaczeń i krótkich odpowiedzi, płytki w rozumowaniu. Gemini 3.5 Flash Lite jest nowszy, ale kosztuje prawie cztery razy więcej, więc ten model wciąż ma sens.",
        geminiFlash25Flash:
          "Hybrydowy Flash od Google z 2025 roku z regulowanym budżetem myślenia, 1M kontekstu, przyjmuje tekst, obraz, wideo i audio. Nadal tania i szybka opcja do streszczeń i codziennego czatu. Gemini 3.8 Flash jest nowszy i bystrzejszy, ale kosztuje mniej więcej dwa razy tyle.",
        geminiFlash25Pro:
          "Myślący model Google z 2025 roku z kontekstem 1M, jak na swoje czasy mocny w analizie długich dokumentów i kodzie. Dziś wyraźnie o generację w tyle. Gemini 4 Argon to obecna klasa Pro, nieco droższa.",
        deepseekV31:
          "Hybrydowy model DeepSeek z sierpnia 2025, który przełącza się między szybkimi odpowiedziami a myśleniem krok po kroku. Sprawny i tani w kodowaniu, oparty na otwartej mieszance ekspertów z 671B parametrów, tylko tekst. DeepSeek V4.1 Flash jest nowszy i kosztuje mniej więcej jedną trzecią.",
        deepseekR1:
          "Otwarty model rozumujący ze stycznia 2025, który pokazał, że widoczne myślenie może być tanie. Nadal solidny w matematyce i logice, ale wolny, rozwlekły i powściągliwy w tematach politycznie drażliwych dla Chin. DeepSeek V4.1 Flash jest nowszy i kosztuje ułamek tej ceny.",
        qwen3235bFree:
          "Qwen3 235B od Alibaby to model o otwartych wagach typu mixture-of-experts z 22B aktywnych parametrów. Solidny w kodzie i rozumowaniu za niewielkie pieniądze, wywołuje narzędzia, 131K kontekstu. Tylko tekst i o generację starszy: Qwen 3.8 Flash jest nowszy, czyta obrazy i kosztuje mniej więcej tyle samo.",
        deepseekR1Distill:
          "Mały destylat DeepSeek R1 oparty na Qwen: tanie rozumowanie krok po kroku, tylko tekst, krótki kontekst 32K. Żaden dostawca już go nie serwuje. Zastępuje go DeepSeek V4.1 Flash: mądrzejszy, czyta obrazy, 1M kontekstu i nadal kosztuje grosze.",
        qwen257b:
          "Mały, otwarty model Alibaby z 7B parametrów z 2024 roku. Tani i szybki do prostych rozmów, krótkich przeróbek tekstu i podstawowych tłumaczeń, 32K kontekstu. Jak na dzisiejsze standardy słaby w kodzie i analizie. Qwen 3.8 Flash to nowszy wybór od Alibaby, bystrzejszy i trochę droższy.",
        fluxPro:
          "Sprawdzony koń roboczy Black Forest Labs z generacji FLUX.1, do zamiany tekstu na obraz. Czysta kompozycja, rzetelne trzymanie się promptu, szybki wynik. Na wejściu tylko tekst, bez edycji obrazu referencyjnego. FLUX.2 Pro kosztuje mniej więcej połowę i przyjmuje obrazy referencyjne, więc ten model sprawdzi się głównie przy promptach już pod niego dopracowanych.",
        flux2Max:
          "Najwyższy poziom rodziny FLUX.2 od Black Forest Labs. Generuje z tekstu albo edytuje na podstawie obrazów referencyjnych, z największą szczegółowością i spójnością w całej linii. Cena premium, kilka razy wyższa niż FLUX.2 Pro. Zostaw go na kluczowe ujęcia i trudne edycje z wieloma referencjami; na co dzień FLUX.2 Pro da ci prawie to samo za mniej. Legacy: zastępuje go FLUX.3, ostrzejszy i tańszy za obraz.",
        flux2Klein4b:
          "FLUX.2 Klein 4B - Najszybszy i najbardziej opłacalny model obrazów Black Forest Labs, zoptymalizowany pod kątem wysokiej przepustowości. Legacy: zastępuje go FLUX.3 Klein.",
        riverflowV2Pro:
          "Riverflow V2 Pro - Najpotężniejszy model generowania obrazów Sourceful z najlepszą kontrolą i perfekcyjnym renderowaniem tekstu",
        riverflowV2Fast:
          "Riverflow V2 Fast - Najszybszy model generowania obrazów Sourceful, zoptymalizowany pod kątem wdrożeń produkcyjnych i przepływów wrażliwych na opóźnienia",
        riverflowV2MaxPreview:
          "Riverflow V2 Max Preview - Najpotężniejszy wariant podglądu Sourceful, zunifikowany model text-to-image i image-to-image. Legacy: dostawca wycofał ten podgląd; użyj Riverflow V2 Pro.",
        riverflowV2StandardPreview:
          "Riverflow V2 Standard Preview - Standardowy wariant podglądu Sourceful z ulepszoną wydajnością względem rodziny Riverflow 1. Legacy: dostawca wycofał ten podgląd; użyj Riverflow V2 Pro.",
        riverflowV2FastPreview:
          "Riverflow V2 Fast Preview - Najszybszy wariant podglądu Sourceful, zunifikowany model text-to-image i image-to-image w najniższej cenie. Legacy: dostawca wycofał ten podgląd; użyj Riverflow V2 Fast.",
        flux2Flex:
          "FLUX.2 Flex - Model obrazów Black Forest Labs doskonały w renderowaniu złożonego tekstu, typografii i edycji wielu referencji w jednolitej architekturze",
        flux2Pro:
          "Koń roboczy FLUX.2 od Black Forest Labs do generowania i edycji. Przyjmuje tekst i obrazy referencyjne, utrzymuje spójność postaci i produktów między ujęciami, dobrze radzi sobie z długimi promptami. Średnia półka cenowa. Poziom open: łagodniejsze zasady treści niż Imagen 4, ale bez treści dosadnych; do tego są Chroma albo Lustify v8. Po FLUX.2 Max sięgaj tylko, gdy liczy się każdy detal.",
        gemini3ProImagePreview:
          "Gemini 3 Pro Image od Google, w wersji preview. Mocniejsze Nano Banana: wierniej trzyma się złożonych promptów, wstawia czytelny tekst do obrazów i edytuje wgrane zdjęcia. Filtry mainstreamowe, bez wywołań narzędzi, 64K kontekstu. Kosztuje kilka razy więcej niż Nano Banana, więc zostaw go na zadania, gdzie liczy się jakość obrazu.",
        gpt5ImageMini:
          "GPT-5 Image Mini od OpenAI: językowe możliwości GPT-5 Mini plus generowanie i edycja obrazów w tym samym czacie. Czyta obrazy, 400K kontekstu. Filtry mainstreamowe, bez wywołań narzędzi. Droższy od Nano Banana i cenowo blisko Nano Banana Pro, więc porównaj oba na własnym prompcie. Legacy: OpenRouter wycofuje go 1 grudnia 2026. W czacie użyj Nano Banana 2.1, a po jakość OpenAI sięgnij po GPT Image 2.6 Flare.",
        gpt5Image:
          "GPT-5 połączony z generatorem obrazów OpenAI: rozmawiasz, a potem w tej samej rozmowie tworzysz lub edytujesz obrazy, także na podstawie wgranych zdjęć. Dobry do dopracowywania grafik zwykłymi słowami. Bez wywołań narzędzi i drogi za wiadomość. GPT-5 Image Mini jest tańszy, warto też porównać z Nano Banana Pro.",
        gpt54Image2:
          "Rozumowanie GPT-5.4 połączone z generowaniem GPT Image 2, więc jedna rozmowa może przejść od analizy czy kodu do gotowych obrazów. Czyta też obrazy. Bez wywołań narzędzi i drogi. GPT-5 Image Mini kosztuje dużo mniej, a Nano Banana i Nano Banana Pro to pozostałe aktualne modele do obrazów.",
        seedream45:
          "Model obrazów od ByteDance, który generuje i edytuje w jednym. Mocny w portretach, w utrzymaniu spójności postaci i w łączeniu kilku obrazów wejściowych w jedną scenę. Średnia półka cenowa, blisko FLUX.2 Pro. Poziom open: łagodniejsze zasady treści niż w modelach mainstreamowych, ale bez treści dosadnych. Dobra druga opinia, gdy FLUX.2 Pro nie trafia w klimat. Legacy: zastępuje go Seedream 5.5, za połowę ceny.",
        cassetteMusic:
          "CassetteAI Music - szybkie generowanie muzyki z tekstu przez Fal.ai, klipy do trzech minut",
        musicgenStereo:
          "Otwartoźródłowy MusicGen od Meta w wersji stereo. Muzyka instrumentalna z promptu: gatunek, nastrój, instrumenty. Bez wokalu i tekstów. Tani. Dobry na podkłady i pętle; po piosenki z wokalem sięgnij po ElevenLabs Music albo Sonauto Song.",
        modelsLabMusicGen:
          "Własny model ModelsLab do zamiany tekstu na muzykę, z wyjściem w MP3, WAV albo FLAC. Utwory z promptu na podkłady i dżingle. Kosztuje kilka razy więcej niż Lyria 3 czy MusicGen Stereo, a model bazowy nie jest udokumentowany. Najpierw spróbuj Lyria 3: jakość za niższą cenę.",
        modelsLabElevenlabsMusic:
          "Model muzyczny ElevenLabs. Pełne utwory z wokalem i tekstem w kilku językach albo instrumentalne, sterowane promptem. Obowiązują filtry mainstream. Wyższa półka cenowa wśród modeli muzycznych. Mocny w dopracowanych piosenkach brzmiących jak z radia; tańsze pełne utwory z wokalem da Sonauto Song.",
        modelsLabSonautoSong:
          "Generator piosenek Sonauto. Pełne utwory z wokalem i tekstem w wielu gatunkach, tanio jak na całe kawałki. Poziom open, łagodniejsze zasady treści niż w ElevenLabs. Jakość produkcji bywa nierówna; po czystszy miks dopłać do ElevenLabs Music albo Lyria 3 Pro Preview.",
        modelsLabLyria3:
          "Lyria 3 od Google. Oryginalne utwory około 30 sekund z promptu, w wysokiej jakości produkcji. Bardzo tani jak na to, co daje. Mainstream: obowiązują filtry Google. Za krótki na pełne piosenki; pełną długość ogarnia Lyria 3 Pro Preview.",
        modelsLabWan27T2V:
          "Model wideo Wan 2.7 od Alibaby. Klipy do 10 sekund (przez ModelsLab do 15) w rozdzielczości do 1080p, wiele proporcji obrazu, natywny dźwięk i opcjonalna pierwsza i ostatnia klatka do sterowania ujęciem. Średnia cena za sekundę. Elastyczny wszechstronny model; do tańszych testów Seedance 1.5 Pro, do najwyższego realizmu Veo 3.1. Legacy: zastępuje go Wan 3.0, ta sama cena za 720p i klipy do 30 sekund.",
        modelsLabWan26I2V:
          "Model Wan 2.6 od Alibaby do zamiany obrazu w wideo: dajesz klatkę startową, on ożywia scenę, z natywnym dźwiękiem. Klipy 5 lub 10 sekund w 720p albo 1080p, poziomo lub pionowo. Za sekundę kosztuje mniej więcej tyle co Wan 2.7. Wybierz Wan 2.7 T2V, gdy chcesz też wyznaczyć klatkę końcową albo potrzebujesz więcej proporcji.",
        modelsLabWan26I2VFlash:
          "Szybka odmiana Wan 2.6 do zamiany obrazu w wideo. Robi ze zdjęcia klip 5 lub 10 sekund w 720p albo 1080p przy krótszym czekaniu. Za sekundę kosztuje tyle samo co standardowy Wan 2.6 I2V, więc bierz ją, gdy liczy się czas. Natywny dźwięk nie jest podany dla tej wersji; standardowy model go ma.",
        modelsLabOmnihuman15:
          "OmniHuman 1.5 od ByteDance ożywia osobę z jednego zdjęcia, prowadzony ścieżką audio: gadające głowy, śpiew, gesty. Specjalista od awatarów i dubbingu, a nie ogólny model tekst na wideo. Za sekundę droższy niż większość modeli wideo ze średniej półki. Do scen bez mówiącej postaci wybierz Kling 3.0 albo Wan 2.7.",
        modelsLabSeedance15Pro:
          "Seedance 1.5 Pro od ByteDance, sprzedawany przez chmurę BytePlus. Tekst na wideo z natywnym dźwiękiem, od 480p do 1080p, poziomo lub pionowo. Jeden z najtańszych modeli wideo tutaj w przeliczeniu na klip, a 480p kosztuje połowę stawki za 720p. Świetny do testowania pomysłów i produkcji na ilość; Seedance 2.0 to krok wyżej po kontrolę klatek, spójność i 4K.",
        modelsLabVeo31:
          "Flagowy model wideo Google. Filmowy realizm, natywny dźwięk z dialogami i efektami, klipy od 4 do 8 sekund do 4K, kontrola pierwszej i ostatniej klatki. Najdroższy model wideo w katalogu. Wart swojej ceny przy finalnych ujęciach; szkice rób na Veo 3.1 Fast za ułamek kwoty.",
        modelsLabVeo31Fast:
          "Szybsza i tańsza wersja Veo 3.1 od Google. Te same klipy od 4 do 8 sekund, natywny dźwięk, do 4K i kontrola klatek, za mniej więcej jedną trzecią do połowy ceny pełnego Veo 3.1. Przy wymagających ujęciach oddaje trochę jakości. Złoty środek dla większości pracy z Veo; Veo 3.1 Lite jest jeszcze tańszy.",
        modelsLabKlingV25TurboI2V:
          "Kling 2.5 Turbo do zamiany obrazu w wideo: ożywia zdjęcie w krótkim klipie. Tani w przeliczeniu na klip i szybki, z żywym ruchem typowym dla Klinga. Natywny dźwięk nie jest podany. Kling 3.0 dokłada dźwięk i ujęcia do 15 sekund, ale kosztuje więcej.",
        modelsLabKlingV25TurboT2V:
          "Kling 2.5 Turbo z tekstu. Klipy 5 lub 10 sekund w 16:9, 9:16 albo 1:1, jedne z najtańszych w katalogu w przeliczeniu na klip. Jak na tę cenę mocny ruch, ale bez natywnego dźwięku. Po dźwięk i klipy do 15 sekund przejdź na Kling 3.0 T2V.",
        modelsLabKlingV21MasterT2V:
          "Kling 2.1 Master, wersja premium generacji 2.1 Klinga. Klipy 5 lub 10 sekund z tekstu, w wysokiej jakości obrazu. Cena blisko szczytu katalogu, około trzy razy wyższa niż Kling 3.0 T2V, który jest nowszy i ma natywny dźwięk. Opłaca się głównie przy promptach, które już tu dobrze działają.",
        modelsLabKlingV21MasterI2V:
          "Kling 2.1 Master do zamiany obrazu w wideo: ożywia zdjęcie w klipie 5 lub 10 sekund w wysokiej jakości. Cena blisko szczytu katalogu, około trzy razy wyższa niż nowszy Kling 3.0, który daje też dźwięk. Wybierz go tylko, gdy potrzebujesz dokładnie tego wyglądu; tanią alternatywą jest Kling V2.5 Turbo I2V.",
        modelsLabKling30T2V:
          "Kling 3.0 Pro od Kuaishou. Natywny dźwięk, klipy od 3 do 15 sekund w 720p, kontrola pierwszej i ostatniej klatki, 16:9, 9:16 albo 1:1. Żywy, przekonujący ruch w średniej cenie. 720p to sufit; po 1080p i więcej sięgnij po Veo 3.1 Fast albo Hailuo 3. Przy starcie od obrazu taniej wychodzi Kling 3.0 Std.",
        modelsLabLtx2ProT2V:
          "LTX-2 Pro od Lightricks. Tekst na wideo w 2K albo 4K, klipy mniej więcej od 6 do 10 sekund. Jak na tę rozdzielczość średnia cena, więc to budżetowa droga do 4K obok Veo 3.1. Natywny dźwięk nie jest tu podany; po 4K z dźwiękiem sięgnij po Veo 3.1 Fast.",
        modelsLabLtx23ProI2V:
          "LTX 2.3 Pro od Lightricks do zamiany obrazu w wideo: ożywia zdjęcie w 2K albo 4K, w klipach od 6 do 10 sekund. Nowszy niż LTX 2 Pro i nieco droższy. Wybór na sytuacje, gdy obraz w wysokiej rozdzielczości ma zostać ostry także w ruchu. Natywny dźwięk nie jest podany.",
        modelsLabHailuo23T2V:
          "Hailuo 2.3 od MiniMax z tekstu albo obrazu startowego, znany z żywego, fizycznego ruchu, jak taniec i akcja. Klipy 6 lub 10 sekund do 1080p w proporcji 16:9. Bez natywnego dźwięku. Średnia półka cenowa. Hailuo 3 dokłada dźwięk, 2K i kontrolę klatek za mniej więcej dwa razy wyższą cenę.",
        modelsLabHailuo23I2V:
          "Hailuo 2.3 od MiniMax do zamiany obrazu w wideo. Ożywia zdjęcie w klipie 6 lub 10 sekund, z ekspresyjnym, fizycznym ruchem. Bez natywnego dźwięku. Hailuo 2.3 Fast I2V robi to samo za mniej więcej połowę ceny, choć z mniejszym szlifem.",
        modelsLabHailuo23FastI2V:
          "Szybka i tania wersja Hailuo 2.3 do zamiany obrazu w wideo. Klipy 6 lub 10 sekund ze zdjęcia za około połowę ceny standardowego Hailuo 2.3 I2V. Dobra do szkiców i produkcji na ilość, kosztem detali. Bez natywnego dźwięku.",
        modelsLabSora2:
          "Sora 2 od OpenAI. Wiarygodna fizyka, zsynchronizowany dźwięk i dialogi, klipy 4, 8 lub 12 sekund w 720p. W tej konfiguracji tylko 16:9. Cena średnia do wysokiej. Sora 2 Pro robi te same długości z większą ilością detali za mniej więcej trzy razy więcej.",
        modelsLabSora2Pro:
          "Wersja premium Sora 2 od OpenAI. Zsynchronizowany dźwięk i wyższa jakość obrazu, klipy 4, 8 lub 12 sekund w 720p, w tej konfiguracji tylko 16:9. Jeden z najdroższych modeli wideo w katalogu. Wart tego przy dopracowanych finalnych ujęciach; szkice zrobisz na Sora 2 za mniej więcej jedną trzecią ceny.",
        modelsLabGen4Aleph:
          "Aleph od Runway to bardziej edytor wideo niż generator: dajesz mu gotowy materiał, a on dodaje lub usuwa obiekty, zmienia styl, światło albo kąt kamery. Wiele proporcji obrazu, także szerokie formaty kinowe. Droższy niż większość generatorów. Do nowych klipów z promptu użyj Veo 3.1 Fast albo Kling 3.0.",
        modelsLabLipsync2:
          "lipsync-2 od Sync dopasowuje ruch ust w istniejącym wideo do nowej ścieżki dźwiękowej. Stworzony do dubbingu, tłumaczonych lektorów i poprawiania dialogów. Edytuje gotowy materiał, nie wymyśla scen. Do mówiącej postaci z jednego zdjęcia użyj Omnihuman 1.5.",
        modelsLabGrokT2V:
          "Grok Imagine od xAI, wideo z tekstu. Klipy od 1 do 15 sekund w 480p albo 720p, z opcjonalną pierwszą klatką. Średnia cena, szybko i swobodnie. Poziom open, więc zasady treści łagodniejsze niż w Veo czy Sorze, ale bez treści dosadnych. Grok Imagine Video 1.5 dokłada 1080p. Legacy: zastępuje go Grok Imagine Video 1.5 Lite, za mniej niż połowę ceny.",
        modelsLabGrokI2V:
          "Grok Imagine od xAI do zamiany obrazu w wideo. Ożywia zdjęcie w klipie HD do 15 sekund. Trochę tańszy niż Grok T2V. Dobry do szybkiego ożywiania zdjęć; po wyższą rozdzielczość sięgnij po Grok Imagine Video 1.5. Legacy: Grok Imagine Video 1.5 Lite ożywia zdjęcia taniej.",
        klingV30Std:
          "Standardowa wersja Kling 3.0 od Kuaishou. Te same klipy od 3 do 15 sekund z natywnym dźwiękiem i kontrolą klatek co Kling 3.0 T2V, czyli wersja Pro, w 720p. Tańszy wybór z linii Kling 3, gdy startujesz od obrazu; przy samym tekście Kling 3.0 T2V często wychodzi taniej.",
        klingVideoO1:
          "Zunifikowany multimodalny model wideo od Kling, zaprojektowany do generowania klipów i edytowania ich na podstawie referencji w jednym modelu. Natywny dźwięk, 5 lub 10 sekund w 720p, kontrola pierwszej i ostatniej klatki. Średnia półka cenowa. Wybierz go do pracy z referencjami; do zwykłego tekstu na wideo tańszy jest Kling 3.0 T2V.",
        veo31Lite:
          "Budżetowa wersja Veo 3.1 od Google. Natywny dźwięk, klipy od 4 do 8 sekund w 720p albo 1080p, kontrola pierwszej i ostatniej klatki. Najtańsze wejście w Veo, ale bez 4K. Dobra do dużej liczby klipów na social media; gdy liczy się jakość, przejdź na Veo 3.1 Fast.",
        seedance2:
          "Seedance 2.0 od ByteDance. Natywny dźwięk, klipy od 4 do 15 sekund w rozdzielczości od 480p do 4K, pierwsza i ostatnia klatka oraz referencje, które trzymają spójność postaci. Wyższa półka cenowa. Mocny wybór do ujęć fabularnych z powracającymi postaciami; Seedance 2.0 Fast jest tańszy do szkiców do 720p.",
        seedance2Fast:
          "Szybsza i tańsza wersja Seedance 2.0 od ByteDance. Natywny dźwięk, klipy do 15 sekund i kontrola klatek, ale maksymalnie 720p. Około 60 procent ceny pełnego modelu. Dobra do szkiców i klipów na social media; po 1080p albo 4K sięgnij po pełny Seedance 2.0.",
        happyhorse11:
          "Druga wersja modelu wideo HappyHorse od Alibaby. Tekst na wideo, obraz na wideo i obrazy referencyjne, od 3 do 15 sekund w 720p albo 1080p. W tej konfiguracji bez natywnego dźwięku. Ta sama cena za 720p co HappyHorse 1.0 i taniej w 1080p, a według Alibaby lepszy ruch i spójność, więc to domyślny wybór z tej dwójki. Średnia półka cenowa.",
        happyhorse10:
          "Pierwsza wersja modelu wideo HappyHorse od Alibaby. Tekst na wideo, obraz na wideo i obrazy referencyjne, od 3 do 15 sekund w 720p albo 1080p. W tej konfiguracji bez natywnego dźwięku. Ta sama cena za 720p co HappyHorse 1.1, ale drożej w 1080p, więc nowsza wersja zwykle wypada lepiej. Przydaje się przy promptach dopracowanych pod 1.0.",
        modelsLabGen4T2ITurbo:
          "Szybsza i tańsza wersja modelu obrazów Gen-4 od Runway. Tekst na wejściu, obraz na wyjściu, za mniej niż jedną trzecią ceny Gen4 Image. Dobra do szybkich szkiców i dopracowywania filmowego stylu Runway. Bez edycji obrazów referencyjnych; do tego weź FLUX.2 Pro albo Seedream 4.5.",
        modelsLabGen4Image:
          "Model obrazów Gen-4 od Runway, znany z filmowego wyglądu, jak kadr z planu. Tekst na wejściu, obraz na wyjściu. Jedna z droższych opcji w katalogu, więc warto po nią sięgać, gdy zależy ci właśnie na estetyce Runway. Do taniego testowania zacznij od Gen4 T2I Turbo, do edycji z obrazem referencyjnym wybierz FLUX.2 Pro.",
        modelsLabWan27T2I:
          "Model obrazów Wan 2.7 od Alibaby, z tej samej rodziny co modele wideo Wan. Tekst na wejściu, obraz na wyjściu, w dolnej części średniej półki cenowej. Solidny wybór do ilustracji i scen. Nie przyjmuje obrazów referencyjnych; do edycji użyj Qwen Image 3 albo Seedream 4.5.",
        modelsLabGrokT2I:
          "Generator obrazów Grok Imagine od xAI. Tekst na wejściu, obraz na wyjściu, tani w użyciu. Poziom open, więc zasady treści łagodniejsze niż w Imagen 4, choć bez treści dosadnych. Dobry do szybkich, wyrazistych obrazów; do edycji z obrazem referencyjnym i nowszej generacji jest Grok Imagine Image 2.0, nieco droższy.",
        modelsLabZImageBase:
          "Pełna, niedestylowana wersja bazowa Z-Image, modelu obrazów z otwartymi wagami z laboratorium Tongyi Alibaby. Jedne z najtańszych obrazów w katalogu. Większa różnorodność niż Z Image Turbo, za to wolniej na obraz. Dobry do taniej masówki i eksperymentów; do dopracowanych prac końcowych przejdź na FLUX.2 Pro.",
        modelsLabZImageTurbo:
          "Destylowana, podkręcona pod szybkość wersja Z-Image, modelu z otwartymi wagami z laboratorium Tongyi Alibaby. Obraz w kilku krokach, cena na samym dole katalogu. Jak na tę cenę dobre zdjęciowe efekty i czytelny tekst na obrazie. Mniej różnorodności niż Z Image Base, przy trudnych promptach odstaje od FLUX.2 Pro.",
        modelsLabFluxPro11Ultra:
          "Tryb wysokiej rozdzielczości Flux Pro 1.1, stworzony do obrazów około 4 megapikseli. Na wejściu tylko tekst. Jeden z droższych modeli obrazów w katalogu. Wybierz go do dużych grafik gotowych do druku; do edycji i pracy z wieloma referencjami FLUX.2 Pro jest tańszy i elastyczniejszy.",
        modelsLabImagen4Ultra:
          "Najwyższy poziom Imagen 4 od Google. Najdokładniej trzyma się promptu w całej rodzinie i czysto, czytelnie renderuje tekst na obrazie. Mainstream: filtry Google działają w pełni. Mniej więcej trzy razy droższy od Imagen 4 Fast, więc zostaw go na finalne rendery. Mniej ograniczeń daje FLUX.2 Pro, treści dosadne Chroma.",
        modelsLabImagen4:
          "Standardowy Imagen 4 od Google. Zdjęciowe detale, dobra typografia i rzetelne trzymanie się promptu w średniej cenie. Mainstream: obowiązują filtry Google, więc przy odważniejszych promptach licz się z odmową. Imagen 4 Fast kosztuje około połowy i nada się do szkiców, Imagen 4 Ultra do szlifu na koniec.",
        modelsLabImagen4Fast:
          "Szybka wersja Imagen 4 od Google. Najtańszy Imagen, szybkie wyniki, dobry do szkiców i dużych serii. Oddaje trochę detali i precyzji względem Imagen 4 i Ultra. Obowiązują filtry mainstream. Jeszcze taniej i z łagodniejszymi zasadami treści wyjdzie Z Image Turbo.",
        modelsLabQwenT2I:
          "Model Qwen od Alibaby do zamiany tekstu na obraz. Linia Qwen wyróżnia się renderowaniem tekstu na obrazie, także chińskich znaków, więc świetnie pasuje do plakatów, szyldów i makiet. Cena na samym dole katalogu. Na wejściu tylko tekst; do edycji wybierz Qwen Image 3.",
        modelsLabRealtimeT2I:
          "Endpoint czasu rzeczywistego od ModelsLab, nastawiony na szybkość, nie na szlif. Szybkie obrazy w najniższym progu cenowym katalogu. Do burzy mózgów, miniatur i testowania promptów, zanim wydasz więcej na FLUX.2 Pro albo Imagen 4. Nie do finalnych prac ani złożonych scen.",
        claudeSonnet5:
          "Pierwszy Sonnet 5 od Anthropic: zrównoważony w kodzie, pracy agentowej i analizie, kontekst 1M, obrazy na wejściu. Filtry mainstreamowe, ostrożny przy kontrowersyjnych tematach, słaby w roleplayu. Claude Sonnet 5.5 kosztuje tyle samo i jest nowszy, więc nie ma powodu zostawać.",
        claudeOpus5:
          "Pierwszy Opus 5 od Anthropic, przeznaczony do najtrudniejszych zadań agentowych i analitycznych, kontekst 1M i obrazy na wejściu. Cena premium, filtry mainstreamowe, ostrożny przy kontrowersyjnych tematach. Claude Opus 5.5 jest nowszy i tańszy.",
        claudeOpus5Fast:
          "Claude Opus 5 Fast - Wariant Claude Opus 5 zoptymalizowany pod kątem wysokiej przepustowości i niskich opóźnień. Kontekst 1M tokenów.",
        claudeFable5:
          "Pierwszy Fable od Anthropic, czołowy model rozumujący do głębokiej syntezy, twórczej głębi i planowania na długą metę, kontekst 1M i obrazy na wejściu. Jeden z najdroższych modeli tutaj, z filtrami mainstreamowymi. Claude Fable 5.2 jest nowszy i tańszy. Do kodu lepiej wybrać Claude Opus 5.5.",
        grok45:
          "Rozumujący Grok 4.5 od xAI: mocny w analizie i kodowaniu, czyta obrazy, 500K kontekstu, z luźniejszą polityką treści Groka. Grok 4.7 jest nowszy w tej samej cenie, więc warto zmienić, chyba że potrzebujesz dokładnie tej wersji.",
        grok46:
          "Grok 4.6 poprawił rozumowanie i kodowanie względem 4.5, z obrazami na wejściu, 500K kontekstu i luźniejszymi zasadami treści xAI. Nadal sprawny model z poziomu open. Grok 4.7 kosztuje tyle samo i go zastępuje.",
        gpt56Luna:
          "Szybki i tani poziom linii GPT-5.6 od OpenAI, do codziennych rozmów i krótkich zadań, 1M kontekstu i obrazy na wejściu. Nie do głębokiej analizy. GPT-6 Luna jest nowszy i kosztuje mniej więcej połowę.",
        gpt56LunaPro:
          "Luna z lepszym kodowaniem i dokładniejszym trzymaniem się instrukcji, w tej samej niskiej cenie co zwykła Luna. Dobra do taniej pomocy przy kodzie i uporządkowanych zadań w kontekście 1M. GPT-6 Luna jest nowszy i kosztuje mniej więcej połowę.",
        gpt56Terra:
          "Średni poziom linii GPT-5.6 od OpenAI: solidne kodowanie, analiza i rozmowa w kontekście 1M, obrazy na wejściu. Słaby w roleplayu. GPT-6.1 Terra jest nowszy i kosztuje mniej więcej połowę.",
        gpt56TerraPro:
          "Terra z głębszym rozumowaniem do pracy pełnej analiz, w tej samej cenie co zwykła Terra, kontekst 1M. Słaba w roleplayu. GPT-6.1 Terra jest nowszy i kosztuje mniej więcej połowę. Po więcej głębi sięgnij po GPT-6.1 Sol.",
        gpt56Sol:
          "Najwyższy poziom linii GPT-5.6 od OpenAI: złożone rozumowanie, kod, pisanie i analiza w kontekście 1M, obrazy na wejściu. Cena premium, filtry mainstreamowe. GPT-6.1 Sol jest nowszy i kosztuje mniej więcej połowę.",
        gpt56SolPro:
          "Sol z dodatkowym wysiłkiem rozumowania na najtrudniejsze problemy, w tej samej cenie co zwykły Sol, kontekst 1M. Słaby w roleplayu, filtry mainstreamowe. GPT-6.1 Sol jest nowszy i kosztuje połowę. Po maksymalną głębię sięgnij po GPT-6 Astra.",
        gemini36Flash:
          "Gemini 3.6 Flash od Google: szybki i dobry w kodowaniu, 1M kontekstu, przyjmuje tekst, obraz, wideo i audio. Nadal dobry do codziennej pracy. Gemini 3.8 Flash to nowszy model.",
        gemini35FlashLite:
          "Najlżejsze Gemini od Google. Przyjmuje tekst, obrazy, wideo i audio, wywołuje narzędzia, 1M kontekstu. Dobre do prostych zadań w dużej skali: streszczeń, tagowania, szybkich odpowiedzi. Filtry mainstreamowe i brak poważnego rozumowania. Jak na model lite zaskakująco drogie: GPT-6 Luna i Claude Haiku 5.5 kosztują mniej.",
        gemini37Flash:
          "Gemini 3.7 Flash wniósł do linii Flash lepsze rozumowanie i analizę, 1M kontekstu, przyjmuje tekst, obraz, wideo i audio. Dobry model na co dzień. Jego miejsce zajął już Gemini 3.8 Flash.",
        kimiK3:
          "Kimi K3 od Moonshot AI, model z najwyższej półki. Mocny w kodzie, analizie, pisaniu kreatywnym i długich zadaniach agentowych, czyta obrazy i wideo, wywołuje narzędzia, 1M kontekstu. Luźniejsze zasady treści niż u amerykańskich laboratoriów. Kimi K3.1 Pro to nowsza, mocniejsza wersja za prawie dwa razy wyższą cenę.",
        glm52:
          "GLM-5.2 od Z.AI: mocne rozumowanie, szybkie wnioskowanie i 1M kontekstu. Dobry do kodu i analizy długich materiałów, tylko tekst, luźniejsze zasady treści. GLM-5.3 jest nowszy i kosztuje mniej więcej jedną trzecią.",
        minimaxM3:
          "Dawny flagowiec MiniMax. Dobry w kodzie, rozumowaniu i analizie, czyta obrazy i wideo, wywołuje narzędzia, 1M kontekstu, luźniejsze zasady treści niż u głównych laboratoriów. Zastępuje go MiniMax M3.1 Flash: wyraźnie lepszy w agentach i kodzie za połowę ceny albo mniej.",
        qwen37Flash:
          "Ultratani model Flash od Alibaby i jedna z najtańszych opcji w katalogu: 1M kontekstu, przyjmuje tekst, obraz i wideo, wywołuje narzędzia. Świetny do masowych zadań i szybkich rozmów, płytki przy trudnym rozumowaniu. Qwen 3.8 Flash jest nowszy i bystrzejszy, ale kosztuje kilka razy więcej.",
        qwen38Max:
          "Najmocniejszy Qwen od Alibaby. Rozumowanie, kod i analiza na najwyższym poziomie, czyta obrazy i wideo, wywołuje narzędzia, 1M kontekstu. Luźniejsze zasady treści niż u amerykańskich laboratoriów. Drogi jak na otwarty model: DeepSeek V4 Pro osiąga tę samą klasę za dużo mniej niż połowę ceny, jeśli wystarczy ci sam tekst.",
        mimoV25:
          "Wydajne MiMo V2.5 od Xiaomi: szybkie i dobre w kodowaniu, 1M kontekstu, przyjmuje tekst, obraz, wideo i audio. Luźniejsze zasady treści. MiMo V2.6 Flash jest nowszy i kosztuje mniej niż jedną trzecią.",
        mimoV25Pro:
          "MiMo V2.5 Pro od Xiaomi, model do głębokiego rozumowania i kodowania z kontekstem 1M w niskiej cenie. Tylko tekst, luźniejsze zasady treści. Nadal tańszy niż następca MiMo V2.6 Pro, który jest nowszym wyborem.",
        metaMuseSpark12:
          "Muse Spark 1.2 od Meta, multimodalny model rozumujący, który czyta tekst, obrazy i wideo w kontekście 1M. Dobry w analizie łączącej różne media, luźniejsze zasady treści. Nie jest nastawiony na kodowanie. Meta Muse Spark 1.3 kosztuje tyle samo i jest nowszy.",
        mistralMedium35:
          "Mistral Medium 3.5, model średniej klasy z francuskiego laboratorium Mistral AI: kodowanie, analiza i obrazy na wejściu, 262K kontekstu. Filtry mainstreamowe. Mistral Large 4 jest nowszy i kosztuje mniej niż połowę.",
        claudeOpus55:
          "Najmocniejszy Claude od Anthropic do ciężkiej codziennej pracy. Wybór na najtrudniejszy kod, długie zadania agentowe i staranną analizę, do tego świetnie pisze. Czyta obrazy, wywołuje narzędzia, 1M kontekstu. Cena premium i filtry mainstreamowe: odmawia przy drażliwych prośbach i słabo sprawdza się w roleplayu. Claude Sonnet 5.5 ogarnie większość codziennej pracy za połowę ceny.",
        claudeSonnet55:
          "Koń pociągowy wśród modeli Claude. Mocny w kodzie, pracy agentowej, analizie i pisaniu za połowę ceny Opus 5.5. Czyta obrazy, wywołuje narzędzia, 1M kontekstu. Filtry mainstreamowe, więc nie do roleplayu ani kontrowersyjnych tematów. Kosztuje tyle co GPT-6.1 Sol i Gemini 4 Argon, czyli jego naturalni rywale.",
        claudeHaiku55:
          "Najszybszy i najtańszy Claude od Anthropic. Szybki czat, lekkie kodowanie, rozumienie obrazów i narzędzia, 1M kontekstu, grosze za wiadomość. Filtry mainstreamowe, słaby w roleplayu i drażliwych tematach. Ta sama cena co GPT-6 Luna. Gdy zadanie wymaga prawdziwej głębi, przesiądź się na Claude Sonnet 5.5.",
        claudeFable51:
          "Fable 5.1 od Anthropic, czołowy model rozumujący do głębokiej syntezy, planowania na długą metę i starannego pisania w kontekście 1M. Cena premium, filtry mainstreamowe, ostrożny przy kontrowersyjnych tematach i słaby w roleplayu. Claude Fable 5.2 go zastępuje i kosztuje mniej. Do kodu lepiej pasuje Claude Opus 5.5.",
        claudeFable52:
          "Czołowy model rozumujący od Anthropic i najdroższy Claude. Stworzony do głębokiej syntezy, researchu i planowania na długim dystansie, do tego świetnie pisze. Czyta obrazy, wywołuje narzędzia, 1M kontekstu. Około dwa razy droższy od Opus 5.5, z filtrami mainstreamowymi. Do kodu lepszy stosunek ceny do jakości ma Claude Opus 5.5.",
        gpt6Astra:
          "Poprzedni flagowy model Astra obsługuje tekst, obrazy i narzędzia. Jego następcą jest GPT-6.2 Astra.",
        gpt61Sol:
          "Poprzednia wersja Sol obsługuje tekst, obrazy i narzędzia. Jej następcą jest GPT-6.2 Sol.",
        gpt61Terra:
          "Zrównoważona średnia półka od OpenAI. Dobry w kodzie, analizie i codziennym czacie, czyta obrazy, wywołuje narzędzia, 1M kontekstu. Połowa ceny GPT-6.1 Sol. Filtry mainstreamowe, słaby w roleplayu. Jeśli pasują ci luźniejsze zasady treści, DeepSeek V4 Pro da wyższą klasę za mniej.",
        gpt6Luna:
          "Lekki GPT-6 od OpenAI. Szybkie odpowiedzi za grosze, czyta obrazy, wywołuje narzędzia, 1M kontekstu. Dobry do krótkich pytań i prostych zadań, nie do głębokiego rozumowania ani roleplayu. Ta sama cena co Claude Haiku 5.5. DeepSeek V4.1 Flash jest jeszcze tańszy i ma luźniejsze zasady treści.",
        gemini4Argon:
          "Flagowe Gemini od Google. Przyjmuje tekst, obrazy, wideo i audio, a potem rozumuje, koduje i analizuje na najwyższym poziomie. Wywołuje narzędzia, 1M kontekstu. Świetny wybór, gdy na wejściu masz nagranie, wideo albo stos zrzutów ekranu. Filtry mainstreamowe. Kosztuje tyle co Claude Sonnet 5.5 i GPT-6.1 Sol. Gemini 4 Carbon sięga głębiej przy najtrudniejszych zadaniach, a Gemini 4 Hydrogen jest szybszy i o jedną czwartą tańszy.",
        gemini38Flash:
          "Aktualne Gemini Flash od Google. Szybkie, dobre w kodzie i analizie, przyjmuje tekst, obrazy, wideo i audio, wywołuje narzędzia, 1M kontekstu. Filtry mainstreamowe. Średnia półka cenowa: sporo poniżej połowy Gemini 4 Argon, ale wyraźnie drożej niż otwarte szybkie modele, jak Qwen 3.8 Flash. Gemini 4 Hydrogen jest dużo mądrzejszy i szybszy, ale kosztuje prawie dwa razy tyle.",
        grok47:
          "Najnowszy Grok od xAI. Ostre rozumowanie i mocny kod, czyta obrazy, wywołuje narzędzia, 500K kontekstu, czyli połowa tego, co oferuje większość flagowców tutaj. Otwarta polityka treści: odpowiada na więcej niż modele głównych laboratoriów, choć nie jest całkiem bez cenzury. Cenowo jak Qwen 3.8 Max. Taniego poziomu Fast xAI już nie ma: na szybki, tani czat z luźnymi zasadami treści sprawdź MiniMax M3.1 Flash albo Meta Muse Ember.",
        kimiK31Pro:
          "Najmocniejsze Kimi od Moonshot AI. Rozumowanie, kod, pisanie kreatywne i długie zadania agentowe na najwyższym poziomie, czyta obrazy i wideo, wywołuje narzędzia, 1M kontekstu. Luźniejsze zasady treści niż u amerykańskich laboratoriów. Kosztuje tyle co Claude Sonnet 5.5. Kimi K3 jest blisko za nieco ponad połowę ceny.",
        gpt62Sol:
          "Sol analizuje tekst i obrazy, pisze kod i korzysta z narzędzi.",
        gpt63Astra:
          "Flagowy model OpenAI do pracy z dużymi projektami, analiz inżynierskich i zadań ze zrzutami ekranu lub diagramami.",
        qwen4DealignAI:
          "DealignAI osłabiło mechanizmy odmowy w tej wersji Qwen4. Model nadaje się do rozmowy, pisania i programowania. Obsługuje narzędzia i opcjonalne rozumowanie.",
        qwen4Creekside:
          "Creekside udostępnia osobną wersję Heretic do długich rozmów, szkiców tekstu i zadań wymagających narzędzi.",
        deepSeekV41FlashCoralBricks:
          "Wersja DeepSeek Flash od CoralBricks ma osłabione mechanizmy odmowy. Analizuje obrazy, używa kilku narzędzi naraz i zwraca dane w formacie JSON.",
        abliteratedLargeFlashV2:
          "Nieocenzurowana wersja DeepSeek Flash od Abliteration AI przyjmuje obrazy i może wywoływać narzędzia podczas programowania i analizy.",
        ling32FlashUncensored:
          "Wariant Ling Flash od Lybera ma osłabione mechanizmy odmowy. Analizuje obrazy, wywołuje narzędzia i zwraca dane w określonym formacie. Rozumowanie można wyłączyć.",
        kimiK31ProUncensoredTee:
          "Kimi K3.1 Pro Uncensored TEE. Nieocenzurowany model rozumujący, który analizuje obrazy i wywołuje narzędzia. Ta wersja działa w zaufanym środowisku wykonawczym (TEE) NanoGPT.",
        deepseekV41Flash1214UncensoredTee:
          "DeepSeek V4.1 Flash Uncensored TEE, build z 14 grudnia. Nieocenzurowany model rozumujący, który analizuje obrazy i wywołuje narzędzia. Ta wersja działa w zaufanym środowisku wykonawczym (TEE) NanoGPT.",
        subqSavant15:
          "Model rozumujący z długim kontekstem. Analizuje duże zbiory dokumentów, śledzi zależności w kodzie i wywołuje narzędzia w zadaniach wieloetapowych.",
        synth26FlashR:
          "Niecenzurowany model Lucidity do odgrywania ról i opowiadań. Korzysta z narzędzi i nie gubi wątku w długich rozmowach.",
        qwen4Fp8Abliterated:
          "Mały Qwen4 od Alibaby z usuniętymi odmowami. Czyta obrazy, wywołuje narzędzia i nie gubi wątku w bardzo długich rozmowach. Rozumowanie włączasz, kiedy chcesz.",
        qwen4UncensoredTee:
          "Wersja Qwen4 dostrojona przez Phalę działa w środowisku izolowanym z atestacją. Analizuje obrazy i filmy oraz używa narzędzi.",
        glm53FlashRoleplay:
          "RouterHub dostroił GLM Flash do dialogów postaci i pisania fikcji. Model zawsze korzysta z rozumowania i obsługuje narzędzia.",
        gemma4RouterHub:
          "Tekstowa wersja Gemmy od RouterHub do kreatywnego pisania i opowieści, które rozwijają się przez wiele scen.",
        qwen4Roleplay:
          "Wariant Qwen od RouterHub do dłuższych sesji z odgrywaniem ról i dialogów postaci. Obsługuje narzędzia, a rozumowanie jest opcjonalne.",
        deepseekV41Flash1214:
          "Wydanie DeepSeek z 14 grudnia analizuje tekst i obrazy, rozumuje i wywołuje narzędzia.",
        deepseekV41Flash1214Uncensored:
          "DeepSeek z 14 grudnia bez cenzury sprawdzi się w pisaniu fikcji, analizie i pracy z obrazami.",
        inkling2MiniOrca:
          "Inkling 2 Mini w wersji Orca bez cenzury analizuje obrazy, wywołuje narzędzia i szybko rozumuje.",
        deepseek1214Obliteratus:
          "DeepSeek V4.1 Flash z 14 grudnia bez cenzury, w wersji Obliteratus. Do cyberbezpieczeństwa, kodu z użyciem narzędzi i pracy z obrazami.",
        deepseekRsi:
          "Własny DeepSeek V4.1 Flash od OpenUncensored, dotrenowany i bez cenzury. Do kodu, opowiadań, analiz i obrazów.",
        kimiK31ProObliteratus:
          "Kimi K3.1 Pro bez cenzury w wersji Obliteratus programuje z użyciem narzędzi i rozumuje na podstawie tekstu i obrazów.",
        gemini4Helium:
          "Szybki model Gemini 4 od Google do kodowania, analizy i rozumowania z tekstem, obrazami, wideo i dźwiękiem w oknie 1M tokenów. Stosuje standardowe filtry Google.",
        mistral5Flash:
          "Szybki multimodalny model Mistral z oknem kontekstu 1M, obsługą obrazów, rozumowaniem i wywoływaniem narzędzi w niskiej cenie.",
        mistral5Nano:
          "Kompaktowy, bardzo tani model Mistral z oknem 1M, obsługą obrazów, rozumowaniem i narzędziami do zadań o dużej skali.",
        museGlimmer15:
          "Multimodalny model Meta Muse Glimmer 1.5 obsługujący tekst, obrazy i wideo w oknie 1M z rozumowaniem i wywoływaniem narzędzi.",
        intellect4:
          "Otwarty model MoE 284B od Prime Intellect do rozumowania, programowania i analizy długiego kontekstu z narzędziami.",
        nexIc:
          "Multimodalny model agentowy Nex AGI do kodowania, analizy i pracy z narzędziami na tekście oraz obrazach.",
        hydra1Flash:
          "Szybki model Perplexity z oknem 1M do analizy, rozumowania i wywoływania narzędzi.",
        museGlimmer1530bUncensored:
          "Muse Glimmer 1.5 30B od Meta z usuniętymi odmowami przez abliterację. Szybki niecenzurowany czat, twórcze pisanie i narzędzia.",
        inkling2SmallUncensored:
          "Inkling 2 Small od Thinking Machines Lab bez odmów. Niecenzurowane kodowanie, analiza, rozumienie obrazów i narzędzia.",
        inkling2MiniUncensored:
          "Kompaktowy Inkling 2 Mini od Thinking Machines Lab bez odmów. Szybki niecenzurowany czat, obrazy i narzędzia.",
        nemochonkNano95bUncensored:
          "NemoChonk Nano 95B od Mistral z usuniętymi odmowami. Szybki niecenzurowany czat, fikcja i wywoływanie narzędzi.",
        hy4Uncensored:
          "Hy4 od Tencent z usuniętymi odmowami. Niecenzurowane rozumowanie w kontekście 1M, kodowanie, analiza obrazów i narzędzia.",
        museImage2:
          "Szybki model Meta do generowania i edycji obrazów w wielu proporcjach z obsługą obrazów referencyjnych w niskiej cenie.",
        apexFlash1Abliterated:
          "Apex Flash 1 bez odmów. Czyta obrazy, używa narzędzi i na życzenie przemyśli odpowiedź, zanim ją poda.",
        glm53Abliterated:
          "GLM 5.3 bez odmów. Tylko tekst; zawsze rozumuje i używa narzędzi przy programowaniu i analizie.",
        glm53UncensoredTee:
          "Nieocenzurowany GLM 5.3 od Phali działa w środowisku izolowanym z atestacją. Tylko tekst; zawsze rozumuje i używa narzędzi.",
        qwen38_27bHeabsy:
          "Qwen 3.8 27B od Heabsy z usuniętymi odmowami, do pracy z tekstem: narzędzia, odpowiedzi w JSON i opcjonalne rozumowanie.",
        qwen38_27bUncensoredTee:
          "Nieocenzurowana wersja Qwen 3.8 27B w środowisku izolowanym z atestacją. Czyta obrazy, używa narzędzi i potrafi rozumować.",
        qwen4AbliteratedRouterHub:
          "Qwen4 od RouterHub z usuniętymi odmowami, do długich tekstów, z narzędziami i rozumowaniem, które można wyłączyć.",
        gemma4ChimeraXHeretic:
          "Wersja Gemmy 4 do pisania kreatywnego, wyrazistych dialogów i roleplayu. Czyta obrazy i używa narzędzi.",
        gemma4_31bGembrainHeretic:
          "Społecznościowa wersja Gemmy 4 31B do fikcji i roleplayu. Rozumuje, czyta obrazy i używa narzędzi.",
        gemma4_31bSdftHereticRp:
          "Wersja Gemmy 4 31B stworzona do roleplayu i dialogów postaci. Czyta obrazy, rozumuje i używa narzędzi.",
        gemma4UncensoredTee:
          "Nieocenzurowana Gemma 4 w środowisku izolowanym z atestacją. Tylko tekst, z narzędziami do kodu i szybkich odpowiedzi.",
        abliteratedModel:
          "Multimodalny model Abliteration AI bez odmów. Czyta obrazy i rozumuje, ale nie używa narzędzi.",
        deepseekV4ProQwen35_9bHeretic:
          "Mały Qwen3.5 9B uczony przez DeepSeek V4 Pro matematyki i nauk ścisłych, bez odmów. Odpowiada od razu.",
        inkling2Small:
          "Model o otwartych wagach od Thinking Machines Lab. Programuje z użyciem narzędzi i rozwiązuje zadania na podstawie obrazów i tekstu.",
        qwenFlash:
          "Niedrogi Qwen do długich dokumentów, szybkich odpowiedzi i wywoływania narzędzi. W trudniejszych zadaniach możesz włączyć rozumowanie.",
        happywanPrime:
          "Szybszy tryb HappyWan tworzy klip z opisu lub obrazu początkowego i synchronizuje dźwięk z ruchem.",
        flux31VideoFast:
          "Szybsza i tańsza wersja FLUX 3.1 animuje zdjęcie lub tworzy klip z opisu, z dźwiękiem dopasowanym do obrazu.",
        gpt62Astra:
          "Astra wykorzystuje tekst, obrazy i narzędzia do złożonych zadań inżynierskich i analitycznych.",
        superGemma426b:
          "Wersja Gemma 4 dostrojona przez Jiunsonga przyjmuje tekst z jednym obrazem i korzysta z narzędzi.",
        deepseekV41FlashCsf:
          "Wariant DeepSeek V4.1 Flash po abliteracji autorstwa jcartu analizuje tekst, rozumuje i korzysta z narzędzi.",
        maiImage27:
          "Model Microsoftu tworzy tu obrazy w rozdzielczości 1K na podstawie opisu.",
        maiImage27Flash:
          "Szybszy wariant MAI Image 2.7 tworzy obraz w rozdzielczości 1K na podstawie opisu.",
        qwen4Max:
          "Nowy flagowiec Alibaby i pierwszy Qwen 4. Rozumowanie, kod i analiza na najwyższym poziomie, czyta obrazy i wideo, wywołuje narzędzia, 1M kontekstu. Luźniejsze zasady treści niż u amerykańskich laboratoriów. Myśli przed każdą odpowiedzią, więc chwilę to trwa. O jedną czwartą tańszy od Qwen 3.8 Max, który zastępuje.",
        kimiK31ProUncensored:
          "Najmocniejsze Kimi od Moonshot AI z usuniętymi odmowami (abliterowane). Nowy szczyt wśród modeli bez cenzury: rozumowanie, kod, długie teksty i narzędzia, 1M kontekstu. Odmowy usunięte, światopogląd nietknięty: w polityce odpowiada tak, jak ujmuje to bazowe Kimi. Po poglądy polityczne pod prąd mainstreamu weź UncensoredLM. Tylko tekst. Cena premium, kilka razy więcej niż GLM 5.3 Uncensored, tańszy ciężki zawodnik.",
        hy4: "Hy4, flagowiec Tencenta. Domyślnie rozumuje, programuje, czyta obrazy, wywołuje narzędzia, kontekst 1M. Standardowe filtry w niskiej cenie jak na tę klasę. To nowa nazwa, więc sprawdź go na własnych promptach. Hy4 Flash to tańszy i szybszy brat.",
        hy4Flash:
          "Mały Hy4 od Tencenta. Czyta tekst i obrazy, programuje, wywołuje narzędzia, kontekst 1M. Jeden z najtańszych modeli w katalogu, stworzony do pracy na dużą skalę. Szybkość zamiast głębi: trudne zadania zostaw Hy4.",
        step5:
          "Step 5, flagowy model StepFun: mixture-of-experts 600B z 27B aktywnymi parametrami, zbudowany do długiej pracy agentowej. Rozumuje, programuje, czyta obrazy i wideo, wywołuje narzędzia, kontekst 1M. Standardowe filtry. Nowa nazwa, więc sprawdź go na własnych promptach.",
        hemmingway15:
          "Model do pisania od Hemmingway AI, wytrenowany, by pisać jak człowiek, a nie jak chatbot. Maile, artykuły, dialogi i fikcja. Myśli przed odpowiedzią i wywołuje narzędzia. Tylko tekst, kontekst 262K. Standardowe filtry: do fikcji bez odmów wybierz model bez cenzury.",
        qwen3827bUncensored:
          "Qwen 3.8 27B z odmowami usuniętymi treningiem. Średni i szybki: czat, pisanie kreatywne i kod, czyta obrazy, wywołuje narzędzia, kontekst 1M. Odmowy usunięte, światopogląd nietknięty. Po polityczne opinie pod prąd sięgnij po UncensoredLM.",
        glm54:
          "GLM-5.4 od Z.AI, pierwszy flagowiec tej firmy, który widzi: czyta obrazy i wideo obok tekstu. Zbudowany do długich sesji kodowania i pracy agentowej, rozumuje, wywołuje narzędzia, kontekst 1M. Łagodniejsze zasady treści niż u amerykańskich laboratoriów. Za wyjście płacisz mniej więcej trzy razy tyle co za GLM-5.3: do samego tekstu za grosze GLM-5.3 nadal wygrywa.",
        minimaxM4:
          "M4, flagowiec MiniMax z otwartymi wagami: mixture-of-experts z 2,74T parametrów, 66B aktywnych. Myśli przed każdą odpowiedzią, radzi sobie z trudnym kodem i długimi zadaniami agentowymi, czyta obrazy i wideo, wywołuje narzędzia, kontekst 1M. Łagodniejsze zasady treści niż u amerykańskich laboratoriów. Do szybkiego, taniego czatu MiniMax M3.1 Flash kosztuje jedną piątą albo mniej.",
        amazonErgo1:
          "Ergo 1.0, model Amazona z otwartymi wagami: mixture-of-experts z 1,1T parametrów, 55B aktywnych, zbudowany do kodu i długiej pracy agentowej. Zawsze rozumuje, wywołuje narzędzia, kontekst 1M. Tylko tekst. Standardowe filtry. Nowa nazwa, więc sprawdź go na własnych promptach.",
        qwen435b:
          "Mały Qwen 4 od Alibaby: 35B parametrów, 3B aktywnych, zbudowany jak Qwen 4 Max. Czyta tekst, obrazy i wideo, programuje, wywołuje narzędzia, kontekst 1M. Jeden z najtańszych modeli w katalogu, z łagodniejszymi zasadami treści. Stawia na szybkość, nie głębię: trudne problemy bierze Qwen 4 Max.",
        qwen435bUncensored:
          "Mały Qwen 4 z usuniętymi odmowami (abliterowany): model 35B od Alibaby, lekko zmieniony, żeby nie wykręcał się od odpowiedzi. Szybki i tani do czatu, pisania i kodu, wywołuje narzędzia. Tylko tekst, kontekst 262K. Odmowy usunięte, światopogląd nietknięty. Po poglądy polityczne pod prąd mainstreamu weź UncensoredLM.",
        metaMuseEmber11:
          "Muse Ember 1.1 od Meta: nowsza i tańsza wersja najmniejszego Muse. Zrobiony do pracy, którą agenci powtarzają cały dzień: wywołania narzędzi, routing, wyciąganie danych i szybki czat. Czyta tekst i obrazy, zawsze najpierw rozumuje, wywołuje narzędzia, 1M kontekstu, luźniejsze zasady treści niż u głównych laboratoriów. Kosztuje mniej niż Muse Ember, którego zastępuje. Płytki w trudnym kodzie i głębokim rozumowaniu: Meta Muse Spark 1.3 sięga głębiej.",
        amazonErgo1Uncensored:
          "Ergo 1.0 od Amazona z usuniętymi odmowami (abliterowany): wycięto tylko odruch odmawiania, eksperci zostali Amazona. Kod, analiza i długie zadania agentowe bez pouczania. Zawsze rozumuje, wywołuje narzędzia, 1M kontekstu. Tylko tekst. Odmowy usunięte, światopogląd nietknięty. Po poglądy polityczne pod prąd mainstreamu weź UncensoredLM.",
        nanoBanana3:
          "Nano Banana 3 od Google, najnowszy Nano Banana. Tworzy obrazy z tekstu albo edytuje obraz referencyjny, z drobniejszymi detalami i czystszym tekstem na obrazie niż 2.1. Kosztuje mniej więcej półtora raza tyle co Nano Banana 2.1, który zostaje tańszym wyborem do szybkich edycji. Filtry mainstreamowe Google.",
        happywan:
          "HappyWan od Alibaby, wszechstronny następca Wan 3.0. Klipy od 2 do 45 sekund z własnym dźwiękiem, od 480p do 1080p, z tekstu albo z pierwszej klatki. Sekunda kosztuje mniej niż w Wan 3.0. Długie ujęcia przy małym budżecie. Poziom otwarty, bez treści dosłownych.",
        flux31Video:
          "FLUX 3.1 Video od Black Forest Labs. Na wejściu tekst albo pierwsza klatka, na wyjściu klipy od 5 do 20 sekund z dźwiękiem, od 720p do 4K. Sekunda kosztuje mniej niż w Flux 3 Video, który zastępuje. Poziom otwarty, bez treści dosłownych. Długie ujęcia przy małym budżecie da HappyWan.",
        deepseekV41Flash:
          "Szybki model DeepSeek, teraz także z rozumieniem obrazów. Poważne kodowanie i analiza prawie za darmo: najtańszy model w katalogu. Wywołuje narzędzia, 1M kontekstu, luźniejsze zasady treści. Nie myśli głęboko. Do trudnych problemów weź DeepSeek V4 Pro, a bez odmów DeepSeek V4.1 Flash Uncensored.",
        qwen38Flash:
          "Szybki Qwen od Alibaby. Na wejściu tekst, obrazy i wideo, na wyjściu szybkie odpowiedzi, przyzwoity w kodzie, wywołuje narzędzia, 1M kontekstu. Budżetowa cena, luźniejsze zasady treści. Model na co dzień, nie do głębokiego myślenia. Trudne problemy zostaw dla Qwen 4 Max.",
        glm53:
          "Model bazowy GLM-5.3 od Z.AI. Mocne rozumowanie i kod za grosze, wywołuje narzędzia, 1M kontekstu. Tylko tekst, luźniejsze zasady treści. Jeden z najtańszych bystrych modeli w katalogu. Chcesz zero odmów? GLM 5.3 Uncensored to wersja bez cenzury.",
        glm53Flash:
          "Szybki GLM od Z.AI. Czyta tekst, obrazy i wideo, koduje, wywołuje narzędzia, 1M kontekstu. Stworzony do pracy na dużą skalę w budżetowej cenie, z luźniejszymi zasadami treści. Słabiej rozumuje niż GLM-5.3, który kosztuje tyle samo, więc wybierz Flash, gdy liczą się multimedia i szybkość.",
        mimoV26Pro:
          "Najmocniejsze MiMo od Xiaomi. Rozumowanie, kod i analiza na najwyższym poziomie, przyjmuje tekst, obrazy, wideo i audio. Wywołuje narzędzia, 1M kontekstu, luźniejsze zasady treści. Najtańszy model z najwyższej półki inteligencji w katalogu, ułamek ceny Gemini 4 Argon przy podobnym zakresie wejść. To nowsza marka, więc sprawdź go na własnych promptach.",
        mimoV26Flash:
          "Szybkie MiMo od Xiaomi. Przyjmuje tekst, obrazy, wideo i audio, jak na swoją cenę dobrze koduje, wywołuje narzędzia, 1M kontekstu. Bardzo tanie, luźniejsze zasady treści. Głębię oddaje za szybkość. Krok wyżej jest MiMo V2.6 Pro, a MiMo V2.6 Flash Abliterated nie odmawia.",
        metaMuseSpark13:
          "Muse ze średniej półki od Meta. Rozumuje i analizuje tekst, obrazy i wideo, wywołuje narzędzia, 1M kontekstu, luźniejsze zasady treści. Nie jest stworzony do kodu. W tej cenie Kimi K3 sięga wyższej klasy, a flagowcem Meta jest Meta Muse Wonder.",
        metaMuseWonder:
          "Flagowy Muse od Meta. Rozumowanie, kod, analiza i praca twórcza na najwyższym poziomie, przyjmuje tekst, obrazy, wideo i audio. Wywołuje narzędzia, 1M kontekstu, luźniejsze zasady treści niż u głównych laboratoriów. Premium, cenowo jak Claude Opus 5.5. Kimi K3.1 Pro i Gemini 4 Argon grają w tej samej lidze za połowę ceny.",
        mistralLarge4:
          "Flagowiec Mistral AI, europejskiego laboratorium. Dobry w kodzie i analizie, czyta obrazy, wywołuje narzędzia, 1M kontekstu, w umiarkowanej cenie. Filtry mainstreamowe. To jeszcze nie najwyższa półka: DeepSeek V4 Pro kosztuje odrobinę więcej i rozumuje głębiej.",
        gemini4Hydrogen:
          "Szybkie Gemini 4 od Google. Stworzone do pętli agentowych, kodowania i szybkiej analizy, a w benchmarkach i tak trafia na najwyższą półkę, działając około 2,5 raza szybciej niż Gemini 3.8 Flash. Przyjmuje tekst, obrazy, wideo i audio, wywołuje narzędzia, 1M kontekstu. Filtry mainstreamowe. Długie, głębokie łańcuchy rozumowania zostaw Gemini 4 Carbon albo Argon. O jedną czwartą tańszy niż Argon, prawie dwa razy droższy niż Gemini 3.8 Flash.",
        agyOrchestrator:
          "Tryb koordynowania zadań w Antigravity korzysta z Gemini 4 Carbon. Działa przez lokalne CLI Antigravity.",
        gemini4NeonNative:
          "Gemini 4 Neon działa przez lokalny interfejs Antigravity CLI. Czyta i edytuje pliki w katalogu roboczym rozmowy. Mieści do 512 tys. tokenów kontekstu.",
        gemini4Neon:
          "Model Gemini 4 od Google do złożonego programowania, analizy i zadań wieloetapowych z użyciem narzędzi. W oknie kontekstu o długości miliona tokenów analizuje tekst, obrazy, wideo i dźwięk. Stosuje standardowe filtry treści Google.",
        gemini4Carbon:
          "Najmocniejsze Gemini od Google i jeden z najlepszych modeli w ogóle. Do najtrudniejszego kodu, długich zadań agentowych i złożonego rozumowania, przyjmuje tekst, obrazy, wideo i audio. Wywołuje narzędzia, 1M kontekstu. Filtry mainstreamowe. Zużywa na zadanie więcej tokenów niż Argon, więc w praktyce wychodzi drożej. Cena startowa do 30 listopada równa Argonowi, Claude Sonnet 5.5 i GPT-6.1 Sol, potem rośnie dwukrotnie, do poziomu Claude Opus 5.5.",
        minimaxM31Flash:
          "Szybki model MiniMax i duży skok względem M3: dużo lepszy w agentach, kodzie i zadaniach z bezpieczeństwa. Czyta obrazy i wideo, wywołuje narzędzia, 1M kontekstu, luźniejsze zasady treści niż u głównych laboratoriów. Zawsze myśli przed odpowiedzią i pisze rozwlekle, więc odpowiada wolniej i dłużej niż inne modele Flash. Kosztuje połowę ceny M3 albo mniej, ta sama półka budżetowa co DeepSeek V4.1 Flash i Qwen 3.8 Flash.",
        metaMuseEmber:
          "Najmniejszy Muse od Meta, zrobiony do pracy, którą agenci powtarzają cały dzień: wywołania narzędzi, routing, wyciąganie danych i szybki czat. Czyta tekst, obrazy, wideo i audio, 1M kontekstu, luźniejsze zasady treści niż u głównych laboratoriów. Jak na swój rozmiar mocny w narzędziach i zadaniach na komputerze, płytki w trudnym kodzie i głębokim rozumowaniu. Kosztuje tyle co GPT-6 Luna i Claude Haiku 5.5, a przy promptach powyżej 200K tokenów trzy razy więcej.",
        veniceDeepseekV41FlashUncensored:
          "DeepSeek V4.1 Flash bez odmów, dostarczany przez Venice. Prawdziwe kodowanie i analiza, a do tego fikcja i roleplay, bez pouczania. Czyta obrazy, wywołuje narzędzia, 1M kontekstu, tani. Ten sam trening, ten sam światopogląd: odpowiedzi polityczne nadal ujmuje po swojemu DeepSeek, a najmroczniejsze sceny potrafi złagodzić. Inny światopogląd wnosi UncensoredLM. Mniej więcej cztery razy droższy niż zwykły DeepSeek V4.1 Flash. Tańszą alternatywą bez cenzury jest GLM 5.3 Flash Uncensored.",
        drummerArtemis31b:
          "Fine-tune Gemmy 4 31B od TheDrummera do roleplayu i fikcji. Trzyma się postaci, pisze grimdark i dosadne sceny dla dorosłych bez odmów, a styl zostaje żywy, nie wygładzony. Czyta obrazy, wywołuje narzędzia, kontekst 262K. Słaby w kodowaniu i twardej analizie: to narrator, nie myśliciel. Fine-tune społeczności na jednym hoście NanoGPT, więc bywa chwilowo niedostępny. Kosztuje mniej więcej jedną piątą ceny Venice Role Play Uncensored. Gdy historia potrzebuje prawdziwej logiki, lepiej sięgnąć po DeepSeek V4.1 Flash Uncensored.",
        hermes4405b:
          "Hermes 4 od Nous Research, zbudowany na Llama 3.1 405B od Meta. Otwarte wagi z lekkim alignmentem: słucha promptu systemowego, trzyma się postaci i odmawia znacznie rzadziej niż modele wielkich laboratoriów. Nie jest abliterowany, więc niektórych próśb nadal nie spełni. Hybrydowe rozumowanie myśli krok po kroku, gdy zadanie tego wymaga. Kontekst 131K, tylko tekst, bez wywołań narzędzi na tej trasie. Do długiej fikcji, roleplayu i szczerej rozmowy; w kodowaniu zostaje za czołowymi modelami. Zero odmów dają GLM 5.3 Uncensored i DeepSeek V4.1 Flash Uncensored.",
        grokImagineImage2:
          "Druga generacja modelu obrazów Grok Imagine od xAI. Przyjmuje tekst albo obraz referencyjny, więc ogarnia edycje i nowe obrazy. Średnia półka cenowa. Poziom open: łagodniejsze zasady treści niż mainstream, bez treści dosadnych. Krok wyżej od Grok Imagine T2I, gdy potrzebujesz edycji albo wierniejszego trzymania się promptu.",
        recraftV41:
          "Recraft V4.1. Zrobiony do pracy projektowej: logo, plakaty, opakowania, reklamy i wszystko, na czym jest tekst. Czysta typografia, dobra kompozycja, przyjmuje jeden obraz referencyjny. Generuje w ok. 1K, cena za obraz ze środka stawki. Mainstream: obowiązują filtry. Pro daje 2K do druku, Flash tanie szkice.",
        recraftV41Pro:
          "Recraft V4.1 w wersji premium. To samo wyczucie designu i ostra typografia, do tego ok. 2K i więcej detali. Do druku, zdjęć produktów i materiałów marki, które idą prosto do użytku. Kosztuje mniej więcej sześć razy tyle co V4.1, więc szkicuj najpierw w V4.1 albo Flash. Mainstream: obowiązują filtry.",
        recraftV41Flash:
          "Szybka wersja Recraft. Około 1,5 sekundy na obraz za jedną piątą ceny V4.1, tylko prompty tekstowe. Świetna do moodboardów, miniatur i testowania wielu pomysłów naraz. Mniej detali niż Recraft V4.1. Mainstream: obowiązują filtry.",
        qwenImage3:
          "Szybka wersja Qwen Image 3 od Alibaby. Generuje z tekstu i edytuje obraz referencyjny, a przy tym jest tania. Dobra do szybkich poprawek, grafik z dużą ilością tekstu i iteracji. Qwen Image 3 Pro daje więcej detali za niewiele wyższą cenę; do edycji bez cenzury jest Qwen Edit Uncensored.",
        qwenImage35:
          "Qwen Image 3.5 od Alibaby tworzy i przerabia obrazy jednym modelem. Dobrze radzi sobie z czytelnym tekstem w wielu językach, plakatami i precyzyjnymi zmianami na zdjęciach.",
        qwenImage3Pro:
          "Wyższa jakościowo wersja Qwen Image 3 od Alibaby. Tekst albo obraz referencyjny na wejściu, więcej detali i szlifu niż w podstawowym Qwen Image 3 za niewielką dopłatą. Mocny w edycji i tekście na obrazie. Poziom open, więc bez treści dosadnych; do tego jest Qwen Edit Uncensored.",
        hailuo3:
          "Hailuo 3 od MiniMax. Natywny dźwięk, wyjście w 2K, klipy do 15 sekund, kontrola pierwszej i ostatniej klatki. Na papierze wyraźny skok względem Hailuo 2.3, za mniej więcej dwa razy wyższą cenę. Wyższa półka cenowa; tańsze 1080p bez dźwięku da ci Hailuo 2.3 T2V.",
        seedance25:
          "Seedance 2.5 od ByteDance. Główny atut to długość: klipy do 30 sekund z natywnym dźwiękiem i kontrolą klatek, w 480p albo 720p. Najdroższy Seedance w przeliczeniu na klip. Wybierz go do długich, ciągłych ujęć; ostrzejsze krótkie klipy da Seedance 2.0, aż do 4K.",
        flux3Video:
          "Flux 3 Video - Flagowy model generowania wideo Black Forest Labs z wyjątkową jakością.",
        grokImagineVideo15:
          "Grok Imagine Video 1.5 od xAI. Klipy do 15 sekund w 480p, 720p albo 1080p, z opcjonalną pierwszą klatką. Krok wyżej od Grok T2V pod względem rozdzielczości, za mniej więcej dwa razy wyższą cenę. Poziom open: łagodniejsze zasady treści niż w Veo czy Sorze, bez treści dosadnych.",
        lyria3ProPreview:
          "Wersja premium Lyria 3 od Google, wciąż w fazie preview. Stworzona do pełnometrażowych piosenek w wysokiej jakości produkcji. Mainstream: obowiązują filtry Google. Mniej więcej półtora raza droższa niż Lyria 3. Status preview oznacza, że działanie i dostępność mogą się jeszcze zmienić.",
        lyria3ClipPreview:
          "Lyria 3 Clip od Google do krótkich form, w fazie preview. Szybkie i tanie klipy muzyczne na intra, przerywniki i posty w social media. Obowiązują filtry mainstream. Tylko krótkie długości; do dłuższych utworów użyj Lyria 3 albo Lyria 3 Pro Preview.",
        geminiNanoBanana21:
          "Nano Banana 2.1 od Google. Generuje i edytuje obrazy prosto w czacie, tekst i grafika w jednej odpowiedzi. Obraz kosztuje połowę tego, co w pierwszym Nano Banana, którego zastępuje. Mocny w precyzyjnych edycjach i czytelnym tekście na obrazie. Filtry mainstreamowe, bez wywołań narzędzi. Przy złożonych scenach Nano Banana Pro wciąż wygrywa, za mniej więcej czterokrotność ceny.",
        seedream55:
          "Seedream 5.5 od ByteDance. Generuje z tekstu albo edytuje na podstawie nawet dziesięciu obrazów referencyjnych. Mocny w portretach, spójnych postaciach i scenach z kilku obrazów. Kosztuje połowę tego co Seedream 4.5, który zastępuje. Poziom open: łagodniejsze zasady treści niż mainstream, bez treści dosadnych.",
        flux3Image:
          "FLUX.3 od Black Forest Labs. Ostrzejsze detale, czystszy tekst i lepsze trzymanie się promptu niż FLUX.2, z tekstu albo obrazów referencyjnych. Tańszy niż FLUX.2 Max, który zastępuje. Poziom open, bez treści dosadnych. Na co dzień FLUX.2 Pro jest tańszy; do dużych serii masz FLUX.3 Klein.",
        flux3Klein:
          "Mały, szybki FLUX.3. Jeden z najtańszych modeli obrazów w katalogu, a mimo to przyjmuje obrazy referencyjne do edycji. Stworzony do szkiców, miniatur i dużych serii. Mniej detali niż pełny FLUX.3. Poziom open, bez treści dosadnych.",
        flux31Image:
          "FLUX.3.1 od Black Forest Labs. Tworzy obrazy z tekstu albo edytuje na podstawie do dziesięciu obrazów referencyjnych, z ostrzejszymi detalami i czystszym tekstem. Kosztuje około jednej trzeciej ceny FLUX.3, który zastępuje. Poziom otwarty, bez treści dosłownych. Do szkiców w dużych ilościach FLUX.3 Klein zostaje tańszy.",
        gptImage26Flare:
          "GPT Image 2.6 od OpenAI w wersji na szybkość. Tekst albo obraz referencyjny na wejściu, czyste wyniki w krótkim czasie, dobrze radzi sobie z tekstem i układem. Kosztuje około dwóch trzecich ceny Sunburst. Mainstream: obowiązują surowe filtry OpenAI. Do gęstych kompozycji i edycji pełnych detali sięgnij po Sunburst.",
        gptImage26Sunburst:
          "GPT Image 2.6 od OpenAI, nastawiony na detal. Gęste kompozycje, plakaty pełne tekstu i edycje, które trzymają szczegóły runda po rundzie. Mainstream: obowiązują surowe filtry OpenAI. Flare jest szybszy i tańszy, gdy drobne detale mniej się liczą.",
        geminiOmni12Flash:
          "Gemini Omni 1.2 Flash, model wideo od Google. Klipy od 3 do 15 sekund z natywnym dźwiękiem, od 360p aż do 4K, z kontrolą pierwszej i ostatniej klatki. Taniej niż Veo 3.1 Fast w tej samej rozdzielczości. Obowiązują filtry Google.",
        grokImagineVideo15Lite:
          "Szybka i tania wersja Grok Imagine Video 1.5 od xAI. Klipy od 1 do 15 sekund w 480p, 720p albo 1080p, z opcjonalną pierwszą klatką. W 720p kosztuje mniej niż połowę pierwszego wideo Grok Imagine, które zastępuje. Trochę jakości w zamian za tempo; pełny Grok Imagine Video 1.5 wygląda lepiej. Poziom open, bez treści dosadnych.",
        wan30:
          "Wan 3.0 od Alibaby. Klipy od 2 do 30 sekund z natywnym dźwiękiem, od 480p do 1080p, z kontrolą pierwszej i ostatniej klatki. Zastępuje Wan 2.7. Poziom 480p kosztuje połowę stawki za 720p. Długie ujęcia przy małym budżecie. Poziom open, bez treści dosadnych.",
        seedance2Mini:
          "Budżetowy Seedance 2.0. Tekst albo obraz na wideo, od 4 do 15 sekund, natywny dźwięk, kontrola pierwszej i ostatniej klatki, w 480p albo 720p. Sekunda wychodzi taniej niż w Seedance 2.0 Fast. Dobry do szkiców i klipów na social media; gdy potrzebujesz 4K, masz Seedance 2.0. Poziom open, bez treści dosadnych.",
        seedance26:
          "Seedance 2.6 od ByteDance tworzy klipy od 4 do 30 sekund z dźwiękiem, z tekstu albo z pierwszej i ostatniej klatki. Obraz sięga 4K, do ujęć, które mają wyglądać na gotowe.",
        seedance26Flash:
          "Szybka wersja Seedance 2.6: od 4 do 30 sekund z dźwiękiem, z tekstu albo z pierwszej i ostatniej klatki, w 720p lub 1080p. Do szkiców i całych serii klipów.",
        museVideo2:
          "Muse Video 2 od Meta zamienia tekst w klip 720p o długości od 4 do 30 sekund z pasującym dźwiękiem. Do reklam, storyboardów i mediów społecznościowych.",
        seedance25Flash:
          "Seedance 2.5 Flash od ByteDance, szybka wersja Seedance 2.5. Tekst albo obraz na wideo, od 4 do 30 sekund, natywny dźwięk, w 480p albo 720p. W obu rozdzielczościach trochę taniej niż pełny Seedance 2.5. Długie ujęcia za mniej. Działa anonimowo przez Venice.ai. Poziom open, bez treści dosadnych.",
        seedance25Uncensored:
          "Seedance 2.5 od ByteDance bez cenzury, udostępniany przez AI/ML API. Wideo z tekstu albo z obrazu startowego, od 4 do 30 sekund, 480p albo 720p, bez dźwięku. Pokazuje nagość i zmysłowe sceny, których zwykły Seedance 2.5 odmawia. Dosadny seks wychodzi złagodzony, a własna kontrola ByteDance nadal zatrzymuje część klipów; za zatrzymany klip nie płacisz. Poziom uncensored, tylko od 18 lat.",
        seedance25FlashUncensored:
          "Szybki Seedance 2.5 Flash bez cenzury, udostępniany przez AI/ML API. Tekst na wideo, od 4 do 30 sekund w 480p, bez dźwięku. Ta sama nagość i te same zmysłowe sceny co w Seedance 2.5 Uncensored, przy nieco słabszym ruchu i anatomii, za to mniej więcej o jedną czwartą taniej. Dosadny seks wychodzi złagodzony. Poziom uncensored, tylko od 18 lat.",
        wan30Uncensored:
          "Wan 3.0 od Alibaby w wersji z Venice.ai, bez cenzury. Wideo z tekstu albo z obrazu startowego, od 2 do 30 sekund, od 480p do 1080p, z dźwiękiem. Obraz startowy zostaje pierwszą klatką, więc postać wygląda tak samo w każdym klipie, także w scenach dosadnych. Poziom uncensored, tylko od 18 lat.",
        wan22EnhancedUncensored:
          "Otwarta wersja Wan 2.2 od Venice.ai do animowania obrazów bez ograniczeń. Wymaga obrazu startowego, robi z niego pierwszą klatkę i ożywia go w klip na 5 albo 8 sekund w 480p lub 720p, bez dźwięku. Sceny dosadne dozwolone. Za sekundę taniej niż Wan 3.0 Uncensored. Poziom uncensored, tylko od 18 lat.",
        seedream55Uncensored:
          "Tylko dla osób pełnoletnich. Seedream 5.5 od ByteDance tworzy z opisu lub obrazu referencyjnego grafikę 2 Mpx z widocznym oznaczeniem AI. Może generować sceny erotyczne dla dorosłych, ale AI/ML API filtruje zapytania: ok. 9% zostaje odrzuconych (~5% za zasady użytkowania, ~4% za prawa autorskie, na 1632 zapytania). Odrzucone próby nic nie kosztują. Poziom open, filtrowany przez AI/ML API.",
        hailuo3Max:
          "Hailuo 3 Max od MiniMax, szybsza, dotrenowana wersja Hailuo 3. Klipy od 5 do 15 sekund w 768p albo 480p, z kontrolą pierwszej i ostatniej klatki, bez dźwięku. Wyraźnie taniej niż Hailuo 3. Świetny do szybkich iteracji; Hailuo 3 dokłada 2K i dźwięk. Poziom open, bez treści dosadnych.",
        runwayGen45:
          "Gen-4.5 od Runway. Filmowy ruch i wierność promptowi, tekst albo pierwsza klatka na wejściu, klipy od 2 do 10 sekund w 720p, bez dźwięku. Cena za sekundę z wyższej średniej półki. Mocny wybór do ujęć w filmowym stylu; jeśli potrzebujesz dźwięku w klipie, weź Veo 3.1 Fast albo Wan 3.0. Poziom open, bez treści dosadnych.",
      },
    },
  },
  speechToText: {
    models: {
      descriptions: {
        openaiWhisper:
          "Rozpoznawanie mowy Whisper od OpenAI, trenowane na 99 językach. Transkrybuje wywiady, notatki głosowe i spotkania, dobrze radzi sobie z akcentami i hałasem w tle. Tanie w użyciu. Nie oznacza mówców, a przy długiej ciszy potrafi zmyślić tekst. Nowszą opcją od OpenAI jest GPT-4o Mini Transcribe.",
        deepgramNova3:
          "Transkrypcja Deepgram przez Eden AI rozpoznaje regionalne odmiany portugalskiego.",
        deepgramNova2: "Deepgram Nova-2",
        whisperLargeV3:
          "Whisper Large V3 to model OpenAI do rozpoznawania mowy. Ma otwarte wagi i obsługuje 99 języków.",
        voxtralSmall:
          "Voxtral Small firmy Mistral zamienia nagraną mowę na tekst.",
        voxtralMini:
          "Voxtral Mini Transcribe - transkrypcja Mistral z rozdzielaniem mówców i znacznikami czasu, do 10 minut.",
        voxtralMini31:
          "Voxtral Mini 3.1 od Mistral zamienia nagrania na tekst. Pierwszy wybór dla mowy w języku innym niż angielski.",
        qwen3Asr:
          "Qwen3 ASR transkrybuje mowę w 30 językach i 22 chińskich dialektach.",
        parakeetV3:
          "Transkrybuj mowę w 25 językach europejskich z automatycznym rozpoznawaniem języka i interpunkcją.",
        cohereTranscribe2Nano:
          "Kompaktowy model Cohere zapisuje treść nagrań w 14 językach.",
        cohereTranscribe2:
          "Większy model Cohere zapisuje treść nagrań w 14 językach.",
        geminiTranscribe1:
          "Zapisuj treść nagrań w maksymalnie 93 językach z Google Gemini.",
        nemotron35Transcribe:
          "NVIDIA Nemotron transkrybuje nagrania do godziny w 40 językach.",
        nemotronAsr:
          "Nemotron ASR - otwarte wielojęzyczne rozpoznawanie mowy NVIDIA, 40 wariantów językowych, niskie opóźnienie.",
        gpt4oMiniTranscribe:
          "GPT-4o Mini Transcribe - niższy współczynnik błędów niż Whisper, lepsze wykrywanie języka.",
      },
    },
  },
  textToSpeech: {
    models: {
      descriptions: {
        openaiAlloy:
          "Głos Alloy od OpenAI. Wyważony i neutralny, ani wyraźnie męski, ani kobiecy, w spokojnym tempie. Pasuje do narracji, materiałów objaśniających i treści profesjonalnych, w których głos ma nie odciągać uwagi. Kosztuje ułamek ceny głosów ElevenLabs. Mniej ciepła niż Nova, mniej powagi niż Onyx.",
        openaiNova:
          "Głos Nova od OpenAI. Jasny, ciepły i przyjazny, o kobiecej barwie. Pasuje do asystentów, aplikacji konwersacyjnych i pogodnych tekstów. Bardzo tani. Gorzej sprawdza się w poważnych czy formalnych treściach; tam lepiej wypada Onyx.",
        openaiOnyx:
          "Głos Onyx od OpenAI. Niski, spokojny męski głos z autorytetem. Pasuje do dokumentów, formalnej narracji i komunikatów. Bardzo tani. W luźnej rozmowie potrafi brzmieć zbyt ciężko; lżejszy i bardziej przyjazny jest Nova.",
        openaiEcho: "OpenAI Echo",
        openaiShimmer: "OpenAI Shimmer",
        openaiFable: "OpenAI Fable",
        elevenlabsRachel: "ElevenLabs Rachel",
        elevenlabsJosh: "ElevenLabs Josh",
        elevenlabsBella: "ElevenLabs Bella",
        elevenlabsAdam: "ElevenLabs Adam",
        elevenlabsRachelTurbo: "ElevenLabs Rachel Turbo",
        elevenlabsJoshTurbo: "ElevenLabs Josh Turbo",
        elevenlabsBellaTurbo: "ElevenLabs Bella Turbo",
        elevenlabsAdamTurbo: "ElevenLabs Adam Turbo",
        kokoroBella:
          "Kokoro Bella - Otwarty model 82M, ciepły amerykański głos kobiecy. Bez cenzury.",
        qwen3Ryan:
          "Ryan czyta na głos w 10 językach, w tym po niemiecku, za pomocą otwartego modelu Qwen3.",
        orpheusTara:
          "Tara czyta po angielsku z wyrazistą intonacją i efektami głosowymi.",
        kokoroSarah:
          "Kokoro Sarah - Otwarty model 82M, wyraźny amerykański głos kobiecy. Bez cenzury.",
        kokoroNicole:
          "Kokoro Nicole - Otwarty model 82M, miękki, stonowany głos kobiecy. Bez cenzury.",
        kokoroAdam:
          "Kokoro Adam - Otwarty model 82M, spokojny amerykański głos męski. Bez cenzury.",
        kokoroMichael:
          "Kokoro Michael - Otwarty model 82M, pewny siebie amerykański głos męski. Bez cenzury.",
        kokoroEmma:
          "Kokoro Emma - Otwarty model 82M, brytyjski głos kobiecy. Bez cenzury.",
        kokoroGeorge:
          "Kokoro George - Otwarty model 82M, brytyjski głos męski. Bez cenzury.",
        voxtralPaul:
          "Voxtral Mini czyta angielski tekst neutralnym głosem Paula.",
        inworldAshley:
          "Inworld Ashley - Szybki, tani głos kobiecy o żywej narracji.",
        pollyInes:
          "Naturalny głos Amazon Polly mówiący po portugalsku z Portugalii.",
        pollyCamila:
          "Naturalny głos Amazon Polly mówiący po portugalsku z Brazylii.",
        inworldMaite:
          "Brazylijski głos do narracji i zwykłych wypowiedzi po portugalsku.",
        inworldCraig: "Inworld Craig - Szybki, tani brytyjski głos męski.",
        xaiEve:
          "xAI Eve - Ekspresyjny głos kobiecy ze sterowaniem emocjami w tekście.",
        geminiZephyr:
          "Gemini Zephyr - Jasny głos kobiecy, ponad 100 języków, sterowanie intonacją.",
        geminiPuck:
          "Gemini Puck - Energiczny głos męski, ponad 100 języków, sterowanie intonacją.",
        elevenlabsV4Voice:
          "Głos ElevenLabs v4. Studyjna jakość, naturalny oddech i emocje w ponad 70 językach.",
        elevenlabsV4TurboVoice:
          "Głos ElevenLabs v4 Turbo. Brzmi naturalnie jak v4, odpowiada szybciej i kosztuje połowę.",
        elevenlabsV3Voice:
          "Głos ElevenLabs v3 do czytania opowieści. Tagi audio jak [whispers], [sighs] czy [laughs] sterują emocjami w ponad 70 językach.",
        minimaxSpeechVoice:
          "Głos postaci MiniMax Speech 2.8 HD. Wyrazista interpretacja do narracji, audiobooków i roleplayu.",
        maiVoice:
          "Głos rodzimego lektora z Microsoft MAI-Voice 2.1. Jakość studyjna, równy także przy długich tekstach, czyta we własnym języku.",
        geminiVoice:
          "Głos Gemini. Czyta w ponad 100 językach i słucha wskazówek co do interpretacji.",
        openaiMiniVoice:
          "Głos OpenAI GPT-4o mini TTS. Naturalne brzmienie, wiele języków, niska cena za znak.",
        kokoroVoice:
          "Głos Kokoro. Otwarty model 82M z najniższą ceną za znak. Bez cenzury.",
        xaiVoice:
          "Głos xAI. Wyrazista mowa w ponad 20 językach, emocjami sterujesz tagami w tekście.",
        orpheusVoice:
          "Głos Orpheus. Otwarty model 3B z naturalnym angielskim tempem i efektami jak śmiech czy westchnienie.",
        qwen3Voice:
          "Głos Qwen3 TTS. Otwarty model, który czyta w 10 językach, m.in. po angielsku, niemiecku i hiszpańsku.",
        deepgramAuraVoice:
          "Głos Deepgram Aura-2. Wyraźna mowa i szybka odpowiedź, stworzony do rozmów na żywo. Czyta we własnym języku.",
        inworldMaxVoice:
          "Głos Inworld TTS 1.5 Max. Najlepszy model Inworld: naturalna, wyrazista intonacja we własnym języku głosu.",
        voxtralVoice:
          "Głos Mistral Voxtral z jednym stałym nastrojem, podanym w nazwie. Neutralny do długich tekstów, pozostałe do scen i dialogów.",
      },
    },
  },
};
