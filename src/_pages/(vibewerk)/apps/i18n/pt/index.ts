import type { translations as enTranslations } from "../en";

/** Each app: the question it answers, the answer in one line, three things. */
export const translations: typeof enTranslations = {
  title: "{{count}} apps.\nE espaço para os seus.",
  text: "Todos vêm desde o primeiro dia, sem custo a mais. Desative o que não precisar.",
  metaTitle: "Todos os apps do {{name}}",
  metaDescription:
    "{{count}} apps para faturas, contabilidade, compras, estoque, projetos e equipe. Tudo incluído, não importa quantas pessoas sejam.",
  pageTitle: "{{app}}: {{question}}",
  /** On the note or button that opens the app to use it. */
  open: "Experimente você mesmo",
  all: "Todos os apps",
  worksWith: "Funciona junto com",
  duties: "Bom saber",
  enquiry: "Temos interesse no app {{app}}.",
  /** Takes the place of the texts below where a country has its own rules. */
  country: {
    accounting: {
      DE_HGB: {
        title: "Entregue tudo ao contador",
        text: "Um download no formato DATEV, com lançamentos e comprovantes. Antes, ele mostra o que ainda falta.",
      },
    },
    tax: {
      DE_USTVA: {
        answer: "O IVA direto da sua contabilidade, ao lado dos prazos.",
        title: "Preparar a declaração de IVA",
        text: "IVA recebido, IVA pago e a diferença. E o arquivo que você envia no portal do fisco alemão.",
      },
      AT_UVA: {
        answer: "O IVA direto da sua contabilidade, ao lado dos prazos.",
        title: "Preparar a declaração UVA",
        text: "IVA recebido, IVA pago e a diferença, cada um com o número do campo no FinanzOnline.",
      },
      SK_DPH: {
        answer: "O IVA direto da sua contabilidade, ao lado dos prazos.",
        title: "Preparar a declaração de IVA",
        text: "IVA recebido, IVA pago e a diferença, linha por linha como no formulário. E a declaração de controle em arquivo.",
      },
    },
  },
  /** The note on the page of an app that lies on no desk. */
  notes: {
    cancel: {
      text: "O contrato do telefone tem que sair.",
      done: "Cancelamento anotado. Falta mandar a carta.",
    },
    cash: {
      text: "A padaria pagou em dinheiro.",
      done: "Pagamento lançado.",
    },
    delivery: {
      text: "O cabo chegou. Mas veio tudo?",
      done: "O que chegou já está no estoque.",
    },
    expense: {
      text: "O João pagou o diesel do próprio bolso.",
      done: "Diesel aprovado.",
    },
    handover: {
      text: "O contador está esperando os livros.",
      done: "O arquivo do contador está pronto.",
    },
    logHours: {
      text: "O João ficou 3 horas na dona Nara. Sem registro.",
      done: "3 horas registradas.",
    },
    newNumber: {
      text: "A Ventonorte mudou de número: {{phone}}.",
      done: "Número novo salvo.",
    },
    nextCall: {
      text: "O empório ligou. Antes que você esqueça …",
      done: "Ligação anotada.",
    },
    payBill: {
      text: "A Ventonorte está paga. Só o banco sabe.",
      done: "Marcada como paga.",
    },
    price: {
      text: "A tomada branca vai ficar mais cara.",
      done: "Preço novo definido.",
    },
    vatReturn: {
      text: "O fisco espera a declaração do IVA.",
      done: "O arquivo para o ELSTER está pronto.",
    },
  },
  items: {
    businessDocuments: {
      question: "Quem ainda está devendo?",
      answer: "Faça faturas, veja quem não pagou e cobre com jeito.",
      things: {
        first: {
          title: "Veja o que falta receber",
          text: "Cada fatura com o valor, o vencimento e o que ainda falta. As atrasadas saltam aos olhos.",
        },
        second: {
          title: "Mande um lembrete gentil",
          text: "A IA escreve. Você lê e dá o OK.",
        },
        third: {
          title: "Saiba o que já foi pago",
          text: "Quando o dinheiro cai, você concilia com a fatura. Pagou só uma parte? O resto continua em aberto.",
        },
      },
    },
    bills: {
      question: "O que você tem que pagar esta semana?",
      answer:
        "Todas as contas dos fornecedores, do dia que chegam ao dia que você paga.",
      things: {
        first: {
          title: "Nenhuma conta esquecida",
          text: "Cada fornecedor, cada valor, cada data. O próximo vencimento está à vista.",
        },
        second: {
          title: "Comece pelo pedido",
          text: "Transforme um pedido de compra na conta sem digitar de novo. Se não bater, você vê.",
        },
        third: {
          title: "Concilie os pagamentos",
          text: "Cada pagamento é de uma conta. Aqui você vê de qual.",
        },
      },
    },
    bank: {
      question: "Esse pagamento foi do quê?",
      answer:
        "De um lado o extrato do banco, do outro as faturas. Aqui eles se encontram.",
      things: {
        first: {
          title: "Importe o extrato",
          text: "Envie o arquivo do banco e confira linha por linha. O que não tem comprovante salta aos olhos.",
        },
        second: {
          title: "Concilie o dinheiro que entra",
          text: "O cliente pagou só uma parte? A fatura dele mostra o que falta.",
        },
        third: {
          title: "Explique o dinheiro que sai",
          text: "A conta do atacadista e o pagamento dela. Aqui você vê os dois.",
        },
      },
    },
    accounting: {
      question: "O que sobra no fim?",
      answer: "Receita, custos e lucro, a partir dos seus lançamentos.",
      things: {
        first: {
          title: "Veja lucro e prejuízo",
          text: "Do período que você escolher. Os centros de custo mostram para onde o dinheiro vai.",
        },
        second: {
          title: "Concilie o banco",
          text: "Passe pelas movimentações e concilie. Com isso, a contabilidade está feita.",
        },
        third: {
          title: "Entregue tudo ao contador",
          text: "O razão sai em arquivo CSV. Cada comprovante fica na sua conta, então ninguém precisa ficar pedindo.",
        },
      },
    },
    tax: {
      question: "O que o fisco quer agora?",
      answer: "O imposto direto da sua contabilidade, somado por alíquota.",
      things: {
        first: {
          title: "Some o imposto",
          text: "Imposto cobrado, imposto pago e a diferença. Os números você copia na sua declaração.",
        },
        second: {
          title: "Imposto das suas faturas",
          text: "O que você cobra dos clientes já está contado.",
        },
        third: {
          title: "Imposto das contas de fornecedores",
          text: "O que os fornecedores cobram de você, também.",
        },
      },
    },
    expenses: {
      question: "Quem pagou o diesel?",
      answer: "Despesas, viagens e quilometragem num lugar só.",
      things: {
        first: {
          title: "Receba seu dinheiro de volta",
          text: "Diesel, brocas, estacionamento: entregue o comprovante, peça aprovação e receba.",
        },
        second: {
          title: "Ache os pagamentos no cartão",
          text: "O posto aparece no extrato, mas cadê o cupom? Aqui você vê o que falta.",
        },
        third: {
          title: "Veja o que custa quanto",
          text: "Veículos, material, salários: a contabilidade separa tudo.",
        },
      },
    },
    sales: {
      question: "Quem ainda não respondeu o orçamento?",
      answer: "Orçamento, pedido, entrega, fatura: um puxa o outro.",
      things: {
        first: {
          title: "Acompanhe os orçamentos",
          text: "Veja quem aprovou e qual está para vencer. O cliente pode aprovar direto pelo e-mail.",
        },
        second: {
          title: "Cobre o que entregou",
          text: "O pedido vira fatura. Os adiantamentos são descontados na final.",
        },
        third: {
          title: "Olhe o estoque antes de prometer",
          text: "Veja o que está livre e o que já está separado para outros pedidos.",
        },
      },
    },
    crm: {
      question: "Para quem ligar hoje?",
      answer: "Cada contato com a etapa, o valor e a próxima data.",
      things: {
        first: {
          title: "Nenhum interessado perdido",
          text: "Da primeira ligação até o pedido. E você vê quanto serviço vem por aí.",
        },
        second: {
          title: "Já conheça o cliente",
          text: "Endereço e prazo de pagamento ficam no contato. Na hora do orçamento, você não digita de novo.",
        },
        third: {
          title: "Anote o próximo passo",
          text: "Quem entra em contato e até quando? Isso vira tarefa com nome e data.",
        },
      },
    },
    contacts: {
      question: "Como era mesmo o nome daquele fornecedor?",
      answer: "Clientes e fornecedores. Cadastre uma vez, use em tudo.",
      things: {
        first: {
          title: "Cadastre uma vez",
          text: "Endereço, CNPJ ou número fiscal e dados bancários num lugar. Clientes e fornecedores têm cada um sua lista.",
        },
        second: {
          title: "Escolha no pedido",
          text: "Orçamentos e pedidos usam o mesmo contato. Nada de digitar duas vezes.",
        },
        third: {
          title: "Já aparece na fatura",
          text: "Nome e endereço vêm preenchidos.",
        },
      },
    },
    messenger: {
      question: "O que tem de novo hoje?",
      answer: "As novidades de todos os apps, numa lista só.",
      things: {
        first: {
          title: "Saiba a tempo",
          text: "Quando um contrato vai renovar, você lê aqui antes de o prazo passar.",
        },
        second: {
          title: "Vá direto ao contrato",
          text: "Um toque leva você ao assunto.",
        },
        third: {
          title: "Aprove pagamentos",
          text: "Se um lote de pagamentos espera seu OK, você recebe um aviso.",
        },
      },
    },
    purchasing: {
      question: "Alguém já pediu o material?",
      answer: "Cote, peça, receba e confira a conta.",
      things: {
        first: {
          title: "Acompanhe os pedidos",
          text: "Cada pedido com fornecedor, valor e data de entrega.",
        },
        second: {
          title: "Peça antes de acabar",
          text: "Quando o estoque fica abaixo do mínimo, aparece aqui com quantidade, fornecedor e preço.",
        },
        third: {
          title: "Transforme na conta",
          text: "O pedido vira a conta do fornecedor. Ninguém digita de novo.",
        },
      },
    },
    contracts: {
      question: "Até quando dá para cancelar?",
      answer: "Cada contrato com vigência, prazo e custo por mês.",
      things: {
        first: {
          title: "Veja os prazos",
          text: "O último dia para cancelar fica junto do contrato. E quanto ele custa por mês.",
        },
        second: {
          title: "Receba um lembrete",
          text: "Chega um aviso antes de o prazo passar.",
        },
        third: {
          title: "Cobre a manutenção",
          text: "Se todo mês é igual, você escreve uma vez. Daí em diante sai como fatura recorrente.",
        },
      },
    },
    inventory: {
      question: "Tem cabo suficiente?",
      answer: "O que há, o que está separado e o que está a caminho.",
      things: {
        first: {
          title: "Saiba o que você tem",
          text: "No depósito e na van. O que está separado para um serviço já não conta como livre.",
        },
        second: {
          title: "Reponha a tempo",
          text: "Quando algo está acabando, aparece aqui com quantidade, fornecedor e preço. É só pedir.",
        },
        third: {
          title: "Saiba o que vem por aí",
          text: "O pedido mostra a data de entrega. Quando a mercadoria chega, você dá entrada no estoque.",
        },
      },
    },
    products: {
      question: "Quanto é isso mesmo?",
      answer: "Itens, serviços e preços, iguais para todo mundo.",
      things: {
        first: {
          title: "Defina os preços uma vez",
          text: "O valor da hora fica bem ao lado da tomada. Clientes fiéis podem ter tabela própria.",
        },
        second: {
          title: "Use no pedido",
          text: "Escolha o item, informe a quantidade. O preço entra sozinho.",
        },
        third: {
          title: "Veja o estoque junto",
          text: "Nas mercadorias, você vê também quantas há no depósito.",
        },
      },
    },
    projects: {
      question: "Quem faz o quê, e até quando?",
      answer: "Tarefas com nome, data e horas trabalhadas.",
      things: {
        first: {
          title: "Distribua o serviço",
          text: "Cada tarefa tem um nome e uma data. Horas previstas e horas feitas ficam lado a lado.",
        },
        second: {
          title: "Registre as horas",
          text: "A equipe lança, no celular se quiser. Ninguém no escritório precisa passar bilhete a limpo.",
        },
        third: {
          title: "Cobre as horas",
          text: "As horas não cobradas viram um rascunho de fatura. Você confere e envia.",
        },
      },
    },
    documents: {
      question: "Cadê o comprovante de entrega?",
      answer: "No lugar certo: junto do pedido ou da conta.",
      things: {
        first: {
          title: "Ache um arquivo",
          text: "Digite o nome e lá está, junto com o registro a que pertence.",
        },
        second: {
          title: "Guarde o comprovante com a conta",
          text: "O comprovante de entrega fica anexado à conta.",
        },
        third: {
          title: "Arquive o que foi assinado",
          text: "A confirmação de pedido assinada fica no pedido, não presa no mural.",
        },
      },
    },
    hr: {
      question: "Quem vem na segunda?",
      answer: "Férias, dias de curso, pedidos novos: você vê quem está fora.",
      things: {
        first: {
          title: "Aprove as folgas",
          text: "Alguém pede, você aprova. Você vê quem está fora antes de montar o dia.",
        },
        second: {
          title: "Conheça sua equipe",
          text: "Função, setor e data de entrada numa lista. Você decide quem pode acessar.",
        },
        third: {
          title: "Veja também os salários",
          text: "Importe a folha do escritório de contabilidade. Bruto, líquido e o que falta pagar, mês a mês.",
        },
      },
    },
    payroll: {
      question: "Quanto sua equipe custa por mês?",
      answer: "A folha do contador e o que ainda falta pagar.",
      things: {
        first: {
          title: "Importe a folha",
          text: "Envie o arquivo do contador em vez de digitar. Calcular os salários continua sendo com ele.",
        },
        second: {
          title: "Veja os salários junto dos outros custos",
          text: "No resultado, eles aparecem logo abaixo do material.",
        },
        third: {
          title: "Saiba quem está no time",
          text: "Quem entra e quem sai: está na lista de pessoal.",
        },
      },
    },
    aiChat: {
      question: "Onde estava aquilo mesmo?",
      answer:
        "Pergunte. A IA olha nos seus apps, responde e faz o que você aprovar.",
      things: {
        first: {
          title: "É só perguntar",
          text: "Escreva do jeito que você fala. A IA procura e mostra onde achou a resposta.",
        },
        second: {
          title: "A última palavra é sua",
          text: "Você decide quando a IA precisa perguntar antes. Aqui ela está esperando seu OK. Experimente.",
        },
        third: {
          title: "Toda manhã, o que vence",
          text: "O que se repete roda na hora marcada, mesmo que ninguém lembre.",
        },
      },
    },
  },
};
