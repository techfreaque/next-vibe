import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Importazione contabile",
  description:
    "Controlla le fatture ricevute in un’esportazione POHODA XML 2.0 e crea le bozze delle fatture fornitori.",
  company: "Azienda",
  currency: "Valuta contabile d’origine",
  currencyHelp:
    "Inserisci la valuta degli importi nazionali dell’esportazione, ad esempio EUR o CZK.",
  file: "File XML di POHODA",
  base64: "File XML codificato in Base64",
  preview: "Mostra anteprima",
  review: "Verifica dell’importazione",
  reviewHelp:
    "I totali comprendono i documenti le cui righe coincidono con il riepilogo. Controlla ogni documento prima di crearne la bozza.",
  sourceUnit: "Numero di registrazione dell’azienda d’origine",
  pack: "ID del lotto di esportazione",
  sourceCount: "Documenti di origine",
  reconciledCount: "Documenti riconciliati",
  readyCount: "Pronti per l’importazione",
  appliedCount: "Bozze create",
  bookNumber: "Numero del documento in POHODA",
  date: "Data della fattura",
  dueDate: "Scadenza",
  vendor: "Fornitore abbinato",
  kind: "Tipo di documento",
  receivedInvoice: "Fattura fornitore",
  sourceId: "ID del documento di origine",
  net: "Imponibile",
  tax: "Imposta",
  gross: "Totale",
  apply: "Crea bozza della fattura fornitore",
  applyHelp:
    "Crea una bozza per questa fattura nell’azienda selezionata. Registrazione e pagamento si effettuano a parte.",
  confirm: "Conferma la creazione",
  cancel: "Annulla",
  applied: "Bozza creata",
  appliedHelp:
    "La bozza è collegata al documento di origine e ai totali riconciliati.",
  openBill: "Apri fattura fornitore",
  token: "Token di verifica",
  buyer: "Acquirente",
  supplierTaxId: "Identificativi fiscali del fornitore",
  taxDate: "Data fiscale",
  accountingDate: "Data contabile",
  lineItems: "Righe della fattura",
  issues: {
    fields:
      "Mancano dati obbligatori o identificativi delle parti, oppure i dati sono incoerenti.",
    kind: "Questo tipo di documento non rientra nell’importazione delle fatture di acquisto.",
    date: "Controlla la data della fattura, la data fiscale, la data contabile e la scadenza.",
    amount:
      "Gli importi delle righe, l’imposta o i totali del documento non coincidono.",
    mapping:
      "La fattura contiene un campo, un riferimento o una regola fiscale non supportati.",
    duplicate:
      "L’esportazione contiene un altro documento con lo stesso identificativo della fattura.",
    vendor:
      "Gli identificativi fiscali devono corrispondere a un solo fornitore attivo di questa azienda.",
    currency:
      "Per creare la bozza serve una valuta supportata che coincida con quella dell’azienda.",
    conflict:
      "Una bozza o un’importazione esistente è in conflitto con questa fattura.",
  },
  errors: {
    format:
      "Scegli un’esportazione supportata di fatture POHODA 2.0 in UTF-8 o Windows-1250.",
    company:
      "Il numero di registrazione nell’esportazione deve corrispondere all’azienda selezionata.",
    file: "Scegli un file XML fino a 512 KiB.",
    review:
      "Ripeti l’anteprima e conferma la bozza per i dati appena verificati.",
    conflict:
      "Questa fattura è in conflitto con una fattura o un documento di origine esistente.",
    forbidden: "Servono permessi di contabilità per questa azienda.",
    server: "Non è stato possibile completare l’importazione contabile.",
  },
  band: {
    none: "Senza IVA",
    low: "Aliquota ridotta",
    high: "Aliquota ordinaria",
    third: "Terza aliquota",
  },
};
