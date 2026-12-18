import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "AI",
  tags: {
    uploads: "अपलोड",
  },
  start: {
    title: "बड़ा अपलोड शुरू करें",
    description:
      "ऐसी वीडियो या ऑडियो फ़ाइल अपलोड करता है जो एक मैसेज के लिए बहुत बड़ी है।",
    container: {
      title: "बड़ा अपलोड शुरू करें",
      description:
        "ऐसी वीडियो या ऑडियो फ़ाइल अपलोड करता है जो एक मैसेज के लिए बहुत बड़ी है।",
    },
    threadId: {
      label: "चैट ID",
      description: "वह चैट जिसके लिए फ़ाइल अपलोड हो रही है।",
    },
    rootFolderId: {
      label: "मुख्य फ़ोल्डर",
      description: "चैट का फ़ोल्डर। इनकॉग्निटो अपलोड इसी ब्राउज़र के होते हैं।",
    },
    filename: {
      label: "फ़ाइल का नाम",
      description: "चुनी गई फ़ाइल का नाम।",
    },
    mimeType: {
      label: "फ़ाइल टाइप",
      description: "फ़ाइल का MIME टाइप।",
      validation: "बड़ा अपलोड सिर्फ़ वीडियो और ऑडियो फ़ाइलों के लिए है।",
    },
    size: {
      label: "साइज़ (बाइट)",
      description: "फ़ाइल का सटीक साइज़।",
      validation: "फ़ाइल अपलोड लिमिट से बड़ी है।",
    },
    response: {
      uploadToken: "अपलोड टोकन",
      partSize: "हर हिस्से के बाइट",
      partCount: "हिस्सों की संख्या",
    },
    success: {
      title: "अपलोड शुरू हुआ",
      description: "अब हिस्से भेजे जाएंगे।",
    },
    errors: {
      validation: {
        title: "अपलोड सही नहीं है",
        description: "फ़ाइल जांचें और फिर से कोशिश करें।",
      },
      network: {
        title: "कनेक्शन टूट गया",
        description: "अपलोड बीच में रुक गया। फिर से कोशिश करें।",
      },
      unauthorized: {
        title: "साइन इन नहीं है",
        description: "साइन इन करें या पेज रीलोड करें, फिर कोशिश करें।",
      },
      forbidden: {
        title: "अनुमति नहीं",
        description: "यह अपलोड किसी और का है।",
      },
      notFound: {
        title: "अपलोड नहीं मिला",
        description: "अपलोड फिर से शुरू करें।",
      },
      server: {
        title: "अपलोड नहीं हुआ",
        description: "स्टोरेज ने फ़ाइल नहीं ली। फिर से कोशिश करें।",
      },
      unknown: {
        title: "अपलोड नहीं हुआ",
        description: "कुछ गड़बड़ हुई। फिर से कोशिश करें।",
      },
      unsavedChanges: {
        title: "बदलाव सेव नहीं हुए",
        description: "पहले अपलोड पूरा करें या रद्द करें।",
      },
      conflict: {
        title: "अपलोड टकराव",
        description: "यह अपलोड पहले ही पूरा हो चुका है। नया शुरू करें।",
      },
    },
  },
  part: {
    title: "हिस्सा अपलोड करें",
    description: "बड़े अपलोड का एक हिस्सा सेव करता है।",
    container: {
      title: "हिस्सा अपलोड करें",
      description: "बड़े अपलोड का एक हिस्सा सेव करता है।",
    },
    uploadToken: {
      label: "अपलोड टोकन",
      description: "शुरुआती स्टेप से मिला साइन किया हुआ टोकन।",
    },
    partNumber: {
      label: "हिस्से का नंबर",
      description: "इस हिस्से की जगह, 1 से शुरू।",
    },
    chunk: {
      label: "हिस्से का डेटा",
      description: "इस हिस्से के बाइट।",
      validation: "हिस्सा खाली है या तय साइज़ से बड़ा है।",
    },
    response: {
      etag: "हिस्से का चेकसम",
    },
    success: {
      title: "हिस्सा सेव हुआ",
      description: "हिस्सा सेव हो गया।",
    },
    errors: {
      validation: {
        title: "अपलोड सही नहीं है",
        description: "फ़ाइल जांचें और फिर से कोशिश करें।",
      },
      network: {
        title: "कनेक्शन टूट गया",
        description: "अपलोड बीच में रुक गया। फिर से कोशिश करें।",
      },
      unauthorized: {
        title: "साइन इन नहीं है",
        description: "साइन इन करें या पेज रीलोड करें, फिर कोशिश करें।",
      },
      forbidden: {
        title: "अनुमति नहीं",
        description: "यह अपलोड किसी और का है।",
      },
      notFound: {
        title: "अपलोड नहीं मिला",
        description: "अपलोड फिर से शुरू करें।",
      },
      server: {
        title: "अपलोड नहीं हुआ",
        description: "स्टोरेज ने फ़ाइल नहीं ली। फिर से कोशिश करें।",
      },
      unknown: {
        title: "अपलोड नहीं हुआ",
        description: "कुछ गड़बड़ हुई। फिर से कोशिश करें।",
      },
      unsavedChanges: {
        title: "बदलाव सेव नहीं हुए",
        description: "पहले अपलोड पूरा करें या रद्द करें।",
      },
      conflict: {
        title: "अपलोड टकराव",
        description: "यह अपलोड पहले ही पूरा हो चुका है। नया शुरू करें।",
      },
    },
  },
  complete: {
    title: "बड़ा अपलोड पूरा करें",
    description: "सारे हिस्सों को एक सेव की गई फ़ाइल में जोड़ता है।",
    container: {
      title: "बड़ा अपलोड पूरा करें",
      description: "सारे हिस्सों को एक सेव की गई फ़ाइल में जोड़ता है।",
    },
    uploadToken: {
      label: "अपलोड टोकन",
      description: "शुरुआती स्टेप से मिला साइन किया हुआ टोकन।",
    },
    parts: {
      label: "हिस्से",
      description: "हर हिस्से का नंबर और उसका चेकसम।",
    },
    response: {
      fileUrl: "फ़ाइल लिंक",
      fileId: "फ़ाइल ID",
      filename: "फ़ाइल का नाम",
      mimeType: "फ़ाइल टाइप",
      size: "साइज़ (बाइट)",
    },
    success: {
      title: "अपलोड पूरा हुआ",
      description: "फ़ाइल अटैच करने के लिए तैयार है।",
    },
    errors: {
      validation: {
        title: "अपलोड सही नहीं है",
        description: "फ़ाइल जांचें और फिर से कोशिश करें।",
      },
      network: {
        title: "कनेक्शन टूट गया",
        description: "अपलोड बीच में रुक गया। फिर से कोशिश करें।",
      },
      unauthorized: {
        title: "साइन इन नहीं है",
        description: "साइन इन करें या पेज रीलोड करें, फिर कोशिश करें।",
      },
      forbidden: {
        title: "अनुमति नहीं",
        description: "यह अपलोड किसी और का है।",
      },
      notFound: {
        title: "अपलोड नहीं मिला",
        description: "अपलोड फिर से शुरू करें।",
      },
      server: {
        title: "अपलोड नहीं हुआ",
        description: "स्टोरेज ने फ़ाइल नहीं ली। फिर से कोशिश करें।",
      },
      unknown: {
        title: "अपलोड नहीं हुआ",
        description: "कुछ गड़बड़ हुई। फिर से कोशिश करें।",
      },
      unsavedChanges: {
        title: "बदलाव सेव नहीं हुए",
        description: "पहले अपलोड पूरा करें या रद्द करें।",
      },
      conflict: {
        title: "अपलोड टकराव",
        description: "यह अपलोड पहले ही पूरा हो चुका है। नया शुरू करें।",
      },
    },
  },
  errors: {
    fileTypeNotAllowed: "{{fileType}} टाइप की फ़ाइल अटैच नहीं हो सकती।",
    storageFailed: "स्टोरेज ने फ़ाइल नहीं ली। फिर से कोशिश करें।",
    partMismatch: "फ़ाइल का एक हिस्सा गलत साइज़ में पहुंचा। फ़ाइल फिर से भेजें।",
    partsIncomplete: "फ़ाइल के सारे हिस्से नहीं पहुंचे। फ़ाइल फिर से भेजें।",
    sessionExpired: "यह अपलोड एक्सपायर हो गया। फ़ाइल फिर से भेजें।",
    sessionInvalid: "यह अपलोड मान्य नहीं है। फ़ाइल फिर से भेजें।",
    uploadInterrupted: "फ़ाइल अपलोड पूरा नहीं हुआ। अपना कनेक्शन जांचें और फिर से भेजें।",
  },
};
