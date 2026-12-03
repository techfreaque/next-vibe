import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    sessionErrorReason: {
      noTokenInCookies: "Tidak ada token di cookie",
    },
  },
  errors: {
    session_not_found: "Sesi tidak ditemukan untuk token {{token}}",
    session_token_missing: "Token sesi tidak ditemukan ({{reason}})",
    session_lookup_failed: "Gagal mencari sesi {{token}}: {{error}}",
    current_session_failed: "Gagal membaca sesi saat ini: {{error}}",
    expired_sessions_delete_failed: "Gagal menghapus sesi yang kedaluwarsa",
    session_creation_failed: "Gagal membuat sesi untuk pengguna {{userId}}",
    session_creation_database_error:
      "Terjadi kesalahan basis data saat membuat sesi untuk pengguna {{userId}}: {{error}}",
    user_sessions_delete_failed:
      "Gagal menghapus sesi {{sessionId}}: {{error}}",
    expired: "Sesi kedaluwarsa pada {{expiresAt}}",
  },
  post: {
    title: "Sesi",
    description: "Endpoint sesi",
    form: {
      title: "Setelan sesi",
      description: "Atur parameter sesi",
    },
    response: {
      title: "Respons",
      description: "Data respons sesi",
    },
    errors: {
      unauthorized: {
        title: "Perlu autentikasi",
        description: "Autentikasi diperlukan",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal pada server",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Terjadi kesalahan jaringan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ditolak",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik data",
      },
    },
    success: {
      title: "Berhasil",
      description: "Operasi selesai",
    },
  },
};
