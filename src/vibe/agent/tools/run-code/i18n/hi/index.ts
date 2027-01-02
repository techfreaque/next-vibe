import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Python चलाएँ",
    titleShort: "Python",
    description:
      "अपने डेटा से स्प्रेडशीट, दस्तावेज़, PDF या चार्ट बनाएँ और Python से उसे छाँटें या साफ़ करें।",
    aiDescription:
      'यूज़र की Cortex फ़ाइलों पर एक सैंडबॉक्स में Python 3 चलाता है। इससे फ़ाइलें बनाएँ या बदलें (Excel .xlsx, Word .docx, PDF, CSV, JSON, PNG में चार्ट) और डेटा को साफ़ करें, फ़िल्टर करें, जोड़ें, सॉर्ट करें या उसका सार निकालें। सीधे import के लिए तैयार: pandas, numpy, scipy, openpyxl, xlsxwriter, python-docx (import docx), pypdf, matplotlib, lxml, pillow, cryptography, pycryptodome (import Crypto), reportlab (PDF)। शेल, सबप्रोसेस और थ्रेड नहीं चलते। ffmpeg नहीं है: ऑडियो और वीडियो यहाँ प्रोसेस नहीं होते। सिस्टम फ़ॉन्ट नहीं हैं: Pillow में ImageFont.load_default(size=24) इस्तेमाल करें, और reportlab में पोलिश, स्लोवाक, ग्रीक या सिरिलिक अक्षरों के लिए matplotlib.get_data_path()/fonts/ttf/DejaVuSans.ttf रजिस्टर करें। नेटवर्क नहीं और pip नहीं: पहले fetch-url (saveTo) से डेटा डाउनलोड करें, फिर उसे यहाँ पढ़ें। फ़ाइलें: Cortex अपने सामान्य पाथ पर मिलता है। /documents और /memories के नीचे हर टेक्स्ट फ़ाइल मौजूद है। सेव की गई फ़ाइलें (xlsx, pdf...) और /uploads/... व /gens/... पाथ तब लोड होते हैं जब आपका कोड उन्हें string literal के रूप में लिखता है या आप उन्हें files में देते हैं (फ़ोल्डर देने पर उसकी सारी फ़ाइलें आती हैं)। नतीजे /documents/ के नीचे सेव करें (जैसे /documents/exports/report.xlsx): वहाँ नई या बदली हुई फ़ाइलें Cortex में सेव होती हैं और डाउनलोड लिंक के साथ लौटती हैं। कहीं और लिखा गया सब कुछ (वर्किंग डायरेक्टरी /work, /tmp) हटा दिया जाता है। नया फ़ोल्डर पहले बनाएं: os.makedirs("/documents/exports", exist_ok=True). सार्वजनिक और इनकॉग्निटो चैट में, और मेमोरी बंद होने पर, Cortex बंद रहता है: अपनी फ़ाइलों के URL files में दें (वे /inputs/ के नीचे दिखते हैं) और नतीजे /outputs/ में लिखें। हर कॉल नए interpreter में चलती है (कॉल के बीच कोई स्टेट नहीं रहती)। कॉल एक के बाद एक चलती हैं, एक साथ भेजी गई कॉल भी: जिन चरणों के लिए पिछला नतीजा देखना ज़रूरी नहीं, उन्हें एक ही स्क्रिप्ट में रखें। हर रन की सीमा: 120 CPU सेकंड, 1.5 GB मेमोरी, 5 मिनट, 50 आउटपुट फ़ाइलें, हर एक अधिकतम 50 MB। इंतज़ार और sleep भी 5 मिनट में गिने जाते हैं। रोका गया रन कोई फ़ाइल सेव नहीं करता और सिर्फ़ अपने प्रिंट किए आउटपुट का आख़िरी हिस्सा लौटाता है: जो काम किसी सीमा से आगे जा सकता है, उसे कई कॉल में बाँटें, और हर कॉल अपना बीच का नतीजा /documents/ में सेव करे। stdout और stderr वापस आते हैं (लंबा आउटपुट बीच से काटा जाता है; किसी फ़ाइल का टेक्स्ट पढ़ने के लिए cortex-read का इस्तेमाल करें, वह उसे पेज-दर-पेज देता है), Python error traceback के साथ error में लौटता है। डाउनलोड लिंक: हर लिंक हमेशा markdown लिंक [फ़ाइल नाम](url) के रूप में दिखाओ, कभी backticks या कोड ब्लॉक में नहीं। लिंक उपयोगकर्ता के साइन-इन ब्राउज़र (cookie लॉगिन) में क्लिक करने या नए टैब में खोलने पर काम करता है; यह fetch टूल या दूसरे सत्रों के लिए नहीं है।',
    dynamicTitle: "Python: {{path}}",
    status: {
      loading: "चल रहा है...",
      done: "हो गया",
    },
    tags: {
      code: "कोड",
      files: "फ़ाइलें",
    },
    fields: {
      code: {
        label: "Python कोड",
        description:
          "Python 3 सोर्स। Cortex फ़ाइलों को उनके पाथ पर पढ़ें और लिखें, नतीजे /documents/ के नीचे सेव करें। अगर किसी टूल से टास्क ID मिले, तो नतीजे के लिए await-task का इस्तेमाल करें। Python कोड में sleep और बार-बार स्टेटस जाँचने वाले लूप से बचें।",
        placeholder:
          'import pandas as pd\ndf = pd.read_csv("/documents/data.csv")\ndf.to_excel("/documents/data.xlsx", index=False)',
      },
      files: {
        label: "और फ़ाइलें",
        description:
          "लोड करने के लिए Cortex पाथ (फ़ाइलें या फ़ोल्डर) या अपनी फ़ाइलों के URL। कोड में लिखे पाथ इसके बिना भी लोड होते हैं।",
        placeholder: "/uploads/documents/.../sales-xlsx.md",
      },
    },
    submitButton: {
      label: "चलाएँ",
      loadingText: "चल रहा है...",
    },
    response: {
      ok: { text: "बिना error के पूरा हुआ" },
      stdout: { content: "आउटपुट" },
      stderr: { content: "Errors और चेतावनियाँ" },
      error: { content: "Python error" },
      outputFiles: {
        path: { content: "फ़ाइल" },
        size: { text: "साइज़" },
        mimeType: { content: "टाइप" },
        created: { text: "नई" },
        downloadUrl: { content: "डाउनलोड" },
      },
      notes: { content: "नोट्स" },
      cpuSeconds: { text: "CPU सेकंड" },
      wallMs: { text: "समय (ms)" },
      queuePosition: { text: "कतार में स्थान" },
    },
    notes: {
      loaded: "{{path}} लोड हुई",
      loadedAs: "{{source}} को {{path}} के रूप में लोड किया",
      inputNotFound:
        "{{source}} नहीं मिली या आपकी नहीं है। cortex-list से पाथ जाँचें।",
      existsNotLoaded:
        "{{path}} मौजूद है, पर लोड नहीं हुई। इसे files में लिखें और कोड फिर से चलाएँ।",
      moreFilesNotLoaded:
        "आपके कोड के काम की {{count}} और फ़ाइलें लोड नहीं हुईं: एक बार में अधिकतम {{limit}} फ़ाइलें लोड होती हैं। ज़रूरी फ़ाइलें files में लिखें।",
      inputNotAllowed: "{{source}} को Python में नहीं खोला जा सकता।",
      inputTooLarge:
        "{{source}} लोड नहीं हुई: एक रन में अधिकतम {{limit}} MB इनपुट आ सकता है। files में दी गई फ़ाइलें पहले लोड होती हैं, इसलिए सिर्फ़ ज़रूरी फ़ाइलों के साथ दोबारा चलाएँ, और तब भी ज़्यादा हो तो काम को कई रन में बाँटें।",
      inputWithoutCortex:
        "{{source}} लोड नहीं हुई: इस चैट में Cortex नहीं है। इसकी जगह अपनी फ़ाइल का URL दें।",
      saveFailed: "{{path}} सेव नहीं हुई: {{reason}}",
      outputSkipped: "{{path}} सेव नहीं हुई (सीमा: {{limit}})।",
      discarded:
        "सेव नहीं हुआ (/documents और /memories के बाहर लिखा गया): {{paths}}। जो फ़ाइलें रखनी हैं, उन्हें /documents/ के नीचे लिखें।",
      discardedWithoutCortex:
        "सेव नहीं हुआ (/outputs के बाहर लिखा गया): {{paths}}। जो फ़ाइलें रखनी हैं, उन्हें /outputs/ के नीचे लिखें।",
      gap: {
        process:
          "सैंडबॉक्स दूसरे प्रोग्राम शुरू नहीं कर सकता, दोबारा चलाने पर भी नहीं। यह काम Python में करें।",
        mediaProcess:
          "सैंडबॉक्स में ffmpeg नहीं है और वह दूसरे प्रोग्राम शुरू नहीं कर सकता, दोबारा चलाने पर भी नहीं। ऑडियो या वीडियो के लिए मीडिया टूल इस्तेमाल करें: {{tools}}।",
        thread:
          "सैंडबॉक्स थ्रेड शुरू नहीं कर सकता, दोबारा चलाने पर भी नहीं। काम एक-एक चरण में चलाएँ।",
        font: "सैंडबॉक्स में सिस्टम फ़ॉन्ट नहीं हैं। Pillow में ImageFont.load_default(size=24) इस्तेमाल करें।",
        module:
          "यह मॉड्यूल सैंडबॉक्स में नहीं है और pip यहाँ काम नहीं करता। टूल के विवरण में दिया कोई पैकेज लें या अपना कोड सीधे स्क्रिप्ट में लिखें।",
        pdfModule:
          "PDF फ़ाइलों के लिए सैंडबॉक्स में सिर्फ़ pypdf और reportlab हैं, और pip यहाँ काम नहीं करता। PDF पढ़ने, बाँटने या जोड़ने के लिए pypdf लें और नई PDF reportlab से बनाएँ। सैंडबॉक्स PDF के पन्नों को तस्वीरों में नहीं बदल सकता।",
        network:
          "सैंडबॉक्स में नेटवर्क नहीं है, दोबारा चलाने पर भी नहीं होगा। वेब का डेटा पहले fetch-url और saveTo से डाउनलोड करें, फिर सहेजी गई फ़ाइल यहाँ पढ़ें।",
        networkWithoutCortex:
          "सैंडबॉक्स में नेटवर्क नहीं है, दोबारा चलाने पर भी नहीं होगा। वेब का डेटा पहले fetch-url और saveTo से डाउनलोड करें, मिला हुआ लिंक files में दें और फ़ाइल /inputs/ में पढ़ें।",
        networkAddress: "इस पते के लिए fetch-url इस्तेमाल करें: {{address}}",
      },
    },
    widget: {
      code: "कोड",
      output: "आउटपुट",
      noOutput: "कोई आउटपुट नहीं",
      files: "फ़ाइलें",
      download: "डाउनलोड करें",
      failed: "Python error",
      stats: "{{cpu}} CPU s, {{ms}} ms",
      queued: "कतार में: स्थान {{position}}। सैंडबॉक्स खाली होते ही यह शुरू होगा।",
    },
    errors: {
      validation: {
        title: "इनपुट जाँचें",
        description: "Python कोड दें (अधिकतम 100,000 अक्षर)",
      },
      network: {
        title: "ऑफ़लाइन",
        description: "सर्वर तक नहीं पहुँच पा रहे",
      },
      unauthorized: {
        title: "लॉग इन नहीं हैं",
        description: "अपनी फ़ाइलों पर कोड चलाने के लिए फ़्री अकाउंट बनाएँ",
      },
      forbidden: {
        title: "अनुमति नहीं",
        description: "आप यहाँ कोड नहीं चला सकते",
      },
      notFound: {
        title: "नहीं मिला",
        description: "आपकी बताई एक फ़ाइल मौजूद नहीं है",
      },
      server: {
        title: "सर्वर error",
        description: "सैंडबॉक्स फ़ेल हो गया। फिर से कोशिश करें।",
      },
      unknown: { title: "Error", description: "कुछ गड़बड़ हो गई" },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "पहले सेव करें या बदलाव हटाएँ",
      },
      conflict: {
        title: "टकराव",
        description: "कोड चलते समय एक फ़ाइल बदल गई",
      },
      inputsFailed: "आपकी फ़ाइलें लोड नहीं हो सकीं। फिर से कोशिश करें।",
      printedBeforeStop: "रुकने से पहले स्क्रिप्ट के आउटपुट का आख़िरी हिस्सा:\n{{output}}",
      nothingPrinted:
        "रुकने से पहले स्क्रिप्ट ने कुछ भी प्रिंट नहीं किया। लंबे loops में print से प्रगति दिखाएँ: अगली बार रुकने पर पता चलेगा कि वह कहाँ तक पहुँची।",
      limitsLine:
        "हर रन की सीमा: {{cpuSeconds}} CPU सेकंड, {{memoryMb}} MB मेमोरी, कुल {{wallSeconds}} सेकंड (इंतज़ार और sleep भी गिने जाते हैं), कोई नेटवर्क नहीं। हर कॉल नया interpreter शुरू करती है: लंबे काम को कई कॉल में बाँटें, जो अपना बीच का नतीजा /documents/ में सेव करें और पिछला नतीजा पढ़ें।",
      cpuLimit:
        "रोका गया: इस रन ने {{used}} CPU सेकंड इस्तेमाल किए, एक रन में {{seconds}} की सीमा है। यहाँ Python WebAssembly में चलता है, सामान्य मशीन से लगभग आधी गति पर। bytes या rows पर चलने वाले Python loops की जगह numpy या pandas के array operations इस्तेमाल करें, या एक रन में कम डेटा प्रोसेस करें। {{limits}}",
      memoryLimit:
        "रोका गया: इस रन ने {{used}} MB मेमोरी इस्तेमाल की, एक रन में {{megabytes}} MB की सीमा है। सिर्फ़ ज़रूरी कॉलम पढ़ें या डेटा को हिस्सों में बाँटें। {{limits}}",
      wallLimit:
        "{{seconds}} सेकंड के बाद रोका गया। कोड इंतज़ार करता रहा या बहुत देर तक चला। {{limits}}",
      outputLimit:
        "रन ने इतना आउटपुट बनाया जितना सैंडबॉक्स लौटा नहीं सकता। कम या छोटी फ़ाइलें लिखें।",
      crashed:
        "Python सैंडबॉक्स अचानक रुक गया। फिर से चलाएँ; दोबारा हो तो कोड को आसान बनाएँ।",
      cancelled: "रुका: कॉल करने वाले ने रन रद्द कर दिया।",
      unavailable:
        "इस सर्वर पर Python सैंडबॉक्स अभी उपलब्ध नहीं है। एक मिनट बाद फिर कोशिश करें।",
    },
    success: {
      title: "कोड चल गया",
      description: "आउटपुट और फ़ाइलें नीचे हैं",
    },
  },
};
