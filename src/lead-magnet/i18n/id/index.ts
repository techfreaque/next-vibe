import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Lead Magnet",
  tags: {
    leadMagnet: "lead-magnet",
    config: "config",
    capture: "capture",
  },
  enums: {
    captureStatus: {
      success: "Berhasil",
      failed: "Gagal",
    },
    provider: {
      getresponse: "GetResponse",
      klaviyo: "Klaviyo",
      emarsys: "Emarsys",
      acumbamail: "Acumbamail",
      cleverreach: "CleverReach",
      connectif: "Connectif",
      datanext: "DataNext",
      edrone: "Edrone",
      expertsender: "ExpertSender",
      freshmail: "FreshMail",
      mailup: "MailUp",
      mapp: "Mapp",
      sailthru: "Sailthru",
      salesmanago: "SALESmanago",
      shopify: "Shopify",
      spotler: "Spotler",
      youlead: "YouLead",
      adobecampaign: "Adobe Campaign",
      googleSheets: "Google Sheets",
      platformEmail: "Email (via platform)",
    },
  },
  config: {
    title: "Konfigurasi lead magnet",
    description: "Atur integrasi email untuk lead magnet Anda",
    form: {
      title: "Pengaturan lead magnet",
      description:
        "Hubungkan platform email untuk mengumpulkan prospek dari halaman skill Anda",
      provider: {
        label: "Platform email",
        description: "Platform email marketing apa yang Anda gunakan?",
      },
      listId: {
        label: "ID daftar / grup",
        description:
          "ID daftar atau segmen tujuan untuk menyimpan prospek (opsional)",
      },
      headline: {
        label: "Judul formulir",
        description: "Judul yang tampil di atas formulir pengumpulan prospek",
        placeholder: "Ambil paket prompt AI gratis saya",
      },
      buttonText: {
        label: "Teks tombol",
        description: "Teks yang tampil pada tombol kirim",
        placeholder: "Dapatkan akses →",
      },
      isActive: {
        label: "Aktif",
        description:
          "Aktifkan atau nonaktifkan formulir lead magnet di halaman skill Anda",
      },
      credentials: {
        label: "Kredensial API",
        description:
          "Kredensial API platform email Anda (disimpan terenkripsi)",
      },
    },
    success: {
      saved: "Konfigurasi lead magnet tersimpan",
      deleted: "Konfigurasi lead magnet dihapus",
    },
  },
  capture: {
    title: "Gabung ke daftar",
    description: "Daftar untuk mendapatkan akses",
    form: {
      title: "Dapatkan akses",
      description: "Masukkan data Anda untuk membuka akses",
      firstName: {
        label: "Nama depan",
        description: "Nama depan Anda",
      },
      email: {
        label: "Alamat email",
        description: "Alamat email Anda",
      },
      skillId: {
        label: "ID skill",
        description: "Referensi skill internal",
      },
    },
    success: {
      submitted: "Berhasil terdaftar! Cek kotak masuk Anda.",
    },
  },
  errors: {
    providerError: "Terjadi galat pada penyedia email",
  },
  providers: {
    shared: {
      connectionSettings: "Pengaturan koneksi",
      listId: {
        label: "ID daftar / grup",
        description: "ID daftar atau segmen tujuan untuk menambahkan prospek",
        placeholder: "mis. abc123",
      },
      headline: {
        label: "Judul formulir",
        description:
          "Judul yang tampil di atas formulir pengumpulan prospek di halaman skill Anda",
        placeholder: "Ambil paket prompt AI gratis saya",
      },
      buttonText: {
        label: "Teks tombol",
        description: "Teks pada tombol kirim",
        placeholder: "Dapatkan akses →",
      },
      isActive: {
        label: "Aktif",
        description:
          "Aktifkan formulir pengumpulan prospek di halaman skill Anda",
      },
      secretKeepExisting: "Biarkan kosong untuk mempertahankan kunci saat ini",
      saveTitle: "Simpan konfigurasi",
      saveDescription: "Hubungkan platform email untuk mengumpulkan prospek",
      saveTag: "lead-magnet-provider",
      saveSuccess: {
        title: "Konfigurasi tersimpan",
        description:
          "Platform email Anda sudah terhubung. Prospek baru akan otomatis masuk.",
      },
      errors: {
        validation: {
          title: "Galat validasi",
          description: "Periksa kembali data yang dimasukkan",
        },
        unauthorized: {
          title: "Tidak diizinkan",
          description: "Anda harus masuk terlebih dahulu",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak memiliki izin untuk tindakan ini",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Sumber daya tidak ditemukan",
        },
        conflict: {
          title: "Konflik",
          description: "Terjadi konflik data",
        },
        network: {
          title: "Galat jaringan",
          description: "Terjadi gangguan koneksi jaringan",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum Anda simpan",
        },
        internal: {
          title: "Galat server",
          description: "Terjadi kesalahan internal pada server",
        },
        unknown: {
          title: "Galat tidak diketahui",
          description: "Terjadi kesalahan yang tidak diketahui",
        },
      },
      response: {
        provider: "Penyedia",
        isActive: "Aktif",
        headline: "Judul",
        buttonText: "Teks tombol",
        listId: "ID daftar",
      },
    },
    klaviyo: {
      title: "Hubungkan Klaviyo",
      titleShort: "Klaviyo",
      description:
        "Hubungkan akun Klaviyo untuk mengumpulkan prospek dari halaman skill Anda",
      klaviyoApiKey: {
        label: "Kunci API Klaviyo",
        description: "Kunci API privat Klaviyo Anda",
        placeholder: "pk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
    },
    getresponse: {
      title: "Hubungkan GetResponse",
      titleShort: "GetResponse",
      description:
        "Hubungkan akun GetResponse untuk mengumpulkan prospek dari halaman skill Anda",
      getresponseApiKey: {
        label: "Kunci API GetResponse",
        description: "Kunci API GetResponse dari pengaturan akun Anda",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
    },
    emarsys: {
      title: "Hubungkan Emarsys",
      titleShort: "Emarsys",
      description:
        "Hubungkan akun Emarsys untuk mengumpulkan prospek dari halaman skill Anda",
      emarsysUserName: {
        label: "Nama pengguna",
        description: "Nama pengguna API Emarsys Anda",
        placeholder: "account123",
      },
      emarsysApiKey: {
        label: "Kunci API",
        description: "Kunci rahasia API Emarsys Anda",
        placeholder: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
      },
      emarsysSubDomain: {
        label: "Subdomain",
        description: "Subdomain API Emarsys Anda (mis. suite.emarsys.net)",
        placeholder: "suite.emarsys.net",
      },
    },
    acumbamail: {
      title: "Hubungkan Acumbamail",
      titleShort: "Acumbamail",
      description:
        "Hubungkan akun Acumbamail untuk mengumpulkan prospek dari halaman skill Anda",
      acumbamailApiKey: {
        label: "Kunci API",
        description: "Kunci API Acumbamail Anda",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
    },
    cleverreach: {
      title: "Hubungkan CleverReach",
      titleShort: "CleverReach",
      description:
        "Hubungkan akun CleverReach untuk mengumpulkan prospek dari halaman skill Anda",
      cleverreachClientId: {
        label: "Client ID",
        description: "Client ID OAuth CleverReach Anda",
        placeholder: "xxxxxxxx",
      },
      cleverreachClientSecret: {
        label: "Client Secret",
        description: "Client Secret OAuth CleverReach Anda",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
      cleverreachListId: {
        label: "ID grup / daftar",
        description: "ID grup CleverReach tujuan untuk menambahkan kontak",
        placeholder: "123456",
      },
      cleverreachFormId: {
        label: "ID formulir DOI (opsional)",
        description:
          "ID formulir untuk double opt-in. Biarkan kosong untuk melewati DOI.",
        placeholder: "123456",
      },
      cleverreachSource: {
        label: "Sumber (opsional)",
        description: "Label sumber kontak untuk pelacakan",
        placeholder: "unbottled.ai",
      },
    },
    connectif: {
      title: "Hubungkan Connectif",
      titleShort: "Connectif",
      description:
        "Hubungkan akun Connectif untuk mengumpulkan prospek dari halaman skill Anda",
      connectifApiKey: {
        label: "Kunci API",
        description: "Kunci API Connectif Anda",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
    },
    datanext: {
      title: "Hubungkan DataNext",
      titleShort: "DataNext",
      description:
        "Hubungkan akun DataNext untuk mengumpulkan prospek dari halaman skill Anda",
      datanextApiKey: {
        label: "Kunci API",
        description: "Kunci API DataNext Anda",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
      datanextApiSecret: {
        label: "Rahasia API",
        description: "Rahasia API DataNext Anda",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
      datanextFormId: {
        label: "ID formulir",
        description: "ID formulir DataNext untuk formulir opt-in",
        placeholder: "123456",
      },
      datanextCampaignId: {
        label: "ID kampanye",
        description: "ID kampanye yang akan dikaitkan dengan prospek",
        placeholder: "123456",
      },
    },
    edrone: {
      title: "Hubungkan Edrone",
      titleShort: "Edrone",
      description:
        "Hubungkan akun Edrone untuk mengumpulkan prospek dari halaman skill Anda",
      edroneAppId: {
        label: "App ID",
        description: "App ID Edrone Anda",
        placeholder: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
      },
    },
    expertsender: {
      title: "Hubungkan ExpertSender",
      titleShort: "ExpertSender",
      description:
        "Hubungkan akun ExpertSender untuk mengumpulkan prospek dari halaman skill Anda",
      expertSenderApiDomain: {
        label: "Domain API",
        description: "Domain API ExpertSender Anda",
        placeholder: "api3.esv2.com",
      },
      expertSenderApiKey: {
        label: "Kunci API",
        description: "Kunci API ExpertSender Anda",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
    },
    freshmail: {
      title: "Hubungkan FreshMail",
      titleShort: "FreshMail",
      description:
        "Hubungkan akun FreshMail untuk mengumpulkan prospek dari halaman skill Anda",
      freshmailApiKey: {
        label: "Kunci API",
        description: "Kunci API FreshMail Anda",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
      freshmailApiSecret: {
        label: "Rahasia API",
        description: "Rahasia API FreshMail Anda",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
      listHash: {
        label: "Hash daftar",
        description: "Hash daftar pelanggan tujuan untuk menambahkan prospek",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
    },
    mailup: {
      title: "Hubungkan MailUp",
      titleShort: "MailUp",
      description:
        "Hubungkan akun MailUp untuk mengumpulkan prospek dari halaman skill Anda",
      mailupClientId: {
        label: "Client ID",
        description: "Client ID OAuth MailUp Anda",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
      mailupClientSecret: {
        label: "Client Secret",
        description: "Client Secret OAuth MailUp Anda",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
      mailupUsername: {
        label: "Nama pengguna",
        description: "Nama pengguna akun MailUp Anda",
        placeholder: "m12345",
      },
      mailupPassword: {
        label: "Kata sandi",
        description: "Kata sandi akun MailUp Anda",
        placeholder: "••••••••",
      },
      mailupListId: {
        label: "ID daftar",
        description: "ID numerik daftar tujuan untuk mendaftarkan kontak",
        placeholder: "1",
      },
    },
    mapp: {
      title: "Hubungkan Mapp",
      titleShort: "Mapp",
      description:
        "Hubungkan akun Mapp untuk mengumpulkan prospek dari halaman skill Anda",
      mappUsername: {
        label: "Nama pengguna",
        description: "Nama pengguna API Mapp Anda",
        placeholder: "username",
      },
      mappPassword: {
        label: "Kata sandi",
        description: "Kata sandi API Mapp Anda",
        placeholder: "••••••••",
      },
      mappDomain: {
        label: "Domain",
        description: "Domain API Mapp Anda",
        placeholder: "api.mapp.com",
      },
    },
    sailthru: {
      title: "Hubungkan Sailthru",
      titleShort: "Sailthru",
      description:
        "Hubungkan akun Sailthru untuk mengumpulkan prospek dari halaman skill Anda",
      sailthruApiKey: {
        label: "Kunci API",
        description: "Kunci API Sailthru Anda",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
      sailthruSecret: {
        label: "Rahasia API",
        description: "Rahasia API Sailthru Anda",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
      listName: {
        label: "Nama daftar",
        description: "Nama daftar Sailthru tujuan untuk mendaftarkan kontak",
        placeholder: "Pelanggan Saya",
      },
    },
    salesmanago: {
      title: "Hubungkan SALESmanago",
      titleShort: "SALESmanago",
      description:
        "Hubungkan akun SALESmanago untuk mengumpulkan prospek dari halaman skill Anda",
      salesManagoClientId: {
        label: "Client ID",
        description: "Client ID SALESmanago Anda",
        placeholder: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
      },
      salesManagoApiKey: {
        label: "Kunci API",
        description: "Kunci API SALESmanago Anda",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
      salesManagoSha: {
        label: "SHA",
        description: "Hash SHA SALESmanago Anda untuk autentikasi",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
      salesManagoDomain: {
        label: "Domain",
        description: "Domain API SALESmanago Anda",
        placeholder: "app3.salesmanago.pl",
      },
      salesManagoOwner: {
        label: "Email pemilik",
        description: "Alamat email pemilik akun SALESmanago Anda",
        placeholder: "owner@example.com",
      },
    },
    shopify: {
      title: "Hubungkan Shopify",
      titleShort: "Shopify",
      description:
        "Hubungkan toko Shopify untuk mengumpulkan prospek dari halaman skill Anda",
      shopifyDomain: {
        label: "Domain toko",
        description: "Domain toko Shopify Anda",
        placeholder: "mystore.myshopify.com",
      },
      shopifyAccessToken: {
        label: "Token akses",
        description: "Token akses Admin API Shopify Anda",
        placeholder: "shpat_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
    },
    spotler: {
      title: "Hubungkan Spotler",
      titleShort: "Spotler",
      description:
        "Hubungkan akun Spotler untuk mengumpulkan prospek dari halaman skill Anda",
      spotlerConsumerKey: {
        label: "Consumer Key",
        description: "Consumer Key API Spotler Anda",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
      spotlerConsumerSecret: {
        label: "Consumer Secret",
        description: "Consumer Secret API Spotler Anda",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
    },
    youlead: {
      title: "Hubungkan YouLead",
      titleShort: "YouLead",
      description:
        "Hubungkan akun YouLead untuk mengumpulkan prospek dari halaman skill Anda",
      youLeadAppId: {
        label: "App ID",
        description: "ID aplikasi YouLead Anda",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
      youLeadClientId: {
        label: "Client ID",
        description: "Client ID YouLead Anda",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
      youLeadAppSecretKey: {
        label: "App Secret Key",
        description: "Kunci rahasia aplikasi YouLead Anda",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
    },
    adobecampaign: {
      title: "Hubungkan Adobe Campaign",
      titleShort: "Adobe Campaign",
      description:
        "Hubungkan akun Adobe Campaign untuk mengumpulkan prospek dari halaman skill Anda",
      adobeCampaignOrganizationId: {
        label: "Organization ID",
        description: "Adobe IMS Organization ID Anda",
        placeholder: "XXXXXXXXXXXXXXXXXXXXXXXX@AdobeOrg",
      },
      adobeCampaignClientId: {
        label: "Client ID",
        description: "Client ID API Adobe Campaign Anda",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
      adobeCampaignClientSecret: {
        label: "Client Secret",
        description: "Client Secret API Adobe Campaign Anda",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
      adobeCampaignApiKey: {
        label: "Kunci API",
        description: "Kunci API Adobe Campaign Anda",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
      adobeCampaignListId: {
        label: "ID daftar",
        description:
          "ID daftar profil Adobe Campaign tujuan untuk menambahkan prospek",
        placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      },
    },
    platformEmail: {
      title: "Notifikasi lewat email platform",
      titleShort: "Email platform",
      description:
        "Terima notifikasi email setiap kali ada yang mendaftar lewat lead magnet Anda",
      notifyEmail: {
        label: "Email notifikasi",
        description: "Alamat tujuan pengiriman notifikasi prospek",
        placeholder: "you@example.com",
      },
      notifyEmailName: {
        label: "Nama Anda",
        description: "Nama yang ditampilkan dalam email notifikasi",
        placeholder: "Rina",
      },
    },
    googleSheets: {
      title: "Hubungkan Google Sheets",
      titleShort: "Google Sheets",
      description:
        "Tambahkan baris baru ke Google Spreadsheet setiap kali prospek mendaftar",
      saveTitle: "Simpan konfigurasi Google Sheets",
      connect: {
        label: "Hubungkan akun Google",
      },
      connected: {
        description: "Akun Google Anda sudah terhubung",
      },
      spreadsheetId: {
        label: "Spreadsheet",
        description: "Pilih spreadsheet tempat prospek akan disimpan",
        placeholder: "Pilih spreadsheet…",
      },
      sheetTab: {
        label: "Tab sheet (opsional)",
        description:
          "Nama tab di dalam spreadsheet. Biarkan kosong untuk memakai tab pertama.",
        placeholder: "mis. Prospek",
      },
      widget: {
        connectTitle: "Hubungkan Google Sheets",
        connectDescription:
          "Masuk dengan Google agar setiap prospek baru otomatis ditambahkan sebagai baris di spreadsheet Anda.",
        redirectNote:
          "Anda akan diarahkan ke Google untuk memberikan izin akses spreadsheet.",
        reconnect: "Hubungkan ulang",
        loading: "Memuat daftar spreadsheet…",
        noSheets: "Tidak ada spreadsheet ditemukan",
        refresh: "Muat ulang daftar",
        selectRequired: "Pilih spreadsheet terlebih dahulu",
        saveFailed: "Gagal menyimpan. Coba lagi.",
        saving: "Menyimpan…",
      },
    },
  },
};
