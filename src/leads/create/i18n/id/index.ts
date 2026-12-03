import { regionalCountryNames } from "next-vibe/core/i18n/core/regions";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Prospek",
  tags: {
    leads: "Prospek",
    create: "Buat",
  },

  enums: {
    leadSource: {
      website: "Situs web",
      socialMedia: "Media sosial",
      emailCampaign: "Kampanye email",
      referral: "Rujukan",
      csvImport: "Impor CSV",
    },
  },
  widget: {
    headerLeadCreated: "Prospek dibuat",
    headerCreateLead: "Prospek baru",
    subheaderFillDetails: "Isi detail di bawah ini",
    fallbackLeadName: "Prospek",
    buttonCopyId: "Salin ID",
    buttonViewLead: "Lihat prospek",
    buttonEditLead: "Edit prospek",
    buttonBackToList: "Kembali ke daftar",
  },
  post: {
    title: "Buat prospek",
    titleShort: "Prospek baru",
    description: "Tambahkan prospek ke sistem",
    backButton: {
      label: "Kembali ke daftar prospek",
    },
    submitButton: {
      label: "Buat prospek",
      loadingText: "Membuat prospek...",
    },
    form: {
      title: "Formulir prospek baru",
      description: "Isi informasi untuk menambahkan prospek",
    },
    validation: {
      country: "Pilih negara.",
      language: "Pilih bahasa.",
      source: "Pilih sumber prospek ini.",
    },
    contactInfo: {
      title: "Kontak",
      description: "Detail kontak utama prospek",
    },
    email: {
      label: "Email",
      description: "Alamat email utama untuk menghubungi prospek",
      placeholder: "john@example.com",
    },
    businessName: {
      label: "Nama bisnis",
      description: "Nama perusahaan atau usaha",
      placeholder: "Example Corp",
    },
    phone: {
      label: "Telepon",
      description: "Nomor telepon kontak beserta kode negara",
      placeholder: "+1234567890",
    },
    website: {
      label: "Situs web",
      description: "URL situs perusahaan",
      placeholder: "https://example.com",
    },
    locationPreferences: {
      title: "Lokasi dan bahasa",
      description: "Lokasi dan bahasa pilihan prospek",
    },
    country: {
      label: "Negara",
      description: "Lokasi bisnis atau pasar sasaran",
      placeholder: "Pilih negara",
    },
    language: {
      label: "Bahasa",
      description: "Bahasa yang dipilih untuk berkomunikasi",
      placeholder: "Pilih bahasa",
    },
    leadDetails: {
      title: "Sumber dan catatan",
      description: "Informasi tambahan tentang prospek",
    },
    source: {
      label: "Sumber",
      description: "Cara mendapatkan prospek ini",
      placeholder: "Pilih sumber",
    },
    notes: {
      label: "Catatan",
      description: "Catatan atau komentar tambahan",
      placeholder: "Tambahkan informasi lain...",
    },
    response: {
      title: "Prospek yang dibuat",
      description: "Detail prospek yang baru dibuat",
      summary: {
        title: "Ringkasan prospek",
        id: "ID prospek",
        businessName: "Nama bisnis",
        email: "Alamat email",
        status: "Status prospek",
      },
      contactDetails: {
        title: "Detail kontak",
        phone: "Nomor telepon",
        website: "URL situs web",
        country: "Negara",
        language: "Bahasa",
      },
      trackingInfo: {
        title: "Informasi pelacakan",
        source: "Sumber prospek",
        emailsSent: "Jumlah email",
        currentCampaignStage: "Tahap kampanye",
      },
      metadata: {
        title: "Metadata",
        notes: "Catatan",
        createdAt: "Tanggal dibuat",
        updatedAt: "Terakhir diperbarui",
      },
    },
    errors: {
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Autentikasi diperlukan untuk membuat prospek",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Informasi prospek tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description:
          "Terjadi kesalahan internal pada server saat membuat prospek",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal saat membuat prospek",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan saat membuat prospek",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya izin untuk membuat prospek",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya untuk membuat prospek tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Prospek sudah ada atau terjadi konflik data",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan di formulir prospek",
      },
    },
    success: {
      title: "Prospek dibuat",
      description: "Prospek berhasil dibuat",
    },
  },
  email: {
    welcome: {
      subject: "Selamat datang di {{companyName}}",
      title: "Halo, {{businessName}}! Selamat datang di {{companyName}}.",
      preview: "Selamat datang! Begini cara memulainya.",
      greeting:
        "Halo, {{businessName}}! Senang bisa menyambut Anda di {{companyName}}.",
      defaultName: "Teman",
      introduction:
        "Terima kasih atas minat Anda. Informasi Anda sudah sampai ke kami. Tim kami akan membacanya.",
      nextSteps: {
        title: "Apa langkah selanjutnya?",
        step1Number: "1.",
        step1:
          "Langsung mulai chat. Tanpa pengaturan awal atau kartu pembayaran.",
        step2Number: "2.",
        step2: "Ada pertanyaan? Balas email ini. Tim kami akan membacanya.",
        step3Number: "3.",
        step3: "Kami akan menjawab sesegera mungkin.",
      },
      cta: {
        getStarted: "Mulai chat",
      },
      support:
        "Ada pertanyaan? Balas email ini atau hubungi kami di {{supportEmail}}",
      error: {
        noEmail:
          "Email sambutan tidak dapat dikirim karena alamat email belum diisi",
      },
    },
    admin: {
      newLead: {
        subject: "Prospek baru: {{businessName}}",
        title: "Prospek baru ditambahkan",
        preview: "Prospek baru dari {{businessName}} perlu ditindaklanjuti",
        message:
          "{{businessName}} tercatat sebagai prospek baru. Mohon tindak lanjuti.",
        leadDetails: "Detail prospek",
        businessName: "Nama bisnis",
        email: "Email",
        phone: "Telepon",
        website: "Situs web",
        source: "Sumber",
        status: "Status",
        notes: "Catatan",
        notProvided: "Belum diisi",
        viewLead: "Lihat detail prospek",
        viewAllLeads: "Lihat semua prospek",
        error: {
          noData:
            "Notifikasi admin tidak dapat dikirim karena data prospek tidak tersedia",
        },
        defaultName: "Prospek baru",
      },
    },
    error: {
      general: {
        internal_server_error: "Terjadi kesalahan internal pada server",
      },
    },
  },
  countries: {
    ...regionalCountryNames("id"),
    global: "Global",
    de: "Jerman",
    pl: "Polandia",
    fr: "Prancis",
    us: "Amerika Serikat",
  },
  languages: {
    it: "Italia",
    es: "Spanyol",
    sk: "Slowakia",
    hi: "Hindi",
    pt: "Portugis",
    id: "Bahasa Indonesia",
    en: "Inggris",
    de: "Jerman",
    pl: "Polandia",
    fr: "Prancis",
  },
};
