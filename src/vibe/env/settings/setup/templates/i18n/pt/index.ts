import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  step: {
    title: "O que você quer pôr para funcionar?",
    body: "Escolha o que combina melhor, pode ser mais de um. No próximo passo dá para mudar tudo.",
    search: "Diga com suas palavras, por exemplo: uma padaria com duas lojas",
    noMatch: "Nada combina com isso. Aqui está tudo:",
    firstDayLabel: "No primeiro dia:",
    picked: "Liga: {{names}}",
    pickedNothing: "Não liga nada. Você escolhe no próximo passo.",
    needs: "{{name}} entra junto porque {{by}} precisa.",
    continueLabel: "Continuar",
    self: "Escolher os módulos por conta própria",
  },
  privateAi: {
    name: "IA privada",
    sentence: "Sua equipe ganha um chat de IA próprio, no seu servidor.",
    firstDay: "Faça perguntas sobre seus próprios arquivos.",
    words: "chat, chatgpt, assistente, equipe, arquivos, privada, ia",
  },
  freelancer: {
    name: "Autônomo",
    sentence: "Você trabalha para clientes e cuida da papelada.",
    firstDay: "Escreva sua primeira fatura.",
    words:
      "autônomo, freelancer, fatura, faturas, clientes, designer, fotógrafo, redator, coach, tradutor, mei",
  },
  shop: {
    name: "Loja ou café",
    sentence: "Você vende no balcão.",
    firstDay: "Adicione um produto, abra o caixa e venda.",
    words:
      "loja, padaria, café, cafeteria, restaurante, bar, quiosque, caixa, balcão, estoque, cabeleireiro",
  },
  wholeCompany: {
    name: "Empresa inteira",
    sentence:
      "Vendas, compras, estoque, projetos, pessoal e contabilidade em um só lugar.",
    firstDay: "Escreva uma fatura e encontre-a na contabilidade.",
    words:
      "empresa, negócio, erp, tudo, contabilidade, pessoal, funcionários, estoque",
  },
  developer: {
    name: "Desenvolvedor",
    sentence: "Você cria seu próprio app. Só a IA está ligada.",
    firstDay: "Peça uma ferramenta: ela vira página, comando e API.",
    words:
      "desenvolvedor, código, programar, app, api, software, criar, framework",
  },
  empty: {
    name: "Vazio",
    sentence: "Você sabe o que quer. Tudo está desligado.",
    firstDay: "Ligue o primeiro módulo.",
    words: "vazio, nada, próprio, mínimo, zero",
  },
};
