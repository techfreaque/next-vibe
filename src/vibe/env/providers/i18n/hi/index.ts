import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  groups: {
    chat: {
      title: "लोकप्रिय मॉडल",
      body: "बड़े चैट मॉडल, एक ही key से।",
    },
    uncensored: {
      title: "अनसेंसर्ड मॉडल",
      body: "Abliterated और सच में अनसेंसर्ड मॉडल। सीमाएँ आप तय करें।",
    },
    media: {
      title: "इमेज, वीडियो और आवाज़",
      body: "इमेज, वीडियो और म्यूज़िक बनाएँ। बोलकर सुनाएँ और ट्रांसक्राइब करें।",
    },
    search: {
      title: "सर्च और वेब",
      body: "AI खुद वेब पर खोजे और पढ़े।",
    },
  },
  keys: {
    OPENROUTER_API_KEY: "सैकड़ों लोकप्रिय और ओपन मॉडल, एक key से।",
    VENICE_AI_API_KEY: "प्राइवेट, अनसेंसर्ड चैट और इमेज मॉडल।",
    NANO_GPT_API_KEY:
      "अनसेंसर्ड GLM, DeepSeek और abliterated मॉडल। क्रिप्टो से भुगतान।",
    UNCENSORED_AI_API_KEY:
      "UncensoredLM, उन किताबों और दस्तावेज़ों पर ट्रेन किया गया जिन्हें मुख्यधारा इंटरनेट ने बैन किया।",
    OPENUNCENSORED_API_KEY:
      "Abliterated मॉडल का अतिरिक्त रास्ता, जब यह सबसे सस्ता हो।",
    COMPUTE_CHEAP_API_KEY:
      "DeepSeek V4.1 Flash Uncensored का सबसे सस्ता रास्ता। सिर्फ़ टेक्स्ट।",
    GAB_AI_API_KEY: "Gab AI और उसके अपने अनसेंसर्ड मॉडल।",
    FREEDOMGPT_API_KEY: "FreedomGPT के अनसेंसर्ड मॉडल।",
    OPENAI_API_KEY: "gpt-image और DALL-E से इमेज बनाना।",
    REPLICATE_API_TOKEN: "Flux Pro, SDXL और वीडियो मॉडल।",
    FAL_AI_API_KEY: "तेज़ इमेज और वीडियो जनरेशन।",
    MODELSLAB_API_KEY: "म्यूज़िक जनरेशन और टेक्स्ट से वीडियो।",
    AIMLAPI_API_KEY: "बिना सेंसर Seedance वीडियो, Seedream इमेज और बड़े चैट मॉडल।",
    ELEVENLABS_API_KEY: "टेक्स्ट पढ़ने के लिए प्राकृतिक आवाज़ें।",
    DEEPGRAM_API_KEY: "तेज़ और सटीक स्पीच टू टेक्स्ट।",
    EDEN_AI_API_KEY: "कई वॉइस इंजन से टेक्स्ट टू स्पीच।",
    BRAVE_SEARCH_API_KEY: "स्रोतों के साथ जवाब देने वाला वेब सर्च।",
    KAGI_API_KEY: "बिना विज्ञापन का प्रीमियम वेब सर्च।",
    MOJEEK_API_KEY: "स्वतंत्र सर्च इंडेक्स, सेफ़ सर्च बंद।",
    YEP_API_KEY: "Ahrefs का स्वतंत्र वेब सर्च इंडेक्स।",
    SCRAPPEY_API_KEY: "वे पेज पढ़ता है जो साधारण स्क्रेपर को रोकते हैं।",
  },
  getKey: "Key पाएँ",
  optional: "वैकल्पिक",
  configured: "सेव है",
  check: {
    checking: "Key जाँची जा रही है",
    valid: "Key काम कर रही है",
    invalid: "Key अस्वीकार हुई। जाँचकर फिर कोशिश करें।",
    unknown: "Key जाँची नहीं जा सकी। फिर भी सेव हो जाएगी।",
  },
};
