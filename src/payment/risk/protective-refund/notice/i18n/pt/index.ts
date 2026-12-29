import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  list: {
    reason: "Problema de entrega",
    since: "Abertura do caso",
    title: "Avisos de reembolso com problemas",
    description:
      "Clientes que reembolsámos para os proteger de fraude e que continuam sem aviso: o e-mail foi devolvido, o envio foi interrompido ou nunca saiu.",
    empty: "Todos os clientes reembolsados foram avisados.",
  },
  settle: {
    title: "Resolver aviso de reembolso",
    description:
      "Registe um e-mail enviado à mão ou volte a enviar o aviso padrão. Um aviso que já saiu nunca é enviado duas vezes.",
    caseId: "Caso de reembolso",
    action: "O que fazer",
    actionHelp:
      "Para registar é preciso o ID do e-mail enviado. O reenvio usa o texto padrão no idioma do cliente.",
    messageId: "ID da mensagem",
    messageIdHelp:
      "Está na resposta da ferramenta de e-mail. A mensagem tem de ter ido para este cliente e não ter sido devolvida.",
    submit: "Resolver",
    done: "O aviso está resolvido.",
    queued:
      "O limite do fornecedor de e-mail foi atingido. O aviso sai na próxima execução, dentro de 30 minutos.",
  },
  problem: {
    bounced: "E-mail devolvido",
    abandoned: "Envio interrompido",
    notSent: "Nunca enviado",
    unfinished: "Reembolso por concluir",
  },
  action: {
    record: "Registar um e-mail enviado à mão",
    resend: "Enviar de novo o aviso padrão",
  },
  errors: {
    forbidden: "É necessário acesso de administrador.",
    missing: "Este caso não tem nenhum aviso pendente.",
    noMail: "Não há nenhum e-mail entregue a este cliente com esse ID.",
    conflict: "Entretanto, este aviso já foi enviado ou resolvido.",
    alreadySent:
      "Este e-mail já consta como enviado. Registe-o com o respetivo ID.",
    ownText:
      "O texto padrão não serve: nem todos os pagamentos deste caso foram reembolsados por nós. Escreva ao cliente e depois registe esse e-mail.",
    unconfirmed:
      "O servidor de e-mail não confirmou o envio. Veja o registo de erros antes de tentar de novo.",
    failed: "Não foi possível tratar o aviso de reembolso.",
  },
};
