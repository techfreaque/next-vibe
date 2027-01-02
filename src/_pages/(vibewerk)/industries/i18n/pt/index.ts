import type { translations as enTranslations } from "../en";

/** Four fields: why they come, and one day there. */
export const translations: typeof enTranslations = {
  apps: "Apps que combinam com isso",
  open: "Experimente você mesmo",
  know: "Bom saber",
  duties: "Seu contador e seus dados",
  enquiry:
    "Queremos ver o que o {{name}} pode fazer por nós. Nossa área: {{field}}.",
  /** Takes the place of a fact below where a country has its own rules. */
  country: {
    DE: {
      trade: {
        first: {
          title: "Faz subempreitada para outras construtoras?",
          text: "Se quem recolhe o IVA é o seu cliente (§ 13b), marque isso na fatura. O programa acrescenta o texto que a lei exige. Os adiantamentos são descontados na fatura final.",
        },
        second: {
          title: "A fatura eletrônica está virando obrigação",
          text: "Desde 1º de janeiro de 2027, empresas alemãs que faturaram mais de € 800.000 no ano anterior precisam enviar fatura eletrônica aos clientes que são empresas. As demais, a partir de 2028. O {{name}} cria ZUGFeRD e XRechnung.",
        },
        missing: {
          title: "O que ainda não faz",
          text: "Importa catálogos DATANORM 4 e 5, mas não arquivos GAEB. Também ainda não faz medição de obra. Se precisar de uma dessas coisas, diga na sua mensagem.",
        },
      },
      townHall: {
        first: {
          title: "Faturas eletrônicas dos fornecedores",
          text: "Importe arquivos XRechnung ou pegue direto de um e-mail. O valor já vem preenchido.",
        },
      },
      office: {
        missing: {
          title: "O que ainda não faz",
          text: "Não calcula os honorários legais de advogados ou arquitetos alemães (RVG, HOAI) nem se conecta à caixa postal dos advogados, a beA.",
        },
      },
    },
    AT: {
      trade: {
        second: {
          title: "Faturas que o programa do cliente lê",
          text: "Cada fatura em PDF leva os próprios dados, então o programa do cliente lê e ninguém precisa digitar. Na Áustria, a fatura eletrônica só é obrigatória para quem trabalha para o governo federal.",
        },
      },
    },
    SK: {
      trade: {
        second: {
          title: "A fatura eletrônica vai ser obrigatória",
          text: "Contribuintes de IVA na Eslováquia precisam trocar faturas eletrônicas a partir de {{from}}. O {{name}} cria o arquivo. Para entregar, ainda é preciso um serviço certificado.",
        },
      },
    },
  },
  items: {
    trade: {
      name: "Serviços e obras",
      /** Leads from the example on the start page to this page. */
      more: "Mais para prestadores de serviço",
      pageTitle: "{{name}} para instaladores e prestadores de serviço",
      hook: "O papelzinho ficou na van.",
      text: "Orçamento, pedido, horas, material, fatura: um serviço num lugar só, do escritório até a obra.",
      things: {
        first: {
          title: "Primeiro o orçamento",
          text: "A Autocenter Ipezal recebe por e-mail e aprova ali mesmo. O orçamento vira pedido e ninguém digita de novo.",
        },
        second: {
          title: "Depois as horas",
          text: "O Mateus e o Rafa anotam no celular, lá na Autocenter Ipezal. Hora que ainda não foi cobrada fica na lista até entrar numa fatura.",
        },
        third: {
          title: "E por fim a fatura",
          text: "O pedido ou as horas viram a fatura da Autocenter Ipezal. Quando o dinheiro cai, você concilia aqui.",
        },
      },
      know: {
        first: {
          title: "Faz subempreitada para outras construtoras?",
          text: "Se quem recolhe o imposto é o seu cliente (autoliquidação), marque isso na fatura. O programa acrescenta o texto que a lei exige. Os adiantamentos são descontados na fatura final.",
        },
        second: {
          title: "Faturas que o programa do cliente lê",
          text: "Cada fatura em PDF leva os próprios dados, então o programa do cliente lê e ninguém precisa digitar. Se a fatura eletrônica é obrigatória, depende do seu país.",
        },
        missing: {
          title: "O que ainda não faz",
          text: "Não importa arquivos de licitação. Também ainda não faz medição de obra. Se precisar de uma dessas coisas, diga na sua mensagem.",
        },
      },
    },
    townHall: {
      name: "Prefeitura",
      /** Leads from the example on the start page to this page. */
      more: "Mais para prefeituras",
      pageTitle: "{{name}} para prefeituras",
      hook: "Afinal, quem está com a chave?",
      text: "Decisões, contratos, chaves: em toda prefeitura, só uma pessoa sabe. E essa pessoa está de férias.",
      things: {
        first: {
          title: "A Câmara aprova um poste novo",
          text: "O parquinho está escuro demais. A decisão vira tarefa com nome e data. Na próxima sessão, você já diz se a luz está instalada.",
        },
        second: {
          title: "A Susana Coelho quer férias",
          text: "Ela pede, você aprova, pronto. O poste vence antes de ela sair, e a mesma lista mostra quem mais está fora.",
        },
        third: {
          title: "A luz está no lugar, e chegou a conta",
          text: "A Lume & Linha recebe quando você aprovar o pagamento. Até lá, a conta espera aqui, com valor e vencimento.",
        },
      },
      know: {
        first: {
          title: "Faturas eletrônicas dos fornecedores",
          text: "Importe o arquivo ou pegue direto de um e-mail. O valor já vem preenchido.",
        },
        second: {
          title: "Onde ficam os dados",
          text: "Num sistema só seu, com a gente na Alemanha, ou no seu servidor, no seu prédio. Assinamos o contrato de tratamento de dados antes de receber qualquer coisa.",
        },
        missing: {
          title: "O que ainda não faz",
          text: "Não se conecta aos sistemas de orçamento e tesouraria do município e não tem módulo de licitações.",
        },
      },
    },
    office: {
      name: "Escritório",
      /** Leads from the example on the start page to this page. */
      more: "Mais para escritórios",
      pageTitle: "{{name}} para escritórios",
      hook: "Está no contrato. Mas em qual?",
      text: "Para projetistas, agências, advogados e todo mundo com mais pasta do que prateleira.",
      things: {
        first: {
          title: "Está no contrato. Bem aqui.",
          text: "Telefone, copiadora, banco de dados: uma lista com a outra parte, o custo e o prazo. Sem pasta e sem precisar perguntar a ninguém.",
        },
        second: {
          title: "Quando dá para sair?",
          text: "Você pergunta quando pode cancelar o telefone. A IA olha a lista e mostra onde achou a resposta.",
        },
        third: {
          title: "O prazo vem atrás de você",
          text: "Chega um aviso antes de o contrato do telefone renovar. Mesmo que ninguém lembre.",
        },
      },
      know: {
        first: {
          title: "O que a IA chega a ver",
          text: "O fornecedor do modelo vê sua pergunta e o que a IA consulta para responder. Você decide quais modelos podem ser usados. Todo o resto funciona sem IA.",
        },
        second: {
          title: "Cobrança por hora",
          text: "Defina o valor da hora por projeto, ou de horas avulsas, se quiser. As horas não cobradas viram um rascunho de fatura.",
        },
        missing: {
          title: "O que ainda não faz",
          text: "Não calcula honorários tabelados de advogados ou arquitetos nem se conecta a sistemas dos tribunais.",
        },
      },
    },
    security: {
      name: "Segurança digital",
      /** Leads from the example on the start page to this page. */
      more: "Mais para segurança digital",
      pageTitle: "{{name}} para segurança digital",
      hook: "O relatório de auditoria está na gaveta.",
      text: "Aqui, cada achado vira uma tarefa com nome e prazo. Nada fica esperando a próxima auditoria.",
      things: {
        first: {
          title: "Cada achado ganha um responsável",
          text: "O relatório diz: contas antigas de administrador. O Emerson Caetano precisa bloquear. A data está ali, e todo mundo vê em que pé está.",
        },
        second: {
          title: "Às sete, a IA confere",
          text: "Toda manhã ela passa pelo que está em aberto. Se as contas continuam ativas, entram na lista.",
        },
        third: {
          title: "E aí lembra o Emerson",
          text: "O e-mail já está escrito, esperando seu OK. Você decide o que a IA precisa perguntar antes. Experimente.",
        },
      },
      know: {
        first: {
          title: "Dentro da sua empresa, se preferir",
          text: "Roda no seu servidor ou num que mantemos só para você. O código-fonte é aberto: sua equipe pode ler antes de usar.",
        },
        second: {
          title: "Alguém sai da equipe",
          text: "Remova o login e acaba junto o acesso a todos os dados.",
        },
        missing: {
          title: "O que ainda não faz",
          text: "Não importa sozinho os resultados de scanners. Diga qual você usa e a gente cria a importação.",
        },
      },
    },
  },
  own: {
    trade: {
      title: "Um dia na obra.",
      text: "Na sexta já está definido quem vai para onde. No fim do dia, está anotado quanto tempo levou.",
      office: "No escritório",
      plan: {
        when: "Na sexta",
        title: "A semana está pronta.",
        text: "Alguém em dois lugares ao mesmo tempo ou de férias? Aparece em vermelho, antes que alguém espere à toa.",
      },
      start: {
        title: "{{name}} sabe para onde ir.",
        text: "A semana dele está no celular. Hoje: {{customer}}, até {{until}}.",
      },
      end: {
        title: "Fim do expediente.",
        text: "Início, fim, pausa. Quem faz a conta é o programa: {{hours}} horas.",
      },
      pause: {
        title: "E a pausa?",
        text: "Com mais de {{hours}} horas de trabalho, a lei pede {{minutes}} minutos de pausa. Se faltar, o programa avisa.",
      },
      open: {
        title: "Nenhuma hora se perde.",
        text: "O que ainda não entrou numa fatura continua na lista.",
      },
    },
    office: {
      title: "Todo contrato tem\num último dia.",
      text: "Quem perde esse dia continua pagando. O programa calcula a data e avisa antes.",
      by: "Cancelar até {{date}}",
    },
    security: {
      title: "Quem fez o quê,\ne quando?",
      text: "Na próxima auditoria, alguém vai perguntar. Cada passo fica registrado com nome, dia e hora. Os da IA também.",
      progress:
        "Três das cinco contas estão bloqueadas. A contabilidade ainda precisa das outras duas até o fim da semana.",
      check:
        "Duas contas continuam abertas. O lembrete está escrito e espera um sim.",
    },
    townHall: {
      title: "Da votação\nao poste de luz.",
      text: "O parquinho está no escuro. A câmara vota. E depois?",
      order: {
        title: "O poste está encomendado",
        text: "Preço, quantidade e data de entrega estão no pedido. Quem quer saber quando chega, é só olhar.",
      },
      after: "E na próxima sessão, basta dizer: está aceso.",
    },
  },
};
