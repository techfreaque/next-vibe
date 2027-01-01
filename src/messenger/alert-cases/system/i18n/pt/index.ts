import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  area: {
    client: "Navegador",
    server: "Servidor",
    named: "{{area}}: {{name}}",
  },
  cases: {
    errors: {
      subject: "{{count}} erros abertos, {{fresh}} novos desde ontem",
      summary:
        "Há {{count}} erros diferentes abertos, vistos {{hits}} vezes. {{fresh}} são novos nas últimas 24 horas, no dia anterior foram {{before}}.",
      cause: "O mais frequente responde por {{share}}: {{name}}.",
      ifNothing:
        "As pessoas continuam topando com esses erros, e os novos se perdem na lista.",
    },
    recovery: {
      subject:
        "{{count}} reparos automáticos em uma hora, média de {{average}} no dia anterior",
      summary:
        "Na hora a partir de {{time}}, {{count}} páginas ou pedidos precisaram de uma segunda tentativa. Todos receberam o resultado, só que mais tarde.",
      ifNothing:
        "Nada para. Se continuar assim, as pessoas vão notar páginas lentas.",
    },
    connections: {
      subject: "{{ours}} conexões ao vivo caíram do nosso lado em uma hora",
      summary:
        "A partir de {{time}}, as páginas abriram {{opened}} conexões ao vivo em uma hora. {{lost}} caíram ({{share}}) em {{pages}} páginas, {{ours}} delas do nosso lado. Essas páginas já se conectaram de novo e receberam o que faltava.",
      ifNothing:
        "Até a página se conectar de novo, essas pessoas esperam mais pelas respostas.",
    },
    connectionsOutside: {
      subject:
        "{{share}} das conexões ao vivo caíram em uma hora, nenhuma falha encontrada do nosso lado",
      ifNothing:
        "Até a linha delas firmar, essas pessoas esperam mais pelas respostas.",
    },
    scheduler: {
      subject: "As tarefas agendadas estão paradas desde {{time}}",
      summary:
        "O servidor principal não inicia nenhuma tarefa agendada há {{lasts}}. {{standby}}",
      ifNothing:
        "E-mails, lançamentos, lembretes e agentes esperam até o agendador voltar.",
    },
    covered: {
      subject:
        "O servidor principal não inicia tarefas desde {{time}}, o segundo cuida delas",
      ifNothing:
        "Enquanto o segundo servidor iniciar as tarefas, nada fica esperando. Se ele também parar, param e-mails, lançamentos, lembretes e agentes.",
    },
    missed: {
      subject: "Tarefas agendadas que não rodaram em {{day}}: {{count}}",
      summary:
        "Estas tarefas estavam previstas e nunca começaram, nem no servidor principal nem no segundo.",
      cause: "Nenhum dos servidores tem registro de início nesses horários.",
      ifNothing: "O trabalho dessas execuções falta até alguém recuperar.",
    },
    mail: {
      subject: "{{provider}} devolve nossos e-mails",
      summary:
        "{{provider}} recusa desde {{since}} nossos e-mails para {{count}} pessoas.",
      ifNothing:
        "Quem tem endereço lá não recebe nem o código de cadastro nem o recibo.",
    },
  },
  standby: {
    runs: "O segundo servidor assumiu às {{time}}, então as tarefas continuam rodando.",
    silent: "O segundo servidor também não iniciou nenhuma.",
  },
  cause: {
    restart:
      "O app reiniciou às {{restart}}. As páginas abertas ainda tinham a versão antiga.",
    noRestart:
      "O app roda desde {{restart}}, então não foi uma versão nova. A causa ainda não é conhecida.",
    connectionsOurs: "A mais comum do nosso lado: {{name}} ({{count}}).",
    connectionsOutside:
      "Nada indica que nossos servidores tenham fechado ou recusado alguma.",
    schedulerRestart:
      "O app reiniciou às {{restart}} e o agendador não voltou desde então.",
    schedulerHangs:
      "O app roda desde {{restart}}, então não foi um reinício. O agendador travou.",
    blocked:
      "Nosso endereço de envio está na lista de bloqueio de {{provider}}: {{code}}",
    refused: "{{provider}} recusou pelas próprias regras: {{code}}",
  },
  repairs: {
    chunkReload: "Páginas recarregadas para pegar a versão nova",
    fetchRequest: "Páginas da web obtidas pelo segundo método",
    fetchBrowser: "Páginas da web obtidas com um navegador completo",
    fetchStatusless: "Páginas da web entregues sem status",
    live: "Conexões ao vivo restabelecidas",
  },
  connections: {
    closed: "Nosso servidor fechou",
    refused: "Nosso servidor recusou a conexão",
    unanswered: "Nosso servidor não respondeu à página",
    together: "Vários visitantes cortados no mesmo segundo",
    release: "Passada para o outro servidor por causa de uma versão nova",
    visitor: "Aparelho em repouso, offline ou em outra rede",
    line: "Linha cortada entre o visitante e nós, nossos servidores não fecharam nada",
    unknown: "Causa desconhecida",
    visits: "Visitas nesta hora",
  },
  steps: {
    topError: {
      title: "Veja o erro mais frequente",
      effect:
        "Mostra a mensagem, o lugar no código e as pessoas. Não muda nada.",
      link: "Abrir o erro",
    },
    newest: {
      title: "Veja primeiro os erros novos",
      effect: "Um erro novo costuma vir da última versão. Não muda nada.",
      link: "Abrir a lista de erros",
    },
    close: {
      title: "Feche quando a correção estiver no ar",
      effect: "Tira o erro da lista. Se acontecer de novo, ele volta sozinho.",
      undo: "Rode o mesmo comando com --resolved=false.",
      link: "Fechar o erro",
      note: "A correção está no ar.",
    },
    pulse: {
      title: "Inicie à mão as tarefas pendentes",
      effect:
        "Inicia uma vez cada tarefa pendente. Se funcionar, só o temporizador travou e basta reiniciar o app.",
      link: "Abrir o agendador",
    },
    status: {
      title: "Veja o agendador",
      effect:
        "Mostra os últimos inícios e o que está esperando. Não muda nada.",
      link: "Abrir o estado do agendador",
    },
    runTask: {
      title: "Rode {{task}} agora",
      effect: "Roda a tarefa uma vez com as configurações normais.",
      link: "Abrir a tarefa",
    },
    bounces: {
      title: "Leia os e-mails devolvidos",
      effect:
        "Mostra o que {{provider}} respondeu e para quem escrevemos. Não muda nada.",
      link: "Abrir os e-mails devolvidos",
    },
    delist: {
      title: "Peça a {{provider}} para nos tirar da lista",
      effect:
        "Preencha o formulário com nosso endereço de envio e o texto de um e-mail devolvido.",
      link: "Abrir o formulário",
    },
  },
  figures: {
    open: "Erros abertos",
    fresh: "Novos em 24 horas",
    hits: "Vezes vistos",
    repaired: "Reparos em uma hora",
    lastStart: "Último início",
    missed: "Tarefas que não rodaram",
    affected: "Pessoas sem nosso e-mail",
  },
  tables: {
    errors: "Erros mais frequentes",
    hits: "Vezes",
    firstSeen: "Primeira vez",
    lastSeen: "Última vez",
    id: "ID",
    tasks: "Tarefas que não rodaram",
    due: "Previsto",
  },
  over: {
    subject: "Resolvido: {{subject}}",
    errors: "Restam só {{count}} erros abertos",
    summary: "Parou. Não há mais nada a fazer.",
  },
};
