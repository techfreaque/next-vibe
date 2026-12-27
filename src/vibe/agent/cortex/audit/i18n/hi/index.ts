import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "सभी फ़ाइलें जाँचें",
    titleShort: "फ़ाइलें जाँचें",
    description: "किसी फ़ोल्डर या पूरे Cortex की हर फ़ाइल जाँचें। सर्वर फ़ाइलों के नाम देता है, हर फ़ाइल का नतीजा रखता है और गिनती करता है। पहले पूरी फ़ाइल पढ़ें, फिर नतीजा भेजें, जब तक कुछ बाकी न रहे।",
    tags: { cortex: "Cortex" },
    status: { loading: "जाँच हो रही है...", done: "जाँच हो गई" },
    fields: {
      path: { label: "फ़ोल्डर", description: "जिस फ़ोल्डर की जाँच होनी है। / में यादें, दस्तावेज़, स्किल, पसंदीदा और काम आते हैं।" },
      findings: { label: "नतीजे", description: "पूरी पढ़ी गई हर फ़ाइल के लिए एक प्रविष्टि: पथ और नतीजा।" },
      findingsFrom: { label: "इस नंबर से नतीजे", description: "सहेजे गए नतीजे इस जगह से पढ़ें।" },
      restart: { label: "नए सिरे से शुरू करें", description: "पुराने नतीजे हटाकर हर फ़ाइल फिर से जाँचें।" },
    },
    state: { complete: "सभी {{total}} फ़ाइलों की जाँच हो गई।", open: "{{total}} में से {{done}} फ़ाइलों की जाँच हुई। बाकी: {{open}}।" },
    rejected: { partly: "केवल कुछ हिस्सा पढ़ा गया। पहले बाकी पढ़ें।", changed: "पढ़ने के बाद फ़ाइल बदल गई। फिर से पढ़ें।", unread: "इस चैट में अभी नहीं पढ़ी गई।", missing: "इस फ़ोल्डर में ऐसी फ़ाइल नहीं है।" },
    response: {
      filesDone: { content: "जाँची गई" },
      filesTotal: { content: "फ़ाइलें" },
      complete: { text: "सब जाँचा गया" },
      note: { content: "स्थिति" },
      file: { content: "फ़ाइल" },
      read: { text: "पढ़ी गई" },
      reason: { content: "कारण" },
      finding: { content: "नतीजा" },
    },
    errors: {
      onlyInChat: "फ़ाइलों की जाँच केवल चैट में हो सकती है।",
      notCounted: "यह फ़ोल्डर गिना नहीं जाता। /, /memories, /documents, /skills, /favorites या /tasks चुनें।",
      validation: { title: "अमान्य अनुरोध", description: "फ़ोल्डर और नतीजे देखें" },
      network: { title: "कनेक्शन नहीं है", description: "नतीजे सहेजे नहीं गए। अपना कनेक्शन देखें।" },
      unauthorized: { title: "पहले साइन इन करें", description: "अपनी फ़ाइलें जाँचने के लिए साइन इन करें" },
      forbidden: { title: "अनुमति नहीं है", description: "आप ये फ़ाइलें नहीं जाँच सकते" },
      notFound: { title: "नहीं मिला", description: "ऐसा कोई फ़ोल्डर नहीं है" },
      server: { title: "सहेजा नहीं गया", description: "सर्वर नतीजे सहेज नहीं सका" },
      unknown: { title: "सहेजा नहीं गया", description: "कुछ अनपेक्षित हुआ" },
      unsavedChanges: { title: "बिना सहेजे बदलाव", description: "पहले अपने बदलाव सहेजें या हटाएँ" },
      conflict: { title: "टकराव", description: "फिर से कोशिश करें" },
    },
    success: { title: "सहेजा गया", description: "नतीजे इसी चैट के साथ रहते हैं" },
  },
};
