import { objectEntries } from "next-vibe/core/utils/object";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { z } from "zod";

import type { UsageUpstreamCost } from "@/credits/db";
import { CREDIT_VALUE_USD } from "@/products/repository-client";

import type { AgentEnvAvailability } from "../env-availability";
import {
  commercialUse,
  CommercialUseReason,
} from "../models/commercial-use/enum";
import { ModelUtility } from "../models/enum";
import {
  ApiProvider,
  calculateTtsCreditCost,
  chargeForProviderCredits,
  defaultFeatures,
  filterRoleModels,
  getProviderFundingFactor,
  getProviderPrice,
  isProviderSellable,
  type ModelDefinition,
  type ModelOptionTtsBased,
} from "../models/models";
import type { FiltersModelSelection } from "../models/selection";
import {
  filtersSelectionSchema,
  sharedFilterPropsSchema,
} from "../models/selection";
import {
  ContentLevel,
  IntelligenceLevel,
  ModelSelectionType,
} from "../skills/enum";
import { chunkTextForTTS } from "./chunking";

export enum TtsModelId {
  POLLY_INES = "polly-ines",
  POLLY_CAMILA = "polly-camila",
  OPENAI_ALLOY = "openai-alloy",
  OPENAI_NOVA = "openai-nova",
  OPENAI_ONYX = "openai-onyx",
  OPENAI_ECHO = "openai-echo",
  OPENAI_SHIMMER = "openai-shimmer",
  OPENAI_FABLE = "openai-fable",
  ELEVENLABS_RACHEL = "elevenlabs-rachel",
  ELEVENLABS_JOSH = "elevenlabs-josh",
  ELEVENLABS_BELLA = "elevenlabs-bella",
  ELEVENLABS_ADAM = "elevenlabs-adam",
  ELEVENLABS_RACHEL_TURBO = "elevenlabs-rachel-turbo",
  ELEVENLABS_JOSH_TURBO = "elevenlabs-josh-turbo",
  ELEVENLABS_BELLA_TURBO = "elevenlabs-bella-turbo",
  ELEVENLABS_ADAM_TURBO = "elevenlabs-adam-turbo",
  KOKORO_BELLA = "kokoro-bella",
  KOKORO_SARAH = "kokoro-sarah",
  KOKORO_NICOLE = "kokoro-nicole",
  KOKORO_ADAM = "kokoro-adam",
  KOKORO_MICHAEL = "kokoro-michael",
  KOKORO_EMMA = "kokoro-emma",
  KOKORO_GEORGE = "kokoro-george",
  VOXTRAL_PAUL = "voxtral-paul",
  INWORLD_MINI_ASHLEY = "inworld-mini-ashley",
  INWORLD_MINI_MAITE = "inworld-mini-maite",
  INWORLD_MINI_CRAIG = "inworld-mini-craig",
  XAI_EVE = "xai-eve",
  GEMINI_ZEPHYR = "gemini-zephyr",
  GEMINI_PUCK = "gemini-puck",
  QWEN3_TTS_RYAN = "qwen3-tts-ryan",
  ORPHEUS_TARA = "orpheus-tara",
  ELEVENLABS_GEORGE = "elevenlabs-george",
  ELEVENLABS_GEORGE_TURBO = "elevenlabs-george-turbo",
  ELEVENLABS_GEORGE_V3 = "elevenlabs-george-v3",
  ELEVENLABS_SARAH = "elevenlabs-sarah",
  ELEVENLABS_SARAH_TURBO = "elevenlabs-sarah-turbo",
  ELEVENLABS_SARAH_V3 = "elevenlabs-sarah-v3",
  ELEVENLABS_ADAM_V3 = "elevenlabs-adam-v3",
  ELEVENLABS_ALICE = "elevenlabs-alice",
  ELEVENLABS_ALICE_TURBO = "elevenlabs-alice-turbo",
  ELEVENLABS_ALICE_V3 = "elevenlabs-alice-v3",
  ELEVENLABS_BELLA_V3 = "elevenlabs-bella-v3",
  ELEVENLABS_BILL = "elevenlabs-bill",
  ELEVENLABS_BILL_TURBO = "elevenlabs-bill-turbo",
  ELEVENLABS_BILL_V3 = "elevenlabs-bill-v3",
  ELEVENLABS_BRIAN = "elevenlabs-brian",
  ELEVENLABS_BRIAN_TURBO = "elevenlabs-brian-turbo",
  ELEVENLABS_BRIAN_V3 = "elevenlabs-brian-v3",
  ELEVENLABS_CALLUM = "elevenlabs-callum",
  ELEVENLABS_CALLUM_TURBO = "elevenlabs-callum-turbo",
  ELEVENLABS_CALLUM_V3 = "elevenlabs-callum-v3",
  ELEVENLABS_CHARLIE = "elevenlabs-charlie",
  ELEVENLABS_CHARLIE_TURBO = "elevenlabs-charlie-turbo",
  ELEVENLABS_CHARLIE_V3 = "elevenlabs-charlie-v3",
  ELEVENLABS_CHRIS = "elevenlabs-chris",
  ELEVENLABS_CHRIS_TURBO = "elevenlabs-chris-turbo",
  ELEVENLABS_CHRIS_V3 = "elevenlabs-chris-v3",
  ELEVENLABS_DANIEL = "elevenlabs-daniel",
  ELEVENLABS_DANIEL_TURBO = "elevenlabs-daniel-turbo",
  ELEVENLABS_DANIEL_V3 = "elevenlabs-daniel-v3",
  ELEVENLABS_ERIC = "elevenlabs-eric",
  ELEVENLABS_ERIC_TURBO = "elevenlabs-eric-turbo",
  ELEVENLABS_ERIC_V3 = "elevenlabs-eric-v3",
  ELEVENLABS_HARRY = "elevenlabs-harry",
  ELEVENLABS_HARRY_TURBO = "elevenlabs-harry-turbo",
  ELEVENLABS_HARRY_V3 = "elevenlabs-harry-v3",
  ELEVENLABS_JESSICA = "elevenlabs-jessica",
  ELEVENLABS_JESSICA_TURBO = "elevenlabs-jessica-turbo",
  ELEVENLABS_JESSICA_V3 = "elevenlabs-jessica-v3",
  ELEVENLABS_LAURA = "elevenlabs-laura",
  ELEVENLABS_LAURA_TURBO = "elevenlabs-laura-turbo",
  ELEVENLABS_LAURA_V3 = "elevenlabs-laura-v3",
  ELEVENLABS_LIAM = "elevenlabs-liam",
  ELEVENLABS_LIAM_TURBO = "elevenlabs-liam-turbo",
  ELEVENLABS_LIAM_V3 = "elevenlabs-liam-v3",
  ELEVENLABS_LILY = "elevenlabs-lily",
  ELEVENLABS_LILY_TURBO = "elevenlabs-lily-turbo",
  ELEVENLABS_LILY_V3 = "elevenlabs-lily-v3",
  ELEVENLABS_MATILDA = "elevenlabs-matilda",
  ELEVENLABS_MATILDA_TURBO = "elevenlabs-matilda-turbo",
  ELEVENLABS_MATILDA_V3 = "elevenlabs-matilda-v3",
  ELEVENLABS_RIVER = "elevenlabs-river",
  ELEVENLABS_RIVER_TURBO = "elevenlabs-river-turbo",
  ELEVENLABS_RIVER_V3 = "elevenlabs-river-v3",
  ELEVENLABS_ROGER = "elevenlabs-roger",
  ELEVENLABS_ROGER_TURBO = "elevenlabs-roger-turbo",
  ELEVENLABS_ROGER_V3 = "elevenlabs-roger-v3",
  ELEVENLABS_WILL = "elevenlabs-will",
  ELEVENLABS_WILL_TURBO = "elevenlabs-will-turbo",
  ELEVENLABS_WILL_V3 = "elevenlabs-will-v3",
  MINIMAX_SPEECH_EXPRESSIVE_NARRATOR = "minimax-speech-expressive-narrator",
  MINIMAX_SPEECH_RADIANT_GIRL = "minimax-speech-radiant-girl",
  MINIMAX_SPEECH_MAGNETIC_MAN = "minimax-speech-magnetic-man",
  MINIMAX_SPEECH_COMPELLING_LADY = "minimax-speech-compelling-lady",
  MINIMAX_SPEECH_AUSSIE_BLOKE = "minimax-speech-aussie-bloke",
  MINIMAX_SPEECH_CAPTIVATING_WOMAN = "minimax-speech-captivating-woman",
  MINIMAX_SPEECH_UPBEAT_WOMAN = "minimax-speech-upbeat-woman",
  MINIMAX_SPEECH_TRUSTWORTHY_MAN = "minimax-speech-trustworthy-man",
  MINIMAX_SPEECH_CALM_WOMAN = "minimax-speech-calm-woman",
  MINIMAX_SPEECH_UPSET_GIRL = "minimax-speech-upset-girl",
  MINIMAX_SPEECH_GENTLE_MAN = "minimax-speech-gentle-man",
  MINIMAX_SPEECH_WHISPERING_GIRL = "minimax-speech-whispering-girl",
  MINIMAX_SPEECH_DILIGENT_MAN = "minimax-speech-diligent-man",
  MINIMAX_SPEECH_GRACEFUL_LADY = "minimax-speech-graceful-lady",
  MINIMAX_SPEECH_RESERVED_YOUNG_MAN = "minimax-speech-reserved-young-man",
  MINIMAX_SPEECH_PLAYFUL_GIRL = "minimax-speech-playful-girl",
  MINIMAX_SPEECH_DEEP_VOICE_MAN = "minimax-speech-deep-voice-man",
  MINIMAX_SPEECH_MATURE_PARTNER = "minimax-speech-mature-partner",
  MINIMAX_SPEECH_FRIENDLY_PERSON = "minimax-speech-friendly-person",
  MINIMAX_SPEECH_MATURE_BOSS = "minimax-speech-mature-boss",
  MINIMAX_SPEECH_DEBATER = "minimax-speech-debater",
  MINIMAX_SPEECH_LOVELY_GIRL = "minimax-speech-lovely-girl",
  MINIMAX_SPEECH_STEADY_MENTOR = "minimax-speech-steady-mentor",
  MINIMAX_SPEECH_DEEP_VOICED_GENTLEMAN = "minimax-speech-deep-voiced-gentleman",
  MINIMAX_SPEECH_WISE_LADY = "minimax-speech-wise-lady",
  MINIMAX_SPEECH_CAPTIVATING_STORYTELLER = "minimax-speech-captivating-storyteller",
  MINIMAX_SPEECH_DECENT_YOUNG_MAN = "minimax-speech-decent-young-man",
  MINIMAX_SPEECH_SENTIMENTAL_LADY = "minimax-speech-sentimental-lady",
  MINIMAX_SPEECH_IMPOSING_MANNER = "minimax-speech-imposing-manner",
  MINIMAX_SPEECH_SAD_TEEN = "minimax-speech-sad-teen",
  MINIMAX_SPEECH_PASSIONATE_WARRIOR = "minimax-speech-passionate-warrior",
  MINIMAX_SPEECH_WISE_SCHOLAR = "minimax-speech-wise-scholar",
  MINIMAX_SPEECH_SOFT_SPOKEN_GIRL = "minimax-speech-soft-spoken-girl",
  MINIMAX_SPEECH_SERENE_WOMAN = "minimax-speech-serene-woman",
  MINIMAX_SPEECH_CONFIDENT_WOMAN = "minimax-speech-confident-woman",
  MINIMAX_SPEECH_PATIENT_MAN = "minimax-speech-patient-man",
  MINIMAX_SPEECH_COMEDIAN = "minimax-speech-comedian",
  MINIMAX_SPEECH_BOSSY_LEADER = "minimax-speech-bossy-leader",
  MINIMAX_SPEECH_STRONG_WILLED_BOY = "minimax-speech-strong-willed-boy",
  MINIMAX_SPEECH_STRESSED_LADY = "minimax-speech-stressed-lady",
  MINIMAX_SPEECH_ASSERTIVE_QUEEN = "minimax-speech-assertive-queen",
  MINIMAX_SPEECH_ANIME_CHARACTER = "minimax-speech-anime-character",
  MINIMAX_SPEECH_JOVIAL_MAN = "minimax-speech-jovial-man",
  MINIMAX_SPEECH_WHIMSICAL_GIRL = "minimax-speech-whimsical-girl",
  MINIMAX_SPEECH_KIND_HEARTED_GIRL = "minimax-speech-kind-hearted-girl",
  MAI_CS_CZ_GRANT = "mai-cs-cz-grant",
  MAI_CS_CZ_HARPER = "mai-cs-cz-harper",
  MAI_DA_DK_GRANT = "mai-da-dk-grant",
  MAI_DA_DK_HARPER = "mai-da-dk-harper",
  MAI_DE_DE_GRANT = "mai-de-de-grant",
  MAI_DE_DE_HARPER = "mai-de-de-harper",
  MAI_DE_DE_KLAUS = "mai-de-de-klaus",
  MAI_DE_DE_MIA = "mai-de-de-mia",
  MAI_EN_AU_ISLA = "mai-en-au-isla",
  MAI_EN_GB_EMILY = "mai-en-gb-emily",
  MAI_EN_GB_HARRY = "mai-en-gb-harry",
  MAI_EN_IN_DHRUV = "mai-en-in-dhruv",
  MAI_EN_IN_PRIYA = "mai-en-in-priya",
  MAI_EN_US_ETHAN = "mai-en-us-ethan",
  MAI_EN_US_GRANT = "mai-en-us-grant",
  MAI_EN_US_HARPER = "mai-en-us-harper",
  MAI_EN_US_IRIS = "mai-en-us-iris",
  MAI_EN_US_JASPER = "mai-en-us-jasper",
  MAI_EN_US_OLIVIA = "mai-en-us-olivia",
  MAI_EN_US_SAGE = "mai-en-us-sage",
  MAI_ES_ES_MARTA = "mai-es-es-marta",
  MAI_ES_MX_ALEJO = "mai-es-mx-alejo",
  MAI_ES_MX_GRANT = "mai-es-mx-grant",
  MAI_ES_MX_HARPER = "mai-es-mx-harper",
  MAI_ES_MX_VALERIA = "mai-es-mx-valeria",
  MAI_FI_FI_GRANT = "mai-fi-fi-grant",
  MAI_FI_FI_HARPER = "mai-fi-fi-harper",
  MAI_FR_FR_GRANT = "mai-fr-fr-grant",
  MAI_FR_FR_HARPER = "mai-fr-fr-harper",
  MAI_FR_FR_MARC = "mai-fr-fr-marc",
  MAI_FR_FR_SOLEIL = "mai-fr-fr-soleil",
  MAI_HI_IN_ARJUN = "mai-hi-in-arjun",
  MAI_HI_IN_DHRUV = "mai-hi-in-dhruv",
  MAI_HI_IN_GRANT = "mai-hi-in-grant",
  MAI_HI_IN_HARPER = "mai-hi-in-harper",
  MAI_HI_IN_KAVYA = "mai-hi-in-kavya",
  MAI_HI_IN_PRIYA = "mai-hi-in-priya",
  MAI_HU_HU_BENCE = "mai-hu-hu-bence",
  MAI_HU_HU_GRANT = "mai-hu-hu-grant",
  MAI_HU_HU_HARPER = "mai-hu-hu-harper",
  MAI_HU_HU_LEVENTE = "mai-hu-hu-levente",
  MAI_HU_HU_LILLA = "mai-hu-hu-lilla",
  MAI_HU_HU_REKA = "mai-hu-hu-reka",
  MAI_ID_ID_GRANT = "mai-id-id-grant",
  MAI_ID_ID_HARPER = "mai-id-id-harper",
  MAI_IT_IT_GRANT = "mai-it-it-grant",
  MAI_IT_IT_HARPER = "mai-it-it-harper",
  MAI_IT_IT_LUCA = "mai-it-it-luca",
  MAI_IT_IT_ROSA = "mai-it-it-rosa",
  MAI_KO_KR_GRANT = "mai-ko-kr-grant",
  MAI_KO_KR_HAENA = "mai-ko-kr-haena",
  MAI_KO_KR_HARPER = "mai-ko-kr-harper",
  MAI_KO_KR_JUNHO = "mai-ko-kr-junho",
  MAI_NB_NO_GRANT = "mai-nb-no-grant",
  MAI_NB_NO_HARPER = "mai-nb-no-harper",
  MAI_NL_NL_GRANT = "mai-nl-nl-grant",
  MAI_NL_NL_HARPER = "mai-nl-nl-harper",
  MAI_NL_NL_SANDER = "mai-nl-nl-sander",
  MAI_PL_PL_GRANT = "mai-pl-pl-grant",
  MAI_PL_PL_HARPER = "mai-pl-pl-harper",
  MAI_PT_BR_CAIO = "mai-pt-br-caio",
  MAI_PT_BR_GRANT = "mai-pt-br-grant",
  MAI_PT_BR_HARPER = "mai-pt-br-harper",
  MAI_PT_BR_LUANA = "mai-pt-br-luana",
  MAI_PT_BR_PEDRO = "mai-pt-br-pedro",
  MAI_PT_BR_RAFAEL = "mai-pt-br-rafael",
  MAI_PT_PT_GRANT = "mai-pt-pt-grant",
  MAI_PT_PT_HARPER = "mai-pt-pt-harper",
  MAI_PT_PT_RUI = "mai-pt-pt-rui",
  MAI_RO_RO_ANDREI = "mai-ro-ro-andrei",
  MAI_RO_RO_ELENA = "mai-ro-ro-elena",
  MAI_RO_RO_GRANT = "mai-ro-ro-grant",
  MAI_RO_RO_HARPER = "mai-ro-ro-harper",
  MAI_RO_RO_IOANA = "mai-ro-ro-ioana",
  MAI_RO_RO_RADU = "mai-ro-ro-radu",
  MAI_RU_RU_GRANT = "mai-ru-ru-grant",
  MAI_RU_RU_HARPER = "mai-ru-ru-harper",
  MAI_RU_RU_LEV = "mai-ru-ru-lev",
  MAI_RU_RU_MASHA = "mai-ru-ru-masha",
  MAI_SV_SE_GRANT = "mai-sv-se-grant",
  MAI_SV_SE_HARPER = "mai-sv-se-harper",
  MAI_TH_TH_GRANT = "mai-th-th-grant",
  MAI_TH_TH_HARPER = "mai-th-th-harper",
  MAI_TH_TH_KRIT = "mai-th-th-krit",
  MAI_TH_TH_NATTAPONG = "mai-th-th-nattapong",
  MAI_TR_TR_AYDIN = "mai-tr-tr-aydin",
  MAI_TR_TR_ELIF = "mai-tr-tr-elif",
  MAI_TR_TR_GRANT = "mai-tr-tr-grant",
  MAI_TR_TR_HARPER = "mai-tr-tr-harper",
  MAI_VI_VN_GRANT = "mai-vi-vn-grant",
  MAI_VI_VN_HARPER = "mai-vi-vn-harper",
  MAI_ZH_CN_BO = "mai-zh-cn-bo",
  MAI_ZH_CN_GRANT = "mai-zh-cn-grant",
  MAI_ZH_CN_HARPER = "mai-zh-cn-harper",
  MAI_ZH_CN_LAN = "mai-zh-cn-lan",
  MAI_ZH_CN_MEI = "mai-zh-cn-mei",
  MAI_ZH_CN_WEI = "mai-zh-cn-wei",
  GEMINI_CHARON = "gemini-charon",
  GEMINI_KORE = "gemini-kore",
  GEMINI_FENRIR = "gemini-fenrir",
  GEMINI_LEDA = "gemini-leda",
  GEMINI_ORUS = "gemini-orus",
  GEMINI_AOEDE = "gemini-aoede",
  GEMINI_CALLIRRHOE = "gemini-callirrhoe",
  GEMINI_AUTONOE = "gemini-autonoe",
  GEMINI_ENCELADUS = "gemini-enceladus",
  GEMINI_IAPETUS = "gemini-iapetus",
  GEMINI_UMBRIEL = "gemini-umbriel",
  GEMINI_ALGIEBA = "gemini-algieba",
  GEMINI_DESPINA = "gemini-despina",
  GEMINI_ERINOME = "gemini-erinome",
  GEMINI_ALGENIB = "gemini-algenib",
  GEMINI_RASALGETHI = "gemini-rasalgethi",
  GEMINI_LAOMEDEIA = "gemini-laomedeia",
  GEMINI_ACHERNAR = "gemini-achernar",
  GEMINI_ALNILAM = "gemini-alnilam",
  GEMINI_SCHEDAR = "gemini-schedar",
  GEMINI_GACRUX = "gemini-gacrux",
  GEMINI_PULCHERRIMA = "gemini-pulcherrima",
  GEMINI_ACHIRD = "gemini-achird",
  GEMINI_ZUBENELGENUBI = "gemini-zubenelgenubi",
  GEMINI_VINDEMIATRIX = "gemini-vindemiatrix",
  GEMINI_SADACHBIA = "gemini-sadachbia",
  GEMINI_SADALTAGER = "gemini-sadaltager",
  GEMINI_SULAFAT = "gemini-sulafat",
  OPENAI_MINI_ALLOY = "openai-mini-alloy",
  OPENAI_MINI_ASH = "openai-mini-ash",
  OPENAI_MINI_BALLAD = "openai-mini-ballad",
  OPENAI_MINI_CORAL = "openai-mini-coral",
  OPENAI_MINI_ECHO = "openai-mini-echo",
  OPENAI_MINI_FABLE = "openai-mini-fable",
  OPENAI_MINI_NOVA = "openai-mini-nova",
  OPENAI_MINI_ONYX = "openai-mini-onyx",
  OPENAI_MINI_SAGE = "openai-mini-sage",
  OPENAI_MINI_SHIMMER = "openai-mini-shimmer",
  OPENAI_MINI_VERSE = "openai-mini-verse",
  OPENAI_MINI_MARIN = "openai-mini-marin",
  OPENAI_MINI_CEDAR = "openai-mini-cedar",
  KOKORO_ALLOY = "kokoro-alloy",
  KOKORO_AOEDE = "kokoro-aoede",
  KOKORO_HEART = "kokoro-heart",
  KOKORO_JESSICA = "kokoro-jessica",
  KOKORO_KORE = "kokoro-kore",
  KOKORO_NOVA = "kokoro-nova",
  KOKORO_RIVER = "kokoro-river",
  KOKORO_SKY = "kokoro-sky",
  KOKORO_ECHO = "kokoro-echo",
  KOKORO_ERIC = "kokoro-eric",
  KOKORO_FENRIR = "kokoro-fenrir",
  KOKORO_LIAM = "kokoro-liam",
  KOKORO_ONYX = "kokoro-onyx",
  KOKORO_PUCK = "kokoro-puck",
  KOKORO_SANTA = "kokoro-santa",
  KOKORO_ALICE = "kokoro-alice",
  KOKORO_ISABELLA = "kokoro-isabella",
  KOKORO_LILY = "kokoro-lily",
  KOKORO_DANIEL = "kokoro-daniel",
  KOKORO_FABLE = "kokoro-fable",
  KOKORO_LEWIS = "kokoro-lewis",
  KOKORO_ES_DORA = "kokoro-es-dora",
  KOKORO_ES_ALEX = "kokoro-es-alex",
  KOKORO_ES_SANTA = "kokoro-es-santa",
  KOKORO_FR_SIWIS = "kokoro-fr-siwis",
  KOKORO_HI_ALPHA = "kokoro-hi-alpha",
  KOKORO_HI_BETA = "kokoro-hi-beta",
  KOKORO_HI_OMEGA = "kokoro-hi-omega",
  KOKORO_HI_PSI = "kokoro-hi-psi",
  KOKORO_IT_SARA = "kokoro-it-sara",
  KOKORO_IT_NICOLA = "kokoro-it-nicola",
  KOKORO_JA_ALPHA = "kokoro-ja-alpha",
  KOKORO_JA_GONGITSUNE = "kokoro-ja-gongitsune",
  KOKORO_JA_NEZUMI = "kokoro-ja-nezumi",
  KOKORO_JA_TEBUKURO = "kokoro-ja-tebukuro",
  KOKORO_JA_KUMO = "kokoro-ja-kumo",
  KOKORO_PT_BR_DORA = "kokoro-pt-br-dora",
  KOKORO_PT_BR_ALEX = "kokoro-pt-br-alex",
  KOKORO_PT_BR_SANTA = "kokoro-pt-br-santa",
  KOKORO_ZH_XIAOBEI = "kokoro-zh-xiaobei",
  KOKORO_ZH_XIAONI = "kokoro-zh-xiaoni",
  KOKORO_ZH_XIAOXIAO = "kokoro-zh-xiaoxiao",
  KOKORO_ZH_XIAOYI = "kokoro-zh-xiaoyi",
  KOKORO_ZH_YUNJIAN = "kokoro-zh-yunjian",
  KOKORO_ZH_YUNXI = "kokoro-zh-yunxi",
  KOKORO_ZH_YUNXIA = "kokoro-zh-yunxia",
  KOKORO_ZH_YUNYANG = "kokoro-zh-yunyang",
  XAI_ARA = "xai-ara",
  XAI_LEO = "xai-leo",
  XAI_REX = "xai-rex",
  XAI_SAL = "xai-sal",
  ORPHEUS_LEAH = "orpheus-leah",
  ORPHEUS_JESS = "orpheus-jess",
  ORPHEUS_LEO = "orpheus-leo",
  ORPHEUS_DAN = "orpheus-dan",
  ORPHEUS_MIA = "orpheus-mia",
  ORPHEUS_ZAC = "orpheus-zac",
  ORPHEUS_ZOE = "orpheus-zoe",
  QWEN3_TTS_VIVIAN = "qwen3-tts-vivian",
  QWEN3_TTS_SERENA = "qwen3-tts-serena",
  QWEN3_TTS_UNCLE_FU = "qwen3-tts-uncle-fu",
  QWEN3_TTS_DYLAN = "qwen3-tts-dylan",
  QWEN3_TTS_ERIC = "qwen3-tts-eric",
  QWEN3_TTS_AIDEN = "qwen3-tts-aiden",
  QWEN3_TTS_ONO_ANNA = "qwen3-tts-ono-anna",
  QWEN3_TTS_SOHEE = "qwen3-tts-sohee",
}

export const ttsModelDefinitions: Record<TtsModelId, ModelDefinition> = {
  [TtsModelId.OPENAI_ALLOY]: {
    name: "Alloy",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "openAI",
    description: "textToSpeech.models.descriptions.openaiAlloy",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-04-03 from tts-deterministic
    outputs: ["audio"], // updated: 2026-04-03 from tts-deterministic
    voiceMeta: { gender: "neutral", style: "conversational", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.OPENAI_ALLOY,
        apiProvider: ApiProvider.OPENAI_TTS,
        providerModel: "alloy",
        creditCostPerCharacter: 0.0015, // updated: 2026-11-13 from developers.openai.com/api/docs/pricing (tts-1, $15/1M chars)
      },
      {
        id: TtsModelId.OPENAI_ALLOY,
        apiProvider: ApiProvider.EDEN_AI_TTS,
        providerModel: "openai/tts-1:alloy",
        creditCostPerCharacter: 0.0016, // updated: 2026-11-13 from api.edenai.run
      },
      {
        id: TtsModelId.OPENAI_ALLOY,
        apiProvider: ApiProvider.UNBOTTLED,
        providerModel: "openai-alloy",
        creditCostPerCharacter: 0.0025, // updated: 2026-12-04 from unbottled.ai
      },
    ],
  },
  [TtsModelId.OPENAI_NOVA]: {
    name: "Nova",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "openAI",
    description: "textToSpeech.models.descriptions.openaiNova",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-04-03 from tts-deterministic
    outputs: ["audio"], // updated: 2026-04-03 from tts-deterministic
    voiceMeta: { gender: "female", style: "warm", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.OPENAI_NOVA,
        apiProvider: ApiProvider.OPENAI_TTS,
        providerModel: "nova",
        creditCostPerCharacter: 0.0015, // updated: 2026-11-13 from developers.openai.com/api/docs/pricing (tts-1, $15/1M chars)
      },
      {
        id: TtsModelId.OPENAI_NOVA,
        apiProvider: ApiProvider.EDEN_AI_TTS,
        providerModel: "openai/tts-1:nova",
        creditCostPerCharacter: 0.0016, // updated: 2026-11-13 from api.edenai.run
      },
      {
        id: TtsModelId.OPENAI_NOVA,
        apiProvider: ApiProvider.UNBOTTLED,
        providerModel: "openai-nova",
        creditCostPerCharacter: 0.0025, // updated: 2026-12-04 from unbottled.ai
      },
    ],
  },
  [TtsModelId.OPENAI_ONYX]: {
    name: "Onyx",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "openAI",
    description: "textToSpeech.models.descriptions.openaiOnyx",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-04-03 from tts-deterministic
    outputs: ["audio"], // updated: 2026-04-03 from tts-deterministic
    voiceMeta: { gender: "male", style: "deep", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.OPENAI_ONYX,
        apiProvider: ApiProvider.OPENAI_TTS,
        providerModel: "onyx",
        creditCostPerCharacter: 0.0015, // updated: 2026-11-13 from developers.openai.com/api/docs/pricing (tts-1, $15/1M chars)
      },
      {
        id: TtsModelId.OPENAI_ONYX,
        apiProvider: ApiProvider.EDEN_AI_TTS,
        providerModel: "openai/tts-1:onyx",
        creditCostPerCharacter: 0.0016, // updated: 2026-11-13 from api.edenai.run
      },
      {
        id: TtsModelId.OPENAI_ONYX,
        apiProvider: ApiProvider.UNBOTTLED,
        providerModel: "openai-onyx",
        creditCostPerCharacter: 0.0025, // updated: 2026-12-04 from unbottled.ai
      },
    ],
  },
  [TtsModelId.OPENAI_ECHO]: {
    name: "Echo",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "openAI",
    description: "textToSpeech.models.descriptions.openaiEcho",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-04-03 from tts-deterministic
    outputs: ["audio"], // updated: 2026-04-03 from tts-deterministic
    voiceMeta: { gender: "male", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.OPENAI_ECHO,
        apiProvider: ApiProvider.OPENAI_TTS,
        providerModel: "echo",
        creditCostPerCharacter: 0.0015, // updated: 2026-11-13 from developers.openai.com/api/docs/pricing (tts-1, $15/1M chars)
      },
      {
        id: TtsModelId.OPENAI_ECHO,
        apiProvider: ApiProvider.UNBOTTLED,
        providerModel: "openai-echo",
        creditCostPerCharacter: 0.0025, // updated: 2026-12-04 from unbottled.ai
      },
    ],
  },
  [TtsModelId.OPENAI_SHIMMER]: {
    name: "Shimmer",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "openAI",
    description: "textToSpeech.models.descriptions.openaiShimmer",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-04-03 from tts-deterministic
    outputs: ["audio"], // updated: 2026-04-03 from tts-deterministic
    voiceMeta: { gender: "female", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.OPENAI_SHIMMER,
        apiProvider: ApiProvider.OPENAI_TTS,
        providerModel: "shimmer",
        creditCostPerCharacter: 0.0015, // updated: 2026-11-13 from developers.openai.com/api/docs/pricing (tts-1, $15/1M chars)
      },
      {
        id: TtsModelId.OPENAI_SHIMMER,
        apiProvider: ApiProvider.UNBOTTLED,
        providerModel: "openai-shimmer",
        creditCostPerCharacter: 0.0025, // updated: 2026-12-04 from unbottled.ai
      },
    ],
  },
  [TtsModelId.OPENAI_FABLE]: {
    name: "Fable",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "openAI",
    description: "textToSpeech.models.descriptions.openaiFable",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-04-03 from tts-deterministic
    outputs: ["audio"], // updated: 2026-04-03 from tts-deterministic
    voiceMeta: { gender: "male", style: "expressive", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.OPENAI_FABLE,
        apiProvider: ApiProvider.OPENAI_TTS,
        providerModel: "fable",
        creditCostPerCharacter: 0.0015, // updated: 2026-11-13 from developers.openai.com/api/docs/pricing (tts-1, $15/1M chars)
      },
      {
        id: TtsModelId.OPENAI_FABLE,
        apiProvider: ApiProvider.UNBOTTLED,
        providerModel: "openai-fable",
        creditCostPerCharacter: 0.0025, // updated: 2026-12-04 from unbottled.ai
      },
    ],
  },
  [TtsModelId.ELEVENLABS_RACHEL]: {
    name: "Rachel",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsRachel",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-04-03 from tts-deterministic
    outputs: ["audio"], // updated: 2026-04-03 from tts-deterministic
    voiceMeta: { gender: "female", style: "calm", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_RACHEL,
        apiProvider: ApiProvider.ELEVENLABS,
        providerModel: "eleven_v4:21m00Tcm4TlvDq8ikWAM",
        creditCostPerCharacter: 0.008, // updated: 2026-11-17 from elevenlabs.io/pricing/api (v4, $0.08/1K chars)
      },
      {
        id: TtsModelId.ELEVENLABS_RACHEL,
        apiProvider: ApiProvider.UNBOTTLED,
        providerModel: "elevenlabs-rachel",
        creditCostPerCharacter: 0.0129, // updated: 2026-12-04 from unbottled.ai
      },
    ],
  },
  [TtsModelId.ELEVENLABS_JOSH]: {
    name: "Josh",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsJosh",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-04-03 from tts-deterministic
    outputs: ["audio"], // updated: 2026-04-03 from tts-deterministic
    voiceMeta: { gender: "male", style: "deep", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_JOSH,
        apiProvider: ApiProvider.ELEVENLABS,
        providerModel: "eleven_v4:TxGEqnHWrfWFTfGW9XjX",
        creditCostPerCharacter: 0.008, // updated: 2026-11-17 from elevenlabs.io/pricing/api (v4, $0.08/1K chars)
      },
      {
        id: TtsModelId.ELEVENLABS_JOSH,
        apiProvider: ApiProvider.UNBOTTLED,
        providerModel: "elevenlabs-josh",
        creditCostPerCharacter: 0.0129, // updated: 2026-12-04 from unbottled.ai
      },
    ],
  },
  [TtsModelId.ELEVENLABS_BELLA]: {
    name: "Bella",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsBella",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-04-03 from tts-deterministic
    outputs: ["audio"], // updated: 2026-04-03 from tts-deterministic
    voiceMeta: { gender: "female", style: "friendly", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_BELLA,
        apiProvider: ApiProvider.ELEVENLABS,
        providerModel: "eleven_v4:EXAVITQu4vr4xnSDxMaL",
        creditCostPerCharacter: 0.008, // updated: 2026-11-17 from elevenlabs.io/pricing/api (v4, $0.08/1K chars)
      },
      {
        id: TtsModelId.ELEVENLABS_BELLA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4:bella",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
      {
        id: TtsModelId.ELEVENLABS_BELLA,
        apiProvider: ApiProvider.UNBOTTLED,
        providerModel: "elevenlabs-bella",
        creditCostPerCharacter: 0.0129, // updated: 2026-12-04 from unbottled.ai
      },
    ],
  },
  [TtsModelId.ELEVENLABS_ADAM]: {
    name: "Adam",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsAdam",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-04-03 from tts-deterministic
    outputs: ["audio"], // updated: 2026-04-03 from tts-deterministic
    voiceMeta: { gender: "male", style: "authoritative", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_ADAM,
        apiProvider: ApiProvider.ELEVENLABS,
        providerModel: "eleven_v4:pNInz6obpgDQGcFmaJgB",
        creditCostPerCharacter: 0.008, // updated: 2026-11-17 from elevenlabs.io/pricing/api (v4, $0.08/1K chars)
      },
      {
        id: TtsModelId.ELEVENLABS_ADAM,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4:adam",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
      {
        id: TtsModelId.ELEVENLABS_ADAM,
        apiProvider: ApiProvider.UNBOTTLED,
        providerModel: "elevenlabs-adam",
        creditCostPerCharacter: 0.0129, // updated: 2026-12-04 from unbottled.ai
      },
    ],
  },
  [TtsModelId.ELEVENLABS_RACHEL_TURBO]: {
    name: "Rachel (Turbo)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsRachelTurbo",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-04-03 from tts-deterministic
    outputs: ["audio"], // updated: 2026-04-03 from tts-deterministic
    voiceMeta: { gender: "female", style: "calm", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.FAST],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_RACHEL_TURBO,
        apiProvider: ApiProvider.ELEVENLABS,
        providerModel: "eleven_v4_turbo:21m00Tcm4TlvDq8ikWAM",
        creditCostPerCharacter: 0.004, // updated: 2026-11-17 from elevenlabs.io/pricing/api (v4 Turbo, $0.04/1K chars)
      },
      {
        id: TtsModelId.ELEVENLABS_RACHEL_TURBO,
        apiProvider: ApiProvider.UNBOTTLED,
        providerModel: "elevenlabs-rachel-turbo",
        creditCostPerCharacter: 0.0065, // updated: 2026-12-04 from unbottled.ai
      },
    ],
  },
  [TtsModelId.ELEVENLABS_JOSH_TURBO]: {
    name: "Josh (Turbo)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsJoshTurbo",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-04-03 from tts-deterministic
    outputs: ["audio"], // updated: 2026-04-03 from tts-deterministic
    voiceMeta: { gender: "male", style: "deep", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.FAST],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_JOSH_TURBO,
        apiProvider: ApiProvider.ELEVENLABS,
        providerModel: "eleven_v4_turbo:TxGEqnHWrfWFTfGW9XjX",
        creditCostPerCharacter: 0.004, // updated: 2026-11-17 from elevenlabs.io/pricing/api (v4 Turbo, $0.04/1K chars)
      },
      {
        id: TtsModelId.ELEVENLABS_JOSH_TURBO,
        apiProvider: ApiProvider.UNBOTTLED,
        providerModel: "elevenlabs-josh-turbo",
        creditCostPerCharacter: 0.0065, // updated: 2026-12-04 from unbottled.ai
      },
    ],
  },
  [TtsModelId.ELEVENLABS_BELLA_TURBO]: {
    name: "Bella (Turbo)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsBellaTurbo",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-04-03 from tts-deterministic
    outputs: ["audio"], // updated: 2026-04-03 from tts-deterministic
    voiceMeta: { gender: "female", style: "friendly", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.FAST],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_BELLA_TURBO,
        apiProvider: ApiProvider.ELEVENLABS,
        providerModel: "eleven_v4_turbo:EXAVITQu4vr4xnSDxMaL",
        creditCostPerCharacter: 0.004, // updated: 2026-11-17 from elevenlabs.io/pricing/api (v4 Turbo, $0.04/1K chars)
      },
      {
        id: TtsModelId.ELEVENLABS_BELLA_TURBO,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4-turbo:bella",
        creditCostPerCharacter: 0.004, // updated: 2026-12-06 from openrouter-audio-api ($40/1M chars)
      },
      {
        id: TtsModelId.ELEVENLABS_BELLA_TURBO,
        apiProvider: ApiProvider.UNBOTTLED,
        providerModel: "elevenlabs-bella-turbo",
        creditCostPerCharacter: 0.0065, // updated: 2026-12-04 from unbottled.ai
      },
    ],
  },
  [TtsModelId.ELEVENLABS_ADAM_TURBO]: {
    name: "Adam (Turbo)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsAdamTurbo",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-04-03 from tts-deterministic
    outputs: ["audio"], // updated: 2026-04-03 from tts-deterministic
    voiceMeta: { gender: "male", style: "authoritative", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.FAST],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_ADAM_TURBO,
        apiProvider: ApiProvider.ELEVENLABS,
        providerModel: "eleven_v4_turbo:pNInz6obpgDQGcFmaJgB",
        creditCostPerCharacter: 0.004, // updated: 2026-11-17 from elevenlabs.io/pricing/api (v4 Turbo, $0.04/1K chars)
      },
      {
        id: TtsModelId.ELEVENLABS_ADAM_TURBO,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4-turbo:adam",
        creditCostPerCharacter: 0.004, // updated: 2026-12-06 from openrouter-audio-api ($40/1M chars)
      },
      {
        id: TtsModelId.ELEVENLABS_ADAM_TURBO,
        apiProvider: ApiProvider.UNBOTTLED,
        providerModel: "elevenlabs-adam-turbo",
        creditCostPerCharacter: 0.0065, // updated: 2026-12-04 from unbottled.ai
      },
    ],
  },
  [TtsModelId.KOKORO_BELLA]: {
    name: "Bella (Kokoro)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroBella",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-11-09 from tts-deterministic
    outputs: ["audio"], // updated: 2026-11-09 from tts-deterministic
    voiceMeta: { gender: "female", style: "warm", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_BELLA,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Kokoro-82m:af_bella",
        creditCostPerCharacter: 0.00017, // updated: 2026-11-13 from nano-gpt.com/api/v1/audio-models ($0.0017/1K chars)
      },
      {
        id: TtsModelId.KOKORO_BELLA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:af_bella",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
      {
        id: TtsModelId.KOKORO_BELLA,
        apiProvider: ApiProvider.UNBOTTLED,
        providerModel: "kokoro-bella",
        creditCostPerCharacter: 0.0003, // updated: 2026-12-04 from unbottled.ai
      },
    ],
  },
  [TtsModelId.KOKORO_SARAH]: {
    name: "Sarah (Kokoro)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroSarah",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-11-09 from tts-deterministic
    outputs: ["audio"], // updated: 2026-11-09 from tts-deterministic
    voiceMeta: { gender: "female", style: "clear", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_SARAH,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Kokoro-82m:af_sarah",
        creditCostPerCharacter: 0.00017, // updated: 2026-11-13 from nano-gpt.com/api/v1/audio-models ($0.0017/1K chars)
      },
      {
        id: TtsModelId.KOKORO_SARAH,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:af_sarah",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
      {
        id: TtsModelId.KOKORO_SARAH,
        apiProvider: ApiProvider.UNBOTTLED,
        providerModel: "kokoro-sarah",
        creditCostPerCharacter: 0.0003, // updated: 2026-12-04 from unbottled.ai
      },
    ],
  },
  [TtsModelId.KOKORO_NICOLE]: {
    name: "Nicole (Kokoro)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroNicole",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-11-09 from tts-deterministic
    outputs: ["audio"], // updated: 2026-11-09 from tts-deterministic
    voiceMeta: { gender: "female", style: "soft", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_NICOLE,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Kokoro-82m:af_nicole",
        creditCostPerCharacter: 0.00017, // updated: 2026-11-13 from nano-gpt.com/api/v1/audio-models ($0.0017/1K chars)
      },
      {
        id: TtsModelId.KOKORO_NICOLE,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:af_nicole",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
      {
        id: TtsModelId.KOKORO_NICOLE,
        apiProvider: ApiProvider.UNBOTTLED,
        providerModel: "kokoro-nicole",
        creditCostPerCharacter: 0.0003, // updated: 2026-12-04 from unbottled.ai
      },
    ],
  },
  [TtsModelId.KOKORO_ADAM]: {
    name: "Adam (Kokoro)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroAdam",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-11-09 from tts-deterministic
    outputs: ["audio"], // updated: 2026-11-09 from tts-deterministic
    voiceMeta: { gender: "male", style: "steady", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_ADAM,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Kokoro-82m:am_adam",
        creditCostPerCharacter: 0.00017, // updated: 2026-11-13 from nano-gpt.com/api/v1/audio-models ($0.0017/1K chars)
      },
      {
        id: TtsModelId.KOKORO_ADAM,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:am_adam",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
      {
        id: TtsModelId.KOKORO_ADAM,
        apiProvider: ApiProvider.UNBOTTLED,
        providerModel: "kokoro-adam",
        creditCostPerCharacter: 0.0003, // updated: 2026-12-04 from unbottled.ai
      },
    ],
  },
  [TtsModelId.KOKORO_MICHAEL]: {
    name: "Michael (Kokoro)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroMichael",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-11-09 from tts-deterministic
    outputs: ["audio"], // updated: 2026-11-09 from tts-deterministic
    voiceMeta: { gender: "male", style: "confident", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_MICHAEL,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Kokoro-82m:am_michael",
        creditCostPerCharacter: 0.00017, // updated: 2026-11-13 from nano-gpt.com/api/v1/audio-models ($0.0017/1K chars)
      },
      {
        id: TtsModelId.KOKORO_MICHAEL,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:am_michael",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
      {
        id: TtsModelId.KOKORO_MICHAEL,
        apiProvider: ApiProvider.UNBOTTLED,
        providerModel: "kokoro-michael",
        creditCostPerCharacter: 0.0003, // updated: 2026-12-04 from unbottled.ai
      },
    ],
  },
  [TtsModelId.KOKORO_EMMA]: {
    name: "Emma (Kokoro)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroEmma",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-11-09 from tts-deterministic
    outputs: ["audio"], // updated: 2026-11-09 from tts-deterministic
    voiceMeta: { gender: "female", style: "british", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_EMMA,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Kokoro-82m:bf_emma",
        creditCostPerCharacter: 0.00017, // updated: 2026-11-13 from nano-gpt.com/api/v1/audio-models ($0.0017/1K chars)
      },
      {
        id: TtsModelId.KOKORO_EMMA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:bf_emma",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
      {
        id: TtsModelId.KOKORO_EMMA,
        apiProvider: ApiProvider.UNBOTTLED,
        providerModel: "kokoro-emma",
        creditCostPerCharacter: 0.0003, // updated: 2026-12-04 from unbottled.ai
      },
    ],
  },
  [TtsModelId.KOKORO_GEORGE]: {
    name: "George (Kokoro)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroGeorge",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-11-09 from tts-deterministic
    outputs: ["audio"], // updated: 2026-11-09 from tts-deterministic
    voiceMeta: { gender: "male", style: "british", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_GEORGE,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Kokoro-82m:bm_george",
        creditCostPerCharacter: 0.00017, // updated: 2026-11-13 from nano-gpt.com/api/v1/audio-models ($0.0017/1K chars)
      },
      {
        id: TtsModelId.KOKORO_GEORGE,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:bm_george",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
      {
        id: TtsModelId.KOKORO_GEORGE,
        apiProvider: ApiProvider.UNBOTTLED,
        providerModel: "kokoro-george",
        creditCostPerCharacter: 0.0003, // updated: 2026-12-04 from unbottled.ai
      },
    ],
  },
  [TtsModelId.VOXTRAL_PAUL]: {
    name: "Paul (Voxtral Mini)",
    commercialUse: commercialUse.restricted(
      CommercialUseReason.NON_COMMERCIAL_LICENSE,
    ),
    by: "mistralAI",
    description: "textToSpeech.models.descriptions.voxtralPaul",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"],
    outputs: ["audio"],
    voiceMeta: { gender: "male", style: "neutral", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.VOXTRAL_PAUL,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "voxtral-mini-tts-3-0:en_paul_neutral",
        creditCostPerCharacter: 0.00221, // updated: 2026-11-21 from nano-gpt-api
      },
    ],
  },
  [TtsModelId.INWORLD_MINI_ASHLEY]: {
    name: "Ashley (Inworld)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "inworld",
    description: "textToSpeech.models.descriptions.inworldAshley",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-11-09 from tts-deterministic
    outputs: ["audio"], // updated: 2026-11-09 from tts-deterministic
    voiceMeta: { gender: "female", style: "lively", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.INWORLD_MINI_ASHLEY,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "inworld-tts-1.5-mini:Ashley",
        creditCostPerCharacter: 0.00102, // updated: 2026-11-13 from nano-gpt.com/api/v1/audio-models ($0.0102/1K chars)
      },
      {
        id: TtsModelId.INWORLD_MINI_ASHLEY,
        apiProvider: ApiProvider.UNBOTTLED,
        providerModel: "inworld-mini-ashley",
        creditCostPerCharacter: 0.0017, // updated: 2026-12-04 from unbottled.ai
      },
    ],
  },
  [TtsModelId.POLLY_CAMILA]: {
    name: "Camila (Amazon Polly)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "amazon",
    description: "textToSpeech.models.descriptions.pollyCamila",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"],
    outputs: ["audio"],
    voiceMeta: { gender: "female", style: "warm", language: "pt-BR" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.POLLY_CAMILA,
        apiProvider: ApiProvider.EDEN_AI_TTS,
        providerModel: "amazon/neural:Camila",
        creditCostPerCharacter: 0.0017, // updated: 2026-12-06 from eden-ai (Eden AI catalog $0.016 per 1,000 characters + 5.5% platform fee)
      },
    ],
  },
  [TtsModelId.POLLY_INES]: {
    name: "Inês (Amazon Polly)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "amazon",
    description: "textToSpeech.models.descriptions.pollyInes",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"],
    outputs: ["audio"],
    voiceMeta: { gender: "female", style: "warm", language: "pt-PT" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.POLLY_INES,
        apiProvider: ApiProvider.EDEN_AI_TTS,
        providerModel: "amazon/neural:Ines",
        creditCostPerCharacter: 0.0017, // updated: 2026-12-06 from eden-ai (Eden AI catalog $0.016 per 1,000 characters + 5.5% platform fee)
      },
    ],
  },
  [TtsModelId.INWORLD_MINI_MAITE]: {
    name: "Maitê (Inworld)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "inworld",
    description: "textToSpeech.models.descriptions.inworldMaite",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-11-09 from tts-deterministic
    outputs: ["audio"], // updated: 2026-11-09 from tts-deterministic
    voiceMeta: { gender: "female", style: "warm", language: "pt-BR" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.INWORLD_MINI_MAITE,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "inworld-tts-1.5-mini:Maitê",
        creditCostPerCharacter: 0.00102, // updated: 2026-11-13 from nano-gpt.com/api/v1/audio-models ($0.0102/1K chars)
      },
    ],
  },
  [TtsModelId.INWORLD_MINI_CRAIG]: {
    name: "Craig (Inworld)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "inworld",
    description: "textToSpeech.models.descriptions.inworldCraig",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-11-09 from tts-deterministic
    outputs: ["audio"], // updated: 2026-11-09 from tts-deterministic
    voiceMeta: { gender: "male", style: "british", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.INWORLD_MINI_CRAIG,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "inworld-tts-1.5-mini:Craig",
        creditCostPerCharacter: 0.00102, // updated: 2026-11-13 from nano-gpt.com/api/v1/audio-models ($0.0102/1K chars)
      },
      {
        id: TtsModelId.INWORLD_MINI_CRAIG,
        apiProvider: ApiProvider.UNBOTTLED,
        providerModel: "inworld-mini-craig",
        creditCostPerCharacter: 0.0017, // updated: 2026-12-04 from unbottled.ai
      },
    ],
  },
  [TtsModelId.XAI_EVE]: {
    name: "Eve (xAI)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "xai",
    description: "textToSpeech.models.descriptions.xaiEve",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-11-09 from tts-deterministic
    outputs: ["audio"], // updated: 2026-11-09 from tts-deterministic
    voiceMeta: { gender: "female", style: "expressive", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.XAI_EVE,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "xai-tts:Eve",
        creditCostPerCharacter: 0.00165, // updated: 2026-11-13 from nano-gpt.com/api/v1/audio-models ($0.0165/1K chars)
      },
      {
        id: TtsModelId.XAI_EVE,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "x-ai/grok-voice-tts-1.0:eve",
        creditCostPerCharacter: 0.0015, // updated: 2026-12-06 from openrouter-audio-api ($15/1M chars)
      },
      {
        id: TtsModelId.XAI_EVE,
        apiProvider: ApiProvider.UNBOTTLED,
        providerModel: "xai-eve",
        creditCostPerCharacter: 0.0027, // updated: 2026-12-04 from unbottled.ai
      },
    ],
  },
  [TtsModelId.GEMINI_ZEPHYR]: {
    name: "Zephyr (Gemini)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "google",
    description: "textToSpeech.models.descriptions.geminiZephyr",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-11-09 from tts-deterministic
    outputs: ["audio"], // updated: 2026-11-09 from tts-deterministic
    voiceMeta: { gender: "female", style: "bright", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.GEMINI_ZEPHYR,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "google/gemini-3.8-flash-lite-tts:Zephyr",
        creditCostPerCharacter: 0.003, // updated: 2026-11-13 from nano-gpt.com/api/v1/audio-models ($0.03/1K chars)
      },
      {
        id: TtsModelId.GEMINI_ZEPHYR,
        apiProvider: ApiProvider.UNBOTTLED,
        providerModel: "gemini-zephyr",
        creditCostPerCharacter: 0.0049, // updated: 2026-12-04 from unbottled.ai
      },
    ],
  },
  [TtsModelId.GEMINI_PUCK]: {
    name: "Puck (Gemini)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "google",
    description: "textToSpeech.models.descriptions.geminiPuck",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-11-09 from tts-deterministic
    outputs: ["audio"], // updated: 2026-11-09 from tts-deterministic
    voiceMeta: { gender: "male", style: "upbeat", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.GEMINI_PUCK,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "google/gemini-3.8-flash-lite-tts:Puck",
        creditCostPerCharacter: 0.003, // updated: 2026-11-13 from nano-gpt.com/api/v1/audio-models ($0.03/1K chars)
      },
      {
        id: TtsModelId.GEMINI_PUCK,
        apiProvider: ApiProvider.UNBOTTLED,
        providerModel: "gemini-puck",
        creditCostPerCharacter: 0.0049, // updated: 2026-12-04 from unbottled.ai
      },
    ],
  },
  [TtsModelId.QWEN3_TTS_RYAN]: {
    name: "Ryan (Qwen3 TTS)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "alibaba",
    description: "textToSpeech.models.descriptions.qwen3Ryan",
    contextWindow: 0,
    parameterCount: 1.7,
    icon: "volume-2",
    inputs: ["text"],
    outputs: ["audio"],
    voiceMeta: { gender: "male" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.OPEN,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.QWEN3_TTS_RYAN,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "qwen/qwen3-tts-1.7b:ryan",
        creditCostPerCharacter: 0.002, // updated: 2026-11-24 from openrouter-audio-api ($20/1M chars)
      },
    ],
  },
  [TtsModelId.ORPHEUS_TARA]: {
    name: "Tara (Orpheus)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "canopyLabs",
    description: "textToSpeech.models.descriptions.orpheusTara",
    contextWindow: 0,
    parameterCount: 3,
    icon: "volume-2",
    inputs: ["text"],
    outputs: ["audio"],
    voiceMeta: { gender: "female", language: "en", style: "expressive" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.OPEN,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ORPHEUS_TARA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "canopylabs/orpheus-3b-0.1-ft:tara",
        creditCostPerCharacter: 0.0015, // updated: 2026-11-24 from openrouter-audio-api (up to $15/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_GEORGE]: {
    name: "George (ElevenLabs)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "warm", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_GEORGE,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4:george",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_GEORGE_TURBO]: {
    name: "George (ElevenLabs Turbo)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4TurboVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "warm", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.FAST],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_GEORGE_TURBO,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4-turbo:george",
        creditCostPerCharacter: 0.004, // updated: 2026-12-06 from openrouter-audio-api ($40/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_GEORGE_V3]: {
    name: "George (ElevenLabs v3)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV3Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "warm", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_GEORGE_V3,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v3:george",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_SARAH]: {
    name: "Sarah (ElevenLabs)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "soft", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_SARAH,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4:sarah",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_SARAH_TURBO]: {
    name: "Sarah (ElevenLabs Turbo)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4TurboVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "soft", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.FAST],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_SARAH_TURBO,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4-turbo:sarah",
        creditCostPerCharacter: 0.004, // updated: 2026-12-06 from openrouter-audio-api ($40/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_SARAH_V3]: {
    name: "Sarah (ElevenLabs v3)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV3Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "soft", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_SARAH_V3,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v3:sarah",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_ADAM_V3]: {
    name: "Adam (ElevenLabs v3)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV3Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "authoritative", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_ADAM_V3,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v3:adam",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_ALICE]: {
    name: "Alice (ElevenLabs)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "clear", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_ALICE,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4:alice",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_ALICE_TURBO]: {
    name: "Alice (ElevenLabs Turbo)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4TurboVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "clear", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.FAST],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_ALICE_TURBO,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4-turbo:alice",
        creditCostPerCharacter: 0.004, // updated: 2026-12-06 from openrouter-audio-api ($40/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_ALICE_V3]: {
    name: "Alice (ElevenLabs v3)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV3Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "clear", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_ALICE_V3,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v3:alice",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_BELLA_V3]: {
    name: "Bella (ElevenLabs v3)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV3Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "friendly", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_BELLA_V3,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v3:bella",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_BILL]: {
    name: "Bill (ElevenLabs)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "steady", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_BILL,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4:bill",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_BILL_TURBO]: {
    name: "Bill (ElevenLabs Turbo)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4TurboVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "steady", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.FAST],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_BILL_TURBO,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4-turbo:bill",
        creditCostPerCharacter: 0.004, // updated: 2026-12-06 from openrouter-audio-api ($40/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_BILL_V3]: {
    name: "Bill (ElevenLabs v3)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV3Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "steady", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_BILL_V3,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v3:bill",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_BRIAN]: {
    name: "Brian (ElevenLabs)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "deep", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_BRIAN,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4:brian",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_BRIAN_TURBO]: {
    name: "Brian (ElevenLabs Turbo)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4TurboVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "deep", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.FAST],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_BRIAN_TURBO,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4-turbo:brian",
        creditCostPerCharacter: 0.004, // updated: 2026-12-06 from openrouter-audio-api ($40/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_BRIAN_V3]: {
    name: "Brian (ElevenLabs v3)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV3Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "deep", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_BRIAN_V3,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v3:brian",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_CALLUM]: {
    name: "Callum (ElevenLabs)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "expressive", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_CALLUM,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4:callum",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_CALLUM_TURBO]: {
    name: "Callum (ElevenLabs Turbo)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4TurboVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "expressive", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.FAST],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_CALLUM_TURBO,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4-turbo:callum",
        creditCostPerCharacter: 0.004, // updated: 2026-12-06 from openrouter-audio-api ($40/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_CALLUM_V3]: {
    name: "Callum (ElevenLabs v3)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV3Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "expressive", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_CALLUM_V3,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v3:callum",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_CHARLIE]: {
    name: "Charlie (ElevenLabs)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "conversational", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_CHARLIE,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4:charlie",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_CHARLIE_TURBO]: {
    name: "Charlie (ElevenLabs Turbo)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4TurboVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "conversational", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.FAST],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_CHARLIE_TURBO,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4-turbo:charlie",
        creditCostPerCharacter: 0.004, // updated: 2026-12-06 from openrouter-audio-api ($40/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_CHARLIE_V3]: {
    name: "Charlie (ElevenLabs v3)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV3Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "conversational", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_CHARLIE_V3,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v3:charlie",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_CHRIS]: {
    name: "Chris (ElevenLabs)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "friendly", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_CHRIS,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4:chris",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_CHRIS_TURBO]: {
    name: "Chris (ElevenLabs Turbo)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4TurboVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "friendly", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.FAST],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_CHRIS_TURBO,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4-turbo:chris",
        creditCostPerCharacter: 0.004, // updated: 2026-12-06 from openrouter-audio-api ($40/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_CHRIS_V3]: {
    name: "Chris (ElevenLabs v3)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV3Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "friendly", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_CHRIS_V3,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v3:chris",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_DANIEL]: {
    name: "Daniel (ElevenLabs)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "authoritative", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_DANIEL,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4:daniel",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_DANIEL_TURBO]: {
    name: "Daniel (ElevenLabs Turbo)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4TurboVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "authoritative", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.FAST],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_DANIEL_TURBO,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4-turbo:daniel",
        creditCostPerCharacter: 0.004, // updated: 2026-12-06 from openrouter-audio-api ($40/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_DANIEL_V3]: {
    name: "Daniel (ElevenLabs v3)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV3Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "authoritative", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_DANIEL_V3,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v3:daniel",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_ERIC]: {
    name: "Eric (ElevenLabs)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "calm", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_ERIC,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4:eric",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_ERIC_TURBO]: {
    name: "Eric (ElevenLabs Turbo)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4TurboVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "calm", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.FAST],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_ERIC_TURBO,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4-turbo:eric",
        creditCostPerCharacter: 0.004, // updated: 2026-12-06 from openrouter-audio-api ($40/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_ERIC_V3]: {
    name: "Eric (ElevenLabs v3)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV3Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "calm", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_ERIC_V3,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v3:eric",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_HARRY]: {
    name: "Harry (ElevenLabs)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "expressive", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_HARRY,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4:harry",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_HARRY_TURBO]: {
    name: "Harry (ElevenLabs Turbo)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4TurboVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "expressive", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.FAST],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_HARRY_TURBO,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4-turbo:harry",
        creditCostPerCharacter: 0.004, // updated: 2026-12-06 from openrouter-audio-api ($40/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_HARRY_V3]: {
    name: "Harry (ElevenLabs v3)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV3Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "expressive", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_HARRY_V3,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v3:harry",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_JESSICA]: {
    name: "Jessica (ElevenLabs)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "bright", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_JESSICA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4:jessica",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_JESSICA_TURBO]: {
    name: "Jessica (ElevenLabs Turbo)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4TurboVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "bright", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.FAST],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_JESSICA_TURBO,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4-turbo:jessica",
        creditCostPerCharacter: 0.004, // updated: 2026-12-06 from openrouter-audio-api ($40/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_JESSICA_V3]: {
    name: "Jessica (ElevenLabs v3)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV3Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "bright", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_JESSICA_V3,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v3:jessica",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_LAURA]: {
    name: "Laura (ElevenLabs)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "upbeat", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_LAURA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4:laura",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_LAURA_TURBO]: {
    name: "Laura (ElevenLabs Turbo)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4TurboVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "upbeat", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.FAST],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_LAURA_TURBO,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4-turbo:laura",
        creditCostPerCharacter: 0.004, // updated: 2026-12-06 from openrouter-audio-api ($40/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_LAURA_V3]: {
    name: "Laura (ElevenLabs v3)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV3Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "upbeat", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_LAURA_V3,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v3:laura",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_LIAM]: {
    name: "Liam (ElevenLabs)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "lively", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_LIAM,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4:liam",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_LIAM_TURBO]: {
    name: "Liam (ElevenLabs Turbo)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4TurboVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "lively", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.FAST],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_LIAM_TURBO,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4-turbo:liam",
        creditCostPerCharacter: 0.004, // updated: 2026-12-06 from openrouter-audio-api ($40/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_LIAM_V3]: {
    name: "Liam (ElevenLabs v3)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV3Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "lively", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_LIAM_V3,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v3:liam",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_LILY]: {
    name: "Lily (ElevenLabs)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "british", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_LILY,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4:lily",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_LILY_TURBO]: {
    name: "Lily (ElevenLabs Turbo)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4TurboVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "british", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.FAST],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_LILY_TURBO,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4-turbo:lily",
        creditCostPerCharacter: 0.004, // updated: 2026-12-06 from openrouter-audio-api ($40/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_LILY_V3]: {
    name: "Lily (ElevenLabs v3)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV3Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "british", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_LILY_V3,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v3:lily",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_MATILDA]: {
    name: "Matilda (ElevenLabs)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "confident", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_MATILDA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4:matilda",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_MATILDA_TURBO]: {
    name: "Matilda (ElevenLabs Turbo)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4TurboVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "confident", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.FAST],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_MATILDA_TURBO,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4-turbo:matilda",
        creditCostPerCharacter: 0.004, // updated: 2026-12-06 from openrouter-audio-api ($40/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_MATILDA_V3]: {
    name: "Matilda (ElevenLabs v3)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV3Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "confident", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_MATILDA_V3,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v3:matilda",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_RIVER]: {
    name: "River (ElevenLabs)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "neutral", style: "calm", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_RIVER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4:river",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_RIVER_TURBO]: {
    name: "River (ElevenLabs Turbo)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4TurboVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "neutral", style: "calm", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.FAST],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_RIVER_TURBO,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4-turbo:river",
        creditCostPerCharacter: 0.004, // updated: 2026-12-06 from openrouter-audio-api ($40/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_RIVER_V3]: {
    name: "River (ElevenLabs v3)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV3Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "neutral", style: "calm", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_RIVER_V3,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v3:river",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_ROGER]: {
    name: "Roger (ElevenLabs)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "conversational", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_ROGER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4:roger",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_ROGER_TURBO]: {
    name: "Roger (ElevenLabs Turbo)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4TurboVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "conversational", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.FAST],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_ROGER_TURBO,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4-turbo:roger",
        creditCostPerCharacter: 0.004, // updated: 2026-12-06 from openrouter-audio-api ($40/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_ROGER_V3]: {
    name: "Roger (ElevenLabs v3)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV3Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "conversational", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_ROGER_V3,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v3:roger",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_WILL]: {
    name: "Will (ElevenLabs)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "friendly", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_WILL,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4:will",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_WILL_TURBO]: {
    name: "Will (ElevenLabs Turbo)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV4TurboVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "friendly", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.FAST],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_WILL_TURBO,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v4-turbo:will",
        creditCostPerCharacter: 0.004, // updated: 2026-12-06 from openrouter-audio-api ($40/1M chars)
      },
    ],
  },
  [TtsModelId.ELEVENLABS_WILL_V3]: {
    name: "Will (ElevenLabs v3)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "elevenlabs",
    description: "textToSpeech.models.descriptions.elevenlabsV3Voice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "friendly", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ELEVENLABS_WILL_V3,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "elevenlabs/eleven-v3:will",
        creditCostPerCharacter: 0.008, // updated: 2026-12-06 from openrouter-audio-api ($80/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_EXPRESSIVE_NARRATOR]: {
    name: "Expressive Narrator (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "expressive", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_EXPRESSIVE_NARRATOR,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_expressive_narrator",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_RADIANT_GIRL]: {
    name: "Radiant Girl (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "bright", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_RADIANT_GIRL,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_radiant_girl",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_MAGNETIC_MAN]: {
    name: "Magnetic Man (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "deep", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_MAGNETIC_MAN,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_magnetic_voiced_man",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_COMPELLING_LADY]: {
    name: "Compelling Lady (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "confident", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_COMPELLING_LADY,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_compelling_lady1",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_AUSSIE_BLOKE]: {
    name: "Aussie Bloke (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "conversational", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_AUSSIE_BLOKE,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_Aussie_Bloke",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_CAPTIVATING_WOMAN]: {
    name: "Captivating Woman (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "warm", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_CAPTIVATING_WOMAN,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_captivating_female1",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_UPBEAT_WOMAN]: {
    name: "Upbeat Woman (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "upbeat", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_UPBEAT_WOMAN,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_Upbeat_Woman",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_TRUSTWORTHY_MAN]: {
    name: "Trustworthy Man (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "steady", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_TRUSTWORTHY_MAN,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_Trustworth_Man",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_CALM_WOMAN]: {
    name: "Calm Woman (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "calm", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_CALM_WOMAN,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_CalmWoman",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_UPSET_GIRL]: {
    name: "Upset Girl (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "expressive", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_UPSET_GIRL,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_UpsetGirl",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_GENTLE_MAN]: {
    name: "Gentle Man (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "soft", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_GENTLE_MAN,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_Gentle-voiced_man",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_WHISPERING_GIRL]: {
    name: "Whispering Girl (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "soft", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_WHISPERING_GIRL,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_Whispering_girl",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_DILIGENT_MAN]: {
    name: "Diligent Man (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "steady", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_DILIGENT_MAN,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_Diligent_Man",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_GRACEFUL_LADY]: {
    name: "Graceful Lady (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "calm", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_GRACEFUL_LADY,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_Graceful_Lady",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_RESERVED_YOUNG_MAN]: {
    name: "Reserved Young Man (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "calm", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_RESERVED_YOUNG_MAN,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_ReservedYoungMan",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_PLAYFUL_GIRL]: {
    name: "Playful Girl (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "lively", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_PLAYFUL_GIRL,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_PlayfulGirl",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_DEEP_VOICE_MAN]: {
    name: "Deep Voice Man (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "deep", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_DEEP_VOICE_MAN,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_ManWithDeepVoice",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_MATURE_PARTNER]: {
    name: "Mature Partner (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "warm", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_MATURE_PARTNER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_MaturePartner",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_FRIENDLY_PERSON]: {
    name: "Friendly Person (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "neutral", style: "friendly", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_FRIENDLY_PERSON,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_FriendlyPerson",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_MATURE_BOSS]: {
    name: "Mature Boss (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "authoritative", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_MATURE_BOSS,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_MatureBoss",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_DEBATER]: {
    name: "Debater (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "confident", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_DEBATER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_Debator",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_LOVELY_GIRL]: {
    name: "Lovely Girl (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "friendly", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_LOVELY_GIRL,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_LovelyGirl",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_STEADY_MENTOR]: {
    name: "Steady Mentor (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "steady", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_STEADY_MENTOR,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_Steadymentor",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_DEEP_VOICED_GENTLEMAN]: {
    name: "Deep-Voiced Gentleman (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "deep", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_DEEP_VOICED_GENTLEMAN,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_Deep-VoicedGentleman",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_WISE_LADY]: {
    name: "Wise Lady (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "warm", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_WISE_LADY,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_Wiselady",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_CAPTIVATING_STORYTELLER]: {
    name: "Captivating Storyteller (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "expressive", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_CAPTIVATING_STORYTELLER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_CaptivatingStoryteller",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_DECENT_YOUNG_MAN]: {
    name: "Decent Young Man (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "friendly", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_DECENT_YOUNG_MAN,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_DecentYoungMan",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_SENTIMENTAL_LADY]: {
    name: "Sentimental Lady (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "soft", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_SENTIMENTAL_LADY,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_SentimentalLady",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_IMPOSING_MANNER]: {
    name: "Imposing Manner (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "authoritative", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_IMPOSING_MANNER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_ImposingManner",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_SAD_TEEN]: {
    name: "Sad Teen (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "soft", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_SAD_TEEN,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_SadTeen",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_PASSIONATE_WARRIOR]: {
    name: "Passionate Warrior (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "expressive", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_PASSIONATE_WARRIOR,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_PassionateWarrior",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_WISE_SCHOLAR]: {
    name: "Wise Scholar (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "authoritative", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_WISE_SCHOLAR,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_WiseScholar",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_SOFT_SPOKEN_GIRL]: {
    name: "Soft-Spoken Girl (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "soft", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_SOFT_SPOKEN_GIRL,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_Soft-spokenGirl",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_SERENE_WOMAN]: {
    name: "Serene Woman (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "calm", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_SERENE_WOMAN,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_SereneWoman",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_CONFIDENT_WOMAN]: {
    name: "Confident Woman (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "confident", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_CONFIDENT_WOMAN,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_ConfidentWoman",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_PATIENT_MAN]: {
    name: "Patient Man (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "calm", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_PATIENT_MAN,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_PatientMan",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_COMEDIAN]: {
    name: "Comedian (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "lively", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_COMEDIAN,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_Comedian",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_BOSSY_LEADER]: {
    name: "Bossy Leader (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "authoritative", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_BOSSY_LEADER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_BossyLeader",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_STRONG_WILLED_BOY]: {
    name: "Strong-Willed Boy (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "confident", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_STRONG_WILLED_BOY,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_Strong-WilledBoy",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_STRESSED_LADY]: {
    name: "Stressed Lady (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "expressive", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_STRESSED_LADY,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_StressedLady",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_ASSERTIVE_QUEEN]: {
    name: "Assertive Queen (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "authoritative", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_ASSERTIVE_QUEEN,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_AssertiveQueen",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_ANIME_CHARACTER]: {
    name: "Anime Character (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "lively", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_ANIME_CHARACTER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_AnimeCharacter",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_JOVIAL_MAN]: {
    name: "Jovial Man (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "upbeat", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_JOVIAL_MAN,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_Jovialman",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_WHIMSICAL_GIRL]: {
    name: "Whimsical Girl (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "lively", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_WHIMSICAL_GIRL,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_WhimsicalGirl",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MINIMAX_SPEECH_KIND_HEARTED_GIRL]: {
    name: "Kind-Hearted Girl (MiniMax)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "minimax",
    description: "textToSpeech.models.descriptions.minimaxSpeechVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "warm", language: "en" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART, ModelUtility.CREATIVE],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MINIMAX_SPEECH_KIND_HEARTED_GIRL,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "minimax/speech-2.8-hd:English_Kind-heartedGirl",
        creditCostPerCharacter: 0.01, // updated: 2026-12-06 from openrouter-audio-api ($100/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_CS_CZ_GRANT]: {
    name: "Grant (MAI-Voice, cs-CZ)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "cs-CZ" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_CS_CZ_GRANT,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:cs-CZ-Grant:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_CS_CZ_HARPER]: {
    name: "Harper (MAI-Voice, cs-CZ)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "cs-CZ" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_CS_CZ_HARPER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:cs-CZ-Harper:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_DA_DK_GRANT]: {
    name: "Grant (MAI-Voice, da-DK)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "da-DK" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_DA_DK_GRANT,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:da-DK-Grant:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_DA_DK_HARPER]: {
    name: "Harper (MAI-Voice, da-DK)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "da-DK" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_DA_DK_HARPER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:da-DK-Harper:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_DE_DE_GRANT]: {
    name: "Grant (MAI-Voice, de-DE)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "de-DE" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_DE_DE_GRANT,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:de-DE-Grant:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_DE_DE_HARPER]: {
    name: "Harper (MAI-Voice, de-DE)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "de-DE" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_DE_DE_HARPER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:de-DE-Harper:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_DE_DE_KLAUS]: {
    name: "Klaus (MAI-Voice, de-DE)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "de-DE" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_DE_DE_KLAUS,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:de-DE-Klaus:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_DE_DE_MIA]: {
    name: "Mia (MAI-Voice, de-DE)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "de-DE" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_DE_DE_MIA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:de-DE-Mia:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_EN_AU_ISLA]: {
    name: "Isla (MAI-Voice, en-AU)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "en-AU" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_EN_AU_ISLA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:en-AU-Isla:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_EN_GB_EMILY]: {
    name: "Emily (MAI-Voice, en-GB)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "en-GB" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_EN_GB_EMILY,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:en-GB-Emily:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_EN_GB_HARRY]: {
    name: "Harry (MAI-Voice, en-GB)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "en-GB" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_EN_GB_HARRY,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:en-GB-Harry:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_EN_IN_DHRUV]: {
    name: "Dhruv (MAI-Voice, en-IN)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "en-IN" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_EN_IN_DHRUV,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:en-IN-Dhruv:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_EN_IN_PRIYA]: {
    name: "Priya (MAI-Voice, en-IN)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "en-IN" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_EN_IN_PRIYA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:en-IN-Priya:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_EN_US_ETHAN]: {
    name: "Ethan (MAI-Voice, en-US)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "en-US" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_EN_US_ETHAN,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:en-US-Ethan:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_EN_US_GRANT]: {
    name: "Grant (MAI-Voice, en-US)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "en-US" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_EN_US_GRANT,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:en-US-Grant:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_EN_US_HARPER]: {
    name: "Harper (MAI-Voice, en-US)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "en-US" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_EN_US_HARPER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:en-US-Harper:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_EN_US_IRIS]: {
    name: "Iris (MAI-Voice, en-US)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "en-US" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_EN_US_IRIS,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:en-US-Iris:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_EN_US_JASPER]: {
    name: "Jasper (MAI-Voice, en-US)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "en-US" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_EN_US_JASPER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:en-US-Jasper:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_EN_US_OLIVIA]: {
    name: "Olivia (MAI-Voice, en-US)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "en-US" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_EN_US_OLIVIA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:en-US-Olivia:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_EN_US_SAGE]: {
    name: "Sage (MAI-Voice, en-US)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "neutral", language: "en-US" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_EN_US_SAGE,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:en-US-Sage:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_ES_ES_MARTA]: {
    name: "Marta (MAI-Voice, es-ES)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "es-ES" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_ES_ES_MARTA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:es-ES-Marta:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_ES_MX_ALEJO]: {
    name: "Alejo (MAI-Voice, es-MX)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "es-MX" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_ES_MX_ALEJO,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:es-MX-Alejo:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_ES_MX_GRANT]: {
    name: "Grant (MAI-Voice, es-MX)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "es-MX" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_ES_MX_GRANT,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:es-MX-Grant:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_ES_MX_HARPER]: {
    name: "Harper (MAI-Voice, es-MX)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "es-MX" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_ES_MX_HARPER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:es-MX-Harper:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_ES_MX_VALERIA]: {
    name: "Valeria (MAI-Voice, es-MX)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "es-MX" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_ES_MX_VALERIA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:es-MX-Valeria:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_FI_FI_GRANT]: {
    name: "Grant (MAI-Voice, fi-FI)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "fi-FI" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_FI_FI_GRANT,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:fi-FI-Grant:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_FI_FI_HARPER]: {
    name: "Harper (MAI-Voice, fi-FI)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "fi-FI" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_FI_FI_HARPER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:fi-FI-Harper:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_FR_FR_GRANT]: {
    name: "Grant (MAI-Voice, fr-FR)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "fr-FR" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_FR_FR_GRANT,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:fr-FR-Grant:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_FR_FR_HARPER]: {
    name: "Harper (MAI-Voice, fr-FR)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "fr-FR" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_FR_FR_HARPER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:fr-FR-Harper:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_FR_FR_MARC]: {
    name: "Marc (MAI-Voice, fr-FR)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "fr-FR" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_FR_FR_MARC,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:fr-FR-Marc:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_FR_FR_SOLEIL]: {
    name: "Soleil (MAI-Voice, fr-FR)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "fr-FR" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_FR_FR_SOLEIL,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:fr-FR-Soleil:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_HI_IN_ARJUN]: {
    name: "Arjun (MAI-Voice, hi-IN)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "hi-IN" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_HI_IN_ARJUN,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:hi-IN-Arjun:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_HI_IN_DHRUV]: {
    name: "Dhruv (MAI-Voice, hi-IN)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "hi-IN" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_HI_IN_DHRUV,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:hi-IN-Dhruv:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_HI_IN_GRANT]: {
    name: "Grant (MAI-Voice, hi-IN)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "hi-IN" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_HI_IN_GRANT,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:hi-IN-Grant:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_HI_IN_HARPER]: {
    name: "Harper (MAI-Voice, hi-IN)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "hi-IN" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_HI_IN_HARPER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:hi-IN-Harper:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_HI_IN_KAVYA]: {
    name: "Kavya (MAI-Voice, hi-IN)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "hi-IN" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_HI_IN_KAVYA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:hi-IN-Kavya:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_HI_IN_PRIYA]: {
    name: "Priya (MAI-Voice, hi-IN)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "hi-IN" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_HI_IN_PRIYA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:hi-IN-Priya:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_HU_HU_BENCE]: {
    name: "Bence (MAI-Voice, hu-HU)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "hu-HU" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_HU_HU_BENCE,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:hu-HU-Bence:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_HU_HU_GRANT]: {
    name: "Grant (MAI-Voice, hu-HU)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "hu-HU" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_HU_HU_GRANT,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:hu-HU-Grant:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_HU_HU_HARPER]: {
    name: "Harper (MAI-Voice, hu-HU)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "hu-HU" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_HU_HU_HARPER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:hu-HU-Harper:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_HU_HU_LEVENTE]: {
    name: "Levente (MAI-Voice, hu-HU)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "hu-HU" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_HU_HU_LEVENTE,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:hu-HU-Levente:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_HU_HU_LILLA]: {
    name: "Lilla (MAI-Voice, hu-HU)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "hu-HU" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_HU_HU_LILLA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:hu-HU-Lilla:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_HU_HU_REKA]: {
    name: "Reka (MAI-Voice, hu-HU)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "hu-HU" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_HU_HU_REKA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:hu-HU-Reka:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_ID_ID_GRANT]: {
    name: "Grant (MAI-Voice, id-ID)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "id-ID" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_ID_ID_GRANT,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:id-ID-Grant:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_ID_ID_HARPER]: {
    name: "Harper (MAI-Voice, id-ID)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "id-ID" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_ID_ID_HARPER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:id-ID-Harper:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_IT_IT_GRANT]: {
    name: "Grant (MAI-Voice, it-IT)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "it-IT" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_IT_IT_GRANT,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:it-IT-Grant:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_IT_IT_HARPER]: {
    name: "Harper (MAI-Voice, it-IT)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "it-IT" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_IT_IT_HARPER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:it-IT-Harper:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_IT_IT_LUCA]: {
    name: "Luca (MAI-Voice, it-IT)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "it-IT" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_IT_IT_LUCA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:it-IT-Luca:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_IT_IT_ROSA]: {
    name: "Rosa (MAI-Voice, it-IT)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "it-IT" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_IT_IT_ROSA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:it-IT-Rosa:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_KO_KR_GRANT]: {
    name: "Grant (MAI-Voice, ko-KR)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "ko-KR" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_KO_KR_GRANT,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:ko-KR-Grant:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_KO_KR_HAENA]: {
    name: "Haena (MAI-Voice, ko-KR)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "ko-KR" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_KO_KR_HAENA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:ko-KR-Haena:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_KO_KR_HARPER]: {
    name: "Harper (MAI-Voice, ko-KR)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "ko-KR" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_KO_KR_HARPER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:ko-KR-Harper:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_KO_KR_JUNHO]: {
    name: "Junho (MAI-Voice, ko-KR)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "ko-KR" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_KO_KR_JUNHO,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:ko-KR-Junho:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_NB_NO_GRANT]: {
    name: "Grant (MAI-Voice, nb-NO)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "nb-NO" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_NB_NO_GRANT,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:nb-NO-Grant:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_NB_NO_HARPER]: {
    name: "Harper (MAI-Voice, nb-NO)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "nb-NO" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_NB_NO_HARPER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:nb-NO-Harper:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_NL_NL_GRANT]: {
    name: "Grant (MAI-Voice, nl-NL)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "nl-NL" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_NL_NL_GRANT,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:nl-NL-Grant:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_NL_NL_HARPER]: {
    name: "Harper (MAI-Voice, nl-NL)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "nl-NL" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_NL_NL_HARPER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:nl-NL-Harper:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_NL_NL_SANDER]: {
    name: "Sander (MAI-Voice, nl-NL)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "nl-NL" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_NL_NL_SANDER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:nl-NL-Sander:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_PL_PL_GRANT]: {
    name: "Grant (MAI-Voice, pl-PL)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "pl-PL" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_PL_PL_GRANT,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:pl-PL-Grant:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_PL_PL_HARPER]: {
    name: "Harper (MAI-Voice, pl-PL)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "pl-PL" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_PL_PL_HARPER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:pl-PL-Harper:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_PT_BR_CAIO]: {
    name: "Caio (MAI-Voice, pt-BR)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "pt-BR" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_PT_BR_CAIO,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:pt-BR-Caio:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_PT_BR_GRANT]: {
    name: "Grant (MAI-Voice, pt-BR)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "pt-BR" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_PT_BR_GRANT,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:pt-BR-Grant:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_PT_BR_HARPER]: {
    name: "Harper (MAI-Voice, pt-BR)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "pt-BR" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_PT_BR_HARPER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:pt-BR-Harper:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_PT_BR_LUANA]: {
    name: "Luana (MAI-Voice, pt-BR)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "pt-BR" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_PT_BR_LUANA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:pt-BR-Luana:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_PT_BR_PEDRO]: {
    name: "Pedro (MAI-Voice, pt-BR)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "pt-BR" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_PT_BR_PEDRO,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:pt-BR-Pedro:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_PT_BR_RAFAEL]: {
    name: "Rafael (MAI-Voice, pt-BR)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "pt-BR" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_PT_BR_RAFAEL,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:pt-BR-Rafael:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_PT_PT_GRANT]: {
    name: "Grant (MAI-Voice, pt-PT)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "pt-PT" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_PT_PT_GRANT,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:pt-PT-Grant:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_PT_PT_HARPER]: {
    name: "Harper (MAI-Voice, pt-PT)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "pt-PT" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_PT_PT_HARPER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:pt-PT-Harper:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_PT_PT_RUI]: {
    name: "Rui (MAI-Voice, pt-PT)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "pt-PT" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_PT_PT_RUI,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:pt-PT-Rui:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_RO_RO_ANDREI]: {
    name: "Andrei (MAI-Voice, ro-RO)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "ro-RO" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_RO_RO_ANDREI,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:ro-RO-Andrei:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_RO_RO_ELENA]: {
    name: "Elena (MAI-Voice, ro-RO)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "ro-RO" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_RO_RO_ELENA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:ro-RO-Elena:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_RO_RO_GRANT]: {
    name: "Grant (MAI-Voice, ro-RO)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "ro-RO" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_RO_RO_GRANT,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:ro-RO-Grant:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_RO_RO_HARPER]: {
    name: "Harper (MAI-Voice, ro-RO)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "ro-RO" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_RO_RO_HARPER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:ro-RO-Harper:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_RO_RO_IOANA]: {
    name: "Ioana (MAI-Voice, ro-RO)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "ro-RO" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_RO_RO_IOANA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:ro-RO-Ioana:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_RO_RO_RADU]: {
    name: "Radu (MAI-Voice, ro-RO)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "ro-RO" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_RO_RO_RADU,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:ro-RO-Radu:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_RU_RU_GRANT]: {
    name: "Grant (MAI-Voice, ru-RU)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "ru-RU" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_RU_RU_GRANT,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:ru-RU-Grant:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_RU_RU_HARPER]: {
    name: "Harper (MAI-Voice, ru-RU)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "ru-RU" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_RU_RU_HARPER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:ru-RU-Harper:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_RU_RU_LEV]: {
    name: "Lev (MAI-Voice, ru-RU)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "ru-RU" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_RU_RU_LEV,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:ru-RU-Lev:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_RU_RU_MASHA]: {
    name: "Masha (MAI-Voice, ru-RU)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "ru-RU" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_RU_RU_MASHA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:ru-RU-Masha:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_SV_SE_GRANT]: {
    name: "Grant (MAI-Voice, sv-SE)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "sv-SE" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_SV_SE_GRANT,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:sv-SE-Grant:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_SV_SE_HARPER]: {
    name: "Harper (MAI-Voice, sv-SE)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "sv-SE" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_SV_SE_HARPER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:sv-SE-Harper:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_TH_TH_GRANT]: {
    name: "Grant (MAI-Voice, th-TH)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "th-TH" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_TH_TH_GRANT,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:th-TH-Grant:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_TH_TH_HARPER]: {
    name: "Harper (MAI-Voice, th-TH)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "th-TH" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_TH_TH_HARPER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:th-TH-Harper:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_TH_TH_KRIT]: {
    name: "Krit (MAI-Voice, th-TH)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "th-TH" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_TH_TH_KRIT,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:th-TH-Krit:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_TH_TH_NATTAPONG]: {
    name: "Nattapong (MAI-Voice, th-TH)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "th-TH" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_TH_TH_NATTAPONG,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:th-TH-Nattapong:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_TR_TR_AYDIN]: {
    name: "Aydin (MAI-Voice, tr-TR)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "tr-TR" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_TR_TR_AYDIN,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:tr-TR-Aydin:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_TR_TR_ELIF]: {
    name: "Elif (MAI-Voice, tr-TR)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "tr-TR" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_TR_TR_ELIF,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:tr-TR-Elif:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_TR_TR_GRANT]: {
    name: "Grant (MAI-Voice, tr-TR)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "tr-TR" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_TR_TR_GRANT,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:tr-TR-Grant:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_TR_TR_HARPER]: {
    name: "Harper (MAI-Voice, tr-TR)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "tr-TR" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_TR_TR_HARPER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:tr-TR-Harper:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_VI_VN_GRANT]: {
    name: "Grant (MAI-Voice, vi-VN)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "vi-VN" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_VI_VN_GRANT,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:vi-VN-Grant:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_VI_VN_HARPER]: {
    name: "Harper (MAI-Voice, vi-VN)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "vi-VN" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_VI_VN_HARPER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:vi-VN-Harper:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_ZH_CN_BO]: {
    name: "Bo (MAI-Voice, zh-CN)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "zh-CN" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_ZH_CN_BO,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:zh-CN-Bo:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_ZH_CN_GRANT]: {
    name: "Grant (MAI-Voice, zh-CN)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "zh-CN" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_ZH_CN_GRANT,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:zh-CN-Grant:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_ZH_CN_HARPER]: {
    name: "Harper (MAI-Voice, zh-CN)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "zh-CN" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_ZH_CN_HARPER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:zh-CN-Harper:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_ZH_CN_LAN]: {
    name: "Lan (MAI-Voice, zh-CN)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "zh-CN" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_ZH_CN_LAN,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:zh-CN-Lan:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_ZH_CN_MEI]: {
    name: "Mei (MAI-Voice, zh-CN)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "zh-CN" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_ZH_CN_MEI,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:zh-CN-Mei:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.MAI_ZH_CN_WEI]: {
    name: "Wei (MAI-Voice, zh-CN)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "microsoft",
    description: "textToSpeech.models.descriptions.maiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "zh-CN" },
    utilities: [ModelUtility.TTS, ModelUtility.SMART],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.MAI_ZH_CN_WEI,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "microsoft/mai-voice-2.1:zh-CN-Wei:MAI-Voice-2.1",
        creditCostPerCharacter: 0.0022, // updated: 2026-12-06 from openrouter-audio-api ($22/1M chars)
      },
    ],
  },
  [TtsModelId.GEMINI_CHARON]: {
    name: "Charon (Gemini)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "google",
    description: "textToSpeech.models.descriptions.geminiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "clear", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.GEMINI_CHARON,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "google/gemini-3.8-flash-lite-tts:Charon",
        creditCostPerCharacter: 0.003, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.03/1K chars)
      },
    ],
  },
  [TtsModelId.GEMINI_KORE]: {
    name: "Kore (Gemini)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "google",
    description: "textToSpeech.models.descriptions.geminiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "confident", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.GEMINI_KORE,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "google/gemini-3.8-flash-lite-tts:Kore",
        creditCostPerCharacter: 0.003, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.03/1K chars)
      },
    ],
  },
  [TtsModelId.GEMINI_FENRIR]: {
    name: "Fenrir (Gemini)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "google",
    description: "textToSpeech.models.descriptions.geminiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "lively", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.GEMINI_FENRIR,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "google/gemini-3.8-flash-lite-tts:Fenrir",
        creditCostPerCharacter: 0.003, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.03/1K chars)
      },
    ],
  },
  [TtsModelId.GEMINI_LEDA]: {
    name: "Leda (Gemini)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "google",
    description: "textToSpeech.models.descriptions.geminiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "bright", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.GEMINI_LEDA,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "google/gemini-3.8-flash-lite-tts:Leda",
        creditCostPerCharacter: 0.003, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.03/1K chars)
      },
    ],
  },
  [TtsModelId.GEMINI_ORUS]: {
    name: "Orus (Gemini)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "google",
    description: "textToSpeech.models.descriptions.geminiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "confident", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.GEMINI_ORUS,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "google/gemini-3.8-flash-lite-tts:Orus",
        creditCostPerCharacter: 0.003, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.03/1K chars)
      },
    ],
  },
  [TtsModelId.GEMINI_AOEDE]: {
    name: "Aoede (Gemini)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "google",
    description: "textToSpeech.models.descriptions.geminiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "conversational", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.GEMINI_AOEDE,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "google/gemini-3.8-flash-lite-tts:Aoede",
        creditCostPerCharacter: 0.003, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.03/1K chars)
      },
    ],
  },
  [TtsModelId.GEMINI_CALLIRRHOE]: {
    name: "Callirrhoe (Gemini)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "google",
    description: "textToSpeech.models.descriptions.geminiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "calm", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.GEMINI_CALLIRRHOE,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "google/gemini-3.8-flash-lite-tts:Callirrhoe",
        creditCostPerCharacter: 0.003, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.03/1K chars)
      },
    ],
  },
  [TtsModelId.GEMINI_AUTONOE]: {
    name: "Autonoe (Gemini)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "google",
    description: "textToSpeech.models.descriptions.geminiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "bright", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.GEMINI_AUTONOE,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "google/gemini-3.8-flash-lite-tts:Autonoe",
        creditCostPerCharacter: 0.003, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.03/1K chars)
      },
    ],
  },
  [TtsModelId.GEMINI_ENCELADUS]: {
    name: "Enceladus (Gemini)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "google",
    description: "textToSpeech.models.descriptions.geminiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "soft", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.GEMINI_ENCELADUS,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "google/gemini-3.8-flash-lite-tts:Enceladus",
        creditCostPerCharacter: 0.003, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.03/1K chars)
      },
    ],
  },
  [TtsModelId.GEMINI_IAPETUS]: {
    name: "Iapetus (Gemini)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "google",
    description: "textToSpeech.models.descriptions.geminiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "clear", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.GEMINI_IAPETUS,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "google/gemini-3.8-flash-lite-tts:Iapetus",
        creditCostPerCharacter: 0.003, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.03/1K chars)
      },
    ],
  },
  [TtsModelId.GEMINI_UMBRIEL]: {
    name: "Umbriel (Gemini)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "google",
    description: "textToSpeech.models.descriptions.geminiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "calm", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.GEMINI_UMBRIEL,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "google/gemini-3.8-flash-lite-tts:Umbriel",
        creditCostPerCharacter: 0.003, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.03/1K chars)
      },
    ],
  },
  [TtsModelId.GEMINI_ALGIEBA]: {
    name: "Algieba (Gemini)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "google",
    description: "textToSpeech.models.descriptions.geminiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "calm", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.GEMINI_ALGIEBA,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "google/gemini-3.8-flash-lite-tts:Algieba",
        creditCostPerCharacter: 0.003, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.03/1K chars)
      },
    ],
  },
  [TtsModelId.GEMINI_DESPINA]: {
    name: "Despina (Gemini)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "google",
    description: "textToSpeech.models.descriptions.geminiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "calm", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.GEMINI_DESPINA,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "google/gemini-3.8-flash-lite-tts:Despina",
        creditCostPerCharacter: 0.003, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.03/1K chars)
      },
    ],
  },
  [TtsModelId.GEMINI_ERINOME]: {
    name: "Erinome (Gemini)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "google",
    description: "textToSpeech.models.descriptions.geminiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "clear", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.GEMINI_ERINOME,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "google/gemini-3.8-flash-lite-tts:Erinome",
        creditCostPerCharacter: 0.003, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.03/1K chars)
      },
    ],
  },
  [TtsModelId.GEMINI_ALGENIB]: {
    name: "Algenib (Gemini)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "google",
    description: "textToSpeech.models.descriptions.geminiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "deep", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.GEMINI_ALGENIB,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "google/gemini-3.8-flash-lite-tts:Algenib",
        creditCostPerCharacter: 0.003, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.03/1K chars)
      },
    ],
  },
  [TtsModelId.GEMINI_RASALGETHI]: {
    name: "Rasalgethi (Gemini)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "google",
    description: "textToSpeech.models.descriptions.geminiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "clear", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.GEMINI_RASALGETHI,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "google/gemini-3.8-flash-lite-tts:Rasalgethi",
        creditCostPerCharacter: 0.003, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.03/1K chars)
      },
    ],
  },
  [TtsModelId.GEMINI_LAOMEDEIA]: {
    name: "Laomedeia (Gemini)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "google",
    description: "textToSpeech.models.descriptions.geminiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "upbeat", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.GEMINI_LAOMEDEIA,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "google/gemini-3.8-flash-lite-tts:Laomedeia",
        creditCostPerCharacter: 0.003, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.03/1K chars)
      },
    ],
  },
  [TtsModelId.GEMINI_ACHERNAR]: {
    name: "Achernar (Gemini)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "google",
    description: "textToSpeech.models.descriptions.geminiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "soft", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.GEMINI_ACHERNAR,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "google/gemini-3.8-flash-lite-tts:Achernar",
        creditCostPerCharacter: 0.003, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.03/1K chars)
      },
    ],
  },
  [TtsModelId.GEMINI_ALNILAM]: {
    name: "Alnilam (Gemini)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "google",
    description: "textToSpeech.models.descriptions.geminiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "confident", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.GEMINI_ALNILAM,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "google/gemini-3.8-flash-lite-tts:Alnilam",
        creditCostPerCharacter: 0.003, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.03/1K chars)
      },
    ],
  },
  [TtsModelId.GEMINI_SCHEDAR]: {
    name: "Schedar (Gemini)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "google",
    description: "textToSpeech.models.descriptions.geminiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "steady", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.GEMINI_SCHEDAR,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "google/gemini-3.8-flash-lite-tts:Schedar",
        creditCostPerCharacter: 0.003, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.03/1K chars)
      },
    ],
  },
  [TtsModelId.GEMINI_GACRUX]: {
    name: "Gacrux (Gemini)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "google",
    description: "textToSpeech.models.descriptions.geminiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "authoritative", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.GEMINI_GACRUX,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "google/gemini-3.8-flash-lite-tts:Gacrux",
        creditCostPerCharacter: 0.003, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.03/1K chars)
      },
    ],
  },
  [TtsModelId.GEMINI_PULCHERRIMA]: {
    name: "Pulcherrima (Gemini)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "google",
    description: "textToSpeech.models.descriptions.geminiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "confident", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.GEMINI_PULCHERRIMA,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "google/gemini-3.8-flash-lite-tts:Pulcherrima",
        creditCostPerCharacter: 0.003, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.03/1K chars)
      },
    ],
  },
  [TtsModelId.GEMINI_ACHIRD]: {
    name: "Achird (Gemini)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "google",
    description: "textToSpeech.models.descriptions.geminiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "friendly", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.GEMINI_ACHIRD,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "google/gemini-3.8-flash-lite-tts:Achird",
        creditCostPerCharacter: 0.003, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.03/1K chars)
      },
    ],
  },
  [TtsModelId.GEMINI_ZUBENELGENUBI]: {
    name: "Zubenelgenubi (Gemini)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "google",
    description: "textToSpeech.models.descriptions.geminiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "conversational", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.GEMINI_ZUBENELGENUBI,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "google/gemini-3.8-flash-lite-tts:Zubenelgenubi",
        creditCostPerCharacter: 0.003, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.03/1K chars)
      },
    ],
  },
  [TtsModelId.GEMINI_VINDEMIATRIX]: {
    name: "Vindemiatrix (Gemini)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "google",
    description: "textToSpeech.models.descriptions.geminiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "soft", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.GEMINI_VINDEMIATRIX,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "google/gemini-3.8-flash-lite-tts:Vindemiatrix",
        creditCostPerCharacter: 0.003, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.03/1K chars)
      },
    ],
  },
  [TtsModelId.GEMINI_SADACHBIA]: {
    name: "Sadachbia (Gemini)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "google",
    description: "textToSpeech.models.descriptions.geminiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "lively", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.GEMINI_SADACHBIA,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "google/gemini-3.8-flash-lite-tts:Sadachbia",
        creditCostPerCharacter: 0.003, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.03/1K chars)
      },
    ],
  },
  [TtsModelId.GEMINI_SADALTAGER]: {
    name: "Sadaltager (Gemini)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "google",
    description: "textToSpeech.models.descriptions.geminiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "authoritative", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.GEMINI_SADALTAGER,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "google/gemini-3.8-flash-lite-tts:Sadaltager",
        creditCostPerCharacter: 0.003, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.03/1K chars)
      },
    ],
  },
  [TtsModelId.GEMINI_SULAFAT]: {
    name: "Sulafat (Gemini)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "google",
    description: "textToSpeech.models.descriptions.geminiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "warm", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.GEMINI_SULAFAT,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "google/gemini-3.8-flash-lite-tts:Sulafat",
        creditCostPerCharacter: 0.003, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.03/1K chars)
      },
    ],
  },
  [TtsModelId.OPENAI_MINI_ALLOY]: {
    name: "Alloy (GPT-4o mini TTS)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "openAI",
    description: "textToSpeech.models.descriptions.openaiMiniVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "neutral", style: "conversational", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.OPENAI_MINI_ALLOY,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "gpt-4o-mini-tts:alloy",
        creditCostPerCharacter: 0.001326, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.01326/1K chars)
      },
    ],
  },
  [TtsModelId.OPENAI_MINI_ASH]: {
    name: "Ash (GPT-4o mini TTS)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "openAI",
    description: "textToSpeech.models.descriptions.openaiMiniVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "clear", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.OPENAI_MINI_ASH,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "gpt-4o-mini-tts:ash",
        creditCostPerCharacter: 0.001326, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.01326/1K chars)
      },
    ],
  },
  [TtsModelId.OPENAI_MINI_BALLAD]: {
    name: "Ballad (GPT-4o mini TTS)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "openAI",
    description: "textToSpeech.models.descriptions.openaiMiniVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "soft", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.OPENAI_MINI_BALLAD,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "gpt-4o-mini-tts:ballad",
        creditCostPerCharacter: 0.001326, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.01326/1K chars)
      },
    ],
  },
  [TtsModelId.OPENAI_MINI_CORAL]: {
    name: "Coral (GPT-4o mini TTS)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "openAI",
    description: "textToSpeech.models.descriptions.openaiMiniVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "warm", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.OPENAI_MINI_CORAL,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "gpt-4o-mini-tts:coral",
        creditCostPerCharacter: 0.001326, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.01326/1K chars)
      },
    ],
  },
  [TtsModelId.OPENAI_MINI_ECHO]: {
    name: "Echo (GPT-4o mini TTS)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "openAI",
    description: "textToSpeech.models.descriptions.openaiMiniVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "clear", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.OPENAI_MINI_ECHO,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "gpt-4o-mini-tts:echo",
        creditCostPerCharacter: 0.001326, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.01326/1K chars)
      },
    ],
  },
  [TtsModelId.OPENAI_MINI_FABLE]: {
    name: "Fable (GPT-4o mini TTS)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "openAI",
    description: "textToSpeech.models.descriptions.openaiMiniVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "expressive", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.OPENAI_MINI_FABLE,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "gpt-4o-mini-tts:fable",
        creditCostPerCharacter: 0.001326, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.01326/1K chars)
      },
    ],
  },
  [TtsModelId.OPENAI_MINI_NOVA]: {
    name: "Nova (GPT-4o mini TTS)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "openAI",
    description: "textToSpeech.models.descriptions.openaiMiniVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "warm", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.OPENAI_MINI_NOVA,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "gpt-4o-mini-tts:nova",
        creditCostPerCharacter: 0.001326, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.01326/1K chars)
      },
    ],
  },
  [TtsModelId.OPENAI_MINI_ONYX]: {
    name: "Onyx (GPT-4o mini TTS)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "openAI",
    description: "textToSpeech.models.descriptions.openaiMiniVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "deep", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.OPENAI_MINI_ONYX,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "gpt-4o-mini-tts:onyx",
        creditCostPerCharacter: 0.001326, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.01326/1K chars)
      },
    ],
  },
  [TtsModelId.OPENAI_MINI_SAGE]: {
    name: "Sage (GPT-4o mini TTS)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "openAI",
    description: "textToSpeech.models.descriptions.openaiMiniVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "calm", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.OPENAI_MINI_SAGE,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "gpt-4o-mini-tts:sage",
        creditCostPerCharacter: 0.001326, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.01326/1K chars)
      },
    ],
  },
  [TtsModelId.OPENAI_MINI_SHIMMER]: {
    name: "Shimmer (GPT-4o mini TTS)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "openAI",
    description: "textToSpeech.models.descriptions.openaiMiniVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "bright", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.OPENAI_MINI_SHIMMER,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "gpt-4o-mini-tts:shimmer",
        creditCostPerCharacter: 0.001326, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.01326/1K chars)
      },
    ],
  },
  [TtsModelId.OPENAI_MINI_VERSE]: {
    name: "Verse (GPT-4o mini TTS)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "openAI",
    description: "textToSpeech.models.descriptions.openaiMiniVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "expressive", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.OPENAI_MINI_VERSE,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "gpt-4o-mini-tts:verse",
        creditCostPerCharacter: 0.001326, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.01326/1K chars)
      },
    ],
  },
  [TtsModelId.OPENAI_MINI_MARIN]: {
    name: "Marin (GPT-4o mini TTS)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "openAI",
    description: "textToSpeech.models.descriptions.openaiMiniVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "conversational", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.OPENAI_MINI_MARIN,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "gpt-4o-mini-tts:marin",
        creditCostPerCharacter: 0.001326, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.01326/1K chars)
      },
    ],
  },
  [TtsModelId.OPENAI_MINI_CEDAR]: {
    name: "Cedar (GPT-4o mini TTS)",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "openAI",
    description: "textToSpeech.models.descriptions.openaiMiniVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "warm", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.OPENAI_MINI_CEDAR,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "gpt-4o-mini-tts:cedar",
        creditCostPerCharacter: 0.001326, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.01326/1K chars)
      },
    ],
  },
  [TtsModelId.KOKORO_ALLOY]: {
    name: "Alloy (Kokoro)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_ALLOY,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Kokoro-82m:af_alloy",
        creditCostPerCharacter: 0.00017, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.0017/1K chars)
      },
      {
        id: TtsModelId.KOKORO_ALLOY,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:af_alloy",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_AOEDE]: {
    name: "Aoede (Kokoro)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_AOEDE,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Kokoro-82m:af_aoede",
        creditCostPerCharacter: 0.00017, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.0017/1K chars)
      },
      {
        id: TtsModelId.KOKORO_AOEDE,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:af_aoede",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_HEART]: {
    name: "Heart (Kokoro)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "warm", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_HEART,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:af_heart",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_JESSICA]: {
    name: "Jessica (Kokoro)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_JESSICA,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Kokoro-82m:af_jessica",
        creditCostPerCharacter: 0.00017, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.0017/1K chars)
      },
      {
        id: TtsModelId.KOKORO_JESSICA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:af_jessica",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_KORE]: {
    name: "Kore (Kokoro)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_KORE,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Kokoro-82m:af_kore",
        creditCostPerCharacter: 0.00017, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.0017/1K chars)
      },
      {
        id: TtsModelId.KOKORO_KORE,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:af_kore",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_NOVA]: {
    name: "Nova (Kokoro)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_NOVA,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Kokoro-82m:af_nova",
        creditCostPerCharacter: 0.00017, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.0017/1K chars)
      },
      {
        id: TtsModelId.KOKORO_NOVA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:af_nova",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_RIVER]: {
    name: "River (Kokoro)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_RIVER,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Kokoro-82m:af_river",
        creditCostPerCharacter: 0.00017, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.0017/1K chars)
      },
      {
        id: TtsModelId.KOKORO_RIVER,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:af_river",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_SKY]: {
    name: "Sky (Kokoro)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_SKY,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Kokoro-82m:af_sky",
        creditCostPerCharacter: 0.00017, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.0017/1K chars)
      },
      {
        id: TtsModelId.KOKORO_SKY,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:af_sky",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_ECHO]: {
    name: "Echo (Kokoro)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_ECHO,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Kokoro-82m:am_echo",
        creditCostPerCharacter: 0.00017, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.0017/1K chars)
      },
      {
        id: TtsModelId.KOKORO_ECHO,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:am_echo",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_ERIC]: {
    name: "Eric (Kokoro)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_ERIC,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Kokoro-82m:am_eric",
        creditCostPerCharacter: 0.00017, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.0017/1K chars)
      },
      {
        id: TtsModelId.KOKORO_ERIC,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:am_eric",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_FENRIR]: {
    name: "Fenrir (Kokoro)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_FENRIR,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Kokoro-82m:am_fenrir",
        creditCostPerCharacter: 0.00017, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.0017/1K chars)
      },
      {
        id: TtsModelId.KOKORO_FENRIR,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:am_fenrir",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_LIAM]: {
    name: "Liam (Kokoro)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_LIAM,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Kokoro-82m:am_liam",
        creditCostPerCharacter: 0.00017, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.0017/1K chars)
      },
      {
        id: TtsModelId.KOKORO_LIAM,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:am_liam",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_ONYX]: {
    name: "Onyx (Kokoro)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_ONYX,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Kokoro-82m:am_onyx",
        creditCostPerCharacter: 0.00017, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.0017/1K chars)
      },
      {
        id: TtsModelId.KOKORO_ONYX,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:am_onyx",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_PUCK]: {
    name: "Puck (Kokoro)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_PUCK,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Kokoro-82m:am_puck",
        creditCostPerCharacter: 0.00017, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.0017/1K chars)
      },
      {
        id: TtsModelId.KOKORO_PUCK,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:am_puck",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_SANTA]: {
    name: "Santa (Kokoro)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "deep", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_SANTA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:am_santa",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_ALICE]: {
    name: "Alice (Kokoro)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "british", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_ALICE,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Kokoro-82m:bf_alice",
        creditCostPerCharacter: 0.00017, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.0017/1K chars)
      },
      {
        id: TtsModelId.KOKORO_ALICE,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:bf_alice",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_ISABELLA]: {
    name: "Isabella (Kokoro)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "british", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_ISABELLA,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Kokoro-82m:bf_isabella",
        creditCostPerCharacter: 0.00017, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.0017/1K chars)
      },
      {
        id: TtsModelId.KOKORO_ISABELLA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:bf_isabella",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_LILY]: {
    name: "Lily (Kokoro)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "british", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_LILY,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Kokoro-82m:bf_lily",
        creditCostPerCharacter: 0.00017, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.0017/1K chars)
      },
      {
        id: TtsModelId.KOKORO_LILY,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:bf_lily",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_DANIEL]: {
    name: "Daniel (Kokoro)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "british", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_DANIEL,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Kokoro-82m:bm_daniel",
        creditCostPerCharacter: 0.00017, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.0017/1K chars)
      },
      {
        id: TtsModelId.KOKORO_DANIEL,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:bm_daniel",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_FABLE]: {
    name: "Fable (Kokoro)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "expressive", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_FABLE,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Kokoro-82m:bm_fable",
        creditCostPerCharacter: 0.00017, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.0017/1K chars)
      },
      {
        id: TtsModelId.KOKORO_FABLE,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:bm_fable",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_LEWIS]: {
    name: "Lewis (Kokoro)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "british", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_LEWIS,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Kokoro-82m:bm_lewis",
        creditCostPerCharacter: 0.00017, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.0017/1K chars)
      },
      {
        id: TtsModelId.KOKORO_LEWIS,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:bm_lewis",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_ES_DORA]: {
    name: "Dora (Kokoro, es)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "es" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_ES_DORA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:ef_dora",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_ES_ALEX]: {
    name: "Alex (Kokoro, es)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "es" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_ES_ALEX,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:em_alex",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_ES_SANTA]: {
    name: "Santa (Kokoro, es)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "deep", language: "es" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_ES_SANTA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:em_santa",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_FR_SIWIS]: {
    name: "Siwis (Kokoro, fr)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "fr" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_FR_SIWIS,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Kokoro-82m:ff_siwis",
        creditCostPerCharacter: 0.00017, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.0017/1K chars)
      },
      {
        id: TtsModelId.KOKORO_FR_SIWIS,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:ff_siwis",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_HI_ALPHA]: {
    name: "Alpha (Kokoro, hi)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "hi" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_HI_ALPHA,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Kokoro-82m:hf_alpha",
        creditCostPerCharacter: 0.00017, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.0017/1K chars)
      },
      {
        id: TtsModelId.KOKORO_HI_ALPHA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:hf_alpha",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_HI_BETA]: {
    name: "Beta (Kokoro, hi)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "hi" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_HI_BETA,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Kokoro-82m:hf_beta",
        creditCostPerCharacter: 0.00017, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.0017/1K chars)
      },
      {
        id: TtsModelId.KOKORO_HI_BETA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:hf_beta",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_HI_OMEGA]: {
    name: "Omega (Kokoro, hi)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "hi" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_HI_OMEGA,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Kokoro-82m:hm_omega",
        creditCostPerCharacter: 0.00017, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.0017/1K chars)
      },
      {
        id: TtsModelId.KOKORO_HI_OMEGA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:hm_omega",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_HI_PSI]: {
    name: "Psi (Kokoro, hi)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "hi" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_HI_PSI,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Kokoro-82m:hm_psi",
        creditCostPerCharacter: 0.00017, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.0017/1K chars)
      },
      {
        id: TtsModelId.KOKORO_HI_PSI,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:hm_psi",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_IT_SARA]: {
    name: "Sara (Kokoro, it)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "it" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_IT_SARA,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Kokoro-82m:if_sara",
        creditCostPerCharacter: 0.00017, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.0017/1K chars)
      },
      {
        id: TtsModelId.KOKORO_IT_SARA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:if_sara",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_IT_NICOLA]: {
    name: "Nicola (Kokoro, it)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "it" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_IT_NICOLA,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Kokoro-82m:im_nicola",
        creditCostPerCharacter: 0.00017, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.0017/1K chars)
      },
      {
        id: TtsModelId.KOKORO_IT_NICOLA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:im_nicola",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_JA_ALPHA]: {
    name: "Alpha (Kokoro, ja)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "ja" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_JA_ALPHA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:jf_alpha",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_JA_GONGITSUNE]: {
    name: "Gongitsune (Kokoro, ja)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "ja" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_JA_GONGITSUNE,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:jf_gongitsune",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_JA_NEZUMI]: {
    name: "Nezumi (Kokoro, ja)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "ja" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_JA_NEZUMI,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:jf_nezumi",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_JA_TEBUKURO]: {
    name: "Tebukuro (Kokoro, ja)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "ja" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_JA_TEBUKURO,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:jf_tebukuro",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_JA_KUMO]: {
    name: "Kumo (Kokoro, ja)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "ja" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_JA_KUMO,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:jm_kumo",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_PT_BR_DORA]: {
    name: "Dora (Kokoro, pt-BR)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "pt-BR" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_PT_BR_DORA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:pf_dora",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_PT_BR_ALEX]: {
    name: "Alex (Kokoro, pt-BR)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "pt-BR" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_PT_BR_ALEX,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:pm_alex",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_PT_BR_SANTA]: {
    name: "Santa (Kokoro, pt-BR)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "deep", language: "pt-BR" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_PT_BR_SANTA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:pm_santa",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_ZH_XIAOBEI]: {
    name: "Xiaobei (Kokoro, zh)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "zh" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_ZH_XIAOBEI,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:zf_xiaobei",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_ZH_XIAONI]: {
    name: "Xiaoni (Kokoro, zh)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "zh" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_ZH_XIAONI,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:zf_xiaoni",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_ZH_XIAOXIAO]: {
    name: "Xiaoxiao (Kokoro, zh)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "zh" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_ZH_XIAOXIAO,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:zf_xiaoxiao",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_ZH_XIAOYI]: {
    name: "Xiaoyi (Kokoro, zh)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "zh" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_ZH_XIAOYI,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:zf_xiaoyi",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_ZH_YUNJIAN]: {
    name: "Yunjian (Kokoro, zh)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "zh" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_ZH_YUNJIAN,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:zm_yunjian",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_ZH_YUNXI]: {
    name: "Yunxi (Kokoro, zh)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "zh" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_ZH_YUNXI,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:zm_yunxi",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_ZH_YUNXIA]: {
    name: "Yunxia (Kokoro, zh)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "zh" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_ZH_YUNXIA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:zm_yunxia",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.KOKORO_ZH_YUNYANG]: {
    name: "Yunyang (Kokoro, zh)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "hexgrad",
    description: "textToSpeech.models.descriptions.kokoroVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "zh" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.UNCENSORED,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.KOKORO_ZH_YUNYANG,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "hexgrad/kokoro-82m:zm_yunyang",
        creditCostPerCharacter: 0.0004, // updated: 2026-12-06 from openrouter-audio-api ($4/1M chars)
      },
    ],
  },
  [TtsModelId.XAI_ARA]: {
    name: "Ara (xAI)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "xai",
    description: "textToSpeech.models.descriptions.xaiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "warm", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.XAI_ARA,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "xai-tts:Ara",
        creditCostPerCharacter: 0.00165, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.0165/1K chars)
      },
      {
        id: TtsModelId.XAI_ARA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "x-ai/grok-voice-tts-1.0:ara",
        creditCostPerCharacter: 0.0015, // updated: 2026-12-06 from openrouter-audio-api ($15/1M chars)
      },
    ],
  },
  [TtsModelId.XAI_LEO]: {
    name: "Leo (xAI)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "xai",
    description: "textToSpeech.models.descriptions.xaiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "authoritative", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.XAI_LEO,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "xai-tts:Leo",
        creditCostPerCharacter: 0.00165, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.0165/1K chars)
      },
      {
        id: TtsModelId.XAI_LEO,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "x-ai/grok-voice-tts-1.0:leo",
        creditCostPerCharacter: 0.0015, // updated: 2026-12-06 from openrouter-audio-api ($15/1M chars)
      },
    ],
  },
  [TtsModelId.XAI_REX]: {
    name: "Rex (xAI)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "xai",
    description: "textToSpeech.models.descriptions.xaiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "confident", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.XAI_REX,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "xai-tts:Rex",
        creditCostPerCharacter: 0.00165, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.0165/1K chars)
      },
      {
        id: TtsModelId.XAI_REX,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "x-ai/grok-voice-tts-1.0:rex",
        creditCostPerCharacter: 0.0015, // updated: 2026-12-06 from openrouter-audio-api ($15/1M chars)
      },
    ],
  },
  [TtsModelId.XAI_SAL]: {
    name: "Sal (xAI)",
    commercialUse: commercialUse.unclear(CommercialUseReason.TERMS_UNCONFIRMED),
    by: "xai",
    description: "textToSpeech.models.descriptions.xaiVoice",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "neutral", style: "calm", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.XAI_SAL,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "xai-tts:Sal",
        creditCostPerCharacter: 0.00165, // updated: 2026-12-06 from nano-gpt.com/api/v1/audio-models ($0.0165/1K chars)
      },
      {
        id: TtsModelId.XAI_SAL,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "x-ai/grok-voice-tts-1.0:sal",
        creditCostPerCharacter: 0.0015, // updated: 2026-12-06 from openrouter-audio-api ($15/1M chars)
      },
    ],
  },
  [TtsModelId.ORPHEUS_LEAH]: {
    name: "Leah (Orpheus)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "canopyLabs",
    description: "textToSpeech.models.descriptions.orpheusVoice",
    contextWindow: 0,
    parameterCount: 3,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "expressive", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.OPEN,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ORPHEUS_LEAH,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "canopylabs/orpheus-3b-0.1-ft:leah",
        creditCostPerCharacter: 0.0015, // updated: 2026-12-06 from openrouter-audio-api (up to $15/1M chars)
      },
    ],
  },
  [TtsModelId.ORPHEUS_JESS]: {
    name: "Jess (Orpheus)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "canopyLabs",
    description: "textToSpeech.models.descriptions.orpheusVoice",
    contextWindow: 0,
    parameterCount: 3,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "expressive", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.OPEN,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ORPHEUS_JESS,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "canopylabs/orpheus-3b-0.1-ft:jess",
        creditCostPerCharacter: 0.0015, // updated: 2026-12-06 from openrouter-audio-api (up to $15/1M chars)
      },
    ],
  },
  [TtsModelId.ORPHEUS_LEO]: {
    name: "Leo (Orpheus)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "canopyLabs",
    description: "textToSpeech.models.descriptions.orpheusVoice",
    contextWindow: 0,
    parameterCount: 3,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "expressive", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.OPEN,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ORPHEUS_LEO,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "canopylabs/orpheus-3b-0.1-ft:leo",
        creditCostPerCharacter: 0.0015, // updated: 2026-12-06 from openrouter-audio-api (up to $15/1M chars)
      },
    ],
  },
  [TtsModelId.ORPHEUS_DAN]: {
    name: "Dan (Orpheus)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "canopyLabs",
    description: "textToSpeech.models.descriptions.orpheusVoice",
    contextWindow: 0,
    parameterCount: 3,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "expressive", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.OPEN,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ORPHEUS_DAN,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "canopylabs/orpheus-3b-0.1-ft:dan",
        creditCostPerCharacter: 0.0015, // updated: 2026-12-06 from openrouter-audio-api (up to $15/1M chars)
      },
    ],
  },
  [TtsModelId.ORPHEUS_MIA]: {
    name: "Mia (Orpheus)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "canopyLabs",
    description: "textToSpeech.models.descriptions.orpheusVoice",
    contextWindow: 0,
    parameterCount: 3,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "expressive", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.OPEN,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ORPHEUS_MIA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "canopylabs/orpheus-3b-0.1-ft:mia",
        creditCostPerCharacter: 0.0015, // updated: 2026-12-06 from openrouter-audio-api (up to $15/1M chars)
      },
    ],
  },
  [TtsModelId.ORPHEUS_ZAC]: {
    name: "Zac (Orpheus)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "canopyLabs",
    description: "textToSpeech.models.descriptions.orpheusVoice",
    contextWindow: 0,
    parameterCount: 3,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", style: "expressive", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.OPEN,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ORPHEUS_ZAC,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "canopylabs/orpheus-3b-0.1-ft:zac",
        creditCostPerCharacter: 0.0015, // updated: 2026-12-06 from openrouter-audio-api (up to $15/1M chars)
      },
    ],
  },
  [TtsModelId.ORPHEUS_ZOE]: {
    name: "Zoe (Orpheus)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "canopyLabs",
    description: "textToSpeech.models.descriptions.orpheusVoice",
    contextWindow: 0,
    parameterCount: 3,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", style: "expressive", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.OPEN,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.ORPHEUS_ZOE,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "canopylabs/orpheus-3b-0.1-ft:zoe",
        creditCostPerCharacter: 0.0015, // updated: 2026-12-06 from openrouter-audio-api (up to $15/1M chars)
      },
    ],
  },
  [TtsModelId.QWEN3_TTS_VIVIAN]: {
    name: "Vivian (Qwen3 TTS)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "alibaba",
    description: "textToSpeech.models.descriptions.qwen3Voice",
    contextWindow: 0,
    parameterCount: 1.7,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "zh" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.OPEN,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.QWEN3_TTS_VIVIAN,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "qwen/qwen3-tts-1.7b:vivian",
        creditCostPerCharacter: 0.002, // updated: 2026-12-06 from openrouter-audio-api ($20/1M chars)
      },
    ],
  },
  [TtsModelId.QWEN3_TTS_SERENA]: {
    name: "Serena (Qwen3 TTS)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "alibaba",
    description: "textToSpeech.models.descriptions.qwen3Voice",
    contextWindow: 0,
    parameterCount: 1.7,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "zh" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.OPEN,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.QWEN3_TTS_SERENA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "qwen/qwen3-tts-1.7b:serena",
        creditCostPerCharacter: 0.002, // updated: 2026-12-06 from openrouter-audio-api ($20/1M chars)
      },
    ],
  },
  [TtsModelId.QWEN3_TTS_UNCLE_FU]: {
    name: "Uncle Fu (Qwen3 TTS)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "alibaba",
    description: "textToSpeech.models.descriptions.qwen3Voice",
    contextWindow: 0,
    parameterCount: 1.7,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "zh" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.OPEN,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.QWEN3_TTS_UNCLE_FU,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "qwen/qwen3-tts-1.7b:uncle_fu",
        creditCostPerCharacter: 0.002, // updated: 2026-12-06 from openrouter-audio-api ($20/1M chars)
      },
    ],
  },
  [TtsModelId.QWEN3_TTS_DYLAN]: {
    name: "Dylan (Qwen3 TTS)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "alibaba",
    description: "textToSpeech.models.descriptions.qwen3Voice",
    contextWindow: 0,
    parameterCount: 1.7,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "zh" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.OPEN,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.QWEN3_TTS_DYLAN,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "qwen/qwen3-tts-1.7b:dylan",
        creditCostPerCharacter: 0.002, // updated: 2026-12-06 from openrouter-audio-api ($20/1M chars)
      },
    ],
  },
  [TtsModelId.QWEN3_TTS_ERIC]: {
    name: "Eric (Qwen3 TTS)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "alibaba",
    description: "textToSpeech.models.descriptions.qwen3Voice",
    contextWindow: 0,
    parameterCount: 1.7,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "zh" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.OPEN,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.QWEN3_TTS_ERIC,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "qwen/qwen3-tts-1.7b:eric",
        creditCostPerCharacter: 0.002, // updated: 2026-12-06 from openrouter-audio-api ($20/1M chars)
      },
    ],
  },
  [TtsModelId.QWEN3_TTS_AIDEN]: {
    name: "Aiden (Qwen3 TTS)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "alibaba",
    description: "textToSpeech.models.descriptions.qwen3Voice",
    contextWindow: 0,
    parameterCount: 1.7,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "male", language: "en" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.OPEN,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.QWEN3_TTS_AIDEN,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "qwen/qwen3-tts-1.7b:aiden",
        creditCostPerCharacter: 0.002, // updated: 2026-12-06 from openrouter-audio-api ($20/1M chars)
      },
    ],
  },
  [TtsModelId.QWEN3_TTS_ONO_ANNA]: {
    name: "Ono Anna (Qwen3 TTS)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "alibaba",
    description: "textToSpeech.models.descriptions.qwen3Voice",
    contextWindow: 0,
    parameterCount: 1.7,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "ja" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.OPEN,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.QWEN3_TTS_ONO_ANNA,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "qwen/qwen3-tts-1.7b:ono_anna",
        creditCostPerCharacter: 0.002, // updated: 2026-12-06 from openrouter-audio-api ($20/1M chars)
      },
    ],
  },
  [TtsModelId.QWEN3_TTS_SOHEE]: {
    name: "Sohee (Qwen3 TTS)",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "alibaba",
    description: "textToSpeech.models.descriptions.qwen3Voice",
    contextWindow: 0,
    parameterCount: 1.7,
    icon: "volume-2",
    inputs: ["text"], // updated: 2026-12-06 from tts-deterministic
    outputs: ["audio"], // updated: 2026-12-06 from tts-deterministic
    voiceMeta: { gender: "female", language: "ko" },
    utilities: [ModelUtility.TTS],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.OPEN,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: TtsModelId.QWEN3_TTS_SOHEE,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "qwen/qwen3-tts-1.7b:sohee",
        creditCostPerCharacter: 0.002, // updated: 2026-12-06 from openrouter-audio-api ($20/1M chars)
      },
    ],
  },
};

export type TtsModelOption = ModelOptionTtsBased & { id: TtsModelId };

function buildTtsModelOptions(): TtsModelOption[] {
  const result: TtsModelOption[] = [];
  for (const [modelId, def] of objectEntries(ttsModelDefinitions)) {
    const sortedProviders = [...def.providers].toSorted(
      (a, b) => getProviderPrice(a) - getProviderPrice(b),
    );
    for (const provider of sortedProviders) {
      if (
        "creditCostPerCharacter" in provider &&
        provider.creditCostPerCharacter &&
        isProviderSellable(def, provider)
      ) {
        result.push({
          id: modelId,
          name: def.name,
          provider: def.by,
          apiProvider: provider.apiProvider,
          description: def.description,
          parameterCount: def.parameterCount,
          contextWindow: def.contextWindow,
          icon: def.icon,
          providerModel: provider.providerModel,
          utilities: def.utilities,
          supportsTools: def.supportsTools,
          intelligence: def.intelligence,
          content: def.content,
          features: def.features,
          weaknesses: def.weaknesses,
          adminOnly: provider.adminOnly,
          inputs: def.inputs,
          outputs: def.outputs,
          voiceMeta: def.voiceMeta,
          commercialUse: def.commercialUse,
          creditCostPerCharacter: provider.creditCostPerCharacter,
        });
      }
    }
  }
  return result;
}

export const ttsModelOptions: TtsModelOption[] = buildTtsModelOptions();

export const TtsModelIdOptions = (
  Object.entries(TtsModelId) as [keyof typeof TtsModelId, TtsModelId][]
).map(([key, id]) => ({
  value: id,
  label: `models.names.${key}` as `models.names.${keyof typeof TtsModelId}`,
}));

export function getTtsModelById(
  modelId: TtsModelId,
): TtsModelOption | undefined {
  return ttsModelOptions.find((m) => m.id === modelId);
}

/**
 * Credits for one TTS request: the provider's real cost when it reported one
 * (Eden AI does), else the voice route's own per-character rate. Standard
 * markup, rounded up to 0.1 credit.
 */
export function calculateTtsCharge(
  option: Pick<ModelOptionTtsBased, "apiProvider" | "creditCostPerCharacter">,
  characterCount: number,
  providerCostUsd: number | undefined,
): number {
  return providerCostUsd !== undefined && providerCostUsd > 0
    ? chargeForProviderCredits(
        providerCostUsd / CREDIT_VALUE_USD,
        option.apiProvider,
      )
    : calculateTtsCreditCost(option, characterCount);
}

/** Provider cost metadata for a single TTS call (invoice when reported, else list rate). */
export function calculateTtsUpstreamCost(
  option: Pick<ModelOptionTtsBased, "creditCostPerCharacter" | "apiProvider">,
  characterCount: number,
  providerCostUsd: number | undefined,
): UsageUpstreamCost | undefined {
  if (option.apiProvider === ApiProvider.UNBOTTLED) {
    return undefined;
  }
  if (
    providerCostUsd !== undefined &&
    Number.isFinite(providerCostUsd) &&
    providerCostUsd > 0
  ) {
    return {
      upstreamCostUsd: providerCostUsd,
      fallbackCostUsd: 0,
      upstreamProvider: null,
      billingBasis: "upstream_cost",
    };
  }
  const fallbackCostUsd =
    option.creditCostPerCharacter *
    Math.max(0, characterCount) *
    CREDIT_VALUE_USD;
  if (!(fallbackCostUsd > 0)) {
    return undefined;
  }
  return {
    upstreamCostUsd: 0,
    fallbackCostUsd,
    upstreamProvider: null,
    billingBasis: "token_price",
  };
}

/**
 * Billing for TTS spoken in pieces (call mode / streamed replies). Each chunk
 * adds its upstream cost; addChunk returns only the growth of the rounded
 * total, so a reply split into 20 short chunks costs the same as one request
 * of the same length instead of 20 separate 0.1-credit round-ups.
 */
export class TtsChargeMeter {
  private fundedProviderCredits = 0;
  private billed = 0;
  private pendingUpstreamCostUsd = 0;
  private pendingFallbackCostUsd = 0;

  /** Credits to deduct now for this chunk (0 while the total stays put). */
  addChunk(
    option: Pick<ModelOptionTtsBased, "apiProvider" | "creditCostPerCharacter">,
    characterCount: number,
    providerCostUsd: number | undefined,
  ): number {
    const fundingFactor = getProviderFundingFactor(option.apiProvider);
    if (
      providerCostUsd !== undefined &&
      Number.isFinite(providerCostUsd) &&
      providerCostUsd > 0
    ) {
      this.fundedProviderCredits +=
        (providerCostUsd / CREDIT_VALUE_USD) * fundingFactor;
      this.pendingUpstreamCostUsd += providerCostUsd;
    } else {
      const listedProviderCredits =
        option.creditCostPerCharacter * Math.max(0, characterCount);
      this.fundedProviderCredits += listedProviderCredits * fundingFactor;
      this.pendingFallbackCostUsd += listedProviderCredits * CREDIT_VALUE_USD;
    }
    const target = chargeForProviderCredits(this.fundedProviderCredits);
    const due = Math.round((target - this.billed) * 10) / 10;
    this.billed = target;
    return Math.max(0, due);
  }

  /**
   * Drain the upstream/fallback USD accumulated since the last deduction.
   * Preserves cost across fractional chunks that carried 0 due credits.
   */
  consumePendingCost(apiProvider?: ApiProvider): UsageUpstreamCost | undefined {
    const upstreamCostUsd = this.pendingUpstreamCostUsd;
    const fallbackCostUsd = this.pendingFallbackCostUsd;
    this.pendingUpstreamCostUsd = 0;
    this.pendingFallbackCostUsd = 0;
    if (
      apiProvider === ApiProvider.UNBOTTLED ||
      !(upstreamCostUsd > 0 || fallbackCostUsd > 0)
    ) {
      return undefined;
    }
    return {
      upstreamCostUsd,
      fallbackCostUsd,
      upstreamProvider: null,
      billingBasis:
        upstreamCostUsd > 0
          ? fallbackCostUsd > 0
            ? "mixed"
            : "upstream_cost"
          : "token_price",
    };
  }

  /** Everything billed so far */
  get total(): number {
    return this.billed;
  }
}

/**
 * Price hint for reading `text` aloud with `voiceId` in the chat: the player
 * sends it chunk by chunk (chunkTextForTTS) and each chunk is billed as its own
 * request, so the hint sums the per-chunk charges. Uses the voice's cheapest
 * sellable route, the same rate /models shows.
 */
export function estimateReadAloudCredits(
  text: string,
  voiceId: TtsModelId,
): number {
  const option = getTtsModelById(voiceId);
  if (!option) {
    return 0;
  }
  const total = chunkTextForTTS(text).reduce(
    (sum, chunk) => sum + calculateTtsCreditCost(option, chunk.length),
    0,
  );
  // Snap float noise from summing 0.1 steps (0.30000000000000004).
  return Math.round(total * 10) / 10;
}

// ============================================================
// TTS MODEL SELECTION SCHEMA
// ============================================================

const voiceManualModelSelectionSchema = z
  .object({
    selectionType: z.literal(ModelSelectionType.MANUAL),
    manualModelId: z.enum(TtsModelId),
  })
  .merge(sharedFilterPropsSchema);
export type VoiceManualModelSelection = z.infer<
  typeof voiceManualModelSelectionSchema
>;

/**
 * Voice (TTS) selection — explicit union + `z.ZodType<...>` annotation pins
 * `z.output` to the named type so consumers resolve it shallowly instead of
 * re-deriving the discriminated union (exceeds TS's instantiation-depth limit).
 */
export type VoiceModelSelection =
  | VoiceManualModelSelection
  | FiltersModelSelection;

export const voiceModelSelectionSchema: z.ZodType<VoiceModelSelection> =
  z.discriminatedUnion("selectionType", [
    voiceManualModelSelectionSchema,
    filtersSelectionSchema,
  ]);

// ============================================================
// TTS MODEL RESOLUTION
// ============================================================

export function filterTtsModels(
  selection: VoiceModelSelection | null | undefined,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): TtsModelOption[] {
  return filterRoleModels(ttsModelOptions, selection, user, availability);
}

export function getBestTtsModel(
  selection: VoiceModelSelection,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): TtsModelOption | null {
  return filterTtsModels(selection, user, availability)[0] ?? null;
}
