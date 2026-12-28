import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Chaves de API",
  metaTitle: "Chaves de API: {{appName}}",
  description:
    "Uma chave, {{modelCount}} modelos de chat. Formatos OpenAI e Anthropic, cobrados dos seus créditos.",
  unauthenticated: {
    title: "Entre para gerenciar suas chaves de API",
    subtitle:
      "As chaves ficam na sua conta. Entre, escolha qualquer plano a partir de {{subPrice}} por mês e crie sua primeira chave em segundos.",
    point1:
      "{{modelCount}} modelos de chat em um único endpoint compatível com OpenAI",
    point2:
      "Funciona no Claude Code, Codex, OpenCode, Cline e qualquer SDK da OpenAI",
    point3: "Mesmo preço do chat. Sem conta de API separada.",
    logIn: "Entrar",
    signUp: "Criar conta",
    docs: "Leia antes a documentação da API",
  },
};
