import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Um endpoint. Todas as superfícies. (next-vibe)",
    description:
      "Escreva um definition.ts por recurso. Ele vira formulário web, comando CLI, ferramenta MCP, tela nativa e cron job ao mesmo tempo. Sem duplicação, com tipos.",
    category: "Arquitetura",
    imageAlt:
      "Arquitetura de superfície unificada do next-vibe: um endpoint, todas as plataformas",
    keywords:
      "next-vibe, TypeScript, superfície unificada, MCP, CLI, definition.ts, open source, framework SaaS",
  },
  hero: {
    backToBlog: "Voltar ao blog",
    category: "Arquitetura",
    readTime: "5 min de leitura",
    title: "Um endpoint. Todas as superfícies.",
    subtitle:
      "Escreva uma definição por recurso. Formulário web, comando CLI, ferramenta MCP, tela nativa, cron job: tudo de uma vez. Sem duplicação.",
  },
  intro: {
    paragraph1:
      "Cada recurso precisava de um formulário web, um comando CLI, uma ferramenta MCP para agentes de IA e às vezes uma tela mobile. A mesma validação Zod, o mesmo i18n, o mesmo tratamento de erros: só com outra roupa. Então criei o next-vibe: um framework em que você escreve um definition.ts por recurso e ele vira tudo isso ao mesmo tempo.",
    paragraph2:
      "Ele também roda o {{appName}}: {{modelCount}} modelos de IA, com a censura controlada por quem usa. A mesma base de código roda como app web Next.js, servidor de dev TanStack/Vite, app mobile React Native, CLI, servidor MCP, sistema de cron e barramento de eventos WebSocket. Uma definição de endpoint. Sem duplicação.",
  },
  typeRules: {
    title: "Os tipos precisam bater. Sem exceções.",
    subtitle:
      "Isso não é preferência de estilo. São regras de arquitetura embutidas no framework.",
    intro:
      "A regra é rígida: os tipos precisam bater por completo. Se seus tipos estão errados, sua arquitetura está errada. Criamos o vibe check para garantir isso: Oxlint + ESLint + TypeScript em paralelo, com plugins próprios para regras do projeto.",
    any: {
      name: "sem any",
      description:
        "Troque por uma interface tipada de verdade. Se você recorre a any, sua arquitetura tem um buraco.",
    },
    unknown: {
      name: "sem unknown",
      description:
        "Mesma regra. unknown é só any com passos extras. Defina o tipo.",
    },
    object: {
      name: "sem object puro",
      description:
        "object puro não diz nada. Escreva o formato que você realmente espera.",
    },
    asX: {
      name: "sem as X",
      description:
        "Asserções de tipo são mentiras para o compilador. Corrija a arquitetura.",
    },
    throwStatements: {
      name: "sem throw",
      description:
        "Use ResponseType<T> com success(data) ou fail({message, errorType}). Erros são dados, não exceções.",
    },
    hardcodedStrings: {
      name: "sem strings fixas no JSX",
      description:
        "O checker pega strings literais sem tradução. Toda string precisa de uma chave de tradução.",
    },
  },
  vibeSense: {
    title: "O motor de grafos que surgiu por acaso",
    subtitle: "Um robô de trading que não sabe operar",
    description:
      "O Vibe Sense começou como robô de trading. Nunca executou uma ordem. Só observava preços e disparava sinais. Quando o abandonei, a arquitetura de pipeline sobreviveu: fontes de dados se conectam a indicadores, indicadores alimentam avaliadores, avaliadores emitem sinais, sinais disparam ações. Cada nó é um endpoint HTTP.",
    quote:
      "Cada nó do grafo é só um endpoint HTTP. Dá para fazer curl em qualquer etapa do pipeline, testar isoladamente ou chamar a partir de um agente de IA. O motor de grafos é um agendador, não uma DSL.",
    whyItMatters:
      "Como cada nó é um endpoint padrão, cada um pode ser testado pela CLI, acessado por agentes de IA via MCP e cacheado com a mesma infraestrutura de todo o resto. O motor de grafos não inventa uma linguagem própria. Ele agenda endpoints.",
  },
  cta: {
    title: "Leia o código. Rode você mesmo.",
    subtitle:
      "O next-vibe é open source. Clone, rode vibe dev e leve seu primeiro endpoint a todas as superfícies em uma tarde.",
    github: "Ver no GitHub",
    clone: "git clone https://github.com/techfreaque/next-vibe",
    framework: "Conhecer o next-vibe",
  },
};
