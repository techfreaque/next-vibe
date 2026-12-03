import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  common: {
    back: "Voltar ao blog",
    category: "Comparação",
    readTime: "7 min de leitura",
    switching: "Por que as pessoas procuram alternativas",
    criteria: "O que comparar antes de trocar",
    privacy:
      "Veja onde o histórico fica salvo e quem processa os prompts. Conectar um modelo hospedado ainda envia o prompt a um provedor, mesmo com uma interface local.",
    table: "Todas as opções, lado a lado",
    checked:
      "Preços dos concorrentes conferidos em {{date}}. Valores em dólares americanos. O preço no checkout local pode variar. Os números do {{appName}} vêm da nossa configuração atual. Em telas pequenas, role para o lado.",
    alternatives: "As outras opções, uma a uma",
    price: "Preço.",
    pro: "Ponto forte.",
    con: "Contra.",
    fit: "Escolha se",
    faq: "Perguntas frequentes",
    guides: "Comparações relacionadas",
    modelCatalog: "Ver o catálogo de modelos",
  },
  kinds: {
    aggregator: "Chat hospedado com vários modelos",
    client: "Cliente para suas próprias chaves de API",
    selfHosted: "Interface de chat auto-hospedada",
    gateway: "Gateway de API com chat web",
    creativeChat: "Chat criativo hospedado",
    singleProvider: "Chat hospedado de um só provedor",
  },
  us: {
    title: "{{appName}}. Chat hospedado em que você escolhe os filtros",
    intro:
      "Troque de modelo na mesma conversa sem configurar chave de provedor. O catálogo tem {{modelCount}} modelos de chat, entre eles {{mainstream}} mainstream, {{open}} abertos e {{uncensored}} sem censura. O acesso sem censura exige confirmar que você tem 18 anos ou mais.",
    price:
      "Comece com {{guestCredits}} créditos grátis por mês como convidado ou {{freeCredits}} com conta, {{maxCredits}} com a newsletter. Os planos começam em {{subPrice}} por mês. O uso consome créditos na tarifa do modelo escolhido.",
    privacy:
      "O histórico anônimo fica no seu navegador. Um modelo hospedado ainda recebe o prompt de que precisa para responder.",
    api: "O acesso pago às APIs compatíveis com OpenAI e Anthropic começa em {{apiSubPrice}} por mês.",
    cta: "Teste seu prompt de sempre em dois modelos",
    ctaSubtitle:
      "Comece no modo anônimo com {{guestCredits}} créditos grátis por mês. Escolha um modelo e mande sua primeira mensagem.",
    start: "Abrir um chat anônimo",
    models: "Ver modelos sem censura",
  },
  platforms: {
    poe: {
      free: "Pontos grátis diários.",
      paid: "A partir de {{poeStart}}/mês",
      filter: "Política do Poe e regras de cada bot",
      privacy: "Poe e provedores dos bots tratam os dados do chat",
      api: "Compatível com OpenAI, usa os pontos do plano",
      media: "Imagens, vídeo, áudio",
      open: "Proprietário",
      models:
        "O serviço hospedado da Quora coloca GPT, Claude, Gemini e outros modelos ao lado de bots da comunidade. Um saldo de pontos cobre chat e mídia, sem chaves de provedor para configurar.",
      price:
        "Os pontos grátis renovam a cada 24 horas e não acumulam. O plano pago de entrada lista 10.000 pontos por dia. O custo em pontos varia por bot e pode subir com mais entrada, saída ou contexto.",
      pro: "Descubra bots da comunidade, chame pessoas para um chat em grupo ou publique um bot. Criadores elegíveis podem ganhar por mensagem. Assinantes gastam os mesmos pontos no chat e na API.",
      con: "O orçamento de pontos e a tarifa de cada bot definem quanto você pode usar. A política de privacidade do Poe diz que provedores e desenvolvedores de bots podem receber chats e uploads. As regras mudam de bot para bot, e a política do próprio Poe também vale.",
      fit: "você quer um diretório de bots hospedado, chats em grupo e uma conta só para vários provedores de modelos.",
    },
    typingMind: {
      free: "Interface básica sem licença.",
      paid: "{{typingStandard}} uma vez, mais o uso dos modelos",
      filter: "Regras do modelo e provedor conectados",
      privacy: "Armazenamento no navegador por padrão, sync opcional",
      api: "Conecta a APIs externas",
      media: "Imagens e voz com planos e modelos elegíveis",
      open: "Proprietário, auto-hospedagem estática paga",
      models:
        "O TypingMind é uma interface para suas próprias chaves de API ou endpoints compatíveis. Conecta a GPT, Claude, Gemini e outros modelos e pode guardar o histórico licenciado no seu navegador.",
      price:
        "O Standard custa {{typingStandard}}, o Extended {{typingExtended}}, e o Premium aparecia por {{typingPremium}} em promoção, com {{typingList}} como preço de tabela. A licença não inclui o uso dos modelos. Upgrades pagos de armazenamento são à parte.",
      pro: "O Premium traz pastas de projeto e respostas lado a lado, com contexto separado por modelo. Você ajusta os parâmetros dos modelos e usa os provedores que já paga.",
      con: "A interface grátis não salva os chats. Você cuida das chaves e das contas dos provedores. A auto-hospedagem usa o app compilado sob licença paga.",
      fit: "você quer pagar direto aos provedores e ter um cliente pronto com controles detalhados.",
    },
    libreChat: {
      free: "Software livre sob MIT.",
      paid: "Hospedagem e uso dos modelos, se houver",
      filter: "Depende da instância e do modelo",
      privacy:
        "Histórico na sua instância; modelos hospedados recebem os prompts",
      api: "APIs dos provedores e Agents API em beta",
      media: "Geração de imagens com ferramentas configuradas",
      open: "MIT, auto-hospedado",
      models:
        "O LibreChat conecta provedores como OpenAI, Anthropic e OpenRouter. Instale no seu servidor ou teste a demo pública do projeto com uma conta.",
      price:
        "O software não tem taxa de licença. Reserve orçamento para o servidor e para provedores pagos. A demo pública serve para avaliação.",
      pro: "Uma stack que você pode modificar, com agentes, MCP, busca em arquivos, importação de chats e formatos de exportação.",
      con: "Instalação, atualizações e backups ficam com você. A demo não é lugar para dados sensíveis ou chats que você precisa guardar.",
      fit: "você quer uma interface de chat adaptável com vários provedores e consegue manter o servidor.",
    },
    openWebUi: {
      free: "Grátis para hospedar sob a licença.",
      paid: "Hardware, hospedagem ou uso dos modelos, se houver",
      filter: "Depende da instância e do modelo",
      privacy: "Pode rodar offline com modelos locais",
      api: "Endpoints do Ollama e compatíveis com OpenAI",
      media: "Imagens e voz com integrações",
      open: "Código disponível, com condições de marca",
      models:
        "O Open WebUI é uma interface auto-hospedada para Ollama e APIs compatíveis com OpenAI. O chat pode rodar totalmente offline com um modelo local.",
      price:
        "O software é grátis mantendo a marca do projeto. Uma licença separada pode cobrir a troca de marca em implantações maiores.",
      pro: "Rode modelos e guarde o histórico no seu hardware. Depois dá para conectar uma API na nuvem na mesma interface.",
      con: "Modelos locais precisam de hardware adequado ou de um servidor separado. O trabalho de operação e as regras de marca pesam se você implantar para outras pessoas.",
      fit: "rodar modelos locais e hospedados numa só interface é importante, principalmente offline.",
    },
    openRouter: {
      free: "Alguns modelos grátis.",
      paid: "Pague por uso",
      filter: "Regras do modelo e do provedor",
      privacy: "Políticas de dados variam conforme a rota",
      api: "API unificada",
      media: "Depende do modelo escolhido",
      open: "Hospedado, proprietário",
      models:
        "O OpenRouter Chat é o playground no navegador para o catálogo de modelos do OpenRouter. Mande um prompt a vários modelos e compare as respostas lado a lado.",
      price:
        "Modelos pagos são cobrados por uso. Recargas com cartão têm taxa de {{routerFee}} com mínimo de {{routerMinimum}}, e as tarifas dos modelos vêm direto dos provedores.",
      pro: "Compare respostas e escolha a rota do provedor. O mesmo saldo também funciona na API do OpenRouter.",
      con: "As requisições grátis têm limite. O uso pago varia por modelo e contexto, e as regras de retenção dos provedores mudam conforme a rota.",
      fit: "você quer comparar muitos modelos no navegador e pagar conforme usa.",
    },
    venice: {
      free: "10 prompts de texto e 15 de imagem por dia nos modelos básicos.",
      paid: "Pro {{venicePro}}/mês",
      filter: "Filtro adulto pode ser desligado no Pro",
      privacy: "Histórico local por padrão; privacidade varia por rota",
      api: "API cobrada em créditos",
      media: "Imagens, vídeo, voz e música",
      open: "Hospedado, proprietário",
      models:
        "O Venice hospeda uma mistura de modelos de texto abertos e proprietários ao lado de ferramentas de imagem, vídeo e áudio. A página de privacidade separa quatro caminhos de inferência com proteções diferentes.",
      price:
        "O Pro custa {{venicePro}} por mês. Inclui prompts de texto ilimitados nos modelos incluídos. Alguns modelos de ponta e gerações de mídia ainda consomem créditos.",
      pro: "Histórico no navegador por padrão, backups criptografados no Pro e a opção de escolher modelos protegidos por hardware nas rotas compatíveis.",
      con: "O plano grátis tem limites diários. Algumas rotas de ponta enviam prompts a provedores externos, e desligar o filtro adulto exige Pro ou superior.",
      fit: "você quer mais controle sobre as configurações de conteúdo e uma interface hospedada com histórico local.",
    },
    nanoGpt: {
      free: "Um modelo web grátis.",
      paid: "Pague por uso ou Pro {{nanoPro}}/mês",
      filter: "Termos e limites dos modelos valem",
      privacy: "Histórico no navegador por padrão; sync opcional",
      api: "API com saldo pré-pago ou uso do plano elegível",
      media: "Imagens, vídeo e voz",
      open: "Hospedado, proprietário",
      models:
        "O NanoGPT oferece modelos mainstream e abertos no navegador e via API. Coloque saldo para usar modelos pagos sem cobrança recorrente, ou escolha um plano com uso incluído.",
      price:
        "O Pro custa {{nanoPro}} por mês, com até 60 milhões de tokens de entrada por semana nos modelos abertos incluídos e 100 imagens por dia em quatro modelos de imagem incluídos.",
      pro: "Pague por uso com um saldo único para web e API. O histórico no navegador é o padrão, e o cadastro pode usar um ID gerado.",
      con: "No Pro, a maioria dos modelos fechados, vídeo e voz ainda descontam do saldo. A cota incluída vale para modelos específicos.",
      fit: "seu uso varia ou você quer uma cota recorrente principalmente para modelos abertos.",
    },
    chatGpt: {
      free: "Plano ChatGPT Free separado.",
      paid: "Plus {{plus}}/mês",
      filter: "Políticas da OpenAI",
      privacy: "Histórico na conta com controles de treinamento",
      api: "API da OpenAI cobrada à parte",
      media: "Imagens e voz",
      open: "Hospedado, proprietário",
      models:
        "O ChatGPT Plus é a assinatura hospedada da OpenAI. Junta acesso aos modelos da OpenAI, conversas por voz, análise de arquivos, geração de imagens e deep research onde disponível.",
      price:
        "A OpenAI lista o Plus por {{plus}} por mês. Os limites podem mudar, e a cobrança da API é separada.",
      pro: "Voz, arquivos e pesquisa no mesmo app, com um preço mensal simples.",
      con: "Pode haver limites de uso, e é um chat de um só provedor. A assinatura Plus não cobre o uso geral da API da OpenAI.",
      fit: "você usa principalmente modelos da OpenAI e quer as ferramentas que vêm com o ChatGPT.",
    },
  },
  posts: {
    poe: {
      metaTitle: "8 alternativas ao Poe (2026): IA multimodelo e sem censura",
      description:
        "8 alternativas ao Poe para chat de IA mainstream e sem censura: {{appName}}, OpenRouter, NanoGPT, Venice, TypingMind e LibreChat. Preços atuais.",
      keywords:
        "alternativas ao Poe, alternativas ao Poe AI, pontos de computação do Poe, Poe vs TypingMind, OpenRouter Chat, {{appName}}",
      title: "8 alternativas ao Poe para cada orçamento",
      subtitle:
        "Fique num chat hospedado, compre uso quando precisar ou rode sua própria interface. Oito opções comparadas, incluindo o {{appName}}.",
      lead: "O Poe é prático quando você usa vários modelos com frequência. Se o custo de uma conversa longa te pegou de surpresa, veja como o próximo app cobraria essa mesma conversa. Uma cota diária, um saldo pré-pago e o medidor de uma API de provedor favorecem hábitos diferentes.",
      overview: "O que o Poe oferece e como cobra",
      tradeoff:
        "Os pontos fortes do Poe são o diretório público de bots, os pagamentos a criadores e os chats em grupo. O {{appName}} também mede o uso em créditos, então compare o custo de uma conversa longa nos modelos que você realmente usa.",
      switch: {
        firstLink: "Preços de renovação e cotas do Poe",
        secondLink: "Poe versus pagar por uso",
        first:
          "Numa discussão no r/PoeAI, assinantes relataram mudanças nos preços de renovação e nas cotas de pontos. Um participante disse que ia trocar para OpenRouter com TypingMind. Outro disse que um plano antigo ainda fazia sentido para o uso dele.",
        second:
          "Em outro tópico, um usuário preferiu o OpenRouter por mostrar o custo de cada modelo. Outro argumentou que a cota diária do Poe pode render mais se usada com constância. São experiências individuais; a base desta comparação são os preços oficiais abaixo.",
      },
      criteria: {
        cost: "Se você usa em picos, compare um serviço pré-pago com o que gasta numa assinatura num mês parado. Se conversa todo dia, veja quantas mensagens reais cabem nos pontos que recebe.",
        workflow:
          "Liste o que você usa além do chat comum. Bots da comunidade e chats em grupo são motivos para ficar no Poe. Se você mais compara respostas, procure respostas em paralelo ou troca de modelo dentro da conversa.",
      },
      faq: {
        best: {
          q: "Qual é a melhor alternativa ao Poe?",
          a: "Teste o {{appName}} para chat hospedado com opções mainstream e sem censura. OpenRouter Chat e NanoGPT servem para cobrança por uso. O TypingMind funciona se você quer usar suas próprias chaves, e o Open WebUI serve para rodar local.",
        },
        free: {
          q: "Existe alternativa grátis ao Poe?",
          a: "O {{appName}} dá {{guestCredits}} créditos grátis por mês a convidados. O OpenRouter tem um conjunto limitado de modelos grátis. LibreChat e Open WebUI não cobram pelo software em auto-hospedagem comum. Hardware, hospedagem e provedores pagos ainda podem custar dinheiro.",
        },
        billing: {
          q: "Quais alternativas ao Poe permitem pagar por uso?",
          a: "OpenRouter e NanoGPT deixam você colocar saldo e pagar pelo uso. TypingMind e LibreChat usam contas que você paga direto. A opção mais barata depende do modelo, do tamanho do contexto e da frequência.",
        },
        privacy: {
          q: "Qual alternativa mantém meus chats no meu aparelho?",
          a: "O Open WebUI pode rodar offline com um modelo local. O TypingMind guarda o histórico licenciado localmente por padrão. Venice, NanoGPT e o modo anônimo do {{appName}} podem manter o histórico no seu aparelho usando modelos hospedados, que ainda recebem o prompt.",
        },
        switching: {
          q: "Vale ficar no Poe se eu uso bots da comunidade?",
          a: "Muitas vezes, sim. Outros apps têm seus próprios agentes ou ferramentas, mas o diretório de bots, os chats em grupo e os pagamentos a criadores são exclusivos do Poe. Confira se o substituto cobre o fluxo de que você depende antes de mudar de plano.",
        },
      },
    },
    typingMind: {
      metaTitle: "8 alternativas ao TypingMind (2026): IA online e sem censura",
      description:
        "8 alternativas ao TypingMind com suas chaves de API ou um saldo hospedado para modelos sem censura e de ponta: {{appName}}, LibreChat, Open WebUI, Venice.",
      keywords:
        "alternativas ao TypingMind, TypingMind vs LibreChat, TypingMind vs Open WebUI, usar sua própria chave de API, {{appName}}",
      title: "8 alternativas ao TypingMind para o seu chat de IA",
      subtitle:
        "Mantenha suas chaves de provedor e rode sua própria interface, ou vá direto a um modelo hospedado. Oito opções comparadas, incluindo o {{appName}}.",
      lead: "O TypingMind faz sentido quando você quer uma interface caprichada para os provedores que já paga. Se você só quer uma janela de chat, some a licença, o uso dos modelos e um eventual upgrade de sync. A conta pode apontar para uma interface grátis ou para um chat hospedado que cuida dos modelos por você.",
      overview: "O que a licença do TypingMind compra",
      tradeoff:
        "O TypingMind dá cobrança direta dos provedores, e o Premium mostra várias respostas independentes ao mesmo tempo. O {{appName}} dá um catálogo hospedado único e cobra na tarifa em créditos do modelo escolhido. Escolha um cliente como o TypingMind se você já tem créditos de provedor para gastar direto.",
      switch: {
        firstLink: "Alternativas grátis e auto-hospedadas ao TypingMind",
        secondLink: "Custos além da licença do TypingMind",
        first:
          "No r/selfhosted, um usuário disse que o TypingMind custava mais do que queria pagar. Procurou uma interface auto-hospedada para o acesso à OpenAI, testou o Open WebUI e disse que serviu.",
        second:
          "No r/TypingMind, um possível comprador perguntou quanto pagaria além da licença vitalícia. As respostas falaram de uso da API e de armazenamento em nuvem opcional. Use a página de preços atual para termos e valores, já que a discussão reflete configurações individuais.",
      },
      criteria: {
        cost: "Compare o total de um ano, com licença, uso dos modelos, armazenamento e qualquer servidor necessário. Um plano hospedado é mais fácil de orçar, enquanto a cobrança por uso pode servir para trabalho ocasional.",
        workflow:
          "Se suas próprias chaves ou um modelo local são essenciais, coloque LibreChat e Open WebUI na lista. Se você precisa de contexto separado por modelo ou de pastas de projeto, teste esses fluxos antes de migrar.",
      },
      faq: {
        best: {
          q: "Qual é a melhor alternativa ao TypingMind?",
          a: "O LibreChat é uma ótima opção para auto-hospedar um cliente com vários provedores. Escolha o Open WebUI para modelos locais, o OpenRouter Chat para comparar modelos hospedados, ou o {{appName}} se quer chat hospedado com opções mainstream e sem censura, sem configurar chaves.",
        },
        free: {
          q: "Existe alternativa grátis ao TypingMind?",
          a: "LibreChat e Open WebUI são grátis para auto-hospedar sob suas licenças. O servidor e o uso de modelos pagos são à parte. O {{appName}} dá {{guestCredits}} créditos grátis por mês a convidados, sem conta.",
        },
        billing: {
          q: "A licença do TypingMind inclui o uso da API?",
          a: "Não. Você paga a licença uma vez e depois paga os provedores dos modelos nas tarifas deles. Com um modelo local, o custo de uso é seu hardware e a energia. O ChatGPT Plus é uma assinatura separada e não cobre o uso geral da API da OpenAI.",
        },
        privacy: {
          q: "Histórico local é o mesmo que inferência offline?",
          a: "Não. O TypingMind pode salvar o histórico no seu aparelho e mandar os prompts direto a um provedor online. O Open WebUI com um modelo totalmente local é a opção se você precisa que histórico e inferência fiquem no seu hardware.",
        },
        switching: {
          q: "Posso trocar o TypingMind pelo Poe ou pelo OpenRouter Chat?",
          a: "Pode. O Poe gerencia o acesso aos modelos com pontos de assinatura. O OpenRouter Chat cobra modelos pagos de um saldo e roda o mesmo prompt em vários modelos. Salve os chats importantes antes de migrar e confira os formatos de importação do destino.",
        },
      },
    },
  },
};
