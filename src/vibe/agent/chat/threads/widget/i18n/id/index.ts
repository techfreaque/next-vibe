import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  common: {
    newChat: "Obrolan baru",
    delete: "Hapus",
    cancel: "Batal",
    settings: "Pengaturan",
    close: "Tutup",
    toggleSidebar: "Tampilkan atau sembunyikan bilah samping",
    noChatsFound: "Tidak ada obrolan yang ditemukan",
  },
  actions: {
    rename: "Ganti nama",
    unpin: "Lepas sematan",
    pin: "Sematkan di atas",
    unarchive: "Keluarkan dari arsip",
    archive: "Arsipkan",
    manageSharing: "Atur berbagi",
    moveToFolder: "Pindahkan ke folder",
    unfiled: "Keluarkan dari folder",
  },
  folderList: {
    managePermissions: "Kelola izin",
    today: "Hari ini",
    lastWeek: "7 hari terakhir",
    lastMonth: "30 hari terakhir",
    older: "Lebih lama",
  },
  threadList: {
    deleteDialog: {
      title: "Hapus utas",
      description:
        'Hapus "{{title}}"? Semua pesan dalam utas ini akan terhapus permanen. Tindakan ini tidak bisa dibatalkan.',
    },
  },
  suggestedPrompts: {
    title: "Apa yang bisa saya bantu?",
    privateTitle: "Asisten AI pribadi Anda",
    privateDescription:
      "Obrolan tersimpan di akun dan tersinkron di semua perangkat Anda.",
    sharedTitle: "Kolaborasi dengan AI",
    sharedDescription:
      "Mulai obrolan, lalu bagikan ke anggota tim lewat tautan aman.",
    publicTitle: "Gabung ke forum AI publik",
    publicDescription:
      "Siapa pun bisa melihat obrolan publik. Bagikan ide dan ikut berdiskusi.",
    incognitoTitle: "Ngobrol anonim dengan AI",
    incognitoDescription:
      "Riwayat hanya tersimpan di browser ini. Riwayat tidak disimpan ke akun atau disinkronkan.",
    backgroundTitle: "Agen AI sedang bekerja",
    backgroundDescription:
      "Subagen dan agen latar belakang bisa mengerjakan tugas saat Anda fokus pada hal lain. Hasilnya langsung muncul di sini.",
  },
  config: {
    appName: "unbottled.ai",
  },
  components: {
    sidebar: {
      login: "Masuk",
      signup: "Buat akun",
      logout: "Keluar",
      footer: {
        account: "Akun",
        expandAccount: "Buka bagian akun",
        collapseAccount: "Tutup bagian akun",
      },
    },
    credits: {
      label: "Kredit",
      credit: "{{count}} kredit",
      credits: "{{count}} kredit",
    },
    navigation: {
      subscription: "Langganan dan kredit",
      partnerDashboard: "Dashboard mitra",
      apiKeys: "Kunci API",
      referral: "Program rujukan",
      settings: "Profil dan pengaturan",
      leadMagnet: "Penawaran pendaftaran",
      help: "Masukan dan bantuan",
      about: "Tentang",
      websiteBlog: "Cerita",
      newsletter: "Buletin dengan {{freeCreditsMax}} kredit gratis per bulan",
      admin: "Dashboard admin",
    },
    confirmations: {
      deleteMessage: "Hapus pesan ini?",
    },
    signInGate: {
      title: "Masuk untuk membuka utas ini",
      description:
        "Obrolan ini ada di folder pribadi atau bersama. Masuk dengan akun yang memiliki akses.",
      signIn: "Masuk",
      signUp: "Buat akun gratis",
      incognito: "Mulai obrolan pribadi",
    },
  },
};
