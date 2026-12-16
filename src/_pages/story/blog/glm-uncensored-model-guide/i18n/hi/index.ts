import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "GLM 5.3 अनसेंसर्ड: Flash या पूरा मॉडल? | {{appName}}",
    description:
      "GLM 5.3 Uncensored बनाम GLM 5.3 Flash Uncensored: स्पीड, प्रति मैसेज कीमत, कॉन्टेक्स्ट और इमेज इनपुट की तुलना, चैट और API के लिए जाँचे हुए मॉडल ID के साथ।",
    category: "मॉडल गाइड",
    imageAlt:
      "GLM 5.3 Flash Uncensored और GLM 5.3 Uncensored की स्पीड, लागत और कॉन्टेक्स्ट पर तुलना",
    keywords:
      "GLM 5.3 अनसेंसर्ड, GLM 5.3 uncensored, GLM 5.3 Flash uncensored, GLM 5.3 abliterated, glm-5.3-uncensored, glm-5.3-flash-uncensored, अनसेंसर्ड GLM, GLM 5.3 uncensored API, GLM 5.3 मॉडल ID, Z.ai GLM 5.3, {{appName}}",
  },
  hero: {
    backToBlog: "ब्लॉग पर वापस",
    category: "मॉडल गाइड",
    readTime: "7 मिनट में पढ़ें",
    title: "GLM 5.3 अनसेंसर्ड: Flash या पूरा मॉडल?",
    subtitle:
      "GLM 5.3 के {{count}} अनसेंसर्ड बिल्ड। एक तेज़ और सस्ता, दूसरा भारी-भरकम। स्पीड, कीमत और कॉन्टेक्स्ट से चुनें, फिर सही ID से कॉल करें।",
  },
  intro: {
    lead: "GLM 5.3, Z.ai का reasoning मॉडल है, और इसके अनसेंसर्ड बिल्ड उन सवालों का जवाब देते हैं जिन्हें असली मॉडल मना कर देता है। ऐसे दो बिल्ड हैं, और दोनों अलग समस्याएँ हल करते हैं।",
    p2: "GLM 5.3 Flash Uncensored रोज़ के काम के लिए है: प्रति रेफ़रेंस मैसेज {{flashPrice}}, और यह इमेज पढ़ता है। GLM 5.3 Uncensored पूरा मॉडल है, {{fullPrice}} में: सिर्फ़ टेक्स्ट, धीमा, मुश्किल काम में ज़्यादा मज़बूत। नीचे: लाइव आँकड़े, फ़ैसले की टेबल, एक उदाहरण, और वो ID जो Z.ai, Hugging Face और {{appName}} पर सच में काम करते हैं।",
  },
  models: {
    title: "{{appName}} पर GLM 5.3 मॉडल",
    intro: "पहले अनसेंसर्ड बिल्ड, फिर वो असली मॉडल जिनसे वे बने। हमारे कैटलॉग से लाइव।",
    colModel: "मॉडल",
    colId: "मॉडल ID",
    colParams: "पैरामीटर",
    colContext: "कॉन्टेक्स्ट",
    colTools: "टूल कॉल",
    colPrice: "प्रति मैसेज",
    colChat: "आज़माएँ",
    chatLink: "{{model}} से चैट करें",
    yes: "हाँ",
    no: "नहीं",
    unknown: "कैटलॉग में नहीं",
    paramsValue: "{{count}}B",
    footnote:
      "एक रेफ़रेंस मैसेज की कीमत, हमारा {{markup}}% मार्कअप शामिल। हर नाम के नीचे का लेबल बताता है कि बिल्ड अनसेंसर्ड कैसे बना। पैरामीटर कुल weights हैं; Flash हर टोकन पर उनका छोटा हिस्सा ही इस्तेमाल करता है।",
  },
  decide: {
    title: "कौन-सा: स्पीड, लागत, कॉन्टेक्स्ट",
    intro: "छह कसौटियाँ। ज़्यादातर लोग Flash पर रहते हैं और मुश्किल काम के लिए बदलते हैं।",
    colCriterion: "कसौटी",
    speed: {
      label: "स्पीड",
      flash:
        "ज़्यादा तेज़। Z.ai के GLM-5.3-Flash में 320B weights हैं, पर हर टोकन पर सिर्फ़ 18B एक्टिव होते हैं।",
      full: "धीमा। Z.ai यह नहीं बताता कि पूरा मॉडल हर टोकन पर कितने पैरामीटर एक्टिव करता है।",
    },
    cost: {
      label: "लागत",
      flash: "प्रति रेफ़रेंस मैसेज {{flashPrice}}।",
      full: "प्रति रेफ़रेंस मैसेज {{fullPrice}}।",
    },
    context: {
      label: "कॉन्टेक्स्ट",
      flash: "{{flashContext}} टोकन। Z.ai बेस मॉडल के लिए 128K तक आउटपुट बताता है।",
      full: "{{fullContext}} टोकन। Z.ai बेस मॉडल के लिए 128K तक आउटपुट बताता है।",
    },
    images: {
      label: "इमेज",
      flash: "इमेज पढ़ता है।",
      full: "सिर्फ़ टेक्स्ट।",
    },
    reasoning: {
      label: "Reasoning",
      flash:
        "हमेशा चालू। Z.ai low, high और max लेवल देता है; सोचना बंद नहीं किया जा सकता।",
      full: "हमेशा चालू, वही लेवल। जवाब से पहले लंबा ठहराव मानकर चलें।",
    },
    bestFor: {
      label: "किसके लिए बेहतर",
      flash: "रोज़ की चैट, ज़्यादा वॉल्यूम, स्क्रीनशॉट, टूल लूप, ड्राफ़्ट।",
      full: "मुश्किल कोड, लंबा एनालिसिस, लंबा लेखन जहाँ स्पीड से ज़्यादा क्वालिटी मायने रखे।",
    },
    callout:
      "हमने latency के माप पब्लिश नहीं किए हैं। दोनों को अपने प्रॉम्प्ट पर आज़माएँ: एक ही इनपुट, दोनों ID, फिर इंतज़ार और नतीजे की तुलना करें।",
  },
  example: {
    title: "उदाहरण: हर एक के लिए एक काम",
    intro:
      "दो उदाहरण वाले काम। ये बताते हैं कि कौन-सा वेरिएंट ठीक बैठता है, यह नहीं कि मॉडल क्या जवाब देगा।",
    flashTitle: "स्क्रीनशॉट और कॉन्फ़िग: {{flashName}}",
    flashTask:
      'उदाहरण इनपुट: एक एरर डायलॉग का स्क्रीनशॉट और पेस्ट की हुई docker-compose.yml, साथ में सवाल "कौन-सी लाइन यह एरर दे रही है, और इसे कैसे ठीक करूँ?"',
    flashWhy:
      "इस काम में इमेज इनपुट चाहिए, और पूरा मॉडल सिर्फ़ टेक्स्ट पढ़ता है। Flash जल्दी जवाब भी देता है और प्रति रेफ़रेंस मैसेज {{flashPrice}} लेता है।",
    fullTitle: "तीन लंबे कॉन्ट्रैक्ट: {{fullName}}",
    fullTask:
      'उदाहरण इनपुट: तीन पेस्ट किए हुए सप्लायर कॉन्ट्रैक्ट, कुल लगभग 150 पेज, इस निर्देश के साथ "हर वो क्लॉज़ सेक्शन नंबर के साथ लिखो जहाँ ये कॉन्ट्रैक्ट एक-दूसरे से टकराते हैं।"',
    fullWhy:
      "सिर्फ़ टेक्स्ट, लंबा और मेहनत वाला: यह पूरे मॉडल का काम है। पूरा मॉडल {{fullContext}} टोकन पढ़ते हैं, पर लंबे और बारीक एनालिसिस के लिए बड़े मॉडल पर भरोसा करें।",
    chatLink: "{{model}} से चैट करें",
    apiTitle: "दोनों को API से चलाएँ",
    apiIntro:
      "एक ही प्रॉम्प्ट दोनों ID को, फिर जवाब और टोकन खपत की तुलना करें। आपकी पहली खरीद से API keys अनलॉक होती हैं, प्लान {{apiSubPrice}} प्रति माह से।",
    apiPrompt:
      "पाँच पॉइंट में समझाओ कि DNS resolver किसी डोमेन का IP एड्रेस कैसे ढूँढता है, फिर एक आम कॉन्फ़िगरेशन गलती बताओ।",
    docsLink: "API डॉक्स: endpoints, keys, पैरामीटर",
  },
  identifiers: {
    title: "जाँचे हुए identifiers",
    intro: "तीन जगह, तीन तरह के नाम। नीचे का हर ID उसके स्रोत से जाँचा गया है।",
    colVariant: "वेरिएंट",
    colZai: "Z.ai API (असली)",
    colHf: "Hugging Face (असली weights)",
    colOurs: "{{appName}} (अनसेंसर्ड)",
    flash: "GLM 5.3 Flash",
    full: "GLM 5.3",
    none: "उपलब्ध नहीं",
    base: "Z.ai के ID और Hugging Face रिपॉज़िटरी असली मॉडल हैं, इनकार समेत। Z.ai का Flash पेज glm-5.3-flashx और glm-5.3-flashx-legal भी लिस्ट करता है; ये भी असली मॉडल हैं। Hugging Face, Flash के weights को MIT लाइसेंस के तहत लिस्ट करता है।",
    local:
      "खुद चलाना: Hugging Face पर दोनों के कम्युनिटी abliterated GGUF बिल्ड मौजूद हैं, जैसे huihui-ai के। अकेले Flash को 4-bit पर weights के लिए लगभग {{flashQ4}} GB चाहिए, गेमिंग PC से कहीं ज़्यादा।",
    noGpuLink: "बिना GPU, अनसेंसर्ड LLM ऑनलाइन चलाएँ",
  },
  builds: {
    title: "एक नाम, अलग-अलग बिल्ड",
    intro: '"GLM 5.3 Uncensored" कोई एक फ़ाइल नहीं है। हर होस्ट अपना बिल्ड चलाता है।',
    venice:
      "Venice अपने GLM 5.3 Flash Uncensored को GLM-5.3 Flash का abliterated वेरिएंट बताता है, जो इमेज और टेक्स्ट पढ़ता है।",
    nano: "NanoGPT अपनी Flash लिस्टिंग को अनसेंसर्ड fine-tune बताता है और अपने पूरे GLM 5.3 Uncensored को experimental कहता है, जिसमें अजीब बर्ताव या उतार-चढ़ाव वाली क्वालिटी हो सकती है।",
    ours: "{{appName}} एक मॉडल ID को एक से ज़्यादा होस्ट से सर्व कर सकता है। हमारा कैटलॉग दोनों ID को abliterated मानता है।",
    callout:
      "अधिकतम जवाब की लंबाई उस होस्ट पर निर्भर करती है जो रिक्वेस्ट संभालता है। कॉन्टेक्स्ट विंडो {{fullContext}} टोकन ही रहती है।",
    explainerLink: "Abliterated बनाम अनसेंसर्ड मॉडल, आसान भाषा में",
  },
  compare: {
    title: "आमने-सामने",
    intro: "Flash बनाम पूरा मॉडल, और हर एक बनाम उसका असली मॉडल।",
    link: "{{a}} vs {{b}}",
  },
  limits: {
    title: "अनसेंसर्ड GLM क्या ठीक नहीं करता",
    intro: "इनकार गए। बाकी सब वैसा ही।",
    experimental:
      "पूरा बिल्ड experimental है। कभी-कभी अजीब जवाब आ सकता है; तब प्रॉम्प्ट दोबारा भेजें।",
    thinking: "सोचना बंद नहीं होता। छोटे सवाल पर भी पहले reasoning का ठहराव आता है।",
    worldview:
      "नज़रिया वही रहता है। Abliteration इनकार हटाता है, ट्रेनिंग डेटा का झुकाव नहीं। अलग नज़रिए के लिए: {{ownModel}} मुख्यधारा के इंटरनेट से प्रतिबंधित किताबों और दस्तावेज़ों पर ट्रेन किया गया है, इसलिए इसकी राजनीतिक राय मुख्यधारा से उलटी है।",
    facts:
      "तथ्य गलत हो सकते हैं। इनकार हटाने से जानकारी नहीं बढ़ती। जो ज़रूरी है, उसे जाँच लें।",
    callout:
      "अनसेंसर्ड मॉडल एक बार 18+ की पुष्टि के बाद खुलते हैं। जवाबों का आप क्या करते हैं, यह आपका फ़ैसला है।",
  },
  faq: {
    title: "अक्सर पूछे जाने वाले सवाल",
    which: {
      q: "GLM 5.3 का कौन-सा अनसेंसर्ड वेरिएंट इस्तेमाल करूँ?",
      a: "{{flashName}} से शुरू करें: तेज़, सस्ता, इमेज पढ़ता है। कोड रिव्यू या कॉन्ट्रैक्ट एनालिसिस जैसे लंबे, मुश्किल टेक्स्ट काम के लिए {{fullName}} पर जाएँ।",
    },
    ids: {
      q: "GLM 5.3 अनसेंसर्ड के मॉडल ID क्या हैं?",
      a: "{{appName}} पर: {{flashId}} और {{fullId}}, चैट और API दोनों में। Z.ai के ID glm-5.3-flash और glm-5.3 इनकार वाले असली मॉडल हैं।",
    },
    abliterated: {
      q: "क्या GLM 5.3 Uncensored abliterated है?",
      a: "हमारा कैटलॉग दोनों बिल्ड को abliterated मानता है। होस्ट अपने बिल्ड अलग तरह से बताते हैं: Venice अपने Flash बिल्ड को abliterated कहता है, NanoGPT अपनी Flash लिस्टिंग को fine-tune।",
    },
    local: {
      q: "क्या मैं अनसेंसर्ड GLM 5.3 लोकली चला सकता हूँ?",
      a: "Hugging Face पर कम्युनिटी abliterated GGUF बिल्ड हैं, पर अकेले Flash को 4-bit पर लगभग {{flashQ4}} GB weights चाहिए। होस्टेड बिल्ड से हार्डवेयर की झंझट नहीं रहती।",
    },
    api: {
      q: "क्या GLM 5.3 अनसेंसर्ड का API है?",
      a: "हाँ। दोनों ID {{appName}} पर OpenAI और Anthropic-compatible endpoints पर चलते हैं। आपकी पहली खरीद से API keys अनलॉक होती हैं, प्लान {{apiSubPrice}} प्रति माह से।",
    },
    free: {
      q: "क्या इसे मुफ़्त में आज़मा सकते हैं?",
      a: "हाँ। बिना अकाउंट हर महीने {{guestCredits}} मुफ़्त क्रेडिट, मुफ़्त अकाउंट के साथ {{freeCredits}}, न्यूज़लेटर के साथ {{maxCredits}}।",
    },
    directoryLink: "सभी abliterated मॉडल, कॉन्टेक्स्ट और कीमत के साथ",
    apiLink: "अनसेंसर्ड LLM API: मॉडल, keys, कोड",
    deepseekLink: "DeepSeek अनसेंसर्ड: बिल्ड की तुलना",
  },
  sources: {
    title: "स्रोत",
    intro:
      "प्राथमिक स्रोत, {{checked}} को जाँचे गए। {{appName}} पर कीमतें और ID हमारे लाइव कैटलॉग से आते हैं।",
    zaiFull: "Z.ai डॉक्स: GLM-5.3 (कॉन्टेक्स्ट, आउटपुट, reasoning)",
    zaiFlash: "Z.ai डॉक्स: GLM-5.3-Flash (पैरामीटर, इनपुट, ID)",
    hfFull: "Hugging Face: zai-org/GLM-5.3 weights",
    hfFlash: "Hugging Face: zai-org/GLM-5.3-Flash weights और लाइसेंस",
    veniceFlash: "Venice.ai: GLM 5.3 Flash Uncensored मॉडल पेज",
    nanoFull: "NanoGPT: GLM 5.3 Uncensored लिस्टिंग",
    nanoFlash: "NanoGPT: GLM 5.3 Flash Uncensored लिस्टिंग",
    hfSearch: "Hugging Face: GLM 5.3 के कम्युनिटी abliterated बिल्ड",
  },
  cta: {
    title: "GLM 5.3. बिना इनकार।",
    subtitle:
      "हर महीने {{guestCredits}} मुफ़्त क्रेडिट, अकाउंट की ज़रूरत नहीं। {{flashName}} से शुरू करें।",
    start: "GLM 5.3 Flash Uncensored से चैट करें",
    models: "सभी मॉडल की तुलना करें",
  },
};
