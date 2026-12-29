import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    customFields: "campi personalizzati",
    settings: "impostazioni",
  },
  enums: {
    entity: {
      contactPartner: "Contatti",
      product: "Prodotti",
      project: "Progetti",
    },
    fieldType: {
      text: "Testo",
      number: "Numero",
      date: "Data",
      boolean: "Sì o no",
      choice: "Elenco di opzioni",
    },
    status: {
      active: "Attivo",
      archived: "Archiviato",
      all: "Tutti",
    },
  },
  fields: {
    settings: "Impostazioni del campo",
    companyId: "Azienda",
    entity: "Tipo di scheda",
    entityHint:
      "Dove compare il campo: nei contatti, nei prodotti o nei progetti.",
    status: "Stato",
    label: "Nome del campo",
    labelHint:
      "Compare nella scheda e come colonna dell'elenco, esattamente come lo scrivi.",
    labelPlaceholder: "es. Zona, Numero contratto, Tipo di macchina",
    fieldType: "Tipo",
    options: "Opzioni",
    optionsHint: "Per un elenco di opzioni, inserisci un'opzione per riga.",
    optionsPlaceholder: "Nord\nSud\nEstero",
    required: "Obbligatorio",
    requiredHint:
      "Inserisci un valore prima di salvare i campi personalizzati.",
    showInList: "Mostra come colonna",
    showInListHint: "Aggiunge una colonna all'elenco e un filtro alla ricerca.",
    position: "Ordine",
    isActive: "Attivo",
    isActiveHint: "I campi archiviati conservano i valori ma restano nascosti.",
    fieldId: "Campo",
    recordId: "Scheda",
    values: "Valori",
    key: "Chiave",
    createdAt: "Creato",
    updatedAt: "Modificato",
    usage: "Schede compilate",
    canManage: "Può gestire i campi",
    canEdit: "Può modificare i valori",
    fieldsTotal: "Campi",
  },
  list: {
    title: "Campi personalizzati",
    titleShort: "Campi personalizzati",
    description:
      "Campi in più che la tua azienda aggiunge a contatti, prodotti e progetti, con colonne e filtri negli elenchi.",
    empty: "Ancora nessun campo personalizzato",
    emptyHint:
      "Aggiungi un campo, ad esempio «Zona» o «Numero contratto». Comparirà su tutte le schede del tipo che scegli: contatti, prodotti o progetti.",
    success: "Campi personalizzati caricati",
  },
  create: {
    title: "Aggiungi campo personalizzato",
    titleShort: "Aggiungi campo",
    description:
      "Aggiungi un campo a tutti i contatti, prodotti o progetti dell'azienda. Il nome compare esattamente come lo scrivi.",
    action: "Aggiungi campo",
    success: "Campo aggiunto",
  },
  update: {
    title: "Modifica campo personalizzato",
    titleShort: "Modifica campo",
    description:
      "Rinomina il campo, modificane le opzioni oppure archivialo. I valori già inseriti restano disponibili.",
    action: "Salva campo",
    success: "Campo salvato",
  },
  values: {
    title: "Valori dei campi personalizzati",
    titleShort: "Campi personalizzati",
    description:
      "I campi personalizzati dell'azienda su un contatto, un prodotto o un progetto.",
    success: "Valori caricati",
    heading: "Campi personalizzati",
    noFields: "Questo tipo di scheda non ha ancora campi personalizzati.",
    manage: "Gestisci campi",
    readOnly:
      "Puoi vedere questi valori. Per modificarli servono i permessi da membro.",
    choose: "Scegli",
    none: "Nessuno",
  },
  save: {
    title: "Salva valori dei campi personalizzati",
    titleShort: "Salva valori",
    description:
      "Salva i valori dei campi personalizzati dell'azienda su un contatto, un prodotto o un progetto.",
    action: "Salva",
    success: "Valori salvati",
  },
  errors: {
    validation: {
      title: "Controlla il campo",
      description: "Manca un valore oppure il formato non è corretto.",
    },
    network: {
      title: "Nessuna connessione",
      description: "Il server non risponde. Riprova.",
    },
    unauthorized: {
      title: "Prima accedi",
      description:
        "I campi personalizzati appartengono a un account aziendale.",
    },
    forbidden: {
      title: "Non consentito",
      description:
        "Per gestire i campi servono i permessi di titolare o amministratore; per modificare i valori bastano quelli da membro.",
    },
    notFound: {
      title: "Non trovato",
      description: "Questo campo o questa scheda non esiste nell'azienda.",
    },
    server: {
      title: "Errore del server",
      description: "Qualcosa è andato storto da parte nostra. Riprova.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Riprova o ricarica la pagina.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Prima salva o annulla le modifiche.",
    },
    conflict: {
      title: "Nome già in uso",
      description: "Un altro campo di questo tipo di scheda ha lo stesso nome.",
    },
    optionsRequired: "Inserisci almeno un'opzione nell'elenco.",
    tooManyFields:
      "Ogni tipo di scheda può avere al massimo {{max}} campi personalizzati.",
    invalidValue: "{{field}}: il valore non è adatto a questo campo.",
    requiredValue: "{{field}} è obbligatorio.",
    unknownField: "{{field}} non è un campo di questo tipo di scheda.",
    typeLocked:
      "Non puoi cambiare il tipo di un campo che contiene già dei valori.",
  },
};
