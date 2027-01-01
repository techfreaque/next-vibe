import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  cases: {
    wave: {
      subject: "{{count}} cadastros automáticos em {{day}}",
      summary:
        "Um script criou {{count}} contas em {{day}}. Nesse dia houve {{all}} cadastros, o normal é {{normal}}.",
      ifNothing:
        "Não acontece mais nada. As contas dividem uma única cota grátis, e comprar continua funcionando.",
    },
    limits: {
      subject:
        "Limites de créditos grátis atingidos {{count}} vezes em uma hora",
      summary:
        "Em uma hora, {{count}} tentativas de {{networks}} redes esbarraram nos nossos limites de créditos grátis. Os limites seguraram.",
      ifNothing: "Nada para. Todos ainda podem se cadastrar e comprar.",
    },
  },
  cause: {
    unopened:
      "Códigos de cadastro foram pedidos sem que nosso app tenha rodado em um navegador. Só um script faz isso.",
    pattern: "As contas foram criadas do mesmo jeito em pouco tempo: {{label}}",
    limits: "Mais frequente: {{limit}} ({{network}}).",
  },
  limit: {
    accounts: "contas demais em uma rede",
    signups: "cadastros demais em uma rede",
    hosting: "contas demais em uma empresa de hospedagem",
    visitors: "visitantes demais em um endereço",
    related: "visitantes ligados entre si dividem uma única cota",
  },
  steps: {
    shared: {
      title: "As contas dividem uma única cota grátis",
      effect:
        "Elas não conseguem multiplicar os créditos grátis. Os créditos comprados ficam em cada conta e ninguém está bloqueado.",
    },
    look: {
      title: "Confira se não há pessoas de verdade",
      effect:
        "Mostra a onda e quantas das contas são realmente usadas. Não muda nada.",
      link: "Abrir as ondas",
    },
    undo: {
      title: "Libere a onda se forem pessoas de verdade",
      effect:
        "Cada conta recebe de volta a própria cota grátis, e a regra deixa esta onda em paz para sempre.",
      link: "Abrir a liberação",
    },
    report: {
      title: "Veja as redes",
      effect: "Confira se há uma escola ou empresa entre elas. Não muda nada.",
      link: "Abrir o relatório",
    },
  },
  figures: {
    accounts: "Contas",
    credits: "Créditos grátis usados",
    cost: "Custo para nós",
    signups: "Cadastros nesse dia",
    signals: "Tentativas",
    networks: "Redes",
    wave: "Onda",
  },
  tables: {
    networks: "Redes",
    limit: "Limite",
    count: "Tentativas",
  },
  over: {
    subject: "Resolvido: {{subject}}",
    wave: "Nenhuma conta nova entrou. No fim, {{count}} contas usaram {{credits}} créditos grátis, que nos custaram {{cost}}.",
    limits: "As tentativas pararam. Não há mais nada a fazer.",
  },
};
