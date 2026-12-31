import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Local e contrato",
  description:
    "Anote onde um provedor trata os dados e se há um contrato de tratamento assinado. São anotações suas.",
  hint: "Escreva o que o provedor confirmou por escrito. Nada aqui é verificado nem preenchido por você.",
  submit: "Salvar",
  saved: "Salvo.",
  provider: "Provedor",
  providerHint:
    "Configuração da chave, como OPENROUTER_API_KEY, ou o id de um servidor próprio.",
  country: "País onde os dados são tratados",
  notEntered: "Não informado",
  agreement: "Contrato de tratamento de dados",
  agreementStates: {
    none: "Nenhum",
    requested: "Solicitado",
    signed: "Assinado",
  },
  agreementShort: {
    none: "Sem contrato de tratamento",
    requested: "Contrato de tratamento solicitado",
    signed: "Contrato de tratamento assinado",
    signedOn: "Contrato de tratamento assinado em {{date}}",
  },
  agreementDate: "Assinado em",
  agreementUrl: "Link do contrato",
  agreementUrlHint: "Onde sua organização o guarda.",
  note: "Nota",
  noteHint: "Por exemplo, pessoa de contato ou fim do contrato.",
  openAgreement: "Abrir contrato",
  edit: "Local e contrato",
  back: "Voltar",
  errors: {
    invalid: "Confira o que você digitou.",
    failed: "Não foi possível salvar os dados. Tente de novo.",
    adminsOnly: "Só administradores podem mudar isto.",
    unknownProvider: "Este provedor não existe aqui.",
    unsaved: "Você tem alterações não salvas.",
  },
};
