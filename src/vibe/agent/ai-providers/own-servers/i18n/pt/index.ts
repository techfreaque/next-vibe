import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Servidores de IA próprios",
  description:
    "Servidores próprios ou alugados que usam o formato da OpenAI, como vLLM, Ollama ou LM Studio, com seus modelos.",
  id: "Servidor",
  add: "Conectar um servidor",
  edit: "Editar",
  back: "Voltar",
  empty:
    "Use modelos no seu próprio hardware ou no provedor que preferir. Você precisa do endereço e, se o servidor pedir, de uma chave.",
  models: "Modelos",
  noModels: "Nenhum modelo escolhido",
  tokens: "{{count}} tokens",
  usesTools: "Usa ferramentas",
  readsImages: "Lê imagens",
  test: {
    title: "Testar um servidor de IA",
    description:
      "Pergunta a um servidor quais modelos ele oferece. Nada é salvo.",
    submit: "Testar conexão",
    again: "Testar de novo",
    testing: "Perguntando ao servidor…",
    works: "A conexão funciona. Escolha os modelos que podem ser usados.",
    worksNoModels:
      "O servidor responde, mas não oferece nenhum modelo. Carregue um lá e teste de novo.",
  },
  save: {
    title: "Conectar um servidor de IA",
    description:
      "Salva um servidor e os modelos que serão usados dele. Antes, cada modelo novo recebe uma pergunta curta de teste.",
    editDescription: "Omita o que deve ficar como está.",
    submit: "Salvar",
    saving: "Fazendo uma pergunta de teste a cada modelo novo…",
    done: "Salvo. Os modelos já estão em todas as listas.",
    chosen: "{{count}} escolhidos",
  },
  fields: {
    name: "Nome",
    nameHint: "Como reconhecê-lo, por exemplo “Servidor do porão”.",
    baseUrl: "Endereço",
    baseUrlHint: "Costuma terminar em /v1, como http://192.0.2.10:8000/v1",
    apiKey: "Chave",
    apiKeyHint: "Deixe vazio se o servidor não pedir.",
    apiKeyKeep: "Deixe vazio para manter a chave salva.",
    models: "Modelos que serão usados, com o nome dado pelo servidor",
    modelName: "Nome exibido",
    context: "Conversa mais longa em tokens",
    usesTools: "Sabe usar ferramentas",
    readsImages: "Sabe ler imagens",
    details: "Nome, capacidades e custo",
    inputCost: "Custo por 1 milhão de tokens lidos, em USD",
    outputCost: "Custo por 1 milhão de tokens escritos, em USD",
    costHint: "Opcional. Sem custo, o uso conta como gratuito.",
  },
  remove: {
    title: "Desconectar um servidor de IA",
    description:
      "Remove o servidor, a chave e os modelos dele. Os chats mantêm as mensagens e o nome do modelo.",
    submit: "Desconectar",
    done: "Servidor desconectado.",
  },
  errors: {
    address: "Isto não é um endereço web. Ele começa com http:// ou https://.",
    unreachable:
      "{{address}} não responde. Confira o endereço e se o servidor está ligado. {{detail}}",
    rejected: "O servidor não aceita esta chave.",
    keyNeeded: "O servidor pede uma chave.",
    noList:
      "Há um servidor em {{address}}, mas ele não informa nenhum modelo. Confira se o endereço precisa terminar em /v1.",
    noAnswer:
      "{{model}} não respondeu à pergunta de teste. Nada foi salvo. {{detail}}",
    noServer: "Este servidor não está conectado.",
    full: "É possível conectar até {{count}} modelos. Remova um primeiro.",
    isDefault:
      "Chats novos começam com {{model}}. Escolha antes outro modelo padrão.",
    nameTaken: "Já existe um servidor chamado {{name}}.",
    failed: "Não foi possível carregar ou salvar os servidores. Tente de novo.",
    adminsOnly: "Só administradores podem gerenciar servidores.",
    unsaved: "Você tem alterações não salvas.",
    invalid: "Confira o que você digitou.",
  },
};
