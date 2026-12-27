import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "सभी फ़ाइलें जाँचें",
    titleShort: "फ़ाइलें जाँचें",
    description:
      "किसी फ़ोल्डर या पूरे Cortex की हर फ़ाइल जाँचें। सर्वर फ़ाइलों का पाठ हिस्सों में देता है, हर फ़ाइल का नतीजा रखता है और गिनती करता है। नतीजे वापस भेजें, फिर अगला हिस्सा मिलेगा, जब तक कुछ बाकी न रहे।",
    tags: { cortex: "Cortex" },
    status: { loading: "जाँच हो रही है...", done: "जाँच हो गई" },
    fields: {
      path: {
        label: "फ़ोल्डर",
        description:
          "जिस फ़ोल्डर की जाँच होनी है। / में यादें, दस्तावेज़, स्किल, पसंदीदा और काम आते हैं। अधूरी जाँच आगे बढ़ाने के लिए खाली छोड़ें।",
      },
      findings: {
        label: "नतीजे",
        description:
          'जाँची गई हर फ़ाइल के लिए एक प्रविष्टि। status: कुछ मिला हो तो "finding" और उसका पाठ, बताने लायक कुछ न हो तो "clean"।',
      },
      findingsFrom: {
        label: "इस नंबर से नतीजे",
        description: "सहेजे गए नतीजे इस जगह से पढ़ें।",
      },
      restart: {
        label: "नए सिरे से शुरू करें",
        description: "पुराने नतीजे हटाकर हर फ़ाइल फिर से जाँचें।",
      },
    },
    state: {
      complete: "सभी {{total}} फ़ाइलों की जाँच हो गई।",
      open: "{{total}} में से {{done}} फ़ाइलों की जाँच हुई। बाकी: {{open}}।",
    },
    view: {
      complete: "सभी {{total}} फ़ाइलों की जाँच हो गई",
      open: "{{total}} में से {{done}} फ़ाइलों की जाँच हुई",
      findings: "क्या मिला",
      findingsOfStep: "इस चरण में मिला",
      noFindings: "कुछ नहीं मिला।",
      notChecked: "जाँच बाकी",
      more: "और {{count}}",
    },
    rejected: {
      empty:
        '"finding" के साथ पाठ ज़रूरी है। बताने लायक कुछ न हो तो status "clean" भेजें।',
      partly: "केवल कुछ हिस्सा पढ़ा गया। पहले बाकी पढ़ें।",
      changed: "पढ़ने के बाद फ़ाइल बदल गई। फिर से पढ़ें।",
      unread: "इस चैट में अभी नहीं पढ़ी गई।",
      missing: "इस फ़ोल्डर में ऐसी फ़ाइल नहीं है।",
      unreadable: "फ़ाइल पढ़ी नहीं जा सकी।",
    },
    next: {
      check:
        'नीचे की फ़ाइलें जाँचें, फिर {{call}} चलाएँ: हर फ़ाइल की एक प्रविष्टि, कुछ मिला हो तो status "finding" और आपका पाठ, बताने लायक कुछ न हो तो status "clean"। जवाब में अगली फ़ाइलें मिलेंगी। जिस फ़ाइल में page.next है, वह अगली कॉल में आगे बढ़ती है; पूरी मिलने पर ही उसका नतीजा भेजें।',
      owed: 'इन फ़ाइलों का पाठ आपके पास पहले से है। बस यह बाकी है: {{call}}, हर फ़ाइल की एक प्रविष्टि, कुछ मिला हो तो status "finding" और आपका पाठ, बताने लायक कुछ न हो तो status "clean"। कोई पाठ अब सामने न हो तो {{read}} से फिर पढ़ें।',
      complete:
        "सभी फ़ाइलों की जाँच हो गई। अब यूज़र को जवाब दें: क्या मिला और उसका क्या मतलब है। यूज़र चैट में यह जाँच खोलकर हर नतीजा देख सकता है।",
      unreadable:
        "बाकी फ़ाइलें पढ़ी नहीं जा सकतीं। यूज़र को बताएँ कि कौन-सी हैं, और जो है उसी से जवाब दें।",
    },
    response: {
      filesDone: { content: "जाँची गई" },
      filesTotal: { content: "फ़ाइलें" },
      complete: { text: "सब जाँचा गया" },
      note: { content: "स्थिति" },
      next: { content: "अगला कदम" },
      content: { content: "पाठ" },
      file: { content: "फ़ाइल" },
      read: { text: "पढ़ी गई" },
      reason: { content: "कारण" },
      finding: { content: "नतीजा" },
    },
    errors: {
      onlyInChat: "फ़ाइलों की जाँच केवल चैट में हो सकती है।",
      notCounted:
        "यह फ़ोल्डर गिना नहीं जाता। /, /memories, /documents, /skills, /favorites या /tasks चुनें।",
      validation: { title: "अमान्य अनुरोध", description: "फ़ोल्डर और नतीजे देखें" },
      network: {
        title: "कनेक्शन नहीं है",
        description: "नतीजे सहेजे नहीं गए। अपना कनेक्शन देखें।",
      },
      unauthorized: {
        title: "पहले साइन इन करें",
        description: "अपनी फ़ाइलें जाँचने के लिए साइन इन करें",
      },
      forbidden: { title: "अनुमति नहीं है", description: "आप ये फ़ाइलें नहीं जाँच सकते" },
      notFound: { title: "नहीं मिला", description: "ऐसा कोई फ़ोल्डर नहीं है" },
      server: { title: "सहेजा नहीं गया", description: "सर्वर नतीजे सहेज नहीं सका" },
      unknown: { title: "सहेजा नहीं गया", description: "कुछ अनपेक्षित हुआ" },
      unsavedChanges: {
        title: "बिना सहेजे बदलाव",
        description: "पहले अपने बदलाव सहेजें या हटाएँ",
      },
      conflict: { title: "टकराव", description: "फिर से कोशिश करें" },
    },
    success: { title: "सहेजा गया", description: "नतीजे इसी चैट के साथ रहते हैं" },
  },
};
