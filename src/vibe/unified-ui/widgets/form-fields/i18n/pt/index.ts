import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  month: "Mês",
  year: "Ano",
  numberFormat: "Digite um número neste formato: {{example}}.",
  choosePercent: "Qual porcentagem você quis informar?",
  percentEntry: "Digite 19 para 19%.",
  jsonSyntax: "Digite um JSON válido.",
  companyCurrency: "Moeda da empresa",
  ibanWrong:
    "Este IBAN tem um erro de escrita. Copie-o de um extrato ou de uma fatura, como {{example}}.",
  emailWrong: "Um endereço de e-mail é assim: {{example}}.",
  phoneNoNumber: "Um número de telefone tem algarismos, como {{example}}.",
  phoneOdd: "Verifique o número. Um telefone é assim: {{example}}.",
  postcodeOdd:
    "Os códigos postais ({{country}}) são assim: {{example}}. Verifique; pode guardar na mesma.",
  vatWrong: "Isto não é um número de IVA. É assim: {{example}}.",
  vatOdd: "Os números de IVA ({{country}}) são assim: {{example}}. Verifique.",
  vatNoPrefix:
    "Um número de IVA começa pelas letras do país, como {{example}}. O número fiscal é outra coisa.",
  taxIdName: "Número fiscal (Tax ID)",
  taxIdHelp: "Como aparece nos documentos, por exemplo um EIN.",
  secondTaxIdHelp: "Um segundo número fiscal, se existir.",
  zipCode: "Código postal (ZIP)",
  stateName: "Estado",
};
