import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Contrato de Tratamento de Dados: {{appName}}",
    category: "Jurídico",
    description:
      "Contrato de tratamento de dados (art. 28 do GDPR) para empresas que usam o {{appName}}: hospedagem na Alemanha, suboperadores, segurança e exclusão.",
    imageAlt: "Contrato de Tratamento de Dados",
    keywords:
      "contrato de tratamento de dados, DPA, AVV, art. 28 GDPR, operador, suboperadores, {{appName}} GDPR",
  },
  printAriaLabel: "Imprimir contrato de tratamento de dados",
  onThisPage: "Nesta página",
  printButton: "Imprimir",
  title: "Contrato de Tratamento de Dados",
  lastUpdated: "Versão 1.0, 30 de novembro de 2026",
  bindingVersionNotice:
    "Esta tradução serve apenas para informação. A versão em alemão deste documento é a juridicamente vinculante.",
  template: {
    title: "Modelo para clientes empresariais",
    body: "Este é o nosso contrato padrão nos termos do art. 28 do GDPR para clientes que usam o {{appName}} para fins profissionais e, com isso, tratam dados pessoais de outras pessoas, por exemplo de funcionários, clientes ou contatos. Ele se torna vinculante assim que as duas partes o assinarem.",
    howTo:
      "Para celebrá-lo, envie-nos a razão social, o endereço e a pessoa de contato da sua empresa. Você recebe uma via assinada por nós:",
  },
  sections: {
    parties: {
      title: "Partes",
      intro: "Este contrato é celebrado entre:",
      controllerLabel: "Controlador (Cliente)",
      controllerValue:
        "Razão social, endereço e pessoa de contato conforme indicados na via assinada.",
      processorLabel: "Operador (Fornecedor)",
      processorService: "Empresa que opera o {{appName}}",
    },
    subject: {
      title: "Objeto e Duração",
      matter:
        "O Fornecedor opera a plataforma de IA {{appName}} para o Cliente com base nos Termos de Uso (contrato principal). Ao fazê-lo, o Fornecedor trata dados pessoais em nome do Cliente. Este contrato define as obrigações de proteção de dados de ambas as partes para esse tratamento.",
      duration:
        "O contrato vigora enquanto o Cliente usar a plataforma com base no contrato principal. Ele termina com a exclusão da conta do Cliente. As obrigações de exclusão e de confidencialidade continuam em vigor após esse momento.",
    },
    scope: {
      title: "Natureza, Finalidade, Dados e Titulares",
      purposeTitle: "Natureza e finalidade do tratamento",
      purpose: {
        storage:
          "Armazenamento da conta, dos chats, das memórias e dos arquivos enviados e gerados pelo Cliente nos servidores do Fornecedor na Alemanha.",
        ai: "Encaminhamento do conteúdo de cada solicitação de IA ao fornecedor do modelo escolhido pelo Cliente e devolução da resposta.",
        media:
          "Geração, armazenamento e entrega de imagens, vídeos, músicas e falas, e transcrição de gravações de voz.",
        search:
          "Realização de buscas na web e carregamento de páginas quando a IA é solicitada a pesquisar algo.",
        email:
          "Envio dos e-mails de que a plataforma precisa, por exemplo códigos de cadastro e recibos.",
      },
      dataTitle: "Tipos de dados pessoais",
      data: {
        account:
          "Dados de conta dos usuários do Cliente: nome, endereço de e-mail, configurações.",
        content:
          "Conteúdo inserido pelo Cliente: mensagens, prompts, notas, memórias e quaisquer dados pessoais neles contidos.",
        files: "Arquivos enviados e imagens, vídeos e áudios gerados.",
        voice: "Gravações de voz enviadas para transcrição.",
        usage:
          "Dados de uso: consumo de créditos, registros de data e hora, logs técnicos e endereços IP.",
        billing: "Dados de faturamento: plano, pagamentos, faturas.",
      },
      specialCategories:
        "A plataforma não foi projetada para categorias especiais de dados pessoais (art. 9 do GDPR). Se o Cliente inserir esses dados, ele é responsável por ter uma base legal para isso e por escolher um fornecedor de modelo adequado.",
      subjectsTitle: "Categorias de titulares dos dados",
      subjects: {
        users:
          "Usuários da plataforma por parte do Cliente, por exemplo funcionários.",
        mentioned:
          "Pessoas cujos dados o Cliente insere na plataforma, por exemplo clientes, contatos ou candidatos.",
      },
    },
    instructions: {
      title: "Instruções",
      documented:
        "O Fornecedor trata os dados exclusivamente mediante instruções documentadas do Cliente. As instruções constam do contrato principal e deste contrato e são dadas pelo uso da plataforma pelo Cliente, por exemplo ao escolher um modelo, iniciar uma solicitação de IA, compartilhar uma pasta ou excluir dados. Outras instruções devem ser dadas em forma de texto (por exemplo, por e-mail).",
      unlawful:
        "Se o Fornecedor entender que uma instrução viola a legislação de proteção de dados, ele informa o Cliente sem demora injustificada e pode suspender sua execução até que o Cliente a confirme ou altere.",
      noOwnUse:
        "O Fornecedor não usa os dados do Cliente para fins próprios. Em especial, não treina nem faz ajuste fino (fine-tuning) de modelos de IA com eles e não os vende nem os licencia a terceiros. Um tratamento fora das instruções só ocorre quando o direito da União Europeia ou o direito alemão o exige; nesse caso, o Fornecedor informa o Cliente previamente, salvo se a lei proibir essa comunicação.",
    },
    confidentiality: {
      title: "Confidencialidade",
      content:
        "O Fornecedor garante que toda pessoa com acesso aos dados tenha se comprometido com a confidencialidade ou esteja sujeita a um dever legal de sigilo adequado. Essa obrigação continua após o término de suas atividades.",
    },
    security: {
      title: "Segurança do Tratamento",
      intro:
        "O Fornecedor adota as medidas técnicas e organizacionais exigidas pelo art. 32 do GDPR. As medidas existentes no momento da assinatura estão listadas no anexo ao final deste contrato.",
      changes:
        "O Fornecedor pode adaptar as medidas ao progresso técnico, desde que o nível de proteção não fique abaixo do descrito no anexo.",
    },
    subprocessors: {
      title: "Suboperadores",
      authorisation:
        "O Cliente concede autorização geral para os suboperadores listados na política de privacidade. A lista indica cada suboperador com finalidade, dados, país e um link para sua política de privacidade.",
      listLink: "Lista atual de suboperadores",
      changes:
        "O Fornecedor informa o Cliente sobre qualquer inclusão ou substituição pretendida de um suboperador, atualizando a lista e avisando o Cliente por e-mail com pelo menos 14 dias de antecedência. O Cliente pode se opor dentro desse prazo por um motivo relevante de proteção de dados. Se não houver solução, qualquer das partes pode rescindir a parte afetada do serviço.",
      obligations:
        "O Fornecedor só usa suboperadores que ofereçam garantias suficientes para a proteção dos dados e os vincula contratualmente a obrigações de proteção de dados. Muitos fornecedores de IA só oferecem seus termos padrão; quando não for possível um acordo individual, aplicam-se os termos publicados por eles e seus termos de tratamento de dados. A política de privacidade informa, para cada fornecedor, o que ele publica sobre o armazenamento de solicitações e o treinamento com elas.",
      choice:
        "Os fornecedores de modelos de IA só recebem dados quando o Cliente escolhe um de seus modelos. Ao escolher o modelo, o Cliente decide quais fornecedores recebem uma solicitação.",
    },
    transfers: {
      title: "Transferências para Países Terceiros",
      content:
        "A plataforma e seus dados são hospedados na Alemanha. Alguns fornecedores de IA, de busca e de pagamento têm sede fora da UE, principalmente nos EUA. Uma transferência para eles só ocorre quando o Cliente usa uma função que depende deles; no caso de modelos de IA, apenas quando o Cliente escolhe um modelo desse fornecedor. Quando o fornecedor as oferece, a transferência se baseia nas Cláusulas Contratuais Padrão da Comissão Europeia. Alguns fornecedores de IA não oferecem essa garantia; a política de privacidade os identifica, junto com o país de cada fornecedor, para que o Cliente possa evitar seus modelos.",
    },
    assistance: {
      title: "Apoio ao Cliente",
      rights:
        "O Fornecedor apoia o Cliente no atendimento a solicitações de titulares dos dados. A maior parte é autoatendimento: os usuários podem exportar seus dados e excluir a conta nas configurações. Para o restante, o Fornecedor ajuda mediante solicitação.",
      breach:
        "O Fornecedor notifica o Cliente sem demora injustificada após tomar conhecimento de uma violação de dados pessoais que afete os dados do Cliente e fornece as informações de que o Cliente precisa para cumprir suas próprias obrigações de notificação.",
      dpia: "Mediante solicitação, o Fornecedor apoia o Cliente em avaliações de impacto sobre a proteção de dados e em consultas a autoridades de controle, na medida em que envolvam o tratamento previsto neste contrato.",
    },
    deletion: {
      title: "Exclusão e Devolução dos Dados",
      export:
        "O Cliente pode exportar a qualquer momento, nas configurações, seus dados de conta, chats e memórias como arquivo JSON, junto com links de download dos arquivos enviados e gerados.",
      erase:
        "Quando a conta é excluída, o Fornecedor apaga imediatamente do sistema em operação os dados de conta, chats e memórias do Cliente. Os arquivos enviados e gerados são excluídos automaticamente em até uma hora. As cópias de backup são sobrescritas em rodízio e desaparecem em no máximo 35 dias.",
      retained:
        "Os dados que o Fornecedor é obrigado por lei a guardar, por exemplo faturas e registros de pagamento conforme o direito tributário e comercial alemão (8 anos), são mantidos pelo prazo legal sem vínculo com a conta e depois excluídos.",
    },
    audits: {
      title: "Comprovação e Auditorias",
      content:
        "O Fornecedor disponibiliza ao Cliente as informações necessárias para comprovar o cumprimento deste contrato. Atualmente, o Fornecedor não possui certificação própria, como a ISO 27001. O Cliente pode realizar uma auditoria, ou mandar realizá-la por um auditor obrigado ao sigilo, mediante aviso prévio razoável, em horário comercial normal e sem perturbar as operações. O Cliente arca com seus próprios custos.",
    },
    final: {
      title: "Responsabilidade e Disposições Finais",
      liability: "A responsabilidade é regida pelo art. 82 do GDPR.",
      precedence:
        "Se este contrato conflitar com o contrato principal em matéria de proteção de dados, prevalece este contrato. Alterações exigem a forma de texto (por exemplo, e-mail).",
      law: "Este contrato é regido pelo direito alemão. Se alguma disposição for inválida, o restante do contrato permanece em vigor.",
    },
    toms: {
      title: "Anexo: Medidas Técnicas e Organizacionais",
      intro: "Medidas em vigor em 30 de novembro de 2026:",
      items: {
        location:
          "Localização: todos os dados da plataforma são armazenados em servidores virtuais alugados da Hostinger, em data centers na Alemanha. O controle de acesso físico é feito pelo operador do data center.",
        serverAccess:
          "Acesso aos servidores: login de administrador apenas com chaves SSH, login por senha bloqueado exceto a partir de um endereço fixo, bloqueio automático após repetidas tentativas de login sem sucesso.",
        network:
          "Rede: um firewall no host libera apenas as portas web e SSH. Banco de dados, armazenamento de arquivos e cache não são acessíveis pela internet.",
        transport:
          "Criptografia em trânsito: todas as conexões com a plataforma usam HTTPS (TLS). As conexões entre nossos sistemas são criptografadas.",
        passwords: "As senhas são armazenadas apenas como hashes Argon2id.",
        appAccess:
          "Controle de acesso no app: permissões baseadas em funções; pastas privadas só são visíveis para o proprietário; funções de administrador são reservadas a quem opera a plataforma.",
        separation:
          "Separação: cada registro está vinculado à sua conta, e o acesso é verificado a cada solicitação.",
        minimisation:
          "Minimização de dados: os fornecedores de IA e de busca recebem o conteúdo da solicitação, mas não o endereço de e-mail nem o ID da conta do usuário.",
        availability:
          "Disponibilidade: o banco de dados e o armazenamento de arquivos são copiados continuamente, para que a plataforma continue funcionando se um componente falhar.",
        backups:
          "Backups: um backup diário é mantido em hardware na Alemanha controlado diretamente por quem opera a plataforma, com 7 versões diárias e 4 semanais.",
        certificates:
          "Certificações: o Fornecedor não possui certificação própria. As certificações do provedor de hospedagem estão listadas no site dele.",
      },
    },
    signatures: {
      title: "Assinaturas",
      intro: "Assinado por ambas as partes:",
      place: "Local, data: ____________________",
      name: "Nome: ____________________",
      signature: "Assinatura: ____________________",
    },
  },
};
