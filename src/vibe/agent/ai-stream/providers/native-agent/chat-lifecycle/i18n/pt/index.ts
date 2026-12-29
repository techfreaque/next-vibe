import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  steerUnknown:
    "O agente local pode ter recebido esta mensagem. Confira a conversa antes de enviar de novo.",
  steerUnavailable:
    "O agente local não pode receber a mensagem agora. Espere a resposta terminar.",
  steerConflict: "Este ID já pertence a outra mensagem.",
  cancelUnknown:
    "O agente local pode ter recebido o pedido para parar. Confira a conversa antes de tentar de novo.",
  cancelUnavailable:
    "Não foi possível contatar o agente local para interromper a resposta.",
  lost: "A conexão com o agente local caiu. A parte da resposta já gerada foi salva.",
};
