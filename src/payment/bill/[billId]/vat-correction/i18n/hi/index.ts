import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "सुधारा हुआ इनवॉइस आ गया",
  description: "सप्लायर का सुधारा हुआ इनवॉइस दर्ज करें। तब VAT सही महीने में लौटेगा।",
  billId: "बिल",
  documentNumber: "सुधारे हुए इनवॉइस का नंबर",
  documentNumberPlaceholder: "जैसा दस्तावेज़ पर है",
  receivedOn: "मिलने की तारीख",
  amount: "लौटाया जाने वाला VAT",
  bookedOn: "दर्ज होने की तारीख",
  submit: "सुधार दर्ज करें",
  back: "वापस",
  openBill: "बिल खोलें",
  success: {
    title: "VAT सुधार दर्ज हो गया",
    description: "यह उसी महीने के VAT रिटर्न में गिना जाता है जिसमें यह दर्ज हुआ।",
  },
  waiting: {
    title: "सुधारा हुआ इनवॉइस अभी नहीं आया",
    text: "सप्लायर की छूट से आपका घटाया हुआ VAT कम होता है। {{amount}} उस महीने में लौटेगा जिसमें उसका सुधारा हुआ इनवॉइस आएगा। न आने पर यह {{date}} को दर्ज होगा।",
  },
  booked: {
    withDocument:
      "{{date}} को {{amount}} VAT लौटाया गया, सुधारा हुआ इनवॉइस {{number}}।",
    withoutDocument:
      "{{date}} को {{amount}} VAT लौटाया गया। तब तक सुधारा हुआ इनवॉइस नहीं आया था।",
  },
  nothingWaiting: "इस बिल पर कोई VAT सुधार बाकी नहीं है।",
  invalidDay: "{{date}} के भुगतान से आज तक का कोई दिन चुनें।",
  closedPeriod:
    "यह VAT {{date}} का है, लेकिन वह अवधि बंद है। उसे फिर खोलें और सुधार दोबारा दर्ज करें।",
  overdue: {
    title: "समय पार कर चुके VAT सुधार दर्ज करें",
    description:
      "उन छूटों और बट्टे खातों का VAT दर्ज करता है जिनका सुधारा हुआ इनवॉइस समय पर नहीं आया।",
    booked: "दर्ज हुए सुधार",
    blocked: "बंद अवधि के कारण रुके",
  },
  errors: {
    unauthorized: {
      title: "अनधिकृत",
      description: "साइन इन ज़रूरी है",
    },
    validation: {
      title: "सत्यापन त्रुटि",
      description: "नंबर और दस्तावेज़ मिलने का दिन भरें",
    },
    server: {
      title: "सर्वर त्रुटि",
      description: "सर्वर में आंतरिक त्रुटि हुई",
    },
    unknown: {
      title: "अज्ञात त्रुटि",
      description: "एक अज्ञात त्रुटि हुई",
    },
    network: {
      title: "नेटवर्क त्रुटि",
      description: "नेटवर्क त्रुटि हुई",
    },
    forbidden: {
      title: "पहुंच नहीं",
      description: "VAT सुधार के लिए अकाउंटेंट की भूमिका चाहिए",
    },
    notFound: {
      title: "नहीं मिला",
      description: "बिल नहीं मिला",
    },
    conflict: {
      title: "टकराव",
      description: "इस बिल पर कोई VAT सुधार बाकी नहीं है",
    },
    unsavedChanges: {
      title: "बदलाव सेव नहीं हुए",
      description: "कुछ बदलाव सेव नहीं हुए",
    },
  },
  tags: {
    payment: "भुगतान",
    bill: "सप्लायर बिल",
  },
};
