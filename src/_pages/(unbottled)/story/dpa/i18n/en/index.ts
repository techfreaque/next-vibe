export const translations = {
  meta: {
    title: "Data Processing Agreement: {{appName}}",
    category: "Legal",
    description:
      "Art. 28 GDPR data processing agreement for business customers of {{appName}}: hosting in Germany, subprocessors, security measures, deletion.",
    imageAlt: "Data Processing Agreement",
    keywords:
      "data processing agreement, DPA, AVV, Art. 28 GDPR, subprocessors, {{appName}} GDPR",
  },
  printAriaLabel: "Print data processing agreement",
  onThisPage: "On this page",
  printButton: "Print",
  title: "Data Processing Agreement",
  lastUpdated: "Version 1.0, 30 November 2026",
  bindingVersionNotice:
    "Translation provided for convenience. The German version of this document is the legally binding one.",
  template: {
    title: "Template for business customers",
    body: "This is our standard agreement under Article 28 GDPR for customers who use {{appName}} for business purposes and process personal data of other people with it, for example of employees, customers or contacts. It becomes binding once both parties have signed it.",
    howTo:
      "To conclude it, send us your company name, address and contact person. You receive a copy countersigned by us:",
  },
  sections: {
    parties: {
      title: "Parties",
      intro: "This agreement is concluded between:",
      controllerLabel: "Controller (Customer)",
      controllerValue:
        "Company name, address and contact person as stated in the signed copy.",
      processorLabel: "Processor (Provider)",
      processorService: "Operator of {{appName}}",
    },
    subject: {
      title: "Subject Matter and Duration",
      matter:
        "The Provider operates the AI platform {{appName}} for the Customer under the Terms of Service (main contract). In doing so, the Provider processes personal data on behalf of the Customer. This agreement sets out the data protection obligations of both parties for that processing.",
      duration:
        "The agreement applies for as long as the Customer uses the platform under the main contract. It ends when the Customer's account is deleted. Obligations regarding deletion and confidentiality continue beyond that.",
    },
    scope: {
      title: "Nature, Purpose, Data and Data Subjects",
      purposeTitle: "Nature and purpose of the processing",
      purpose: {
        storage:
          "Storing the Customer's account, chats, memories, uploaded and generated files on the Provider's servers in Germany.",
        ai: "Passing the content of each AI request to the provider of the model the Customer selects, and returning the answer.",
        media:
          "Generating, storing and delivering images, video, music and speech, and transcribing voice recordings.",
        search:
          "Running web searches and loading web pages when the AI is asked to research something.",
        email:
          "Sending emails the platform needs, for example sign-up codes and receipts.",
      },
      dataTitle: "Types of personal data",
      data: {
        account:
          "Account data of the Customer's users: name, email address, settings.",
        content:
          "Content the Customer enters: messages, prompts, notes, memories, and any personal data contained in them.",
        files: "Uploaded files and generated images, video and audio.",
        voice: "Voice recordings submitted for transcription.",
        usage:
          "Usage data: credit consumption, timestamps, technical logs and IP addresses.",
        billing: "Billing data: plan, payments, invoices.",
      },
      specialCategories:
        "The platform is not designed for special categories of personal data (Article 9 GDPR). If the Customer enters such data, the Customer is responsible for having a legal basis and for choosing a model provider suitable for it.",
      subjectsTitle: "Categories of data subjects",
      subjects: {
        users: "The Customer's users of the platform, for example employees.",
        mentioned:
          "Persons whose data the Customer enters into the platform, for example customers, contacts or applicants.",
      },
    },
    instructions: {
      title: "Instructions",
      documented:
        "The Provider processes the data only on documented instructions from the Customer. The instructions are set out in the main contract and this agreement, and are given by the Customer's use of the platform, for example by choosing a model, starting an AI request, sharing a folder or deleting data. Further instructions must be given in text form.",
      unlawful:
        "If the Provider believes that an instruction infringes data protection law, the Provider informs the Customer without undue delay and may suspend carrying it out until the Customer confirms or changes it.",
      noOwnUse:
        "The Provider does not use the Customer's data for its own purposes. In particular, the Provider does not train or fine-tune AI models on it and does not sell or license it to third parties. Processing outside the instructions only takes place where EU or German law requires it; the Provider then informs the Customer beforehand unless the law prohibits this.",
    },
    confidentiality: {
      title: "Confidentiality",
      content:
        "The Provider ensures that every person who has access to the data is bound to confidentiality, either by contract or by a statutory duty. This obligation continues after their work ends.",
    },
    security: {
      title: "Security of Processing",
      intro:
        "The Provider takes the technical and organisational measures required by Article 32 GDPR. The measures in place at the time of signing are listed in the annex at the end of this agreement.",
      changes:
        "The Provider may adapt the measures to technical progress, as long as the level of protection does not fall below the one described in the annex.",
    },
    subprocessors: {
      title: "Subprocessors",
      authorisation:
        "The Customer grants general authorisation for the subprocessors listed in the privacy policy. The list names each subprocessor with purpose, data, country and a link to its privacy policy.",
      listLink: "Current list of subprocessors",
      changes:
        "The Provider informs the Customer of any intended addition or replacement of a subprocessor by updating the list and notifying the Customer by email at least 14 days in advance. The Customer may object within that period for an important data protection reason. If no solution is found, either party may terminate the affected part of the service.",
      obligations:
        "The Provider uses only subprocessors that provide sufficient guarantees for the protection of the data and binds them to data protection obligations by contract. Many AI providers only offer their standard terms; where no individual agreement is possible, their published terms and data processing terms apply. The privacy policy states for each provider what it publishes about storing and training on requests.",
      choice:
        "AI model providers receive data only when the Customer selects one of their models. The Customer decides which providers receive a request by choosing the model.",
    },
    transfers: {
      title: "Transfers to Third Countries",
      content:
        "The platform and its data are hosted in Germany. Some AI, search and payment providers are based outside the EU, mainly in the USA. A transfer to them takes place only when the Customer uses a function that relies on them, in the case of AI models only when the Customer selects a model of that provider. Where the provider offers them, the transfer is based on the European Commission's Standard Contractual Clauses. Some AI providers offer no such safeguard; the privacy policy names them, together with the country of each provider, so the Customer can avoid their models.",
    },
    assistance: {
      title: "Support for the Customer",
      rights:
        "The Provider supports the Customer in answering requests from data subjects. Most of this is self-service: users can export their data and delete their account in the settings. For anything else, the Provider helps on request.",
      breach:
        "The Provider notifies the Customer without undue delay after becoming aware of a personal data breach that affects the Customer's data, and provides the information the Customer needs to meet its own notification duties.",
      dpia: "On request, the Provider supports the Customer with data protection impact assessments and consultations with supervisory authorities, as far as this concerns the processing under this agreement.",
    },
    deletion: {
      title: "Deletion and Return of Data",
      export:
        "The Customer can export its account data, chats and memories at any time from the settings as a JSON file, together with download links for its uploaded and generated files.",
      erase:
        "When the account is deleted, the Provider erases the Customer's account data, chats and memories from the live system at once. Uploaded and generated files are deleted automatically within one hour. Backup copies are overwritten in rotation and are gone after 35 days at the latest.",
      retained:
        "Data that the Provider must keep by law, for example invoices and payment records under German tax and commercial law (8 years), is kept for the statutory period without a link to the account and then deleted.",
    },
    audits: {
      title: "Proof and Audits",
      content:
        "The Provider gives the Customer the information needed to demonstrate compliance with this agreement. The Provider currently holds no certification of its own, such as ISO 27001. The Customer may carry out an audit, or have one carried out by an auditor bound to confidentiality, after giving reasonable notice, during normal business hours and without disrupting operations. The Customer bears its own costs.",
    },
    final: {
      title: "Liability and Final Provisions",
      liability: "Liability is governed by Article 82 GDPR.",
      precedence:
        "If this agreement conflicts with the main contract on data protection, this agreement prevails. Changes must be made in text form.",
      law: "This agreement is governed by German law. Should a provision be invalid, the rest of the agreement remains effective.",
    },
    toms: {
      title: "Annex: Technical and Organisational Measures",
      intro: "Measures in place on 30 November 2026:",
      items: {
        location:
          "Location: all platform data is stored on virtual servers rented from Hostinger in data centres in Germany. Physical access control is provided by the data centre operator.",
        serverAccess:
          "Server access: administrator login only with SSH keys, password login blocked except from one fixed address, automatic blocking of repeated failed logins.",
        network:
          "Network: a host firewall exposes only the web and SSH ports. Database, file storage and cache are not reachable from the internet.",
        transport:
          "Encryption in transit: all connections to the platform use HTTPS (TLS). Connections between our systems are encrypted.",
        passwords: "Passwords are stored only as Argon2id hashes.",
        appAccess:
          "Access control in the app: role-based permissions; private folders are visible only to their owner; administrator functions are limited to the operator.",
        separation:
          "Separation: every record is bound to its account, and access is checked on each request.",
        minimisation:
          "Data minimisation: AI and search providers receive the content of the request but not the user's email address or account ID.",
        availability:
          "Availability: the database and file storage are copied continuously so the platform keeps running if a component fails.",
        backups:
          "Backups: a daily backup is kept on hardware controlled by the operator in Germany, 7 daily and 4 weekly versions.",
        certificates:
          "Certificates: the Provider holds no certification of its own. Certifications of the hosting provider are listed on its website.",
      },
    },
    signatures: {
      title: "Signatures",
      intro: "Signed by both parties:",
      place: "Place, date: ____________________",
      name: "Name: ____________________",
      signature: "Signature: ____________________",
    },
  },
};
