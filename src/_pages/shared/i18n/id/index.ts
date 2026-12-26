import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  error: {
    title: "Error",
    message: "Terjadi error. Silakan coba lagi.",
    general: {
      unknown_validation_error: "Terjadi error validasi yang tidak dikenal.",
    },
  },
  errorTypes: {
    auth_error: "Error autentikasi",
    bad_request: "Permintaan tidak valid",
    database_error: "Error database",
    email_error: "Error email",
    external_service_error: "Error layanan eksternal",
    content_refused: "Filter konten penyedia",
    forbidden: "Akses ditolak",
    http_error: "Error HTTP",
    internal_error: "Error internal",
    invalid_credentials_error: "Kredensial tidak valid",
    invalid_data_error: "Data tidak valid",
    invalid_format_error: "Format tidak valid",
    invalid_input_error: "Input tidak valid",
    invalid_method_error: "Metode tidak valid",
    invalid_parameter_error: "Parameter tidak valid",
    invalid_path_error: "Path tidak valid",
    invalid_payload_error: "Payload tidak valid",
    invalid_query_error: "Query tidak valid",
    invalid_request_error: "Permintaan tidak valid",
    invalid_response_error: "Respons tidak valid",
    invalid_status_error: "Status tidak valid",
    invalid_token_error: "Token tidak valid",
    invalid_url_error: "URL tidak valid",
    no_response_data: "Tidak ada data respons",
    not_found: "Tidak ditemukan",
    partial_failure: "Gagal sebagian",
    payment_failed: "Pembayaran gagal",
    payment_required: "Perlu pembayaran",
    permission_denied: "Izin ditolak",
    permission_error: "Error izin",
    sms_error: "Error SMS",
    token_expired_error: "Token kedaluwarsa",
    email_confirmation_required: "Kode konfirmasi email",
    two_factor_required: "Perlu autentikasi dua faktor",
    unauthorized: "Tidak diizinkan",
    unknown_error: "Error tidak dikenal",
    validation_error: "Error validasi",
  },
  stats: {
    chartType: {
      area: "Area",
      bar: "Batang",
      donut: "Donat",
      line: "Garis",
      pie: "Pai",
    },
    dateRange: {
      custom: "Kustom",
      last30Days: "30 hari terakhir",
      last7Days: "7 hari terakhir",
      last90Days: "90 hari terakhir",
      lastMonth: "Bulan lalu",
      lastQuarter: "Kuartal lalu",
      lastWeek: "Minggu lalu",
      lastYear: "Tahun lalu",
      thisMonth: "Bulan ini",
      thisQuarter: "Kuartal ini",
      thisWeek: "Minggu ini",
      thisYear: "Tahun ini",
      today: "Hari ini",
      yesterday: "Kemarin",
    },
    timePeriod: {
      day: "Hari",
      month: "Bulan",
      quarter: "Kuartal",
      week: "Minggu",
      year: "Tahun",
    },
  },
  errors: {
    invalid_request_data: "Data permintaan tidak valid",
    serverError: {
      description: "Terjadi error server. Silakan coba lagi.",
    },
    validationFailed: {
      description: "Validasi gagal. Periksa kembali input Anda.",
    },
  },
  cli: {
    vibe: {
      errors: {
        routeNotFound: "Route tidak ditemukan untuk tool: {{toolName}}",
        routeUnavailableOnServer:
          "{{toolName}} hanya berjalan di vibe CLI. Server ini tidak menyediakannya.",
        executionFailed: "Eksekusi gagal",
        unknownError: "Terjadi error yang tidak dikenal",
        unknownErrorDetail: "Terjadi error yang tidak dikenal: {{error}}",
      },
    },
  },
  shared: {
    permissions: {
      errors: {
        definitionError: "Error definisi endpoint",
        platformAccessDenied: "Akses ditolak di {{platform}}: {{reason}}",
        insufficientRoles:
          "Pengguna {{userId}} tidak punya peran yang diperlukan: {{requiredRoles}}",
      },
    },
    endpoints: {
      definition: {
        loader: {
          errors: {
            endpointNotFound: "Endpoint tidak ditemukan",
            loadFailed: "Gagal memuat endpoint",
            batchLoadFailed: "Gagal memuat endpoint",
          },
        },
      },
    },
  },
  utils: {
    parseJsonWithComments: {
      errors: {
        invalid_json: "JSON tidak valid",
      },
    },
    time: {
      errors: {
        invalid_time_format: {
          title: "Format waktu tidak valid",
        },
        invalid_time_range: {
          title: "Rentang waktu tidak valid",
        },
      },
    },
  },
};
