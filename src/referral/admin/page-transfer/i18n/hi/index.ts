import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "रेफ़रल",
  tags: {
    referral: "रेफ़रल",
    admin: "एडमिन",
  },
  post: {
    title: "किसी पेज के साइन-अप एक कोड से जोड़ें",
    titleShort: "साइन-अप जोड़ें",
    description:
      "पार्टनर के पेज से आए सभी लोगों को उसके कोड से जोड़ता है और उनके पिछले भुगतानों पर भी कमीशन देता है। जिनका रेफ़रर पहले से है, वे वहीं रहते हैं। डिफ़ॉल्ट रूप से ड्राई रन।",
    fields: {
      code: {
        label: "रेफ़रल कोड",
        description: "पार्टनर का अपना कोड, जो वह अपने अकाउंट में बनाता है।",
        placeholder: "PARTNER",
      },
      hosts: {
        label: "पेज के पते",
        description: "पार्टनर के पेजों के होस्ट नाम, कॉमा से अलग करके",
        placeholder: "my-ai-list.example.com",
      },
      from: {
        label: "पहली विज़िट इस दिन से",
        description: "सिर्फ़ वे लोग जो पहली बार इस दिन या इसके बाद आए",
      },
      to: {
        label: "पहली विज़िट इस दिन तक",
        description: "सिर्फ़ वे लोग जो पहली बार इस दिन या इससे पहले आए",
      },
      undoMovedAt: {
        label: "जोड़ना वापस लें",
        description: "जोड़ने के बाद दिखाया गया समय। तब पेज के पते खाली छोड़ें।",
        placeholder: "2026-12-31T12:00:00.000Z",
      },
      dryRun: {
        label: "ड्राई रन",
        description: "कुछ बदले बिना कुल आँकड़े दिखाएँ",
      },
    },
    response: {
      dryRunApplied: "ड्राई रन",
      undone: "वापस लिया गया",
      transferCode: "रेफ़रल कोड",
      ownerEmail: "कोड का मालिक",
      accounts: "इन पेजों से आए अकाउंट",
      alreadyReferred: "जिनका रेफ़रर पहले से है",
      ownAccounts: "पार्टनर के अपने अकाउंट",
      moved: "कोड के लिए अकाउंट",
      takenBack: "वापस लिए गए अकाउंट",
      payers: "भुगतान करने वाले ग्राहक",
      payments: "कमीशन वाले भुगतान",
      paymentsLeftOut: "छोड़े गए भुगतान",
      revenueUsdCents: "कुल भुगतान",
      commissionUsdCents: "कमीशन",
      keptConfirmed: "जुड़े रहेंगे, कमीशन पक्का हो चुका है",
      movedAt: "जोड़ने का समय",
    },
    widget: {
      hint: "जाँचें कि पेज उसी व्यक्ति के हैं जिसका कोड है। पहले ड्राई रन चलाएँ, फिर उसे बंद करके अकाउंट जोड़ें।",
      submit: "साइन-अप जोड़ें",
      preview: "ड्राई रन। कुछ नहीं बदला।",
      nothing: "जोड़ने के लिए कोई अकाउंट नहीं है। कुछ नहीं बदला।",
      done: "अकाउंट जोड़ दिए गए।",
      undone: "जोड़ना वापस लिया गया।",
      movedAt: "जोड़ने का समय: {{at}}",
    },
    note: "{{hosts}} से आए {{people}} अकाउंट रेफ़रल कोड {{code}} से जोड़े गए। कमीशन वाले भुगतान: {{payments}}। समय: {{at}}।",
    noteUndo:
      "रेफ़रल कोड {{code}} से {{at}} पर जोड़े गए अकाउंट वापस लिए गए: {{people}}। हटाए गए कमीशन: {{payments}}।",
  },
  errors: {
    validation: {
      title: "इनपुट गलत है",
      description: "कोड, पेज के पते और तारीखें जाँचें",
    },
    unauthorized: {
      title: "साइन इन नहीं है",
      description: "साइन-अप जोड़ने के लिए एडमिन के रूप में साइन इन करें",
    },
    forbidden: {
      title: "सिर्फ़ एडमिन",
      description: "सिर्फ़ एडमिन साइन-अप को कोड से जोड़ सकते हैं",
    },
    notFound: {
      title: "नहीं मिला",
      description: "यह कोड या जोड़ना मौजूद नहीं है",
    },
    conflict: {
      title: "टकराव",
      description: "इस बीच किसी को रेफ़रर मिल गया। कुछ नहीं बदला। दोबारा चलाएँ।",
    },
    server: {
      title: "सर्वर एरर",
      description: "साइन-अप नहीं जोड़े जा सके। कुछ नहीं बदला।",
    },
    network: {
      title: "नेटवर्क एरर",
      description: "रिक्वेस्ट सर्वर तक नहीं पहुँची",
    },
    unknown: {
      title: "अनजान एरर",
      description: "कुछ अप्रत्याशित फ़ेल हुआ",
    },
    unsavedChanges: {
      title: "बिना सेव किए बदलाव",
      description: "पहले अपने बदलाव सेव करें या छोड़ दें",
    },
    codeNotFound: "रेफ़रल कोड {{code}} मौजूद नहीं है",
    hostsOrUndo:
      "या तो पेज के पते दें या वह समय जिस पर जोड़ा गया था और जिसे वापस लेना है",
    transferNotFound: "कोड {{code}} पर इस समय कुछ नहीं जोड़ा गया था",
  },
  success: {
    title: "हो गया",
    description: "पूरा हुआ",
  },
};
