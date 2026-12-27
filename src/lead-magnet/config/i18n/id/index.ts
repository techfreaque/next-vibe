import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    tag: "lead-magnet-config",
    title: "Daftar email Anda",
    titleShort: "Pengaturan daftar email",
    description: "Lihat tempat orang bisa mendaftar ke daftar email Anda",
    response: {
      exists: "Ada pengaturan",
      config: "Pengaturan",
    },
    success: {
      title: "Pengaturan ditemukan",
      description: "Pengaturan daftar email berhasil dimuat",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Data permintaan tidak valid",
      },
      unauthorized: {
        title: "Akses tidak sah",
        description: "Masuk untuk melanjutkan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya izin",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Pengaturan tidak ditemukan",
      },
      conflict: { title: "Konflik", description: "Terjadi konflik" },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      internal: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan yang tidak dikenal",
      },
    },
  },
  widget: {
    delete: "Putuskan koneksi",
    confirmDelete: {
      title: "Putuskan koneksi ke {{provider}}?",
      description:
        "Saat koneksi diputus, pendaftaran baru berhenti dan riwayat di sini terhapus. Penyedia tetap menyimpan kontak yang sudah diterimanya.",
      cancel: "Tetap hubungkan",
      proceed: "Putuskan koneksi",
    },
    back: "Kembali",
    loading: "Memuat…",
    pitch: {
      headline: "Ajak pengunjung berlangganan",
      body: "Pengunjung halaman skill atau profil kreator bisa mengisi formulir langganan. Email mereka langsung masuk ke daftar Anda. Pengumpulan email dasar ini tidak perlu aplikasi tambahan, perantara, atau biaya bulanan.",
      step1: "Pengunjung membuka halaman skill atau profil kreator",
      step2: "Pengunjung mengisi dan mengirim formulir langganan",
      step3: "Email langsung masuk ke daftar di platform pilihan Anda",
    },
    noConfig:
      "Hubungkan platform email untuk mulai menerima pendaftaran dari halaman skill dan profil kreator.",
    active: "Aktif",
    inactive: "Nonaktif",
    choosePlatform: "Hubungkan platform email",
    switchPlatform: "Ganti platform",
    selectPlaceholder: "Pilih platform…",
    providers: {
      GETRESPONSE: "GetResponse",
      KLAVIYO: "Klaviyo",
      EMARSYS: "Emarsys",
      ACUMBAMAIL: "Acumbamail",
      CLEVERREACH: "CleverReach",
      CONNECTIF: "Connectif",
      DATANEXT: "DataNext",
      EDRONE: "Edrone",
      EXPERTSENDER: "ExpertSender",
      FRESHMAIL: "FreshMail",
      MAILUP: "MailUp",
      MAPP: "Mapp",
      SAILTHRU: "Sailthru",
      SALESMANAGO: "SALESmanago",
      SHOPIFY: "Shopify",
      SPOTLER: "Spotler",
      YOULEAD: "YouLead",
      ADOBECAMPAIGN: "Adobe Campaign",
      GOOGLE_SHEETS: "Google Sheets",
      PLATFORM_EMAIL: "Email (melalui platform)",
    },
    capturedLeads: "Kontak terkumpul",
  },
  delete: {
    tag: "lead-magnet-config",
    title: "Putuskan koneksi platform email",
    titleShort: "Putuskan koneksi",
    description: "Hapus pengaturan daftar email dan hentikan pendaftaran baru",
    response: {
      deleted: "Koneksi terputus",
    },
    success: {
      title: "Koneksi terputus",
      description: "Platform email Anda sudah terputus",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Data permintaan tidak valid",
      },
      unauthorized: {
        title: "Akses tidak sah",
        description: "Masuk untuk melanjutkan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya izin",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Tidak ada pengaturan yang bisa dihapus",
      },
      conflict: { title: "Konflik", description: "Terjadi konflik" },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      internal: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan yang tidak dikenal",
      },
    },
  },
};
