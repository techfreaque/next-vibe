import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  action: "सुधारें",
  reverseOnly: "सिर्फ़ रद्द करें",
  hintTitle: "रकम या खाता ग़लत है?",
  hint: "एंट्री सुधारें: पुरानी रद्द होगी और सही एंट्री उसी क़दम में दर्ज होगी।",
  corrected: "सुधारी गई",
  corrects: "इसकी जगह",
  correctedBy: "इससे बदली गई",
  previousAmount: "पहले {{amount}}",
  errors: {
    notFound: "यह एंट्री नहीं मिली।",
    alreadyCorrected: "यह एंट्री {{number}} से पहले ही सुधारी जा चुकी है। उसे सुधारें।",
    ownedElsewhere: "यह एंट्री कहीं और से आई है, जैसे इनवॉइस, बैंक या लोन। उसे वहीं बदलें।",
  },
};
