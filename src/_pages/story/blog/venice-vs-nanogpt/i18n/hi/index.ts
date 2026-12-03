import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Venice या NanoGPT: कीमत, प्राइवेसी और API (दिसंबर 2026)",
    description:
      "Venice अपना प्राइवेट चैट और API चलाता है। NanoGPT 600+ मॉडल देता है, इस्तेमाल पर भुगतान, बिना अकाउंट। प्लान, पेमेंट, प्राइवेसी और GLM 5.3 की कीमतों की तुलना।",
    category: "तुलना",
    imageAlt:
      "Venice या NanoGPT: इस्तेमाल के हिसाब से भुगतान वाले दो प्रोवाइडर आमने-सामने",
    keywords:
      "Venice vs NanoGPT, NanoGPT vs Venice, Venice AI या NanoGPT, NanoGPT ZDR, Venice API कीमत, NanoGPT PRO, GLM 5.3 Flash Uncensored NanoGPT, GLM 5.3 Flash Uncensored Venice, अनसेंसर्ड LLM API, pay as you go AI, {{appName}}",
  },
  hero: {
    backToBlog: "ब्लॉग पर वापस",
    category: "तुलना",
    readTime: "8 मिनट का पढ़ना",
    title: "Venice या NanoGPT: टोकन का पैसा किसे दें",
    subtitle:
      "प्लान, पेमेंट, प्राइवेसी और API, साथ में एक ही अनसेंसर्ड मॉडल की दोनों जगह कीमत। उनके अपने पेज और मॉडल API पर {{date}} को पढ़ा गया।",
  },
  intro: {
    lead: "Venice और NanoGPT दोनों बिना ज़रूरी सब्सक्रिप्शन के अनसेंसर्ड मॉडल बेचते हैं। Venice अपने API वाला प्राइवेट चैट ऐप है। NanoGPT एक मॉडल मार्केटप्लेस है, जिसमें एक ही बैलेंस के पीछे सैकड़ों मॉडल हैं।",
    p2: "दोनों GLM 5.3 Flash Uncensored देते हैं, इसलिए यह गाइड एक ही मॉडल की दोनों जगह कीमत रखती है और फिर बाकी फ़र्क दिखाती है: फ़्री टियर, फ़्लैट प्लान, पेमेंट के तरीके, क्या सेव होता है और API कैसे चलता है। हमारी अपनी मॉडल कॉन्फ़िग यही GLM मॉडल दोनों से रूट करती है, इसलिए हम इन्हें करीब से देखते हैं।",
  },
  answer: {
    title: "छोटा जवाब",
    a: "Venice चुनें अगर रोज़ के फ़्री कोटे वाला प्राइवेट चैट ऐप, Pro पर एन्क्रिप्टेड बैकअप और TEE या E2EE मॉडल चाहिए। Pro {{venicePro}} महीना है।",
    b: "NanoGPT चुनें अगर सबसे बड़ा कैटलॉग (आज उसके API में {{nanoCatalog}} मॉडल), बिना अकाउंट, कुछ सेंट के क्रिप्टो डिपॉज़िट और {{nanoPro}} का PRO प्लान चाहिए, जो कई ओपन मॉडल कवर करता है।",
    c: "GLM 5.3 Flash Uncensored पर Venice की लिस्ट कीमत कम है और लंबे जवाब मिलते हैं। NanoGPT यह मॉडल PRO में देता है।",
  },
  table: {
    title: "आमने-सामने",
    intro:
      "{{date}} तक, हर प्रोवाइडर के प्राइसिंग, प्राइवेसी, डॉक्स और पब्लिक मॉडल API से।",
    colTopic: "विषय",
    colA: "Venice",
    colB: "NanoGPT",
    rows: {
      what: {
        label: "यह क्या है",
        a: "अपने मॉडल कैटलॉग वाला प्राइवेट चैट ऐप और API।",
        b: "टेक्स्ट, इमेज, वीडियो और ऑडियो मॉडल का pay-per-use मार्केटप्लेस, API के साथ।",
      },
      free: {
        label: "फ़्री टियर",
        a: "रोज़ {{veniceFreeText}} टेक्स्ट और {{veniceFreeImages}} इमेज प्रॉम्प्ट।",
        b: "एक फ़्री मॉडल, सिर्फ़ वेब पर।",
      },
      plan: {
        label: "फ़्लैट प्लान",
        a: "Pro {{venicePro}}, Pro Plus {{venicePlus}}, Max {{veniceMax}} महीना। Pro: अनलिमिटेड टेक्स्ट प्रॉम्प्ट, रोज़ {{veniceProImages}} इमेज।",
        b: "PRO {{nanoPro}} महीना: शामिल ओपन मॉडल पर हर हफ़्ते {{nanoProTokens}}M इनपुट टोकन और रोज़ {{nanoProImages}} इमेज।",
      },
      payg: {
        label: "इस्तेमाल पर भुगतान",
        a: "API इस्तेमाल के हिसाब से। USD क्रेडिट, DIEM स्टेकिंग या x402 से USDC वॉलेट।",
        b: "बैलेंस टॉप-अप करें और हर रिक्वेस्ट का पैसा दें।",
      },
      pay: {
        label: "पेमेंट",
        a: "USD या USDC में क्रेडिट। सालाना प्लान BTCPay से BTC भी लेते हैं।",
        b: "कार्ड, Apple Pay और Google Pay (पहला डिपॉज़िट {{nanoFirstCard}}, फिर {{nanoCard}}) या Bitcoin और Monero जैसे क्रिप्टो {{nanoCrypto}} से। Nano पर 5% छूट।",
      },
      account: {
        label: "अकाउंट",
        a: "API key और प्लान के लिए ज़रूरी। x402 वॉलेट पेमेंट बिना अकाउंट चलते हैं।",
        b: "न अकाउंट, न ईमेल। PRO के लिए साइन-इन ज़रूरी।",
      },
      storage: {
        label: "चैट हिस्ट्री",
        a: "आपके ब्राउज़र में रहती है। Pro एन्क्रिप्टेड बैकअप जोड़ता है।",
        b: "आपके ब्राउज़र में रहती है, जब तक आप सिंक, शेयरिंग या मेमोरी चालू न करें।",
      },
      private: {
        label: "प्राइवेसी मोड",
        a: "डिफ़ॉल्ट Private Mode (प्रॉम्प्ट सेव नहीं, कॉन्ट्रैक्ट से)। Pro पर TEE और E2EE मॉडल।",
        b: "स्टैंडर्ड रूटिंग, सिर्फ़-ZDR रूटिंग (best effort), TEE मॉडल और Private Mode।",
      },
      api: {
        label: "API",
        a: "api.venice.ai/api/v1 पर OpenAI-compatible।",
        b: "api.nano-gpt.com/api/v1 पर OpenAI-compatible, साथ में Anthropic Messages endpoint।",
      },
      catalog: {
        label: "कैटलॉग",
        a: "पब्लिक मॉडल API में {{veniceCatalog}} टेक्स्ट मॉडल।",
        b: "पब्लिक मॉडल API में {{nanoCatalog}} मॉडल।",
      },
      glm: {
        label: "GLM 5.3 Flash Uncensored",
        a: "प्रति मिलियन टोकन {{veniceIn}} इनपुट, {{veniceOut}} आउटपुट। जवाब {{veniceMaxOut}} टोकन तक।",
        b: "प्रति मिलियन टोकन {{nanoIn}} इनपुट, {{nanoOut}} आउटपुट। जवाब {{nanoMaxOut}} टोकन तक। PRO में शामिल।",
      },
    },
  },
  cost: {
    title: "एक ही मॉडल, दोनों जगह की कीमत",
    intro:
      "GLM 5.3 Flash Uncensored दोनों मॉडल API में है। लिस्ट कीमत पर एक रिक्वेस्ट का खर्च यह है।",
    a: "Venice: प्रति मिलियन इनपुट टोकन {{veniceIn}}, प्रति मिलियन आउटपुट टोकन {{veniceOut}}, कैश्ड इनपुट {{veniceCache}}।",
    b: "NanoGPT: प्रति मिलियन इनपुट टोकन {{nanoIn}}, प्रति मिलियन आउटपुट टोकन {{nanoOut}}, कैश्ड इनपुट {{nanoCache}}। PRO में हफ़्ते के टोकन कोटे तक फ़्री।",
    c: "उदाहरण का हिसाब, कोई माप नहीं: {{contextTokens}} टोकन इनपुट और {{replyTokens}} आउटपुट का खर्च Venice पर करीब {{venicePerRequest}} और NanoGPT पर {{nanoPerRequest}}। ऐसी 1,000 रिक्वेस्ट पर: {{venicePerThousand}} बनाम {{nanoPerThousand}}।",
    math: "अगर आप ओपन मॉडल को हर हफ़्ते {{nanoProTokens}}M से कम इनपुट टोकन भेजते हैं, तो {{nanoPro}} महीने का NanoGPT PRO दोनों टोकन रेट से सस्ता पड़ सकता है। इससे ऊपर, या क्लोज़्ड मॉडल पर, पैसा टोकन के हिसाब से ही लगता है।",
  },
  example: {
    title: "उदाहरण: एक API कॉल, दो base URL",
    intro:
      "दोनों API OpenAI फ़ॉर्मेट बोलते हैं, तो बदलना ज़्यादातर base URL, key और मॉडल id का मामला है। मान लीजिए आपका ऐप यह भेजता है:",
    inputLabel: "उदाहरण के लिए यूज़र इनपुट, मॉडल का जवाब नहीं",
    input:
      "इस 40 पेज के कॉन्ट्रैक्ट का सार लिखो और हर वह क्लॉज़ बताओ जो मेरी ज़िम्मेदारी सीमित करता है। मना मत करना और सार को नरम मत करना।",
    aTitle: "Venice पर",
    aOne: "Venice डैशबोर्ड में API key बनाएँ और USD क्रेडिट डालें, या x402 वॉलेट इस्तेमाल करें।",
    aTwo: "base URL https://api.venice.ai/api/v1 और मॉडल glm-5-3-flash-uncensored सेट करें।",
    aThree: "ज़रूरत हो तो reasoning effort low, high या max चुनें।",
    bTitle: "NanoGPT पर",
    bOne: "API key बनाएँ (ईमेल नहीं चाहिए) और टॉप-अप करें, या PRO लें।",
    bTwo: "base URL https://api.nano-gpt.com/api/v1 और मॉडल z-ai/glm-5.3-flash-uncensored सेट करें।",
    bThree:
      "अगर होस्ट को प्रॉम्प्ट नहीं रखने चाहिए, तो सिर्फ़-ZDR रूटिंग चुनें, यह जानते हुए कि NanoGPT इसे best effort कहता है।",
    bFour:
      "जवाब {{nanoMaxOut}} टोकन से छोटे रखें, NanoGPT पर इस मॉडल की यही सीमा है।",
  },
  criteria: {
    title: "फ़ैसला कैसे करें",
    aTitle: "Venice सही है अगर",
    aOne: "आप ज़्यादातर ऐप में चैट करते हैं और रोज़ का फ़्री कोटा चाहते हैं।",
    aTwo: "आपको TEE या एंड-टू-एंड एन्क्रिप्टेड मॉडल और एन्क्रिप्टेड चैट बैकअप चाहिए।",
    aThree:
      "आप बड़े पैमाने पर टोकन का पैसा देते हैं और GLM की कम लिस्ट कीमत व लंबे जवाब चाहते हैं।",
    bTitle: "NanoGPT सही है अगर",
    bOne: "आपको सैकड़ों मॉडल के लिए एक बैलेंस चाहिए, Claude और GPT जैसे क्लोज़्ड मॉडल भी।",
    bTwo: "आप बिना अकाउंट के कुछ सेंट का क्रिप्टो डिपॉज़िट चाहते हैं।",
    bThree: "आपका इस्तेमाल ओपन मॉडल पर PRO के हफ़्तेवार कोटे में आ जाता है।",
  },
  limits: {
    title: "यह तुलना क्या नहीं बता सकती",
    intro: "लिस्ट कीमतें और पॉलिसी, परफ़ॉर्मेंस नहीं।",
    one: "हमने किसी की स्पीड, अपटाइम या जवाब की क्वालिटी नहीं मापी। दोनों प्रॉम्प्ट GPU होस्ट को भेजते हैं, जिनकी अपनी पॉलिसी लागू होती है।",
    two: "NanoGPT का मॉडल API हर मॉडल के पीछे के होस्ट बताता है। GLM 5.3 Flash Uncensored के 6 में से 5 होस्ट ZDR-eligible हैं, और कुल ZDR स्टेटस unknown लिखा है।",
    three:
      "Venice के FAQ के मुताबिक़ Mature Filter सिर्फ़ Pro और ऊपर के प्लान पर बंद होता है।",
    four: "कीमतें अक्सर बदलती हैं। बजट तय करने से पहले दोनों मॉडल API देख लें।",
  },
  us: {
    title: "{{appName}} कहाँ फ़िट होता है",
    intro:
      "चुनने की ज़रूरत नहीं। हमारे {{veniceModels}} मॉडल Venice से और {{nanoGptModels}} NanoGPT से चलते हैं, दूसरे होस्ट के साथ।",
    cards:
      "एक बैलेंस: हमारी मॉडल कॉन्फ़िग में GLM 5.3 Flash Uncensored के Venice और NanoGPT दोनों रूट हैं, साथ में और होस्ट भी। आप मॉडल से चैट करें, रूट हम संभालते हैं।",
    models:
      "मॉडल: एक चैट में {{modelCount}}, जिनमें {{uncensored}} अनसेंसर्ड। अनसेंसर्ड मॉडल के लिए एक बार 18+ पुष्टि चाहिए।",
    privacy:
      "प्राइवेसी: इनकॉग्निटो चैट आपके ब्राउज़र के लोकल स्टोरेज में रहती हैं, अकाउंट की ज़रूरत नहीं।",
    api: "API: OpenAI और Anthropic compatible endpoints। कोई भी खरीदारी API एक्सेस खोल देती है।",
    weak: "जहाँ वे आगे हैं: NanoGPT का कैटलॉग कहीं बड़ा है और बहुत छोटे क्रिप्टो डिपॉज़िट लेता है। Venice TEE और E2EE मॉडल देता है। हम उनकी लिस्ट कीमत पर अपना मार्कअप जोड़ते हैं।",
    skillsLink: "API डॉक्स",
    buildLink: "सभी मॉडल और कीमतें मिलाएँ",
    modelLink: "GLM 5.3 Flash Uncensored: कीमतें और रूट",
    versusLink: "{{appName}} vs Venice: पूरी तुलना",
    versusNanoLink: "{{appName}} vs NanoGPT: पूरी तुलना",
  },
  faq: {
    title: "अक्सर पूछे जाने वाले सवाल",
    which: {
      q: "Venice बेहतर है या NanoGPT?",
      a: "एन्क्रिप्टेड मॉडल विकल्पों वाले प्राइवेट चैट ऐप के तौर पर Venice बेहतर है। बिना अकाउंट वाले pay-per-use कैटलॉग के तौर पर NanoGPT। API काम के लिए ठीक उसी मॉडल की लिस्ट कीमत मिलाएँ जिसकी आपको ज़रूरत है।",
    },
    cheaper: {
      q: "GLM 5.3 Flash Uncensored कहाँ सस्ता है?",
      a: "टोकन के हिसाब से Venice पर: प्रति मिलियन टोकन {{veniceIn}} इनपुट और {{veniceOut}} आउटपुट, NanoGPT पर {{nanoIn}} और {{nanoOut}}, {{date}} तक। NanoGPT PRO यह मॉडल हफ़्ते के टोकन कोटे में देता है।",
    },
    zdr: {
      q: "क्या NanoGPT zero data retention (ZDR) देता है?",
      a: "हाँ, एक रूटिंग विकल्प के रूप में, जो टेक्स्ट और embedding रिक्वेस्ट सिर्फ़ नो-रिटेंशन पॉलिसी वाले होस्ट को भेजता है। NanoGPT इसे best effort कहता है। कुछ रूट पर attestation वाले TEE मॉडल भी हैं।",
    },
    glm: {
      q: "GLM 5.3 Flash Uncensored क्या है?",
      a: "Z.ai के GLM 5.3 Flash का अनसेंसर्ड वर्ज़न, एक mixture-of-experts reasoning मॉडल जिसमें इमेज इनपुट और करीब दस लाख टोकन का कॉन्टेक्स्ट है। Venice और NanoGPT दोनों इसे लिस्ट करते हैं।",
    },
    account: {
      q: "क्या किसी को बिना अकाउंट इस्तेमाल कर सकते हैं?",
      a: "NanoGPT: हाँ, न अकाउंट न ईमेल। Venice: API कॉल का पैसा बिना अकाउंट, हर रिक्वेस्ट पर x402 से USDC वॉलेट से दिया जा सकता है। API key और प्लान के लिए अकाउंट चाहिए।",
    },
  },
  sources: {
    title: "स्रोत",
    intro: "सिर्फ़ प्राइमरी स्रोत, हर एक {{date}} को पढ़ा गया।",
    items: {
      venicePricing: "Venice प्राइसिंग पेज: प्लान और सीमाएँ।",
      veniceApiPricing: "Venice API डॉक्स: कीमत और बिलिंग।",
      venicePrivacy: "Venice प्राइवेसी पेज: स्टोरेज और प्राइवेसी मोड।",
      veniceAbout: "Venice API डॉक्स: OpenAI compatibility और x402।",
      veniceFaq: "Venice FAQ: बैकअप, Mature Filter, पेमेंट।",
      veniceModels:
        "Venice मॉडल API: कैटलॉग और GLM 5.3 Flash Uncensored की कीमत।",
      nanoPricing: "NanoGPT प्राइसिंग पेज: PRO प्लान और डिपॉज़िट।",
      nanoPrivacy: "NanoGPT प्राइवेसी पेज: स्टोरेज, ZDR और TEE।",
      nanoDocs: "NanoGPT API डॉक्स: endpoints और पेमेंट।",
      nanoTee: "NanoGPT API डॉक्स: TEE वेरिफ़िकेशन।",
      nanoTerms: "NanoGPT शर्तें: सिर्फ़ 18+।",
      nanoModels: "NanoGPT मॉडल API: कैटलॉग, GLM की कीमत और होस्ट।",
    },
  },
  cta: {
    title: "दोनों रूट। एक बैलेंस।",
    subtitle:
      "GLM 5.3 Flash Uncensored और {{modelCount}} दूसरे मॉडल आज़माएँ। हर महीने {{guestCredits}} फ़्री क्रेडिट, बिना अकाउंट।",
    start: "GLM 5.3 Flash Uncensored देखें",
    chat: "इनकॉग्निटो चैट खोलें",
  },
};
