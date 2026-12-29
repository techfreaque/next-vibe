import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    accountType: {
      ASSET: "Attività",
      LIABILITY: "Passività",
      EQUITY: "Patrimonio netto",
      REVENUE: "Ricavi",
      EXPENSE: "Costi",
    },
    accountSubtype: {
      CURRENT_ASSET: "Attivo circolante",
      FIXED_ASSET: "Immobilizzazioni",
      BANK: "Banca",
      CASH: "Contanti",
      ACCOUNTS_RECEIVABLE: "Crediti verso clienti",
      INVENTORY: "Inventario",
      PREPAID: "Costi anticipati",
      ACCOUNTS_PAYABLE: "Debiti verso fornitori",
      VAT_PAYABLE: "IVA a debito",
      VAT_RECEIVABLE: "IVA a credito",
      ACCRUED_LIABILITY: "Passività maturate",
      SHORT_TERM_DEBT: "Debiti a breve termine",
      LONG_TERM_DEBT: "Debiti a lungo termine",
      SHARE_CAPITAL: "Capitale sociale",
      RETAINED_EARNINGS: "Utili portati a nuovo",
      REVENUE_SALES: "Ricavi delle vendite",
      REVENUE_SERVICE: "Ricavi da prestazioni di servizi",
      COGS: "Costo dei beni venduti",
      PAYROLL: "Costo del personale",
      RENT: "Affitto",
      UTILITIES: "Utenze",
      OPEX: "Spese operative",
      FINANCIAL_INCOME: "Proventi finanziari",
      FINANCIAL_EXPENSE: "Oneri finanziari",
      TAX_EXPENSE: "Spese fiscali",
      GOODS_RECEIVED_NOT_INVOICED: "Merci ricevute da fatturare",
      CUSTOMER_ADVANCE: "Anticipi da clienti",
      SUPPLIER_ADVANCE: "Anticipi a fornitori",
      EMPLOYEE_PAYABLE: "Debiti verso dipendenti per note spese",
      OTHER: "Altro",
    },
  },
  post: {
    title: "Crea conto",
    titleShort: "Nuovo conto",
    description:
      "Aggiungi un account personalizzato al grafico degli account dell'azienda",
    companyId: {
      label: "Società",
      description: "Azienda a cui vuoi aggiungere il conto",
      placeholder: "Scegli una società",
    },
    code: {
      label: "Codice contabile",
      description: "Codice numerico univoco del conto",
      placeholder: "ad esempio 1150",
    },
    name: {
      label: "Nome del conto",
      description: "Nome con cui riconosci il conto",
      placeholder: "ad es. Piccola cassa",
    },
    type: {
      label: "Tipo di conto",
      description: "Categoria contabile a cui appartiene il conto",
      placeholder: "Selezionare il tipo",
    },
    subtype: {
      label: "Sottotipo di conto",
      description: "Classificazione dettagliata all'interno del tipo",
      placeholder: "Selezionare il sottotipo",
    },
    parentId: {
      label: "Conto padre",
      description: "Raggruppa il conto sotto un altro nei report",
      placeholder: "Nessuno (livello superiore)",
    },
    response: {
      id: "Conto",
      code: "Codice",
      name: "Nome",
    },
    errors: {
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Login richiesto",
      },
      validation: {
        title: "Errore di convalida",
        description: "Controlla tutti i campi obbligatori",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Autorizzazioni insufficienti",
      },
      server: {
        title: "Errore del server",
        description: "Impossibile creare il conto",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      conflict: {
        title: "Codice già in uso",
        description: "Esiste già un conto con questo codice",
      },
      network: {
        title: "Errore di rete",
        description: "Non è possibile raggiungere il server",
      },
      notFound: { title: "Non trovato", description: "Società non trovata" },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
    },
    success: {
      title: "Conto creato",
      description: "Il conto è stato aggiunto",
    },
    widget: {
      viewButton: "Apri il conto",
      addAnotherButton: "Aggiungi un altro conto",
      back: "Indietro",
      save: "Crea conto",
      sectionAccount: "Conto",
      sectionClassification: "Classificazione",
    },
  },
  title: "Crea conto",
  description: "Aggiungi un conto personalizzato",
  category: "Piano dei conti",
  tag: "Conto",
};
