import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Hermes e Thea: threads remotas de mão dupla ({{appName}})",
    description:
      "Sua IA local e sua IA na nuvem agora rodam threads uma para a outra. Falta a chave de API onde o turno roda? Quem chamou assume o loop e termina.",
    category: "Hermes & Thea",
    imageAlt: "Hermes e Thea: duas instâncias next-vibe conectadas",
    keywords:
      "Hermes, Thea, next-vibe, threads remotas, IA auto-hospedada, websocket reverso, fallback de chave de API, {{appName}}",
  },
  hero: {
    backToBlog: "Voltar ao blog",
    category: "Hermes & Thea",
    readTime: "6 min de leitura",
    title: "Duas IAs. Uma conversa. Nos dois sentidos.",
    subtitle:
      "O Hermes roda na sua máquina. A Thea roda num servidor. Agora qualquer um dos dois pode passar uma thread para o outro, e uma chave de API ausente não derruba mais o turno.",
  },
  intro: {
    p1: "O next-vibe roda em qualquer lugar: no seu notebook, numa VPS, nos dois ao mesmo tempo. Conecte duas instâncias e elas viram um só sistema. As nossas se chamam Hermes e Thea.",
    p2: "Esta versão fecha o ciclo: threads remotas agora rodam nos dois sentidos, e a instância sem chave do provedor não bloqueia mais nada.",
  },
  who: {
    title: "Conheça a dupla",
    intro: "Mesmo código. Funções diferentes.",
    hermes: {
      label: "Local",
      title: "Hermes",
      body: "Roda no seu próprio computador. Fica perto dos seus arquivos, do seu terminal e dos seus agentes de código. Seu uso do dia a dia.",
    },
    thea: {
      label: "Nuvem",
      title: "Thea",
      body: "Roda num servidor. Sempre online, acessível de qualquer lugar. Monitora a plataforma e delega trabalho.",
    },
    note: "Cada instância é dona dos próprios dados e tarefas. A conexão repassa eventos entre elas: nada mais, nada menos.",
  },
  twoWay: {
    title: "Threads agora cruzam nos dois sentidos",
    intro:
      "Threads em pastas remotas e privadas rodam na outra instância: da Thea para o Hermes e do Hermes para a Thea.",
    p1: "Coloque uma thread numa pasta remota e a instância do outro lado roda o turno completo da IA: modelo, prompt de sistema, ferramentas. Você continua escrevendo onde está. A conversa é espelhada de volta para você.",
    stepsTitle: "Um turno, do início ao fim",
    step1Title: "Você escreve",
    step1Body: "Uma mensagem numa thread remota no Hermes.",
    step2Title: "A conexão repassa",
    step2Body:
      "Por um WebSocket persistente, ou por uma chamada HTTP direta quando o outro lado é acessível publicamente.",
    step3Title: "A Thea roda o loop",
    step3Body: "Com o modelo dela, o prompt dela, as ferramentas dela.",
    step4Title: "Ferramentas rodam onde vivem",
    step4Body:
      "Uma ferramenta que só existe no Hermes é chamada de volta no Hermes. O resultado volta para o loop da Thea.",
    step5Title: "O turno aparece nos dois lados",
    step5Body:
      "A conversa finalizada é sincronizada de volta com o seu espelho.",
  },
  keyless: {
    title: "Sem chave de API? O turno termina mesmo assim.",
    intro:
      "A instância que roda um turno precisa da chave de API do provedor do modelo. Nem toda instância tem uma.",
    p1: "Antes de assumir um turno, a instância verifica se tem a chave do provedor no próprio nó. Não tem? Ela falha na hora com um marcador claro. Não trava e não deixa a thread pela metade.",
    p2: "O lado que chamou reconhece o marcador, desfaz o controle do repasse e roda o loop sozinho. O prompt e as ferramentas do remoto continuam valendo; as chamadas de ferramenta fazem ida e volta pela conexão.",
    calloutTitle: "O modo provedor de inferência não precisa de chave nenhuma.",
    calloutBody:
      "Use a instância conectada como seu provedor de modelos e o seu lado nunca toca numa chave de provedor. A conexão é o canal do modelo.",
    scenarioTitle: "Quem roda o loop?",
    scenario1Label: "O remoto tem a chave",
    scenario1Body: "O remoto roda o turno. As ferramentas fazem ida e volta.",
    scenario2Label: "O remoto não tem a chave",
    scenario2Body:
      "O remoto falha na hora. Quem chamou roda o turno com o prompt e as ferramentas do remoto.",
    scenario3Label: "Modo provedor de inferência",
    scenario3Body:
      "A instância provedora roda o modelo. Quem chama não precisa de chave.",
  },
  underTheHood: {
    title: "Por baixo do capô",
    intro: "Para quem lê o diff.",
    transport:
      "O transporte é negociado na hora da conexão, nunca configurado à mão. O destino faz um ping no iniciador com um health check autenticado (5 segundos no máximo). Acessível: HTTP direto. Atrás de NAT: o lado oculto abre um único WebSocket de saída e todo repasse é multiplexado nele.",
    reconnect:
      "O conector reconecta com backoff exponencial de 1 a 30 segundos e relê a conexão a cada tentativa. Esta versão reforça esse caminho.",
    fixesTitle: "Também nesta versão",
    fix1: "Aviso de lead obsoleto: um frame endereçado a um lead que esta instância não conhece mais é descartado com um aviso em vez de em silêncio; reautenticar a conexão resolve.",
    fix2: "Timestamps do banco em UTC, tanto no Postgres com pool quanto no PGlite, para que linhas com data padrão fiquem na ordem certa entre instâncias.",
    fix3: "O gravador de stream define o id da thread, então os pares não descartam mais eventos com id de thread vazio.",
    fix4: "Turnos de retomada sincronizam com o par, então resultados de ferramentas preenchidos no lugar chegam ao espelho.",
    codeCaption: "O marcador que um receptor sem chave devolve:",
  },
  tryIt: {
    title: "Experimente",
    p1: "Hospede uma instância por conta própria e adicione a conexão em Admin → Remote Connections. Só admins podem criar uma; o outro lado recebe a entrada automaticamente.",
  },
  cta: {
    title: "Rode o seu próprio Hermes.",
    subtitle:
      "Hospede o next-vibe na sua máquina, conecte a um servidor e deixe os dois dividirem o trabalho.",
    selfHost: "Guia de auto-hospedagem",
    github: "Ler o código",
  },
};
