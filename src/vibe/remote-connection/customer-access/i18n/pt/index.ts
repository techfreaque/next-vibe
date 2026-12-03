import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  denied: {
    notPaid:
      "Para conectar sua própria instância, compre qualquer pacote de créditos ou faça uma assinatura.",
    noConnection:
      "Esta conta não tem conexão ativa. Conecte sua instância e tente de novo.",
    connectionLimit:
      "Limite de conexões atingido: {{max}} instâncias por conta. Desconecte uma para adicionar outra.",
    rateLimited:
      "Sua instância fez solicitações demais. Tente de novo em {{seconds}} s.",
    invalidUrl:
      "Informe apenas a origem da instância, como https://my-box.example.com, sem caminho nem parâmetros de consulta.",
  },
};
