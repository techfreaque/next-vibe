import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  sms: {
    error: {
      invalid_phone_format:
        "Format nomor telepon tidak valid. Masukkan nomor telepon yang valid.",
      invalid_phone_format_reason:
        "Format nomor telepon tidak valid: {{reason}}",
      delivery_failed: "Gagal mengirim SMS ke {{phoneNumber}}: {{error}}",
      delivery_failed_http:
        "Gagal mengirim SMS ke {{phoneNumber}}: {{error}} (HTTP {{status}})",
      delivery_failed_code:
        "Gagal mengirim SMS ke {{phoneNumber}}: {{error}} (kode {{code}})",
      delivery_failed_status:
        "Gagal mengirim SMS ke {{phoneNumber}} (HTTP {{status}})",
      unexpected_error: "Kesalahan tak terduga saat mengirim SMS: {{error}}",
      all_failed: "Semua {{totalResults}} pesan SMS gagal dikirim",
      batch_delivery_failed: "{{errorCount}} pesan SMS gagal terkirim",
      partial_failure:
        "Sebagian pesan SMS gagal dikirim. Berhasil: {{successCount}}, Gagal: {{failureCount}}",
      rendering_failed: "Gagal merender templat SMS: {{error}}",
      send_failed: "Gagal mengirim SMS: {{error}}",
      batch_send_failed: "Pengiriman batch SMS gagal: {{error}}",
      missing_aws_access_key: "AWS Access Key belum diatur",
      missing_aws_secret_key: "AWS Secret Key belum diatur",
      missing_aws_region: "AWS Region belum diatur",
      missing_recipient: "Nomor telepon penerima belum diisi",
      empty_message: "Pesan SMS tidak boleh kosong",
      aws_sns_api_error: "Kesalahan AWS SNS API: {{error}}",
      aws_sns_api_error_http:
        "Kesalahan AWS SNS API: {{error}} (HTTP {{status}})",
      aws_sns_error: "Terjadi kesalahan AWS SNS",
      unknown_error: "Kesalahan tidak dikenal",
      unknown_provider_error: "Kesalahan {{provider}} tidak dikenal",
      error_code: "Kesalahan {{code}}",
      unknown_code: "tidak diketahui",
    },
  },
};
