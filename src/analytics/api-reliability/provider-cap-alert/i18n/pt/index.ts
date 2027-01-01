import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  cases: {
    empty: {
      subject: "{{provider}} recusa os nossos pedidos: sem saldo",
      summary:
        "{{provider}} recusa os nossos pedidos porque o nosso saldo lá acabou. Este saldo não conseguimos ler sozinhos.",
    },
    outage: {
      subject: "{{model}} não responde pela {{provider}}",
      summary:
        "{{count}} pedidos falharam em {{hours}} e nenhum passou. {{others}}",
    },
    near: {
      subject: "{{provider}}: {{percent}} do limite diário usado",
      summary:
        "Hoje foram gastos {{spent}} de {{cap}}. No limite, {{provider}} recusa tudo até a meia-noite UTC.",
    },
    cap: {
      subject: "{{provider}} chegou ao limite diário",
      summary:
        "{{provider}} recusa nossos pedidos até a meia-noite UTC porque nossa chave chegou ao limite diário. Gasto hoje: {{spent}}.",
    },
  },
  others: {
    some: "Outros provedores também têm: {{names}}.",
    none: "Nenhum outro provedor tem, então ninguém consegue usar.",
  },
  cause: {
    empty: "O próprio {{provider}} diz que o nosso saldo não cobre o pedido.",
    concurrency: "{{provider}} não aceita mais pedidos ao mesmo tempo (429).",
    context: "Os pedidos são mais longos do que {{provider}} aceita (400).",
    worker: "{{provider}} não tem máquina livre para isso (546).",
    stream: "{{provider}} corta as respostas no meio.",
    http: "{{provider}} responde com o erro {{status}}.",
    cap: "O limite está definido na nossa conta em {{provider}}, não no nosso app.",
  },
  ifNothing: {
    empty: "Os modelos que só {{provider}} tem continuam a falhar.",
    some: "Cada pedido perde tempo primeiro em {{provider}}.",
    none: "Quem escolhe {{model}} recebe um erro.",
    cap: "Os modelos que só {{provider}} tem falham até a meia-noite UTC.",
  },
  steps: {
    topUp: {
      title: "Carregar {{provider}}",
      effect:
        "Os modelos voltam a responder poucos minutos depois do pagamento.",
    },
    errors: {
      title: "Leia as mensagens de erro",
      effect: "Mostra os erros deste modelo. Não muda nada.",
      link: "Abrir os erros",
    },
    provider: {
      title: "Confira nossa conta em {{provider}}",
      effect: "Procure uma queda, um limite ou um novo nome do modelo.",
      link: "Abrir {{provider}}",
    },
    off: {
      title: "Tire o modelo de {{provider}}",
      effect: "Desligue esta rota na lista de modelos e publique a versão.",
      undo: "Ligue a rota de novo.",
    },
    raise: {
      title: "Aumente ou remova o limite diário",
      effect:
        "Ajuste na nossa conta em {{provider}}. Os modelos voltam a responder na hora.",
    },
  },
  figures: {
    failed: "Pedidos que falharam",
    spent: "Gasto hoje",
    cap: "Limite diário",
    route: "Rota",
  },
  over: {
    empty:
      "{{provider}} não recusou nenhum pedido por falta de saldo em {{hours}}.",
    unused:
      "Em {{hours}} nada passou por {{provider}} para {{model}}, por isso não se sabe se já responde.",
    subject: "Resolvido: {{subject}}",
    outage: "{{model}} voltou a responder por {{provider}}.",
    cap: "Desde a meia-noite UTC, o limite conta do zero.",
  },
};
