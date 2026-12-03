import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  sms: {
    error: {
      invalid_phone_format:
        "Formato de telefone inválido. Informe um número de telefone válido.",
      invalid_phone_format_reason: "Formato de telefone inválido: {{reason}}",
      delivery_failed: "Falha ao entregar SMS para {{phoneNumber}}: {{error}}",
      delivery_failed_http:
        "Falha ao entregar SMS para {{phoneNumber}}: {{error}} (HTTP {{status}})",
      delivery_failed_code:
        "Falha ao entregar SMS para {{phoneNumber}}: {{error}} (código {{code}})",
      delivery_failed_status:
        "Falha ao entregar SMS para {{phoneNumber}} (HTTP {{status}})",
      unexpected_error: "Erro inesperado ao enviar SMS: {{error}}",
      all_failed: "Falha ao enviar todas as {{totalResults}} mensagens SMS",
      batch_delivery_failed: "Falha ao entregar {{errorCount}} mensagens SMS",
      partial_failure:
        "Algumas mensagens SMS não foram enviadas. Enviadas: {{successCount}}, Com falha: {{failureCount}}",
      rendering_failed: "Falha ao renderizar o modelo de SMS: {{error}}",
      send_failed: "Falha ao enviar SMS: {{error}}",
      batch_send_failed: "Falha no envio em lote de SMS: {{error}}",
      missing_aws_access_key: "AWS Access Key ausente",
      missing_aws_secret_key: "AWS Secret Key ausente",
      missing_aws_region: "AWS Region ausente",
      missing_recipient: "Número de telefone do destinatário ausente",
      empty_message: "A mensagem SMS não pode ficar vazia",
      aws_sns_api_error: "Erro da AWS SNS API: {{error}}",
      aws_sns_api_error_http:
        "Erro da AWS SNS API: {{error}} (HTTP {{status}})",
      aws_sns_error: "Ocorreu um erro no AWS SNS",
      unknown_error: "Erro desconhecido",
      unknown_provider_error: "Erro desconhecido de {{provider}}",
      error_code: "Erro {{code}}",
      unknown_code: "desconhecido",
    },
  },
};
