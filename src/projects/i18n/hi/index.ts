import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "प्रोजेक्ट",
  enums: {
    projectStatus: {
      active: "चालू",
      onHold: "रुका हुआ",
      done: "पूरा",
      cancelled: "रद्द",
    },
    billingMode: {
      nonBillable: "बिल नहीं होगा",
      timeAndMaterials: "घंटे के हिसाब से",
      fixedPrice: "तय कीमत",
    },
    taskStatus: {
      todo: "करना है",
      inProgress: "चल रहा है",
      review: "जांच में",
      done: "पूरा",
      cancelled: "रद्द",
    },
  },
};
