import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "पिछले भुगतानों का जोखिम",
    titleShort: "भुगतान जोखिम",
    description: "मौजूदा नियमों से Whop के पिछले कार्ड भुगतानों का जोखिम जाँचें।",
    tag: "भुगतान",
    submit: "एक समूह जाँचें",
    fields: {
      limit: {
        label: "समूह का आकार",
        description: "एक बार में जाँचे जाने वाले भुगतानों की अधिकतम संख्या",
      },
    },
    response: {
      rulesVersion: "नियमों का संस्करण",
      scored: "इस बार जाँचे गए",
      remaining: "बाकी",
      low: "कम जोखिम",
      highUnclear: "पहचान की समीक्षा",
      clear: "स्पष्ट जोखिम",
    },
    errors: {
      unauthorized: {
        title: "साइन इन करना ज़रूरी है",
        description: "व्यवस्थापक के रूप में साइन इन करें।",
      },
      forbidden: {
        title: "पहुँच नहीं है",
        description: "इसके लिए व्यवस्थापक की अनुमति चाहिए।",
      },
      server: {
        title: "जोखिम की जाँच विफल",
        description: "भुगतानों के जोखिम की जाँच पूरी नहीं हो सकी।",
      },
      unknown: {
        title: "अनपेक्षित त्रुटि",
        description: "समूह को फिर से जाँचें।",
      },
      validation: {
        title: "अमान्य जानकारी",
        description: "समूह का आकार जाँचें।",
      },
    },
    success: {
      title: "समूह की जाँच पूरी हुई",
      description: "पिछले भुगतानों के जोखिम की समीक्षा की जा सकती है।",
    },
  },
  task: {
    name: "पिछले भुगतानों का जोखिम",
    description: "मौजूदा नियमों से Whop के पिछले कार्ड भुगतानों का जोखिम जाँचें।",
  },
};
