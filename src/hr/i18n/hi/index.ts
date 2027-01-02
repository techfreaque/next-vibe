import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "कर्मचारी",
  tags: {
    hr: "HR",
    employee: "कर्मचारी",
    department: "डिपार्टमेंट",
    timeOff: "छुट्टी",
  },
  enums: {
    workWeekday: {
      monday: "सोमवार",
      tuesday: "मंगलवार",
      wednesday: "बुधवार",
      thursday: "गुरुवार",
      friday: "शुक्रवार",
      saturday: "शनिवार",
      sunday: "रविवार",
    },
    employmentType: {
      fullTime: "फुल-टाइम",
      partTime: "पार्ट-टाइम",
      contractor: "कॉन्ट्रैक्टर",
      intern: "इंटर्न",
    },
    timeOffUnit: {
      days: "दिन",
      hours: "घंटे",
    },
    timeOffStatus: {
      draft: "ड्राफ्ट",
      submitted: "अप्रूवल बाकी",
      approved: "अप्रूव्ड",
      refused: "रिजेक्टेड",
      cancelled: "कैंसल",
    },
    statusFilter: {
      active: "सक्रिय",
      archived: "आर्काइव",
      all: "सभी",
    },
    requestScope: {
      all: "सभी रिक्वेस्ट",
      mine: "मेरी रिक्वेस्ट",
      toApprove: "अप्रूव करनी हैं",
    },
    teamDay: {
      there: "मौजूद",
      away: "अनुपस्थित",
      trip: "काम से यात्रा पर",
      requested: "छुट्टी माँगी है",
      holiday: "सार्वजनिक छुट्टी",
      free: "काम का दिन नहीं",
    },
  },
  defaultTypes: {
    paidLeave: "पेड लीव",
    sickLeave: "सिक लीव",
    unpaidLeave: "बिना वेतन छुट्टी",
  },
  fields: {
    workWeek: {
      label: "नियमित काम के दिन",
      description:
        "वे दिन चुनें जब कर्मचारी आम तौर पर काम करता है। सभी दिन हटाने पर केवल दर्ज तारीख़ों की शिफ़्ट गिनी जाएँगी।",
    },
    extraWorkDays: {
      label: "अतिरिक्त शिफ़्ट",
      description: "नियमित हफ़्ते से अलग काम की तारीख़ें जोड़ें।",
    },
    daysOff: {
      label: "तय छुट्टी के दिन",
      description:
        "वे तारीख़ें जोड़ें जब कर्मचारी काम नहीं करता, जिनमें सार्वजनिक छुट्टियाँ भी शामिल हैं।",
    },
    companyId: {
      label: "कंपनी",
      description: "वह कंपनी जिसका यह रिकॉर्ड है।",
    },
    search: {
      label: "खोजें",
      description: "नाम, नंबर, पद या ईमेल।",
      placeholder: "खोजें",
    },
    statusFilter: {
      label: "स्टेटस",
      description: "सक्रिय, आर्काइव या सभी रिकॉर्ड दिखाएँ।",
    },
    page: {
      label: "पेज",
      description: "पेज नंबर, 1 से शुरू।",
    },
    pageSize: {
      label: "प्रति पेज",
      description: "हर पेज पर पंक्तियाँ (अधिकतम 200)।",
    },
    name: {
      label: "नाम",
      description: "पूरा नाम, जैसा कॉन्ट्रैक्ट और सैलरी स्लिप पर है।",
      placeholder: "अनीता शर्मा",
    },
    employeeNumber: {
      label: "कर्मचारी नंबर",
      description: "आपका इंटरनल एम्प्लॉई कोड। हर कंपनी में यूनिक।",
      placeholder: "E-0001",
    },
    jobTitle: {
      label: "पद",
      description: "यह व्यक्ति क्या काम करता है, जैसे वेयरहाउस इंचार्ज।",
      placeholder: "वेयरहाउस इंचार्ज",
    },
    workEmail: {
      label: "ऑफिस ईमेल",
      description: "जहाँ सहकर्मी इस व्यक्ति से संपर्क करते हैं।",
      placeholder: "name@example.com",
    },
    workPhone: {
      label: "ऑफिस फ़ोन",
      description: "डायरेक्ट लाइन या ऑफिस मोबाइल।",
      placeholder: "+91 98765 43210",
    },
    departmentId: {
      label: "डिपार्टमेंट",
      description: "वह डिपार्टमेंट जिसमें यह व्यक्ति काम करता है।",
    },
    departmentFilter: {
      description: "सिर्फ़ इस डिपार्टमेंट के लोग।",
    },
    managerId: {
      label: "मैनेजर",
      description: "यह व्यक्ति किसे रिपोर्ट करता है। मैनेजर ही इनकी छुट्टी अप्रूव करता है।",
    },
    employmentType: {
      label: "नौकरी का प्रकार",
      description: "फुल-टाइम, पार्ट-टाइम, कॉन्ट्रैक्टर या इंटर्न।",
    },
    employmentTypeFilter: {
      description: "सिर्फ़ यह नौकरी का प्रकार।",
    },
    weeklyHours: {
      label: "हफ़्ते के घंटे",
      description: "कॉन्ट्रैक्ट के हिसाब से हर हफ़्ते काम के घंटे।",
      placeholder: "40",
    },
    startDate: {
      label: "शुरू होने की तारीख",
    },
    endDate: {
      label: "आखिरी तारीख",
    },
    employeeStartDate: {
      description: "काम का पहला दिन।",
    },
    employeeEndDate: {
      description: "काम का आखिरी दिन, अगर पता हो।",
    },
    archiveEndDate: {
      description: "काम का आखिरी दिन। खाली छोड़ें तो आज की तारीख।",
    },
    country: {
      label: "काम का देश",
      description: "वह देश चुनें जहाँ कर्मचारी काम करता है।",
      placeholder: "देश चुनें",
    },
    loginEmail: {
      label: "लॉगिन",
      description: "कंपनी मेंबर का ईमेल। लॉगिन होने पर यह व्यक्ति खुद छुट्टी माँग सकता है।",
      placeholder: "name@example.com",
    },
    iban: {
      label: "IBAN",
      description: "खर्चों के रीइम्बर्समेंट के लिए बैंक खाता।",
      placeholder: "DE89 3704 0044 0532 0130 00",
    },
    hourlyCost: {
      label: "प्रति घंटा लागत",
      description: "कंपनी की करेंसी में एक घंटे की लागत, टाइमशीट की वैल्यू निकालने के लिए।",
      placeholder: "32.50",
    },
    notes: {
      label: "निजी नोट्स",
      description: "सिर्फ़ ओनर, एडमिन और अकाउंटेंट देख सकते हैं।",
      placeholder: "कॉन्ट्रैक्ट की डिटेल, तय बातें",
    },
    isActive: {
      label: "सक्रिय",
    },
    code: {
      label: "कोड",
    },
    departmentName: {
      description: "डिपार्टमेंट का नाम, जैसे वेयरहाउस।",
      placeholder: "वेयरहाउस",
    },
    departmentCode: {
      description: "रिपोर्ट के लिए छोटा कोड। हर कंपनी में यूनिक।",
      placeholder: "WH",
    },
    parentId: {
      label: "मुख्य डिपार्टमेंट",
      description: "वह डिपार्टमेंट जिसके तहत यह आता है।",
    },
    managerEmployeeId: {
      label: "डिपार्टमेंट हेड",
      description: "वह कर्मचारी जो इस डिपार्टमेंट को चलाता है।",
    },
    createDimension: {
      label: "डिपार्टमेंट के हिसाब से खर्च दिखाएँ",
      description:
        "अकाउंटिंग में इसी नाम का डिपार्टमेंट डायमेंशन बनाता है, ताकि लागत और खर्च उस पर बुक हो सकें।",
    },
    typeName: {
      description: "कर्मचारियों को दिखने वाला नाम, जैसे ट्रेनिंग के दिन।",
      placeholder: "ट्रेनिंग के दिन",
    },
    typeCode: {
      description: "एक्सपोर्ट के लिए स्थायी कोड, जैसे TRAINING।",
      placeholder: "TRAINING",
    },
    typeActive: {
      description: "आर्काइव किए गए प्रकार के लिए अब रिक्वेस्ट नहीं हो सकती।",
    },
    unit: {
      label: "यूनिट",
      description: "दिनों में गिना जाए या घंटों में।",
    },
    isPaid: {
      label: "पेड",
      description: "इस छुट्टी में कर्मचारी की सैलरी नहीं कटती।",
    },
    requiresApproval: {
      label: "अप्रूवल ज़रूरी",
      description:
        "हर रिक्वेस्ट मैनेजर अप्रूव करता है। बंद हो तो सबमिट होते ही रिक्वेस्ट अप्रूव हो जाती है।",
    },
    requiresAllocation: {
      label: "कोटा ज़रूरी",
      description:
        "हर कोई सिर्फ़ साल के कोटे जितनी छुट्टी ले सकता है। बंद: कोई लिमिट नहीं, जैसे सिक लीव।",
    },
    sortOrder: {
      label: "क्रम",
      description: "छोटा नंबर पहले आता है।",
    },
    employeeId: {
      label: "कर्मचारी",
      description: "कर्मचारी।",
    },
    employeeFilter: {
      description: "सिर्फ़ यह कर्मचारी।",
    },
    typeId: {
      label: "छुट्टी का प्रकार",
      description: "पेड लीव, सिक लीव या कोई और प्रकार।",
    },
    typeFilter: {
      description: "सिर्फ़ यह प्रकार।",
    },
    year: {
      label: "साल",
      description: "वह कैलेंडर वर्ष जिसका यह कोटा है।",
    },
    yearFilter: {
      description: "सिर्फ़ यह कैलेंडर साल।",
    },
    balanceYear: {
      description: "कैलेंडर साल। खाली छोड़ें तो इस साल का।",
    },
    amount: {
      label: "मात्रा",
    },
    allocationAmount: {
      description: "दिन या घंटे। माइनस से पहले की एंट्री ठीक होती है।",
    },
    note: {
      label: "नोट",
      description: "क्यों, जैसे पिछले साल से आगे लाई गई छुट्टी।",
      placeholder: "पिछले साल से आगे लाई गई",
    },
    requestEmployee: {
      description: "छुट्टी कौन ले रहा है। एडमिन अधिकार न हों तो आप खुद।",
    },
    requestStart: {
      description: "छुट्टी का पहला दिन।",
    },
    requestEnd: {
      description: "छुट्टी का आख़िरी दिन। एक दिन की छुट्टी के लिए इसे खाली छोड़ें।",
    },
    hours: {
      label: "घंटे",
      description: "छुट्टी के घंटे, उन प्रकारों के लिए जो घंटों में गिने जाते हैं।",
    },
    reason: {
      label: "कारण",
      description: "वैकल्पिक। अप्रूव करने वाले को दिखेगा।",
      placeholder: "गर्मी की छुट्टियाँ",
    },
    requestId: {
      label: "छुट्टी की रिक्वेस्ट",
      description: "वह रिक्वेस्ट जिसे बदलना है।",
    },
    requestStatus: {
      label: "स्टेटस",
      description: "ड्राफ्ट, अप्रूवल बाकी, अप्रूव्ड, रिजेक्टेड या कैंसल।",
    },
    scope: {
      label: "दिखाएँ",
      description: "सभी रिक्वेस्ट, आपकी अपनी, या जो आपके अप्रूवल का इंतज़ार कर रही हैं।",
    },
    decisionNote: {
      label: "कर्मचारी के लिए नोट",
      description: "फ़ैसले के साथ कर्मचारी को दिखता है।",
      placeholder: "छुट्टी का मज़ा लें",
    },
  },
  figures: {
    title: "HR के आंकड़े",
    description:
      "विभाग और नौकरी के प्रकार के अनुसार लोग, आज कौन छुट्टी पर है और कौन से अनुरोध फैसले का इंतज़ार कर रहे हैं।",
    range: "अवधि",
    peopleByDepartment: "विभाग के अनुसार लोग",
    peopleByType: "नौकरी के प्रकार के अनुसार लोग",
    absentToday: "आज छुट्टी पर",
    absentTodayHint: "जिनकी आज की छुट्टी मंज़ूर है।",
    absentTodayList: "आज कौन छुट्टी पर है",
    requestsToApprove: "मंज़ूरी के लिए छुट्टियां",
    noDepartment: "कोई विभाग नहीं",
    ownTeamOnly: "केवल आप और आपकी टीम के लोग।",
  },
  response: {
    id: "ID",
    total: "कुल",
    currentPage: "पेज",
    pageSizeApplied: "प्रति पेज",
    pageCount: "पेज",
    selectedCompanyId: "कंपनी",
    canWrite: "एडिट कर सकते हैं",
    canSeePrivate: "निजी डेटा देख सकते हैं",
    hasLogin: "लॉगिन है",
    employee: "कर्मचारी",
    department: "डिपार्टमेंट",
    type: "छुट्टी का प्रकार",
    allocation: "कोटा",
    request: "छुट्टी की रिक्वेस्ट",
    path: "डिपार्टमेंट",
    depth: "लेवल",
    employeeCount: "कर्मचारियों की संख्या",
    dimensionId: "अकाउंटिंग डायमेंशन",
    directReports: "डायरेक्ट रिपोर्ट",
    daysTakenThisYear: "इस साल मंज़ूर दिन",
    allocated: "कोटा",
    taken: "मंज़ूर",
    pending: "मंज़ूरी बाकी",
    remaining: "बची",
    carriedIn: "पिछले साल से लाई गई",
    carriedOut: "अगले साल में भेजी गई",
    lastYearLeft: "पिछले साल की बची",
    canSubmit: "सबमिट कर सकते हैं",
    canDecide: "फ़ैसला कर सकते हैं",
    canCancel: "कैंसल कर सकते हैं",
    why: "यह कैसे बना",
    left: "कितनी बची है",
    allowanceEntered: "कोटा दर्ज है",
  },
  errors: {
    workCalendarOverlap:
      "एक तारीख़ शिफ़्ट और छुट्टी दोनों नहीं हो सकती। उसे किसी एक सूची से हटाएँ।",
    validation: {
      title: "इनपुट जाँचें",
      description: "कुछ फ़ील्ड खाली हैं या गलत हैं।",
    },
    network: {
      title: "कनेक्शन नहीं है",
      description: "सर्वर तक नहीं पहुँच पाए। दोबारा कोशिश करें।",
    },
    unauthorized: {
      title: "पहले साइन इन करें",
      description: "कर्मचारियों को मैनेज करने के लिए साइन इन करें।",
    },
    forbidden: {
      title: "अनुमति नहीं",
      description: "इस कंपनी में आपका रोल इसकी अनुमति नहीं देता।",
    },
    notFound: {
      title: "नहीं मिला",
      description: "यह रिकॉर्ड मौजूद नहीं है या किसी और कंपनी का है।",
    },
    server: {
      title: "सर्वर एरर",
      description: "हमारी तरफ़ कुछ गड़बड़ हुई। दोबारा कोशिश करें।",
    },
    unknown: {
      title: "अनपेक्षित एरर",
      description: "कुछ गलत हो गया। दोबारा कोशिश करें।",
    },
    unsavedChanges: {
      title: "बदलाव सेव नहीं हुए",
      description: "पहले अपने बदलाव सेव करें या हटा दें।",
    },
    conflict: {
      title: "अभी संभव नहीं",
      description: "रिकॉर्ड बदल गया है या किसी दूसरे रिकॉर्ड से टकरा रहा है।",
    },
    nameRequired: "नाम डालें।",
    invalidIban: "{{value}} सही IBAN नहीं है।",
    invalidDates: "आखिरी तारीख शुरू की तारीख से पहले है।",
    unknownDepartment: "इसी कंपनी का डिपार्टमेंट चुनें।",
    unknownManager: "इसी कंपनी का कर्मचारी चुनें।",
    unknownType: "इसी कंपनी का छुट्टी का प्रकार चुनें।",
    managerCycle: "कोई खुद को या अपने ही किसी जूनियर को रिपोर्ट नहीं कर सकता।",
    departmentCycle:
      "कोई डिपार्टमेंट खुद के या अपने किसी सब-डिपार्टमेंट के अंदर नहीं हो सकता।",
    duplicateNumber: "कर्मचारी नंबर {{number}} पहले से {{name}} का है।",
    duplicateCode: "कोड {{code}} पहले से इस्तेमाल में है।",
    notAMember:
      "{{email}} इस कंपनी का मेंबर नहीं है। पहले इन्हें इनवाइट करें, फिर लॉगिन जोड़ें।",
    loginLinked: "यह लॉगिन पहले से {{name}} का है।",
    managesOthers: "{{name}} अभी भी {{names}} के मैनेजर हैं। पहले उन्हें नया मैनेजर दें।",
    departmentInUse:
      "{{name}} में अभी {{employees}} सक्रिय कर्मचारी और {{children}} सक्रिय सब-डिपार्टमेंट हैं। पहले उन्हें कहीं और ले जाएँ।",
    employeeInactive: "यह कर्मचारी आर्काइव हो चुका है।",
    hoursExceedSpan:
      "{{hours}} घंटे {{days}} दिनों में नहीं आते। हर दिन के लिए ज़्यादा से ज़्यादा 24 घंटे लिखें।",
    crossYear:
      "इस छुट्टी को साल के अंत पर दो हिस्सों में बाँटें: एक अनुरोध 31 दिसंबर {{year}} तक, दूसरा 1 जनवरी से। हर साल के दिन उसी साल के बैलेंस से कटते हैं।",
    unitInUse:
      "इस प्रकार में पहले से कोटा या रिक्वेस्ट हैं, इसलिए इकाई नहीं बदलेगी। नया प्रकार बनाएँ।",
    typeInactive: "यह छुट्टी का प्रकार आर्काइव हो चुका है।",
    hoursRequired: "घंटे डालें: यह प्रकार घंटों में गिना जाता है।",
    noWorkingDays: "इन तारीख़ों में कर्मचारी के काम का कोई दिन तय नहीं है।",
    zeroAmount: "0 के अलावा कोई मात्रा डालें।",
    overlap: "{{name}} की {{start}} से {{end}} तक पहले से छुट्टी है।",
    overBalance:
      "{{year}} के लिए {{type}} में सिर्फ़ {{remaining}} बची है। इस रिक्वेस्ट के लिए {{amount}} चाहिए।",
    notSelfService:
      "आप सिर्फ़ अपनी छुट्टी माँग और बदल सकते हैं। सबकी छुट्टी एडमिन संभालते हैं।",
    selfApproval: "आप अपनी ही छुट्टी अप्रूव या रिजेक्ट नहीं कर सकते।",
    notApprover:
      "इस रिक्वेस्ट पर फ़ैसला सिर्फ़ कर्मचारी का मैनेजर या कंपनी एडमिन कर सकता है।",
    wrongStatus: "यह रिक्वेस्ट {{status}} है। अभी यह कदम संभव नहीं।",
  },
  employeeCreate: {
    title: "नया कर्मचारी",
    titleShort: "नया कर्मचारी",
    description: "कंपनी में काम करने वाले व्यक्ति को जोड़ें। लॉगिन देना ज़रूरी नहीं।",
    success: {
      title: "कर्मचारी जोड़ा गया",
      description: "कर्मचारी अब लिस्ट में है।",
    },
  },
  employeeList: {
    title: "कर्मचारी",
    titleShort: "कर्मचारी",
    description: "कंपनी में काम करने वाले सभी लोग, डिपार्टमेंट के हिसाब से।",
    success: {
      title: "कर्मचारी लोड हुए",
      description: "कर्मचारियों की लिस्ट अपडेटेड है।",
    },
  },
  employeeGet: {
    title: "कर्मचारी",
    titleShort: "कर्मचारी",
    description:
      "एक कर्मचारी: डिपार्टमेंट, मैनेजर, डायरेक्ट रिपोर्ट और इस साल बची छुट्टी।",
    success: {
      title: "कर्मचारी लोड हुआ",
      description: "कर्मचारी का रिकॉर्ड अपडेटेड है।",
    },
  },
  employeeUpdate: {
    title: "कर्मचारी एडिट करें",
    titleShort: "एडिट",
    description: "पद, डिपार्टमेंट, मैनेजर, लॉगिन या निजी डेटा बदलें।",
    success: {
      title: "कर्मचारी सेव हुआ",
      description: "बदलाव सेव हो गए।",
    },
  },
  employeeArchive: {
    title: "कर्मचारी आर्काइव करें",
    titleShort: "आर्काइव",
    description: "जो कंपनी छोड़ चुका है उसे मार्क करें। उसका रिकॉर्ड बना रहता है।",
    success: {
      title: "कर्मचारी आर्काइव हुआ",
      description: "अब यह सक्रिय लिस्ट में नहीं दिखेगा।",
    },
    widget: {
      consequence:
        "व्यक्ति कर्मचारी सूची से हट जाता है और छुट्टी नहीं माँग सकता। पुरानी रिक्वेस्ट और कोटा बने रहते हैं।",
    },
  },
  departmentCreate: {
    title: "नया डिपार्टमेंट",
    titleShort: "नया डिपार्टमेंट",
    description: "डिपार्टमेंट जोड़ें, चाहें तो किसी दूसरे डिपार्टमेंट के अंदर।",
    success: {
      title: "डिपार्टमेंट जोड़ा गया",
      description: "अब आप इसमें कर्मचारी जोड़ सकते हैं।",
    },
  },
  departmentList: {
    title: "डिपार्टमेंट",
    titleShort: "डिपार्टमेंट",
    description: "कंपनी का ढाँचा, हेड और कर्मचारियों की संख्या के साथ।",
    success: {
      title: "डिपार्टमेंट लोड हुए",
      description: "डिपार्टमेंट का ढाँचा अपडेटेड है।",
    },
  },
  departmentUpdate: {
    title: "डिपार्टमेंट एडिट करें",
    titleShort: "एडिट",
    description: "डिपार्टमेंट का नाम, जगह या हेड बदलें।",
    success: {
      title: "डिपार्टमेंट सेव हुआ",
      description: "बदलाव सेव हो गए।",
    },
  },
  departmentArchive: {
    title: "डिपार्टमेंट आर्काइव करें",
    titleShort: "आर्काइव",
    description: "ऐसा डिपार्टमेंट बंद करें जिसमें अब कोई काम नहीं करता।",
    success: {
      title: "डिपार्टमेंट आर्काइव हुआ",
      description: "अब यह सक्रिय ढाँचे में नहीं दिखेगा।",
    },
    widget: {
      consequence:
        "तभी संभव है जब इसमें कोई सक्रिय कर्मचारी और कोई सक्रिय सब-डिपार्टमेंट न बचा हो।",
    },
  },
  typeCreate: {
    title: "नया छुट्टी का प्रकार",
    titleShort: "नया प्रकार",
    description: "छुट्टी का नया प्रकार जोड़ें, जैसे ट्रेनिंग के दिन या पैरेंटल लीव।",
    success: {
      title: "छुट्टी का प्रकार जोड़ा गया",
      description: "कर्मचारी अब इसकी रिक्वेस्ट कर सकते हैं।",
    },
  },
  typeList: {
    title: "छुट्टी के प्रकार",
    titleShort: "छुट्टी के प्रकार",
    description: "आपकी कंपनी में मिलने वाली छुट्टियाँ और उनके नियम।",
    success: {
      title: "छुट्टी के प्रकार लोड हुए",
      description: "लिस्ट अपडेटेड है।",
    },
  },
  typeUpdate: {
    title: "छुट्टी का प्रकार एडिट करें",
    titleShort: "एडिट",
    description: "प्रकार का नाम या नियम बदलें, या उसे आर्काइव करें।",
    success: {
      title: "छुट्टी का प्रकार सेव हुआ",
      description: "बदलाव नई रिक्वेस्ट पर लागू होंगे।",
    },
  },
  allocationCreate: {
    title: "छुट्टी का कोटा दर्ज करें",
    titleShort: "कोटा दर्ज करें",
    description: "साल में कितने दिन या घंटे की छुट्टी ली जा सकती है।",
    carry: {
      done: "{{year}} से {{next}} में जोड़ी गई छुट्टी: {{amount}}",
      from: "ये दिन किस साल के हैं",
      title: "{{year}} की बची छुट्टी आगे बढ़ाएँ",
      help: "ये दिन {{year}} से हटकर {{next}} में गिने जाते हैं। कुछ भी दो बार नहीं गिना जाता।",
      note: "{{year}} से {{next}} में बढ़ाई गई",
    },
    success: {
      title: "कोटा दर्ज हुआ",
      description: "अब ये दिन लिए जा सकते हैं।",
    },
  },
  allocationList: {
    title: "साल का छुट्टी कोटा",
    titleShort: "कोटा",
    description:
      "हर व्यक्ति को साल में मिलने वाले दिन या घंटे। उनमें से कितने बचे हैं, यह बची छुट्टी में दिखता है।",
    success: {
      title: "कोटा लोड हुआ",
      description: "लिस्ट अपडेटेड है।",
    },
  },
  requestCreate: {
    title: "छुट्टी माँगें",
    titleShort: "छुट्टी माँगें",
    description: "प्रकार और तारीखें चुनें। अगले कदम में आप इसे सबमिट करेंगे।",
    success: {
      title: "ड्राफ्ट सेव हुआ",
      description: "मैनेजर को भेजने के लिए इसे सबमिट करें।",
    },
  },
  requestList: {
    title: "छुट्टी",
    titleShort: "छुट्टी",
    description: "स्टेटस के हिसाब से और कैलेंडर पर रिक्वेस्ट।",
    success: {
      title: "छुट्टियाँ लोड हुईं",
      description: "लिस्ट अपडेटेड है।",
    },
  },
  requestSubmit: {
    title: "रिक्वेस्ट सबमिट करें",
    titleShort: "सबमिट",
    description: "ड्राफ्ट मैनेजर को भेजें।",
    success: {
      title: "रिक्वेस्ट सबमिट हुई",
      description:
        "अब मैनेजर फ़ैसला करेगा। जिन प्रकारों में अप्रूवल ज़रूरी नहीं, वे तुरंत अप्रूव हो जाते हैं।",
    },
    widget: {
      consequence:
        "मैनेजर के फ़ैसले तक ये दिन अप्रूवल बाकी में गिने जाते हैं और बची छुट्टी से घटते हैं।",
    },
  },
  requestApprove: {
    title: "रिक्वेस्ट अप्रूव करें",
    titleShort: "अप्रूव",
    description: "छुट्टी मंज़ूर करें।",
    success: {
      title: "रिक्वेस्ट अप्रूव हुई",
      description: "ये दिन कोटे से कट गए।",
    },
    widget: {
      approvedFor: "{{name}} की रिक्वेस्ट अप्रूव हो गई।",
      leftAfter: "इसके बाद बचेंगे",
      alsoAway: "उन्हीं दिनों और कौन छुट्टी पर है",
      nobodyAway: "कोई नहीं",
      consequence: "छुट्टी पक्की हो जाएगी और दिन कोटे से कटेंगे।",
    },
  },
  requestRefuse: {
    title: "रिक्वेस्ट रिजेक्ट करें",
    titleShort: "रिजेक्ट",
    description: "छोटे से कारण के साथ रिक्वेस्ट मना करें।",
    success: {
      title: "रिक्वेस्ट रिजेक्ट हुई",
      description: "ये दिन बैलेंस में वापस जुड़ गए।",
    },
    widget: {
      consequence: "कर्मचारी को आपका नोट दिखेगा। ये दिन बैलेंस में वापस जुड़ जाते हैं।",
    },
  },
  requestCancel: {
    title: "रिक्वेस्ट कैंसल करें",
    titleShort: "कैंसल",
    description: "रिक्वेस्ट वापस लें, अप्रूव हो चुकी हो तब भी।",
    success: {
      title: "रिक्वेस्ट कैंसल हुई",
      description: "ये दिन बैलेंस में वापस जुड़ गए।",
    },
    widget: {
      consequence: "अप्रूवल बाकी या अप्रूव्ड दिन बैलेंस में वापस जुड़ जाते हैं।",
    },
  },
  balance: {
    plusLastYear: "{{left}} + {{year}} की {{amount}}",
    search: "कर्मचारी का नाम खोजें",
    grants: "कोटा देखें",
    title: "बची छुट्टी",
    titleShort: "बची छुट्टी",
    description: "किसके पास कितनी छुट्टी बची है और क्यों।",
    success: {
      title: "लोड हुआ",
      description: "बैलेंस अपडेटेड है।",
    },
    why: {
      allowance: "कोटा {{amount}}",
      carriedIn: "{{year}} से {{amount}} लाई गईं",
      carriedOut: "{{amount}} {{year}} में भेजी गईं",
      approved: "मंज़ूर {{amount}} ({{dates}})",
      waiting: "मंज़ूरी बाकी {{amount}} ({{dates}})",
      more: "{{count}} और",
      noAllowance: "{{year}} का कोटा अभी दर्ज नहीं है।",
      lastYear: "{{year}} की {{amount}} बची, अभी आगे नहीं बढ़ाई",
      nothing: "कुछ दर्ज नहीं।",
    },
    takeOver: "{{year}} की बची {{amount}} आगे बढ़ाएँ",
    left: "{{type}} {{year}}: {{remaining}} बची",
    sentence: "{{type}} {{year}}: अभी {{remaining}} बची ({{why}})।",
    after: "इसके बाद: {{amount}}।",
    requests: "छुट्टियाँ देखें",
    leftIn: "{{year}} में बची",
    approvedIn: "{{year}} में मंज़ूर दिन",
    notEntered: "दर्ज नहीं",
  },
  workflow: {
    upcoming: "आने वाली छुट्टियाँ",
    nextWeek: "अगला हफ़्ता",
    recordTimeOff: "छुट्टी दर्ज करें",
    recordNow: "छुट्टी सीधे दर्ज होगी या ज़रूरत पड़ने पर मंज़ूरी के लिए भेजी जाएगी।",
    recorded: "छुट्टी दर्ज हो गई",
    recordedMessage: "छुट्टी की तारीखें मंज़ूर हैं। अब आपको कुछ और करने की ज़रूरत नहीं है।",
    submitted: "मंज़ूरी के लिए भेजा गया",
    submittedMessage: "अनुरोध मंज़ूर होने पर छुट्टी की तारीखें पक्की होंगी।",
    allowanceAdded: "{{year}} का कोटा {{amount}} बढ़ा।",
    grantAndRecord: "कोटा {{amount}} बढ़ाएँ और छुट्टी दर्ज करें",
    grantDays: "कोटा दर्ज करें",
    employeeReady:
      "{{name}} अब कर्मचारियों की सूची में है। अब आप उनकी छुट्टी दर्ज कर सकते हैं।",
    saveEmployee: "कर्मचारी को सहेजें",
  },
  widget: {
    back: "वापस",
    save: "सेव करें",
    saveDraft: "ड्राफ्ट सेव करें",
    edit: "एडिट",
    archive: "आर्काइव",
    submit: "सबमिट",
    approve: "अप्रूव",
    refuse: "रिजेक्ट",
    cancelRequest: "रिक्वेस्ट कैंसल करें",
    retry: "दोबारा कोशिश करें",
    loading: "लोड हो रहा है",
    yes: "हाँ",
    no: "नहीं",
    active: "सक्रिय",
    archived: "आर्काइव",
    count: "{{total}} में से {{shown}}",
    newEmployee: "नया कर्मचारी",
    newDepartment: "नया डिपार्टमेंट",
    newType: "नया प्रकार",
    newAllocation: "कोटा दर्ज करें",
    newRequest: "छुट्टी माँगें",
    openEmployee: "कर्मचारी खोलें",
    allDepartments: "सभी डिपार्टमेंट",
    allTypes: "सभी प्रकार",
    allRequests: "सभी रिक्वेस्ट",
    requestTimeOff: "छुट्टी माँगें",
    sectionIdentity: "व्यक्ति",
    sectionWorkCalendar: "काम का शेड्यूल",
    addCalendarDate: "{{label}} में तारीख़ जोड़ें",
    removeCalendarDate: "{{date}} हटाएँ",
    datedShiftsOnly: "केवल दर्ज तारीख़ों की शिफ़्ट",
    sectionWork: "काम",
    sectionPrivate: "निजी",
    sectionMore: "और जानकारी",
    sectionPay: "बैंक खाता, लागत और नोट (निजी)",
    sectionTimeOff: "छुट्टी {{year}}",
    noLogin: "लॉगिन नहीं",
    remainingOf: "{{allocated}} में से {{remaining}} बची",
    unlimited: "कोई लिमिट नहीं",
    headcount: "{{count}} लोग",
    period: "अवधि",
    holidaysHint:
      "सिर्फ़ काम के दिन गिने जाते हैं। सार्वजनिक छुट्टी से आपकी छुट्टी नहीं कटती।",
    noCompany: "आप अभी किसी कंपनी के मेंबर नहीं हैं।",
    emptyEmployees: "अभी कोई कर्मचारी नहीं",
    emptyEmployeesHint: "आपके लिए काम करने वाले लोगों को जोड़ें, लॉगिन के साथ या बिना।",
    emptyDepartments: "अभी कोई डिपार्टमेंट नहीं",
    emptyDepartmentsHint: "कर्मचारियों और खर्चों को ग्रुप करने के लिए डिपार्टमेंट जोड़ें।",
    emptyTypes: "छुट्टी का कोई प्रकार नहीं",
    emptyAllocations: "अभी कोई कोटा नहीं",
    emptyAllocationsHint: "तय करें कि कर्मचारी साल भर में कितनी छुट्टी ले सकता है।",
    emptyRequests: "छुट्टी की कोई रिक्वेस्ट नहीं",
    nothingToApprove: "आपके अप्रूवल के लिए कुछ बाकी नहीं",
    emptyBalances: "अभी कोई कर्मचारी नहीं",
  },
  holidays: {
    counted: "इसमें {{amount}} कटेंगे।",
    free: "{{days}}: सार्वजनिक छुट्टियाँ, ये नहीं गिनी जातीं।",
    regionUnknown:
      "आपके राज्य की छुट्टियाँ तभी गिनी जाएँगी जब कंपनी के पते में राज्य लिखा हो।",
    national:
      "सिर्फ़ पूरे देश की छुट्टियाँ मालूम हैं। क्षेत्रीय छुट्टियाँ काम के शेड्यूल में खाली दिन के रूप में जोड़ें।",
    missing:
      "इस देश का छुट्टी कैलेंडर नहीं है। सार्वजनिक छुट्टियाँ काम के शेड्यूल में खाली दिन के रूप में जोड़ें।",
  },
  team: {
    title: "कौन काम पर है?",
    description: "कोई दिन चुनें और देखें कौन काम पर है और कौन छुट्टी पर।",
    success: {
      title: "लोड हुआ",
      description: "हफ़्ता अपडेट है।",
    },
    summary: "{{day}}: {{parts}}",
    thereOf: "{{total}} में से {{there}} काम पर",
    awayCount: "{{count}} छुट्टी पर",
    tripCount: "{{count}} काम से यात्रा पर",
    askedCount: "{{count}} ने छुट्टी माँगी, फ़ैसला बाकी",
    asked: "छुट्टी माँगी, फ़ैसला बाकी ({{count}})",
    decide: "अर्ज़ियों पर फ़ैसला करें",
    holiday: "{{day}} को सार्वजनिक छुट्टी है",
    nobodyWorks: "{{day}}: किसी की ड्यूटी नहीं है",
    day: {
      label: "दिन",
      description: "जिस दिन की जानकारी चाहिए। खाली: आज।",
    },
    week: "पूरा हफ़्ता",
    previousWeek: "पिछला हफ़्ता",
    nextWeek: "अगला हफ़्ता",
    today: "आज",
    away: "अनुपस्थित ({{count}})",
    there: "काम पर ({{count}})",
    off: "उस दिन काम नहीं ({{count}})",
    trip: "काम से यात्रा पर ({{count}})",
    awayUntil: "{{type}}, {{date}} तक",
    tripUntil: "काम से यात्रा: {{place}}, {{date}} तक",
    askedUntil: "माँगी है: {{type}}, {{date}} तक",
    allThere: "{{day}}: सभी काम पर ({{total}})",
  },
};
