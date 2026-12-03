import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  emailJourneys: {
    components: {
      defaults: {
        signatureName: "Alguém que também usa o unbottled.ai",
        previewLeadId: "preview-lead-id",
        previewEmail: "preview@example.com",
        previewBusinessName: "Acme Corp",
        previewContactName: "Usuário de teste",
        previewPhone: "+1234567890",
        previewCampaignId: "preview-campaign-id",
      },
      footer: {
        unsubscribeText: "Você se cadastrou para receber estes e-mails.",
        unsubscribeLink: "Cancelar inscrição",
      },
      journeyInfo: {
        uncensoredConvert: {
          name: "Conversão sem censura",
          description:
            "Uma pessoa entusiasmada conta como descobriu o unbottled.ai.",
          longDescription:
            "Relato de uma descoberta real, com aviso claro sobre o link de afiliado.",
          characteristics: {
            tone: "Tom informal, de conversa entre cúmplices",
            story: "Relato pessoal verdadeiro",
            transparency: "Vínculo de afiliado declarado",
            angle: "Ponto de vista contra a censura",
            energy: "Entusiasmo de quem usa",
          },
        },
        sideHustle: {
          name: "Renda extra",
          description:
            "Afiliado que declara o vínculo e mostra como usa a ferramenta na prática",
          longDescription:
            "Afiliado que declara o vínculo e conta toda semana como usou a ferramenta de verdade",
          characteristics: {
            disclosure: "Aviso de afiliado logo de cara",
            updates: "Exemplos de uso toda semana",
            income: "Relato sobre renda passiva",
            proof: "Provas na prática",
            energy:
              "Tom de quem trabalha por uma renda extra e fala abertamente sobre isso",
          },
        },
        quietRecommendation: {
          name: "Recomendação discreta",
          description:
            "Uma pessoa recomenda, sem alarde, uma ferramenta que testou no trabalho.",
          longDescription:
            "Uma pessoa recomenda, sem alarde, uma ferramenta que testou por semanas no trabalho.",
          characteristics: {
            signal: "Texto curto que vai direto ao ponto",
            specifics: "Detalhes concretos",
            testing: "Relato de 3 semanas de testes",
            comparison: "Comparação sincera com o ChatGPT",
            affiliate: "Menção breve ao link de afiliado",
          },
        },
        signupNurture: {
          name: "Boas-vindas após o cadastro",
          description: "Série de e-mails para quem acabou de criar conta",
          longDescription:
            "E-mails de boas-vindas que ajudam a dar os primeiros passos na plataforma",
        },
        retention: {
          name: "Retenção",
          description: "E-mails para retomar o contato com assinantes",
          longDescription:
            "Mostra aos assinantes ativos o que já podem fazer e quais recursos ainda podem experimentar.",
        },
        winback: {
          name: "Reconquista",
          description:
            "Convide de volta quem deixou de usar a plataforma ou cancelou a assinatura.",
          longDescription:
            "Campanha para trazer de volta quem parou de usar a plataforma ou cancelou a assinatura",
        },
        newsletterMay2026: {
          name: "Newsletter de maio de 2026",
          description:
            "Edição especial sobre Cortex, Dreamer, Autopilot e geração de mídia",
          longDescription:
            "Edição de maio de 2026 para quem tem conta, com os novos recursos em destaque e uma explicação franca sobre os bugs.",
        },
        newsletterNov2026: {
          name: "Newsletter de novembro de 2026",
          description:
            "Edição especial para trazer usuários de volta. Uma IA do seu lado, filtros que você controla e um modelo padrão mais barato.",
          longDescription:
            "Edição de novembro de 2026 para converter quem aceitou receber a newsletter. O foco é ter uma IA do seu lado e um modelo padrão mais barato.",
        },
      },
    },
  },
};
