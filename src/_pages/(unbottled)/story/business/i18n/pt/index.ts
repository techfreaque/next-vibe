import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Contabilidade e gestão com {{appName}}",
    category: "Software de gestão",
    description:
      "Faturas, contas a pagar, conciliação bancária, contabilidade, impostos, CRM, PDV, estoque, projetos e equipe: a suíte next-vibe no seu servidor.",
  },
  hero: {
    label: "Contabilidade e gestão",
    title: "Feche a loja e descanse",
    subtitle:
      "A loja fechou, mas ainda falta emitir faturas, organizar as cobranças dos fornecedores, conferir o extrato do banco e juntar os números para os impostos.",
    demo: "Explorar o negócio de exemplo",
    start: "Ver como começar",
  },
  launcher: {
    hint: "Toque em um app para ir até ele",
  },
  workflow: {
    title: "Da venda à contabilidade",
    intro:
      "Todos os apps do inicializador acima, organizados pelo trabalho que fazem. Os exemplos usam as telas reais com dados de uma marcenaria fictícia.",
    sample: "Dados de exemplo · Somente leitura",
  },
  features: {
    contracts: {
      title: "Acompanhe os prazos de aviso",
      subline:
        "Contratos com clientes e fornecedores, com vencimento, prazo de aviso e custo mensal.",
      body: "Abra o contrato na lista quando for hora de renovar ou encerrar.",
      cta: "Ver os contratos",
    },
    payroll: {
      title: "Veja quanto falta pagar na folha",
      subline:
        "As folhas importadas mostram o valor líquido e o saldo em aberto.",
      body: "Confira cada folha e registre os pagamentos à medida que forem feitos.",
      cta: "Ver as folhas de pagamento",
    },
    invoices: {
      title: "Veja quem ainda deve",
      subline:
        "Emita documentos de cobrança e consulte os pagamentos que estão em aberto.",
      body: "Transforme um orçamento em fatura e registre os pagamentos conforme eles chegam. A lista mostra o valor em aberto e o vencimento de cada fatura.",
      cta: "Consultar faturas em aberto",
    },
    bills: {
      title: "Saiba o que falta pagar",
      subline:
        "Consulte as contas dos fornecedores, as datas de vencimento e os saldos a pagar na mesma lista.",
      body: "Registre a conta do fornecedor e aprove antes de contabilizar. Antes de transferir o dinheiro, confira o valor que ainda falta pagar.",
      cta: "Ver saldos dos fornecedores",
    },
    bank: {
      title: "Associe movimentações aos documentos",
      subline:
        "Vincule pagamentos e recebimentos bancários às faturas de clientes e fornecedores.",
      body: "Importe um extrato ou sincronize as transações de um banco compatível. Confira os documentos das correspondências sugeridas antes de confirmar.",
      cta: "Revisar movimentações de exemplo",
    },
    reports: {
      title: "Veja quanto sobrou no negócio",
      subline:
        "Consulte receitas, despesas e resultado no período que escolher.",
      body: "Os relatórios usam lançamentos já contabilizados. No fechamento do mês, você pode consultar o balanço ou o relatório de IVA.",
      cta: "Consultar a demonstração de resultados",
    },
    crm: {
      title: "Retome a conversa a tempo",
      subline:
        "Veja quais vendas estão em andamento e quando deve voltar a falar com cada cliente.",
      body: "Registre o que o cliente procura e atualize a etapa da negociação. Na hora de mandar o orçamento, crie o documento direto da oportunidade.",
      cta: "Revisar vendas em andamento",
    },
    pos: {
      title: "Encontre a venda pelo recibo",
      subline:
        "Registre os produtos, receba o pagamento e consulte as vendas concluídas.",
      body: "Abra uma sessão de caixa e adicione os produtos ao pedido. Depois do pagamento, localize a venda no histórico pelo número do recibo.",
      cta: "Ver vendas concluídas",
    },
    projects: {
      title: "Veja para onde vão as horas",
      subline:
        "Cada tarefa mostra quem está nela, o prazo e as horas lançadas em relação ao previsto.",
      body: "Organize o trabalho em um quadro de tarefas e lance as horas enquanto trabalha. Quando o serviço terminar, fature as horas direto do projeto.",
      cta: "Ver a lista de tarefas",
    },
    employees: {
      title: "A equipe inteira em uma lista",
      subline:
        "Cargo, departamento e tipo de contrato de cada pessoa que trabalha com você.",
      body: "Cadastre funcionários, agrupe por departamento e aprove pedidos de folga. Só recebe acesso quem realmente precisa.",
      cta: "Ver a lista da equipe",
    },
    salesOrders: {
      title: "Vendido, mas ainda sem fatura?",
      subline: "Cada pedido mostra a data de entrega e se já foi faturado.",
      body: "Transforme um orçamento aceito em pedido, entregue e fature o que saiu. Nenhuma entrega fica sem fatura.",
      cta: "Ver pedidos em aberto",
    },
    contacts: {
      title: "Cada cliente e fornecedor, uma vez só",
      subline:
        "Uma lista com endereço, número fiscal, prazo de pagamento e dados bancários.",
      body: "Clientes e fornecedores ficam na mesma lista, então faturas e contas usam sempre os mesmos dados. Um filtro mostra só um lado.",
      cta: "Ver a lista de contatos",
    },
    purchasing: {
      title: "Compre dos fornecedores e acompanhe a entrega",
      subline:
        "Cada pedido de compra mostra fornecedor, valor e quando a mercadoria chega.",
      body: "Envie o pedido, registre o recebimento e vincule a conta do fornecedor. Você vê na hora o que ainda está a caminho.",
      cta: "Ver pedidos de compra",
    },
    expenses: {
      title: "Entram os recibos, sai o reembolso",
      subline:
        "A equipe entrega os recibos, você aprova, e o lançamento e o reembolso seguem.",
      body: "Um funcionário junta os recibos em um relatório de despesas. Você aprova ou recusa, lança na contabilidade e marca como reembolsado.",
      cta: "Ver relatórios de despesas",
    },
    tax: {
      title: "A apuração do imposto, já somada",
      subline:
        "Imposto sobre vendas, imposto sobre compras e o saldo a pagar, a partir dos seus lançamentos.",
      body: "Escolha o período e os números estão prontos. Países com perfil próprio recebem o formulário oficial, os demais um resumo claro por alíquota.",
      cta: "Conferir os números",
    },
    products: {
      title: "Uma lista de preços para tudo",
      subline: "Produtos, serviços e preços, os mesmos na fatura e no caixa.",
      body: "Defina o preço uma vez e ele aparece no orçamento, na fatura e no balcão. Serviços como montagem são cobrados por hora.",
      cta: "Ver os produtos",
    },
    inventory: {
      title: "Veja o que sobrou antes de prometer",
      subline:
        "Em estoque, reservado, encomendado e disponível para cada item, com alerta de estoque baixo.",
      body: "O estoque muda ao receber, vender ou transferir mercadoria. Itens abaixo do ponto de pedido aparecem na hora.",
      cta: "Ver o estoque",
    },
    documents: {
      title: "Cada papel junto do seu registro",
      subline:
        "Pedidos assinados, comprovantes de entrega e contas de fornecedores, arquivados no registro certo.",
      body: "Anexe um arquivo a um pedido, uma conta ou um contato e encontre tudo em uma só lista. Quando o contador pedir algo, filtre pelo tipo de registro.",
      cta: "Ver a lista de arquivos",
    },
    notifications: {
      title: "Lembretes antes do prazo",
      subline:
        "Um aviso antes que um contrato de cliente termine ou o aviso prévio comece.",
      body: "As notificações reúnem o que precisa da sua atenção, as não lidas no topo. Você decide a tempo, não depois.",
      cta: "Ver as notificações",
    },
    newsletter: {
      title: "Quem recebe os teus emails?",
      subline: "Vê quem subscreveu a newsletter da tua empresa.",
      body: "Antes de preparar uma campanha, confirma quantas pessoas a vão receber e em que idioma.",
      cta: "Ver a lista de destinatários",
    },
    support: {
      title: "Ajuda quando você trava",
      subline: "Pergunte à nossa equipe e acompanhe o chamado até a solução.",
      body: "Cada pergunta vira um chamado com todo o histórico. Você vê na hora quando uma resposta está esperando por você.",
      cta: "Ver a lista de chamados",
    },
    settings: {
      title: "Os dados da empresa em um só lugar",
      subline:
        "Nome, número fiscal, país, moeda e contatos usados nos seus documentos.",
      body: "Preencha o perfil da empresa uma vez e toda fatura e relatório passam a usá-lo. Membros da equipe e campos próprios ficam no mesmo app.",
      cta: "Ver o perfil da empresa",
    },
    chat: {
      title: "Pergunte em vez de clicar",
      subline:
        "Pergunte do seu jeito e a IA roda a ferramenta certa para você.",
      body: "Aqui alguém pergunta quais faturas ainda estão em aberto e recebe a lista real de faturas. Escolha modelos populares, abertos ou sem censura, com os limites que quiser.",
      cta: "Ver o chat",
    },
  },
  groups: {
    sell: {
      label: "Vendas",
      title: "Feche o serviço e receba",
      intro:
        "Acompanhe cada negociação, mantenha todos os clientes em uma lista de contatos e transforme pedidos entregues em faturas.",
    },
    buy: {
      label: "Compras",
      title: "Peça, receba, pague",
      intro:
        "Envie pedidos de compra aos fornecedores, registre as contas deles e reembolse os recibos que a equipe entrega.",
    },
    books: {
      label: "Dinheiro e contabilidade",
      title: "Números prontos para o fisco",
      intro:
        "Concilie os pagamentos do banco com faturas e contas, veja o demonstrativo de resultado e confira os impostos a partir dos mesmos lançamentos.",
    },
    shop: {
      label: "Loja e estoque",
      title: "Caixa e estoque que batem",
      intro:
        "Registre vendas no balcão, mantenha uma só lista de produtos para loja e faturas e veja o que sobrou no depósito.",
    },
    team: {
      label: "Equipe e projetos",
      title: "Planeje o trabalho, mantenha a equipe informada",
      intro:
        "Tarefas e horas por projeto, fichas da equipe com folgas, todos os documentos anexados e as perguntas de clientes esperando resposta.",
    },
    workspace: {
      label: "Sempre à mão",
      title: "Chat e configurações incluídos",
      intro:
        "Pergunte a um modelo de IA quando travar e cuide de perfil, acesso e cobrança em um só lugar.",
    },
  },
  coverage: {
    title: "Disponibilidade por país",
    tax: {
      title: "Perfis fiscais locais",
      body: "Há perfis com regras de IVA e formatos de relatórios próprios para {{countries}}. Nos demais países, aplica-se um perfil geral.",
    },
    einvoice: {
      title: "Faturas eletrônicas",
      body: "Exporte XML no formato Peppol ou XRechnung. Dá para testar o envio pelo Peppol localmente. Para entregar uma fatura real pela rede Peppol, você precisa de um provedor ativo.",
    },
    banks: {
      title: "Conexões bancárias",
      body: "O Enable Banking mostra os bancos disponíveis por país e tipo de conta. Procure sua conta empresarial ou pessoal no menu de conexão. Se o banco não estiver na lista, importe um extrato.",
    },
  },
  start: {
    title: "Prepare o sistema da sua empresa",
    intro:
      "Instale o software de gestão no seu servidor. Se também quiser usar o chat e as ferramentas de IA do unbottled.ai, consulte os planos de créditos à parte.",
    selfHostTitle: "Software no seu servidor",
    selfHostBody:
      "Não há taxa de licença para instalar o software no seu servidor. A hospedagem e os serviços externos podem ter custos próprios.",
    selfHostCta: "Abrir o guia de instalação",
    plansTitle: "Planos de IA opcionais",
    plansBody:
      "O plano de IA {{plan}} custa {{price}} por mês. Consulte os créditos incluídos e as opções de cobrança na página de preços.",
    plansCta: "Comparar planos de IA",
  },
  help: {
    title: "Tem dúvidas sobre a instalação?",
    body: "Conte em que país você trabalha e quais faturas, extratos ou relatórios precisa organizar.",
  },
  sample: {
    account: "Conta da empresa",
    sales: "Venda de móveis",
    materials: "Materiais e suprimentos",
    stage: "Orçamento enviado",
    opportunity: "Móveis de sala de jantar",
    terminal: "Caixa da loja",
    project: "Showroom Casa Riva",
    taskTable: "Fazer a mesa de jantar de carvalho",
    taskDelivery: "Entregar e montar",
    carpenter: "Marceneiro",
    shopAssistant: "Vendedora",
    workshop: "Oficina",
    shop: "Loja",
    expenseTrip: "Feira da madeira, trem e hotel",
    expenseSupplies: "Cola e lixa",
    productTable: "Mesa de jantar de carvalho",
    productBench: "Banco de carvalho",
    unitPiece: "unidade",
    unitHour: "hora",
    stockBoards: "Tábuas de carvalho, 27 mm",
    warehouse: "Depósito da oficina",
    documentSigned: "Assinado pelo cliente",
    documentDelivery: "Comprovante de entrega anexado",
    notifyEndingTitle: "Contrato de serviço da Casa Riva termina em breve",
    notifyEndingBody: "Ele termina em 31 de janeiro. Renove ou deixe acabar.",
    notifyNoticeTitle: "Começa o aviso prévio da Atelier Nora",
    notifyNoticeBody: "Cancele até 15 de janeiro se não quiser renovar.",
    ticketTitle: "Como adiciono um segundo depósito?",
    ticketReply:
      "Abra Inventário, depois Configurações e Depósitos, e adicione o novo ali.",
    chatQuestion: "Quais faturas de clientes ainda estão em aberto?",
  },
};
