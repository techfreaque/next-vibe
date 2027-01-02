import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "फ़ाइल पढ़ें",
    titleShort: "फ़ाइल पढ़ें",
    description: "अपनी कोई भी फ़ाइल खोलें: नोट्स, चैट, मेमोरी, स्किल या टास्क।",
    aiDescription:
      "कोई भी फ़ाइल खोलें: आपके नोट्स, थ्रेड, मेमोरी, स्किल या टास्क। डाउनलोड लिंक: हर लिंक हमेशा markdown लिंक [फ़ाइल नाम](url) के रूप में दिखाओ, कभी backticks या कोड ब्लॉक में नहीं। लिंक उपयोगकर्ता के साइन-इन ब्राउज़र (cookie लॉगिन) में क्लिक करने या नए टैब में खोलने पर काम करता है; यह fetch टूल या दूसरे सत्रों के लिए नहीं है।",
    dynamicTitle: "{{path}} पढ़ा गया",
    status: {
      loading: "पढ़ रहे हैं...",
      done: "लोड हो गया",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "पाथ",
        description:
          "कौन-सी फ़ाइल। अपनी भाषा का रूट इस्तेमाल करें (जैसे DE के लिए /erinnerungen/, PL के लिए /wspomnienia/)। उदाहरण: /documents/notes/ideas.md। हमेशा रूट से किसी फ़ाइल का पूरा पाथ दें, फ़ोल्डर नहीं (फ़ोल्डर के लिए cortex-list इस्तेमाल करें) और सिर्फ़ फ़ाइल का नाम नहीं।",
      },
      startLine: {
        label: "शुरुआती लाइन",
        description: "इस लाइन से पढ़ना शुरू करें। पहली लाइन का नंबर 1 है।",
      },
      startByte: {
        label: "शुरुआती बाइट",
        description:
          "किसी पंक्ति के बीच से आगे पढ़ने के लिए पिछले पेज पर बताई गई शुरुआती बाइट का इस्तेमाल करें।",
      },
      maxLines: {
        label: "अधिकतम लाइनें",
        description:
          "पढ़ने के लिए अधिकतम पंक्तियाँ। छोटी फ़ाइल पूरी देखने के लिए खाली छोड़ें।",
      },
      endLine: {
        label: "आख़िरी लाइन",
        description:
          "इस लाइन तक पढ़ें, यह लाइन भी शामिल। maxLines की जगह इस्तेमाल करें।",
      },
      query: {
        label: "फ़ाइल में खोजें",
        description: "सिर्फ़ वे हिस्से दिखाता है जो इस टेक्स्ट या regex से मेल खाते हैं।",
      },
      download: {
        label: "डाउनलोड",
        description: "फ़ाइल दिखाने के बजाय सीधे फ़ाइल देता है",
      },
    },
    submitButton: {
      label: "पढ़ें",
      loadingText: "पढ़ रहे हैं...",
    },
    download: {
      label: "फ़ाइल डाउनलोड करें",
    },
    missingDownload: {
      title: "फ़ाइल नहीं मिली",
      description: "{{path}} पर कोई फ़ाइल नहीं है।",
      filesHeading: "{{folder}} में ये फ़ाइलें हैं:",
      noFiles: "{{folder}} में कोई फ़ाइल नहीं है।",
      openCortex: "Cortex खोलें",
    },
    emptyFile: "यह फ़ाइल खाली है।",
    query: {
      matched:
        'सिर्फ़ "{{query}}" से मेल खाने वाले हिस्से, सबसे सटीक पहले। पूरी फ़ाइल पढ़ने के लिए query हटाएँ।',
      noMatch: '"{{query}}" से कुछ मेल नहीं खाता। यह बिना खोज वाली फ़ाइल है।',
    },
    resolvedByName:
      "{{requested}} पर कोई फ़ाइल नहीं है। इस नाम की अकेली फ़ाइल {{path}} है, वही यहाँ दिख रही है। आगे से यही पूरा पाथ इस्तेमाल करें।",
    partial: {
      tooLarge:
        "फ़ाइल यहाँ दिख रहे हिस्से से बड़ी है: यह सिर्फ़ उसकी शुरुआत है। बाकी हिस्से किसी कमांड से पढ़ें, जैसे sed -n या tail।",
      notText:
        "यह फ़ाइल UTF-8 टेक्स्ट नहीं है: कुछ अक्षर गलत दिखते हैं। इसे यहाँ एडिट नहीं किया जा सकता।",
    },
    response: {
      coverage: { content: "इस बातचीत में पढ़ा गया" },
      path: { content: "पाथ" },
      content: { content: "कंटेंट" },
      size: { text: "साइज़" },
      truncated: { text: "छोटा किया गया" },
      page: { content: "पेज की सीमाएँ", next: "आगे पढ़ें" },
      totalLines: { text: "पंक्तियाँ" },
      readonly: { text: "सिर्फ़ पढ़ने लायक" },
      pinned: { text: "पिन किया गया" },
      pinFits: { text: "प्रॉम्प्ट में पूरा आता है" },
      nodeType: { text: "टाइप" },
      updatedAt: { content: "अपडेट हुआ" },
      lastChange: { content: "आखिरी बदलाव किसने किया" },
      link: { content: "नोट के लिए लिंक" },
      links: { content: "जुड़ी हुई फ़ाइलें" },
      usedIn: { content: "यहाँ इस्तेमाल हुई" },
      downloadUrl: { content: "डाउनलोड लिंक" },
      note: { content: "नोट" },
    },
    archive: {
      missingFile: "NOT-INCLUDED.txt",
      missing: "ये फ़ाइलें पढ़ी नहीं जा सकीं, इसलिए इस zip में नहीं हैं:",
    },
    errors: {
      endBeforeStart:
        "endLine {{endLine}}, startLine {{startLine}} से पहले है। startLine या उसके बाद की endLine भेजें, या maxLines इस्तेमाल करें।",
      isDirectory:
        "{{path}} एक फ़ोल्डर है। cortex-list से उसकी फ़ाइलें देखें, फिर उनमें से कोई एक पढ़ें।",
      pathEncoding:
        "cortex-list से फ़ाइल का पाथ कॉपी करें। स्पेस वैसे ही रखें और %20 जैसे URL कोड इस्तेमाल न करें।",
      isDirectoryNoList: "{{path}} एक फ़ोल्डर है। उसकी कोई फ़ाइल उसके पूरे पाथ से पढ़ें।",
      pathEncodingNoList:
        "फ़ाइल का पाथ ठीक वैसे ही इस्तेमाल करें जैसा लिखा है: स्पेस रखें और %20 जैसे URL कोड हटाएँ।",
      validation: { title: "गलत इनपुट", description: "पाथ जाँचें" },
      network: { title: "ऑफ़लाइन", description: "सर्वर तक नहीं पहुँच पा रहे" },
      unauthorized: { title: "लॉग इन नहीं हैं", description: "पहले लॉग इन करें" },
      forbidden: { title: "एक्सेस नहीं है", description: "आप इसे नहीं पढ़ सकते" },
      notFound: {
        title: "नहीं मिला",
        description: "इस पाथ पर कुछ नहीं है",
        noMatch:
          "{{path}} पर कोई फ़ाइल नहीं है और {{name}} नाम की कोई फ़ाइल भी नहीं है। वहाँ क्या है, यह देखने के लिए पाथ {{folder}} के साथ cortex-list चलाएँ, फिर सही पाथ पढ़ें।",
        noMatchNoList:
          "{{path}} पर कोई फ़ाइल नहीं है और {{name}} नाम की कोई फ़ाइल भी नहीं है। फ़ाइल का सटीक पाथ या उसकी कॉपी माँगें।",
        nearbyFiles:
          "{{path}} पर कोई फ़ाइल नहीं है। आस-पास मौजूद फ़ाइलें। अगर इनमें से कोई आपकी तलाश वाली फ़ाइल है, तो उसके सही पथ से उसे पढ़ें:\n{{files}}",
        candidates:
          "{{path}} पर कोई फ़ाइल नहीं है। {{name}} नाम की फ़ाइलें: {{candidates}}। जिस फ़ाइल की ज़रूरत है, उसका पूरा पाथ देकर दोबारा पढ़ें।",
      },
      server: { title: "सर्वर एरर", description: "कुछ टूट गया" },
      unknown: { title: "एरर", description: "कुछ गड़बड़ हो गई" },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "पहले सेव करें या छोड़ दें",
      },
      conflict: { title: "टकराव", description: "वर्शन मेल नहीं खाता" },
    },
    success: {
      title: "मिल गया",
      description: "फ़ाइल लोड हो गई",
    },
  },
};
