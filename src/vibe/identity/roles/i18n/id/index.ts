import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  errors: {
    find_failed: "Gagal mencari peran pengguna {{userId}} ({{error}})",
    batch_find_failed:
      "Gagal mencari peran untuk {{count}} pengguna sekaligus ({{error}})",
    not_found: "Peran {{role}} tidak ditemukan untuk pengguna {{userId}}",
    lookup_failed:
      "Gagal mencari peran {{role}} untuk pengguna {{userId}} ({{error}})",
    add_failed:
      "Gagal menambahkan peran {{role}} ke pengguna {{userId}} ({{error}})",
    no_data_returned: "Database tidak mengembalikan data",
    remove_failed:
      "Gagal menghapus peran {{role}} dari pengguna {{userId}} ({{error}})",
    check_failed:
      "Gagal memeriksa peran {{role}} untuk pengguna {{userId}} ({{error}})",
    delete_failed: "Gagal menghapus peran pengguna {{userId}} ({{error}})",
    endpoint_not_created: "Endpoint peran pengguna belum dibuat",
  },
  post: {
    title: "Peran pengguna",
    description: "Endpoint peran pengguna",
    form: {
      title: "Konfigurasi peran pengguna",
      description: "Atur parameter peran pengguna",
    },
    response: {
      title: "Respons",
      description: "Data respons peran pengguna",
    },
    errors: {
      unauthorized: {
        title: "Akses ditolak",
        description: "Perlu autentikasi",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal server",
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
      database_connection_failed: {
        title: "Koneksi database gagal",
        description: "Gagal terhubung ke database",
      },
    },
    success: {
      title: "Berhasil",
      description: "Operasi berhasil",
    },
  },
  audience: {
    public: "Tamu tanpa akun",
    customer: "Orang yang sudah masuk",
    partnerEmployee: "Staf mitra",
    partnerAdmin: "Admin mitra",
    admin: "Admin",
  },
  enums: {
    userRole: {
      public: "Publik",
      customer: "Pelanggan",
      partnerAdmin: "Admin mitra",
      partnerEmployee: "Staf mitra",
      admin: "Admin",
      cliOff: "CLI dinonaktifkan",
      cliAuthBypass: "CLI tanpa autentikasi",
      aiToolOff: "Alat AI dinonaktifkan",
      aiAsksFirst: "AI bertanya dulu",
      webOff: "Web dinonaktifkan",
      mcpOff: "MCP dinonaktifkan",
      mcpVisible: "Terlihat di MCP",
      cronAllowed: "Diizinkan di cron",
      productionOff: "Produksi dinonaktifkan",
      skillOff: "Skill dinonaktifkan",
    },
  },
};
