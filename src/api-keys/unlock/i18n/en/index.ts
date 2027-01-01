export const translations = {
  reviewMail: {
    appealCooldown:
      "The account stays limited. Another appeal is possible after {{days}} days.",
    appeal: "API unlock appeal {{id}}",
    check: "API unlock ID check {{id}}",
    person: "API unlock ID check for a person {{id}}",
    refund: "Protective refund appeal {{id}}",
    instructions:
      "To prevent purchases with stolen cards, compare the ID name with the cardholder name, check the face and the handwritten code, and read any appeal before deciding.",
    personInstructions:
      "A person must compare the ID name and face with the cardholder details and selfie, check the code, and decide. This review cannot be delegated to AI.",
    rejectReason: "Previous rejection reason",
    message: "User message",
    document: "Identity document",
    absent: "No attachment",
    selfie: "Selfie with document and code attached",
    noSelfie: "Selfie missing",
    code: "Expected handwritten code: {{code}}. Reject if the face, document or exact code is missing.",
    duplicates:
      "Other accounts that submitted the same file: {{count}}. Check for reuse.",
    unique: "No other account submitted the same file.",
    cards: "Card payments, newest first",
    noCards: "No payments found",
    holder: "Cardholder",
    approve: "Approve",
    reject: "Reject",
    keep: "Keep the attachments in the review mailbox until the check is complete.",
    cleanup:
      "The decision triggers mailbox cleanup. If cleanup fails, delete the message and attachments manually.",
    personTime:
      "Answer within {{hours}} h of submission, as promised to the user.",
    open: "Open the web review",
    database:
      "The photos are stored in the database and deleted after the decision.",
    refundDetails:
      "Review appeal {{id}} in Payment Risk Appeals. The ID and selfie are available there and will be deleted after your decision.",
  },
  lockedCase: {
    refundSubject: "API locked after a refund or dispute",
    capSubject: "API cap reached by a locked account",
    insufficientSubject:
      "API request exceeded a locked account’s remaining allowance",
    refundIntro:
      "A /v1 request was refused because this account’s card payment was refunded or disputed.",
    capIntro: "A card-funded account used up its /v1 waiting-period allowance.",
    insufficientIntro:
      "This /v1 request needed more credits than the locked account had left.",
    lockedSince: "Locked since",
    user: "User",
    unlockCondition:
      "A new card payment starts a new waiting period. An approved ID check also unlocks the API.",
    allowance: "Allowance remaining",
    window: "Waiting-period allowance",
    unlockAt: "Automatic unlock",
    rejected:
      "Only an approved appeal unlocks the API after a rejected ID check.",
    waiting:
      "A new card payment starts a new waiting period after a refund or dispute.",
    cause:
      "New card customers get {{window}} credits for the API until the waiting period is over. The limit works as planned.",
    ifNothing:
      "Nothing breaks. The API refuses this account until it unlocks, and the chat keeps working.",
    step: "Look at the payments of this account",
    stepEffect: "Only needed if the person writes to us. Changes nothing.",
    stepLink: "Open the payments",
    over: "Over: {{subject}}",
  },
  tag: "API access",
  enums: {
    unlockSource: {
      noCardPayment: "No card payment",
      waitingPeriod: "Waiting period over",
      verified: "ID checked",
      admin: "Admin account",
      locked: "Limited",
    },
    verificationStatus: {
      pending: "Waiting for review",
      approved: "Approved",
      rejected: "Rejected",
    },
    verificationKind: {
      idCheck: "ID check",
      appeal: "Review request",
      refundAppeal: "Refund appeal",
    },
    unlockHold: {
      cardVerification: "Card payment verification",
      paymentRisk: "ID check required for card payment",
      rejectedCheck: "ID check rejected",
      awaitingCardPayment: "Waiting for a new card payment after a refund",
    },
    documentType: {
      passport: "Passport",
      idCard: "ID card",
      drivingLicence: "Driving licence",
    },
    rejectReason: {
      nameMismatch: "the name does not match the name on the card payment",
      unreadable: "the photo is too blurry or cut off to read",
      notAnId: "the file is not a passport, ID card or driving licence",
      expired: "the document has expired",
      other: "we could not confirm it from this photo",
    },
    decision: {
      approve: "Approve",
      reject: "Reject",
    },
    reviewer: {
      ai: "Our AI assistant Thea checks my ID",
      person: "Have a person check my ID instead of AI",
    },
  },
  errors: {
    validation: {
      title: "Check your input",
      description: "Some fields are missing or invalid.",
    },
    unauthorized: {
      title: "Sign in first",
      description: "Sign in to see or unlock your API access.",
    },
    server: {
      title: "Something broke on our side",
      description: "We could not finish this. Try again in a minute.",
    },
    unknown: {
      title: "Unexpected error",
      description: "Something went wrong. Try again.",
    },
    network: {
      title: "No connection",
      description: "Check your connection and try again.",
    },
    forbidden: {
      title: "Not allowed",
      description: "Your account cannot do this.",
    },
    notFound: {
      title: "Not found",
      description: "We could not find this account or ID check.",
    },
    conflict: {
      title: "Not possible right now",
      description:
        "This conflicts with the current state. Reload and try again.",
    },
    unsaved: {
      title: "Unsaved changes",
      description: "Send or discard your changes first.",
    },
  },
  status: {
    title: "API unlock",
    titleShort: "API unlock",
    description:
      "Why your API use is limited, when it unlocks on its own, and the optional ID check that unlocks it sooner.",
    response: {
      status: "Unlock status",
    },
    success: {
      title: "Status loaded",
      description: "Your API unlock status is up to date.",
    },
    widget: {
      paymentRiskTitle: "Verify your identity to use the API",
      cardVerificationError:
        "Your bank could not confirm the billing address on your first two card payments. This request exceeds your remaining API allowance of {{remaining}} credits. The limit ends on {{date}} (UTC). A card payment verified through 3D Secure or an approved ID check can lift it sooner. See {{url}} for details.",
      cardVerificationWhy:
        "Your bank could not confirm the billing address on your first two card payments. Your API credit limit stays in place until the date shown. It can end sooner after a card payment verified by your bank through 3D Secure or an approved ID check.",
      paymentRiskWhy:
        "This protects against stolen-card fraud. While your ID check is outstanding, the API can spend only credits paid for with crypto. You can still use your other credits in chat.",
      paymentRiskError:
        "Your available crypto-paid credits won’t cover this API request. Pay with crypto for more API credits or verify your identity at {{url}} to use card-paid credits.",
      cryptoCredits: "{{credits}} crypto-paid credits available for API use.",
      paymentRiskVerify: "Start an ID check",
      paymentRiskSupport: "Contact support about verification",
      lockedTitle: "Your API use is limited for now",
      why: "Card payments can come from stolen cards, and that fraud often shows up only days later. So full API access opens {{days}} days after your first card payment, on its own. Credits you pay for with crypto work on the API right away. The optional ID check opens full access sooner.",
      meanwhile:
        "While you wait, the API and connected instances share one allowance of {{cap}} credits. You can still use your credits in chat here.",
      usedInWindow:
        "{{spent}} of {{cap}} credits used across the API and connected instances",
      trusted:
        "Plus {{credits}} credits from crypto payments or gifts that the API can use in full.",
      unlocksAt: "Unlocks on its own in {{remaining}}, on {{date}}.",
      remainingDays: "{{count}} days",
      remainingHours: "{{count}} hours",
      whyNoId:
        "Card payments can come from stolen cards, and that fraud often shows up only days later. So full API access opens {{days}} days after your first card payment. Crypto payments work on the API right away.",
      afterRefund:
        "A payment on this account was refunded or disputed. The full API unlocks {{days}} days after your next card payment. Crypto payments work on the API right away.",
      rejectedHold:
        "Because your ID check was rejected, this account does not unlock on its own. You can ask us to review that decision.",
      appealPending:
        "You asked for a review on {{date}}. A person on our team reads your request and emails you the result.",
      appealRejected: "We reviewed your request and could not unlock the API.",
      appealHint:
        "Think we missed something? Tell us why and a person on our team will take another look.",
      appealCta: "Request a review",
      appealLater: "You can request another review from {{date}}.",
      idCheckSoon: "ID verification coming soon.",
      code: "Your code for the selfie:",
      codeHow:
        "Write this code by hand on a slip of paper. Then take a selfie holding your ID document and the slip, with your face, the document and the code all readable. Example: a slip that says {{example}}, held next to your passport.",
      codeExpires: "Valid until {{date}}. After that you get a new code.",
      pending:
        "You sent your ID check on {{date}}. Our AI assistant Thea reviews it, and we’ll email you the result.",
      pendingPerson:
        "You sent your ID check on {{date}}. A person on our team reviews it, which can take up to {{hours}} hours. We’ll email you the result.",
      rejected: "We couldn’t confirm the cardholder.",
      verifyCta: "Unlock sooner with an optional ID check",
      waitingTitle: "Full API access opens on {{date}}",
      idCheckOptional:
        "The ID check is optional. Skip it and the API unlocks on its own on that date.",
      unlockedTitle: "Full API access",
      source: {
        noCardPayment:
          "No card payment on this account, so there is nothing to unlock.",
        waitingPeriod:
          "Unlocked: your first card payment is more than {{days}} days old.",
        verified: "Unlocked by your approved ID check.",
        appeal: "Unlocked after we reviewed your request.",
        admin: "Admin account: never limited.",
      },
      loading: "Loading your API status...",
      remoteRiskError:
        "Your available crypto-paid credits won’t cover this API request. Pay with crypto for more API credits or verify your identity at {{url}} to use card-paid credits.",
      remoteAllowanceError:
        "The connected provider limits credit use to prevent purchases with stolen cards, and the {{remaining}} credits left won’t cover this request ({{url}}).",
      remoteWaitingError:
        "The connected provider caps credit use for {{days}} days after a card payment, because fraud with stolen cards often shows up only days later. The {{remaining}} credits left won’t cover this request. Full access opens on its own on {{date}} UTC. Credits you pay for with crypto work right away, and the optional ID check opens full access sooner: {{url}}",
      remoteVerify: "Open ID check",
      remoteReviewPrivacy:
        "Thea, the AI assistant, checks your ID and selfie against your card payment and one-time code, and the decision starts removal of your photos from the review mailbox.",
      reviewPrivacy:
        "Our AI assistant Thea checks your ID and selfie against your card payment and one-time code. The decision triggers removal of the photos from our review mailbox, and you can ask for a human review.",
      remoteErrorWithPrivacy: "{{reason}} {{privacy}}",
    },
  },
  submit: {
    title: "Unlock the API with an ID check",
    titleShort: "ID check",
    description:
      "We check IDs because stolen cards have been used to buy credits. Our AI assistant Thea checks your ID and selfie against your card payment and one-time code, and the decision triggers removal of the photos from our review mailbox.",
    intro:
      "We check IDs because stolen cards have been used to buy credits. Send a photo of your passport, ID card or driving licence and a selfie with the document and code.",
    privacy: {
      title: "What happens with your photo",
      aiReview:
        "Our AI assistant Thea compares the name on your ID with the name on your card payment, matches your face to the ID photo and checks the handwritten code. Thea approves or rejects the check.",
      provider:
        "Anthropic (US) processes the photos and review details for the AI check, directly or through OpenRouter.",
      human:
        "If Thea rejects your check, you can ask for a review by a person on this page.",
      noStorage:
        "We receive your photos in our review mailbox and keep the review record in our database.",
      deletion:
        "The decision triggers deletion of the email with your photos from our review mailbox. We keep the review record and a fingerprint of the document file to spot repeat uploads across accounts.",
      redact:
        "You can cover the document number. Keep the name, photo, document type and expiry date visible.",
      personReview:
        "A person on our team, the operator of the service, compares the name on your ID with your card payment, your face with the ID photo and checks the handwritten code, then decides.",
      personNoAi:
        "Your photos go to no AI provider. They stay in our database on our servers in Germany, and only the operator sees them in our admin area.",
      personDeletion:
        "The decision deletes your photos from our database. We keep the review record and a fingerprint of the document file to spot repeat uploads across accounts.",
      linkPrefix: "All details:",
      link: "Privacy policy, ID check for the API",
    },
    fields: {
      reviewer: {
        label: "Who checks your ID",
        description:
          "By default our AI assistant Thea checks it. Pick a person and your photos go to no AI provider.",
      },
      documentType: {
        label: "Document",
        description: "Which document is in the photo.",
      },
      document: {
        label: "Photo of the document",
        description:
          "JPG, PNG, WebP, HEIC or PDF, up to 8 MB. The side with your name and photo.",
        validation: {
          required: "Add a photo of your document.",
          tooLarge: "The file is larger than 8 MB.",
        },
      },
      selfie: {
        label: "Selfie with your document and the code",
        description:
          "You, holding the document next to a paper slip with your one-time code from the API keys page, written by hand. JPG, PNG, WebP or HEIC, up to 8 MB.",
        validation: {
          required: "Add the selfie with your document and the code.",
        },
      },
      consent: {
        label:
          "I agree to let the AI assistant Thea check my ID photo and card payment details and decide whether to unlock my API access. Anthropic (US) processes the photos and review details, and I can ask for a human review.",
        description:
          "Required (Art. 6(1)(a) and Art. 22(2)(c) GDPR). You can withdraw your consent at any time.",
        validation: {
          required: "Tick the box so Thea may check your document.",
        },
      },
      biometricConsent: {
        label:
          "I agree to let Thea compare my face in the selfie with my ID photo. This can involve biometric data.",
        personLabel:
          "I agree to let a person on the unbottled.ai team compare my face in the selfie with my ID photo. This can involve biometric data.",
        description:
          "Required separately (Art. 9(2)(a) GDPR). The decision triggers removal of the selfie from our review mailbox.",
        validation: {
          required:
            "Tick the box so Thea may compare your selfie with the document.",
        },
      },
    },
    response: {
      verificationId: "ID check",
      status: "Status",
    },
    backButton: "Back",
    submitButton: {
      label: "Send for review",
      loading: "Sending...",
    },
    success: {
      title: "ID check sent",
      description:
        "Our AI assistant Thea reviews your photos against your card payment and code. We’ll email you the result.",
    },
    done: "Thanks for sending your photos. Our AI assistant Thea checks them against your card payment and code, and we’ll email you the result.",
    donePerson:
      "Thanks for sending your photos. A person on our team checks them against your card payment and code. This can take up to {{hours}} hours, and we’ll email you the result.",
    personTiming: "A person’s review can take up to {{hours}} hours.",
    errors: {
      alreadyUnlocked:
        "Your API access is already unlocked. No ID check needed.",
      alreadyPending:
        "You already sent an ID check. Wait for the result before you send another.",
      badDocument:
        "We could not read this file. Send a JPG, PNG, WebP, HEIC or PDF up to 8 MB.",
      badSelfie:
        "We could not read the selfie. Send a JPG, PNG, WebP or HEIC up to 8 MB.",
      mailFailed:
        "We couldn’t send your photos to our review mailbox. Try again in a few minutes.",
      disabled:
        "ID uploads are currently unavailable. Open API Keys to see what you can do next.",
      useAppeal:
        "Your ID check was rejected. Request a review instead of sending a new ID check.",
      selfieRequired:
        "Add the selfie with your document and the handwritten code. We need both photos.",
      codeExpired:
        "Your code has expired. Reload the page for a new code and take the selfie again.",
    },
  },
  appeal: {
    title: "Request a review of your ID check",
    titleShort: "Request a review",
    description:
      "We check IDs because stolen cards have been used to buy credits. If we rejected your check, ask a person on our team to review the decision.",
    intro:
      "We check IDs because stolen cards have been used to buy credits. Tell us what we should know, and a person on our team will review your request.",
    privacy: {
      decision:
        "A person on our team decides your appeal. If you send new photos, they’re used to review the card payment, and our AI assistant Thea may help with the comparison.",
      deletion:
        "The decision triggers removal of any new photos from our review mailbox. We keep your message and the review record, including a file fingerprint if you send a new document.",
    },
    fields: {
      message: {
        label: "Your message",
        description: "10 to 1,000 characters. What should we know?",
        placeholder: "The card belongs to my partner, we share this account.",
        validation: {
          tooShort: "Write at least 10 characters.",
          tooLong: "Keep it under 1,000 characters.",
        },
      },
      documentType: {
        label: "Document (optional)",
        description: "Which document is in the new photo.",
      },
      document: {
        label: "New photo of a document (optional)",
        description:
          "JPG, PNG, WebP, HEIC or PDF, up to 8 MB. Only if a new photo helps.",
      },
      consent: {
        label:
          "I agree to let unbottled.ai review my new photos and card payment details for my appeal. A person decides, and our AI assistant Thea may help with the comparison using Anthropic (US).",
        description: "Required only if you add a photo.",
      },
    },
    response: {
      verificationId: "Review request",
      status: "Status",
    },
    backButton: "Back",
    submitButton: {
      label: "Send request",
      loading: "Sending...",
    },
    success: {
      title: "Review request sent",
      description:
        "A person on our team will read your request and email you the result.",
    },
    done: "Thanks for telling us what happened. A person on our team will review your request and email you the result.",
    errors: {
      notRejected: "A review is only possible after a rejected ID check.",
      alreadyPending:
        "You already have a request waiting. Wait for the result before you send another.",
      cooldown: "You can request another review from {{date}}.",
      documentDisabled:
        "Photo uploads are not available yet. Send your message without a photo.",
      documentTypeRequired: "Pick which document is in the photo.",
      mailFailed:
        "We couldn’t send your request to our review mailbox. Try again in a few minutes.",
    },
  },
  review: {
    list: {
      title: "ID checks to review",
      titleShort: "ID checks",
      description:
        "ID checks and appeals help stop purchases made with stolen cards. Photos for Thea’s checks are in the review mailbox. Photos for checks the user sent to a person open here.",
      response: {
        pending: "Waiting for a decision",
      },
      success: {
        title: "List loaded",
        description: "These ID checks wait for a decision.",
      },
      widget: {
        cardHolderNames: "Cardholders: {{names}}",
        empty: "No ID checks waiting.",
        submitted: "Sent {{date}}",
        selfie: "selfie attached",
        sameDocument: "{{count}} other account(s) sent this exact file",
        approve: "Approve",
        reject: "Reject",
        noDocument: "no document",
        message: "Message: {{message}}",
        code: "code {{code}}",
        person: "person review",
        viewPhotos: "View photos",
      },
    },
    decide: {
      title: "Decide an ID check",
      titleShort: "Decide",
      description:
        "Approve or reject an ID check or appeal. Saving the decision attempts to remove the review email and any attachments from the review mailbox.",
      fields: {
        verificationId: {
          label: "ID check",
          description: "The id from the review mail subject.",
        },
        decision: {
          label: "Decision",
          description: "Approve unlocks the API at once.",
        },
        rejectReason: {
          label: "Reason (for a rejection)",
          description:
            "Required for an ID check, optional for a review request. Shown to the user in the result email.",
        },
      },
      response: {
        status: "Status",
        decidedAt: "Decided at",
        documentDeleted: "Review mail deleted",
      },
      backButton: "Back",
      submitButton: {
        label: "Save decision",
        loading: "Saving...",
      },
      success: {
        title: "Decision saved",
        description: "The user gets an email with the result.",
      },
      widget: {
        deleted:
          "We deleted the review email and any attachments from the review mailbox.",
        notDeleted:
          "We couldn’t confirm deletion from the review mailbox. Delete the review email there by hand.",
      },
      errors: {
        reasonRequired: "Pick a reason for the rejection.",
        notPending: "This ID check does not exist or was already decided.",
        personOnly:
          "The user asked for a person to check this ID. Record the decision in the web admin.",
      },
    },
    files: {
      title: "ID check photos",
      titleShort: "Photos",
      description:
        "Photos and payment details of a pending ID check assigned to a person.",
      fields: {
        verificationId: {
          label: "ID check",
          description: "The id from the notification mail or the review list.",
        },
      },
      response: {
        accountName: "Account name",
        selfieCode: "Expected selfie code",
        cardHolderNames: "Cardholder names",
        document: "Document",
        selfie: "Selfie",
        details: "Account and card payments",
      },
      backButton: "Back",
      success: {
        title: "Photos loaded",
        description: "Compare them, then approve or reject.",
      },
      widget: {
        unavailable: "Unavailable",
        personOnly:
          "The user asked for a person instead of AI. Decide yourself; never pass these photos to an AI.",
        missing: "No photo stored.",
        openFile: "Open the file",
      },
      errors: {
        viewerOnly: "Only an administrator can open these files.",
        notFound:
          "No pending ID check for a person with this id. It may be decided already or reviewed by Thea.",
      },
    },
  },
  waitOverride: {
    get: {
      title: "API waiting period for one account",
      titleShort: "Waiting period",
      description:
        "See which card waiting period applies to one account: its own override or the global value.",
      success: {
        title: "Waiting period loaded",
        description: "This is the waiting period for this account.",
      },
    },
    post: {
      title: "Set the API waiting period for one account",
      titleShort: "Set waiting period",
      description:
        "Give one account a different card waiting period, or clear it so the global value applies again.",
      submitButton: {
        label: "Save",
        loading: "Saving...",
      },
      success: {
        title: "Waiting period saved",
        description: "The account’s API follows the new waiting period now.",
      },
    },
    fields: {
      userId: {
        label: "User ID",
        description: "The account to change.",
      },
      days: {
        label: "Waiting period in days",
        description:
          "Days after the first card payment before the full API opens. 0 opens it right away.",
      },
      clear: {
        label: "Use the global waiting period",
        description: "Removes this account’s override.",
      },
    },
    response: {
      overrideDays: "Override for this account",
      globalDays: "Global waiting period",
      effectiveDays: "Waiting period that applies",
    },
    widget: {
      days: "{{count}} days",
      none: "none",
      change: "Change",
      explain:
        "Card fraud often shows up only days after the payment. A shorter wait for one account means you trust it more.",
    },
    errors: {
      daysRequired: "Enter a number of days, or tick the box to clear it.",
    },
  },
  mail: {
    approved: {
      subject: "Your API access is unlocked",
      body: "Your ID check passed. The API now runs on all your credits: the same uncensored models as in the chat, with your own key.",
    },
    rejected: {
      subject: "ID check not passed. Your chat keeps running.",
      body: "We couldn’t confirm that the card is yours, so the API stays locked for now. Chat and credits are not affected: you keep chatting uncensored as before.",
      next: "Two ways forward: appeal the decision if the card was yours, or use the API right away with credits you pay for with crypto.",
    },
    appealApproved: {
      subject: "Your API access is unlocked",
      body: "We approved your appeal. You can now use all your credits through the API.",
    },
    appealRejected: {
      subject: "Your review request did not go through",
      body: "We reviewed your appeal and couldn’t unlock your API access.",
      next: "You can send another request from {{date}} on your API keys page. Credits you pay for with crypto work on the API right away. Chat and credits keep working.",
    },
    deleted:
      "We deleted your ID photo and selfie from our review mailbox after the decision.",
    cta: {
      keys: "Open your API keys",
      appeal: "Appeal the decision",
      crypto: "Pay with crypto",
    },
    idReview:
      "We ask for an ID check because stolen cards have been used to buy credits. Our AI assistant Thea compared your ID and selfie with your card payment details and one-time code.",
    appealReview:
      "We check IDs because stolen cards have been used to buy credits. A person on our team reviewed your appeal.",
    appealPhotoReview:
      "We used the new photos you sent to review your card payment.",
    deletionUnconfirmed:
      "We couldn’t confirm removal of your ID photo and selfie from our review mailbox.",
    idReviewPerson:
      "We ask for an ID check because stolen cards have been used to buy credits. A person on our team compared your ID and selfie with your card payment details and one-time code.",
    deletedPerson:
      "We deleted your ID photo and selfie from our database after the decision.",
    deletionUnconfirmedPerson:
      "We couldn’t confirm deletion of your ID photo and selfie from our database. We’ll delete them by hand.",
  },
};
