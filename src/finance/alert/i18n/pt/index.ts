import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  credits: "{{count}} créditos",
  unknown: "desconhecido",
  more: "mais {{count}}",
  open: "Abrir {{provider}}",
  nothingEarned: "nenhuma receita",
  allModels: "Todos os modelos",
  allProviders: "Todos os provedores",
  steps: {
    topUp: {
      title: "Recarregue {{amount}} em {{provider}}",
      effect:
        "Com o que resta, dura cerca de {{covers}} no uso atual. Só o Max pode pagar. O valor pago fica lá.",
    },
    assign: {
      title: "Atribua {{unassigned}} à chave de API em {{provider}}",
      effect:
        "Os créditos já foram comprados, mas as chamadas só usam o que está na chave. Não custa nada.",
    },
    reread: {
      title: "Leia os saldos de novo",
      effect:
        "Faça isso depois do pagamento. O caso se encerra sozinho em até uma hora quando o dinheiro durar {{enough}}.",
      link: "Ler saldos",
    },
    usage: {
      title: "Veja quem usa {{provider}}",
      effect:
        "Mostra pessoas, modelos e custo dos últimos 7 dias. Não muda nada.",
      link: "Abrir o relatório de uso",
    },
    compare: {
      title: "Compare as chamadas listadas em {{provider}} com as nossas",
      effect:
        "Procure horários e modelos que não conhecemos. Se houver, crie uma chave nova lá, coloque em {{setting}} nos dois servidores e apague a antiga. Isso para na hora uma chave roubada.",
    },
    key: {
      title: "Verifique o acesso a {{provider}}",
      effect:
        "Entre e veja se a chave ainda funciona. Ela está em {{setting}}.",
    },
    write: {
      title: "Escreva para {{provider}}",
      effect:
        "Avise que o crédito deles em {{hosts}} acabou. Só eles podem recarregar.",
    },
    absorbed: {
      title: "Veja o que pagamos sem cobrar de ninguém",
      effect:
        "Lista respostas que falharam ou pararam, por provedor e dia. Não muda nada.",
      link: "Abrir custos absorvidos",
    },
    margins: {
      title: "Recalcule a margem de cada modelo",
      effect:
        "Mostra custo e receita por provedor e modelo do último dia completo. Não muda nada.",
      link: "Abrir a verificação de margem",
    },
    prices: {
      title: "Compare nossos preços com os dos provedores",
      effect:
        "Mostra quais preços de lista estão desatualizados. Com --write, coloca os novos no código e eles valem na próxima versão.",
    },
    reconcile: {
      title: "Compare de novo os últimos 3 dias",
      effect:
        "Mostra valores cobrados e registrados por modelo. Registros atrasados somem da lista. Não salva nada.",
      link: "Abrir a comparação",
    },
    refunds: {
      title: "Veja os reembolsos dos últimos 7 dias",
      effect:
        "Mostra quem recebeu dinheiro de volta e por qual pagamento. Não muda nada.",
      link: "Abrir os reembolsos",
    },
    disputes: {
      title: "Responda às contestações",
      effect:
        "Mostra cada contestação aberta e o dia em que o banco precisa da nossa resposta.",
      link: "Abrir as contestações",
    },
    cancellations: {
      title: "Veja os planos encerrados",
      effect: "Mostra quem saiu, com qual plano e como pagava. Não muda nada.",
      link: "Abrir os planos encerrados",
    },
    supplier: {
      title: "Encontre os pagamentos destes recibos",
      effect:
        "Mostra os recibos que esperam o banco. Importe o extrato mais recente ou associe o pagamento à mão.",
      link: "Abrir os recibos",
    },
    checkout: {
      title: "Conte as compras de novo",
      effect:
        "Mostra quantos compradores tentaram e quantos pagaram. Não envia nada.",
      link: "Contar de novo",
    },
    attempts: {
      title: "Veja as últimas tentativas com cartão",
      effect: "Mostra cada tentativa com a resposta do banco. Não muda nada.",
      link: "Abrir as tentativas",
    },
    topUpOpen: {
      title: "Recarregue em {{provider}}",
      effect: "Só o Max pode pagar. O valor pago fica lá.",
    },
    freeLimit: {
      title: "Veja o limite de hoje para créditos grátis",
      effect: "Mostra quanto já foi usado e por quem. Não muda nada.",
      link: "Abrir o limite",
    },
  },
  cause: {
    unassigned:
      "{{unassigned}} em créditos comprados não estão na chave de API, por isso as chamadas não conseguem usá-los.",
    autoTopUpFailed:
      "Abaixo de {{trigger}} a recarga devia ser automática, mas falhou.",
    autoTopUpDue:
      "O saldo está abaixo de {{trigger}} e a recarga automática ainda não entrou.",
    moreUse:
      "Uso acima do normal: {{spend}} nas últimas 24 horas em vez de {{normal}}.",
    normalUse: "Uso normal. A última recarga está quase no fim.",
    unreadable: "O provedor respondeu: {{reason}}",
    hosts:
      "{{provider}} repassa nossas chamadas a outros hosts, e o crédito dele em {{hosts}} acabou. O nosso está bem.",
    unexplained:
      "Chamadas que não registramos, ou outra pessoa usa nossa chave.",
    absorbed:
      "{{absorbed}} foram para respostas que ninguém pagou. Os preços não são a causa.",
    onePerson: "Uma única conta responde por {{share}}.",
    manyPeople:
      "Várias pessoas usam mais ao mesmo tempo. Contas: {{accounts}}.",
    nothingBooked: "Não registramos nada para estes modelos naquele dia.",
    bookedLess: "O provedor cobrou mais do que registramos.",
    bookedMore: "Registramos mais do que o provedor cobrou.",
    declined: "Os bancos recusaram {{declines}} tentativas.",
    notReached:
      "Nenhuma tentativa chegou a um banco. Talvez a página de pagamento esteja com defeito ou os avisos do provedor de pagamento não cheguem.",
    usedUp: "Uso normal. A última recarga acabou.",
    free: "{{freeShare}} disso usou créditos grátis, e esses quem paga somos nós.",
  },
  ifNothing: {
    bookedMore:
      "Ninguém perde dinheiro. A margem que mostramos é menor que a real nesse valor.",
    stop: "Modelos que param de responder, porque nenhum outro provedor os tem ({{stopCount}}): {{stopNames}}.",
    noStop: "Nenhum modelo para, outros provedores têm todos.",
    move: "Modelos que passam para outro provedor, o que pode custar mais: {{moveCount}}.",
    unreadable:
      "Não veríamos o dinheiro acabar lá, e as chamadas falhariam sem aviso.",
    hosts:
      "Os modelos continuam respondendo, mas cada resposta nos custa mais.",
    covered:
      "Nada quebra, a receita cobre. O saldo de {{left}} só acaba antes.",
    loss: "Perdemos dinheiro em cada uma dessas respostas.",
    unexplained:
      "Se a chave foi roubada, isso continua até o dinheiro de lá acabar.",
    search:
      "A busca na web continua com outro buscador. Só quem escolheu {{provider}} recebe um erro.",
    searchStops:
      "A busca na web para, porque não há outro buscador configurado.",
  },
  proof: {
    calls: "Chamadas: {{calls}}, contas: {{accounts}}",
    split:
      "Explicado pelos nossos registros: {{explained}}. Ainda sendo registrado: {{timing}}. Sem explicação: {{unexplained}}",
    estimate:
      "O custo é calculado pelos nossos registros, porque o provedor não o publica",
    read: "Saldo lido em {{time}}: {{left}}",
    prices: "Preços por 1 milhão de tokens, entrada/saída: {{prices}}",
    lastPaid: "Último pagamento: {{time}}",
  },
  over: {
    money: {
      subject: "{{provider}}: {{left}} duram {{lasts}}",
      summary: "É suficiente no uso atual. Não resta nada a fazer.",
    },
    subject: "{{provider}}: tudo normal de novo",
    named: "Encerrado: {{subject}}",
    summary: "As verificações não encontram mais nada. Não resta nada a fazer.",
  },
  figures: {
    left: "Resta",
    lasts: "Dura",
    daySpend: "Gasto em 24 horas",
    stop: "Modelos que parariam",
    paid: "Pago pelos nossos usuários",
    loss: "Prejuízo",
    unexplained: "Sem explicação",
    limit: "Limite de aviso",
    topAccount: "Maior conta",
    window: "Período",
    missing: "Falta para a meta",
    margin: "Margem de {{name}}",
    billed: "Cobrado pelo provedor",
    booked: "Registrado por nós",
    refunded: "Reembolsado a clientes",
    sales: "Vendas do dia",
    protective: "Reembolsos antifraude",
    disputes: "Contestações",
    atRisk: "Dinheiro em risco",
    ended: "Planos encerrados",
    receipts: "Recibos sem pagamento",
    buyers: "Compradores que tentaram",
    paying: "Compradores que pagaram",
    cost: "Pago aos provedores",
    earned: "Recebido",
  },
  tables: {
    below: "Abaixo da meta",
    gaps: "Cobrado acima do nosso preço de lista",
    perModel: "Por modelo",
    margin: "Margem",
    cost: "Custo",
    earned: "Recebido",
    why: "Por quê",
    host: "Host",
    listed: "A preço de lista",
    billed: "Cobrado",
    answers: "Respostas",
    difference: "Diferença",
  },
  cases: {
    low: {
      subject: "{{provider}} fica sem saldo em {{lasts}}: restam {{left}}",
      summary:
        "Restam {{left}} em {{provider}}, que gasta {{rate}}. Isso dura {{lasts}}.",
    },
    spent: {
      subject: "{{provider}} está sem saldo",
      summary:
        "O saldo em {{provider}} é {{left}}. As chamadas falham até recarregarmos.",
    },
    empty: {
      subject: "{{provider}} recusa nossas chamadas: o dinheiro acabou",
      summary:
        "{{provider}} recusa chamadas desde {{since}}, porque nosso dinheiro lá acabou. Resta: {{left}}.",
    },
    unreadable: {
      subject: "{{provider}}: saldo sem leitura há {{stale}}",
      summary: "Há {{stale}} não conseguimos ler o saldo em {{provider}}.",
    },
    hosts: {
      subject: "{{provider}} sem crédito em um host: respostas custam mais",
      summary:
        "{{provider}} não tem mais crédito em {{hosts}} e usa hosts mais caros para nossas chamadas.",
    },
    covered: {
      subject: "{{provider}}: {{ratio}} vezes o gasto habitual, coberto",
      summary:
        "{{provider}} custou {{spend}} em {{hours}}, o normal é {{normal}}. Nossos usuários pagaram {{billed}}, então não perdemos nada.",
    },
    coveredNew: {
      subject: "{{provider}}: {{spend}} em {{hours}}, coberto",
      summary:
        "{{provider}} custou {{spend}} em {{hours}}. Na semana anterior ninguém o usou. Nossos usuários pagaram {{billed}}, então não perdemos nada.",
    },
    loss: {
      subject: "{{provider}}: {{loss}} perdidos em {{hours}}",
      summary:
        "{{provider}} custou {{spend}} em {{hours}}, mas nossos usuários pagaram só {{billed}}.",
    },
    unexplained: {
      subject: "{{provider}}: {{unexplained}} gastos sem explicação",
      summary:
        "{{provider}} descontou {{spend}} do nosso saldo em {{hours}}. Nossos registros não explicam {{unexplained}}.",
    },
    margin: {
      subject: "{{name}} rende {{margin}} em vez de {{target}}",
      summary:
        "Em {{day}} faltam {{missing}} para a meta de {{target}}. Provedores ou modelos abaixo: {{count}}.",
      cause: "Os preços não cobrem o custo.",
      ifNothing:
        "O mesmo prejuízo volta todo dia em que estes modelos são usados.",
    },
    listPrice: {
      subject:
        "{{name}} custa mais que nosso preço de lista, {{missing}} por dia",
      summary:
        "Hosts que em {{day}} cobraram mais que o preço que mostramos: {{count}}. Os usuários pagam o preço mostrado, então pagamos {{missing}}.",
      cause: "O provedor mudou o preço e nossa lista ainda tem o antigo.",
      ifNothing: "Pagamos a diferença em cada resposta.",
    },
    dayMargin: {
      subject: "{{day}}: margem de {{margin}}",
      summary:
        "Em {{day}}, os provedores custaram uma parte maior da nossa receita que o previsto. Sobrou {{amount}}.",
      cause:
        "Uso gratuito, respostas que ninguém pagou ou preços baixos demais.",
      ifNothing: "Amanhã pode acontecer de novo.",
    },
    billingGap: {
      subject: "{{provider}} e nossos registros diferem em {{amount}}",
      summary:
        "A conta de {{provider}} de {{day}} e nossos registros não batem. Modelos: {{count}}. A maior diferença: {{name}}.",
      cause: "Algumas chamadas foram cobradas, mas não registradas.",
      ifNothing:
        "A margem que mostramos está errada nesse valor, e essas chamadas ficam sem pagamento.",
    },
    refunds: {
      subject: "{{rate}} dos pagamentos de {{day}} foram reembolsados",
      summary:
        "{{refunded}} de {{paid}} pagamentos de {{day}} foram devolvidos, {{amount}} no total. Reembolsos antifraude não entram na conta.",
      cause: "Ainda não se sabe. Os motivos estão nos reembolsos.",
      ifNothing:
        "Nada quebra. Se houver uma causa comum, mais pessoas vão pedir o dinheiro de volta.",
    },
    disputes: {
      subject: "{{count}} contestações de cartão em {{day}}: {{amount}}",
      summary:
        "Em {{day}}, {{count}} titulares contestaram um pagamento, {{amount}} no total.",
      cause: "Cartões roubados, ou clientes que não reconheceram a cobrança.",
      ifNothing:
        "Sem resposta, o banco costuma dar razão ao titular. Contestações demais podem nos tirar o pagamento com cartão.",
    },
    cancellations: {
      subject:
        "{{count}} planos pagos encerrados em {{day}}, o normal é {{normal}}",
      summary:
        "Em {{day}}, {{count}} clientes ficaram sem o plano pago. O normal é {{normal}} por dia.",
      cause:
        "Planos cancelados que chegaram ao último dia e renovações que falharam.",
      ifNothing: "Os clientes foram embora e não sabemos por quê.",
    },
    supplier: {
      subject: "{{supplier}}: {{count}} recibos sem pagamento",
      summary:
        "{{count}} recibos de {{supplier}} não têm pagamento no banco, o mais antigo de {{since}}.",
      cause:
        "O extrato ainda não foi importado, ou o pagamento saiu de outra conta.",
      ifNothing:
        "A contabilidade fica aberta para estes recibos, e os custos faltam na conciliação bancária.",
    },
    checkout: {
      subject: "Ninguém paga com {{provider}} há {{lasts}}",
      summary:
        "{{buyers}} compradores tentaram pagar com {{provider}} e ninguém concluiu. Normalmente, {{normal}} pagam.",
      cause: "A compra não chega ao fim.",
      ifNothing:
        "Perdemos cada venda enquanto o pagamento estiver com defeito.",
    },
    lowUnknown: {
      subject: "{{provider}} está acabando: restam {{left}}",
      summary:
        "Restam {{left}} em {{provider}}. O limite de aviso é {{threshold}}.",
    },
  },
  marginCauses: {
    shownPrice: "Custo acima do preço exibido",
    paidPrice: "O preço do uso pago não cobre a margem pretendida",
    ledgerMargin: "Uso contabilizado abaixo da margem pretendida",
    absorbed: "Pedidos que falharam ou não foram cobrados",
    unsettled: "Comprovativos do fornecedor em falta no registo",
    unexplained: "Débitos da carteira sem explicação",
  },
  perHour: "{{amount}} por hora",
  perDay: "{{amount}} por dia",
};
