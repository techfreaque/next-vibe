import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "जानकारी",
  get: {
    title: "URL का कंटेंट लाएँ",
    titleShort: "URL लाएँ",
    description:
      "किसी ज्ञात HTTP या HTTPS पते की सामग्री Markdown में पढ़ें या मूल फ़ाइल डाउनलोड करें। पेज ढूँढने के लिए पहले web-search इस्तेमाल करें और फिर नतीजे का URL यहाँ दें। वैकल्पिक फ़िल्टर उसी पेज की सामग्री पर लागू होता है। अगर पेज की जगह कोई डेटा फ़ाइल डाउनलोड करनी है (CSV, JSON, GeoJSON, XLSX, ZIP, PDF, 50 MB तक), तो saveTo में Cortex पाथ दें, जैसे /documents/data/ (फ़ाइल का नाम वही रहता है) या /documents/data/shops.csv: मूल फ़ाइल बिना बदलाव के सेव होती है। डाउनलोड लिंक: हर लिंक हमेशा markdown लिंक [फ़ाइल नाम](url) के रूप में दिखाओ, कभी backticks या कोड ब्लॉक में नहीं। लिंक उपयोगकर्ता के साइन-इन ब्राउज़र (cookie लॉगिन) में क्लिक करने या नए टैब में खोलने पर काम करता है; यह fetch टूल या दूसरे सत्रों के लिए नहीं है।",
    form: {
      title: "URL फ़ेच के पैरामीटर",
      description: "वह URL सेट करें जिससे कंटेंट लाना है",
    },
    fields: {
      url: {
        title: "URL",
        description: "पूरा URL जो लाना है (http:// या https:// ज़रूरी है)",
        placeholder: "https://example.com",
      },
      query: {
        title: "पेज फ़िल्टर (वैकल्पिक)",
        description:
          "कंटेंट लाने के बाद लगने वाला regex फ़िल्टर। सिर्फ़ पैटर्न से मेल खाते पैराग्राफ़ लौटते हैं, मैच की गिनती के हिसाब से क्रम में, अक्षर सीमा तक। पूरा पेज चाहिए तो खाली छोड़ें (बड़ा हो तो बीच से काटा जाता है)। सिंटैक्स: कोई भी JS regex - 'authentication', '(login|signup)', 'class\\s+\\w+'। गलत regex होने पर सीधा टेक्स्ट मैच होता है।",
        placeholder: "ऑथेंटिकेशन",
      },
      saveTo: {
        title: "फ़ाइल के रूप में सेव करें (वैकल्पिक)",
        description:
          "वह Cortex पाथ जहाँ मूल फ़ाइल सेव करनी है, टेक्स्ट के रूप में पढ़ने की जगह, जैसे /documents/data/ या /documents/data/shops.csv। 50 MB तक।",
        placeholder: "/documents/data/",
      },
    },
    saveTo: {
      saved: "{{path}} सेव हुई ({{size}} bytes, {{mimeType}})।",
      savedIncognito: "फ़ाइल सेव हुई ({{size}} bytes, {{mimeType}}): {{url}}।",
      processHint: "इसे {{processor}} से प्रोसेस करें।",
      processUrlHint: "यह URL {{processor}} में files के अंदर दें।",
    },
    response: {
      message: {
        title: "मैसेज",
        description: "फ़ेच ऑपरेशन का स्टेटस मैसेज",
      },
      content: {
        title: "कंटेंट",
        description: "markdown फ़ॉर्मैट में निकाला गया कंटेंट",
      },
      truncated: {
        title: "काटा गया",
        description: "साइज़ की वजह से कंटेंट काटा गया या नहीं",
      },
      truncatedNote: {
        title: "कटाई का नोट",
        description: "कटाई का ब्योरा और ज़्यादा कंटेंट कैसे पाएँ",
      },
      url: {
        title: "ओरिजिनल देखें",
        description: "जो URL लाया गया",
      },
      statusCode: {
        title: "स्टेटस कोड",
        description: "रिस्पॉन्स का HTTP स्टेटस कोड",
      },
      timeElapsed: {
        title: "लगा समय (ms)",
        description: "कंटेंट लाने में लगा समय, मिलीसेकंड में",
      },
      savedPath: {
        title: "यहाँ सेव हुई",
        description: "सेव की गई फ़ाइल का Cortex पाथ",
      },
      downloadUrl: {
        title: "फ़ाइल डाउनलोड करें",
        description: "सेव की गई फ़ाइल का लिंक",
      },
      savedBytes: {
        title: "साइज़ (bytes)",
        description: "सेव की गई फ़ाइल का साइज़",
      },
      savedMimeType: {
        title: "फ़ाइल टाइप",
        description: "सेव की गई फ़ाइल का कंटेंट टाइप",
      },
    },
    errors: {
      saveTo: {
        needsAccount:
          "फ़ाइलें सेव करने के लिए मुफ़्त अकाउंट चाहिए। साइन अप करें, फिर दोबारा पूछें।",
        notWritable:
          "फ़ाइलें /documents/ के नीचे सेव करें, जैसे /documents/data/ या /documents/data/shops.csv।",
        tooLarge:
          "फ़ाइल {{limit}} MB से बड़ी है। छोटा हिस्सा या फ़िल्टर किया हुआ डाउनलोड लिंक इस्तेमाल करें।",
        notPublic: "सिर्फ़ पब्लिक http(s) पतों से ही डाउनलोड हो सकता है।",
        robots:
          "इस साइट की robots.txt इस फ़ाइल के ऑटोमैटिक डाउनलोड पर रोक लगाती है। ऐसा सार्वजनिक स्रोत चुनें जो ऑटोमैटिक ऐक्सेस की अनुमति देता हो, या ऐसी कॉपी अटैच करें जिसे आप शेयर कर सकते हैं।",
        httpStatus:
          "साइट ने इस फ़ाइल के लिए HTTP {{status}} लौटाया। लिंक जाँचें या कोई दूसरा सोर्स इस्तेमाल करें।",
        empty:
          "साइट से खाली फ़ाइल मिली। डाउनलोड लिंक जाँचें या किसी दूसरे स्रोत का इस्तेमाल करें।",
        failed: "फ़ाइल डाउनलोड नहीं हो सकी। लिंक जाँचें या थोड़ी देर बाद फिर कोशिश करें।",
        storeFailed: "फ़ाइल डाउनलोड हो गई, पर सेव नहीं हो सकी। फिर से कोशिश करें।",
      },
      ownInstanceUrl:
        "यह लिंक ऐप के अपने पते पर जाता है और साइन-इन खाते की मांग करता है, इसलिए इसे वेब पेज की तरह नहीं लाया जा सकता। सही टूल इस्तेमाल करो (फ़ाइलों के लिए cortex-read)।",
      privateCortexFile:
        "यह लिंक Cortex की एक निजी फ़ाइल खोलता है। इसे पढ़ने के लिए {{tool}} में {{path}} पाथ दें।",
      privateStorageFile:
        "इस फ़ाइल लिंक के लिए खाते की अनुमति चाहिए। Cortex दस्तावेज़ पढ़ने के लिए उसका Cortex पाथ {{reader}} में दें। अटैचमेंट प्रोसेस करने के लिए लिंक को {{processor}} की फ़ाइल सूची में दें।",
      privateStorageFileNoProcessor:
        "इस फ़ाइल लिंक के लिए खाते की अनुमति चाहिए, इसे फ़ेच नहीं किया जा सकता। Cortex दस्तावेज़ पढ़ने के लिए उसका Cortex पाथ {{reader}} में दें। अटैचमेंट के लिए, इस चैट में यूज़र ने जो शेयर किया है उसी से काम करें।",
      privateStorageFileNoTools:
        "इस फ़ाइल लिंक के लिए खाते की अनुमति चाहिए, इसे फ़ेच नहीं किया जा सकता। इस चैट में यूज़र ने जो शेयर किया है उसी से काम करें।",
      ownStorageFileUnreadable:
        "फ़ाइल सेव है, लेकिन अभी पढ़ी नहीं जा सकी। थोड़ी देर में फिर से कोशिश करें।",
      privateThread:
        "यह लिंक निजी चैट खोलता है। अपने खाते से उपलब्ध संदेश पढ़ने के लिए चैट की आईडी के साथ {{tool}} इस्तेमाल करें।",
      validation: {
        title: "वैलिडेशन एरर",
        description: "URL गलत है या दिया नहीं गया",
      },
      internal: {
        title: "फ़ेच एरर",
        description: "URL लाते समय एरर आया",
        // Dedicated key: `title` doubles as the generic errorTypes label, so the
        // detail placeholder lives here instead of leaking into those labels.
        detail: "फ़ेच एरर: {{message}}",
      },
      hostedRestricted:
        "होस्ट किए गए संस्करण से सिर्फ़ सार्वजनिक पेज खोले जा सकते हैं। अगर आपके पास अनुमति है, तो [अपने सर्वर पर चल रहे इंस्टेंस]({{url}}) के ब्राउज़र में पेज खोलें।",
      hostedBrowserHint:
        "[अपने सर्वर पर चल रहे इंस्टेंस]({{url}}) के ब्राउज़र में पेज खोलकर देखें।",
      robotsDisallowed:
        "इस साइट की robots.txt फ़ाइल इस URL को अपने आप खोलने से रोकती है। ऐसा सार्वजनिक स्रोत चुनें जो ऑटोमैटिक ऐक्सेस की अनुमति देता हो, या ऐसी कॉपी अटैच करें जिसे आप शेयर कर सकते हैं।",
      robotsUnavailable:
        "साइट की robots.txt फ़ाइल पढ़ी नहीं जा सकी, इसलिए पेज का अनुरोध नहीं भेजा गया। बाद में फिर कोशिश करें या कोई दूसरा सार्वजनिक स्रोत चुनें।",
      directUnsupportedContent:
        "इस URL से ऐसी फ़ाइल मिलती है जिसे पेज रीडर नहीं पढ़ सकता। फ़ाइल डाउनलोड करने के लिए saveTo में Cortex पाथ दें।",
      scraperUnavailable:
        "यह पेज लोड नहीं हो सका। बाद में फिर कोशिश करें या किसी दूसरे स्रोत का इस्तेमाल करें।",
      target: {
        emptyBody:
          "इस यूआरएल से खाली जवाब मिला। ऐसा लिंक इस्तेमाल करें जो सीधे उस पेज को खोले जिसे आप पढ़ना चाहते हैं।",
        noContent:
          "इस पते से कोई सामग्री नहीं मिली (HTTP 204)। जिस पेज को पढ़ना है, उसका सीधा लिंक इस्तेमाल करें।",
        httpStatus:
          "साइट ने HTTP {{status}} लौटाया। बाद में फिर कोशिश करें या दूसरा स्रोत चुनें।",
        network: {
          timeout:
            "साइट ने समय पर जवाब नहीं दिया। बाद में फिर कोशिश करें या दूसरा स्रोत चुनें।",
          dns: "साइट का पता नहीं मिला। लिंक जाँचें या दूसरा स्रोत चुनें।",
          tls: "साइट से सुरक्षित कनेक्शन नहीं बन पाया। लिंक जाँचें या दूसरा स्रोत चुनें।",
          reset: "साइट से कनेक्शन टूट गया। बाद में फिर कोशिश करें या दूसरा स्रोत चुनें।",
        },
        badRequest: "साइट ने रिक्वेस्ट ठुकरा दी (HTTP 400)। लिंक और उसके पैरामीटर जाँचें।",
        browserVerification:
          "इस साइट को ब्राउज़र में सत्यापन चाहिए। कोई दूसरा सार्वजनिक स्रोत इस्तेमाल करें या ऐसी कॉपी संलग्न करें जिसे साझा करने की आपको अनुमति है।",
        authenticationRequired:
          "इस साइट पर साइन इन ज़रूरी है (HTTP 401)। कंटेंट का पब्लिक लिंक इस्तेमाल करें।",
        accessDenied:
          "साइट ने एक्सेस रोक दिया (HTTP 403)। कोई पब्लिक लिंक या दूसरा सोर्स आज़माएँ।",
        notFound:
          "साइट पर यह पेज नहीं मिला (HTTP 404)। लिंक जाँचें या पेज का मौजूदा पता इस्तेमाल करें।",
        methodNotAllowed:
          "साइट ने GET रिक्वेस्ट ठुकरा दी (HTTP 405)। ऐसा लिंक इस्तेमाल करें जो कंटेंट सीधे ब्राउज़र में खोले।",
      },
      notConfigured: {
        title:
          "{{label}} की API key सेट नहीं है। अपनी .env फ़ाइल में {{envKey}}=<your-key> जोड़ें। key यहाँ से लें: {{url}}",
        description: "वेब पेज लाने के लिए {{label}} सेट करें",
      },
      timeout: {
        title: "फ़ेच टाइमआउट",
        description: "URL फ़ेच टाइमआउट हो गया",
        detail:
          "{{url}} लाने में टाइमआउट हो गया। पेज बहुत धीमा या उपलब्ध नहीं हो सकता।",
      },
    },
    success: {
      title: "फ़ेच सफल",
      description: "URL का कंटेंट सफलतापूर्वक आ गया",
      detail: "{{url}} लाया गया",
    },
  },
  tags: {
    scraping: "स्क्रैपिंग",
    web: "वेब",
    content: "कंटेंट",
  },
  cleanup: {
    post: {
      title: "URL कैश की सफ़ाई",
      titleShort: "URL कैश की सफ़ाई",
      description: "7 दिन से पुरानी URL कैश फ़ाइलें हटाएँ",
      container: {
        title: "सफ़ाई के नतीजे",
        description: "हटाई गई कैश फ़ाइलों का सार",
      },
      response: {
        deletedCount: "हटाई गई फ़ाइलें",
        totalScanned: "कुल स्कैन हुईं",
        retentionDays: "रिटेंशन के दिन",
      },
      success: {
        title: "कैश साफ़ हो गया",
        description: "पुरानी URL कैश फ़ाइलें हटा दी गईं",
      },
    },
    errors: {
      server: {
        title: "सफ़ाई में एरर",
        description: "URL कैश साफ़ करते समय एरर आया",
      },
    },
    name: "URL कैश की सफ़ाई",
    description: "पुरानी URL फ़ेच कैश फ़ाइलों की साप्ताहिक सफ़ाई",
  },
};
