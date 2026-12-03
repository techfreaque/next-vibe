import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Antrean kampanye",
  description: "Kontak yang sedang mendapat email kampanye",
  enums: {
    delivery: {
      stuck: "Email tertahan saat pengiriman",
      dueNow: "Waktunya dikirim",
      overdue: "Terlambat 24 jam atau lebih",
      scheduled: "Terjadwal",
      failed: "Gagal",
      sent: "Terkirim",
      opened: "Terkirim dan dibuka",
      clicked: "Terkirim dan tautannya diklik",
      unsubscribed: "Berhenti berlangganan",
      bounced: "Email terpental",
    },
    emailJourneyVariantFilter: {
      all: "Semua",
      uncensoredConvert: "Ajakan mencoba AI tanpa sensor",
      sideHustle: "Penghasilan sampingan",
      quietRecommendation: "Rekomendasi santai",
      signupNurture: "Panduan setelah daftar",
      retention: "Mempertahankan pelanggan",
      winback: "Ajak pengguna kembali",
      newsletterMay2026: "Buletin Mei 2026",
      newsletterNov2026: "Buletin November 2026",
    },
    emailCampaignStageFilter: {
      all: "Semua",
    },
    emailCampaignStage: {
      notStarted: "Belum dimulai",
      initial: "Kontak pertama",
      followup1: "Tindak lanjut 1",
      followup2: "Tindak lanjut 2",
      followup3: "Tindak lanjut 3",
      nurture: "Menjaga hubungan",
      reactivation: "Pengaktifan kembali",
    },
    campaignType: {
      leadCampaign: "Kampanye prospek",
      newsletter: "Buletin",
      signupNurture: "Panduan setelah daftar",
      retention: "Mempertahankan pelanggan",
      winback: "Ajak pengguna kembali",
      transactional: "Email transaksi",
      notification: "Notifikasi",
      system: "Sistem",
    },
    campaignTypeFilter: {
      all: "Semua",
    },
  },
  get: {
    title: "Antrean kampanye",
    titleShort: "Antrean kampanye",
    description: "Lihat daftar kontak dalam kampanye email per halaman",
    fields: {
      delivery: {
        label: "Status email",
        description:
          "Tampilkan kontak dengan status email ini. Rentang tanggal berlaku untuk email terkirim, dibuka, diklik, berhenti langganan, terpental, atau gagal.",
        placeholder: "Semua status",
      },
      journeyVariant: {
        label: "Varian rangkaian email",
        description: "Tampilkan email dari rangkaian ini saja",
        placeholder: "Semua rangkaian",
      },
      stage: {
        label: "Tahap",
        description: "Tampilkan email dari tahap kampanye ini saja",
        placeholder: "Semua tahap",
      },
      locale: {
        label: "Setelan bahasa",
        description:
          "Setelan bahasa email yang dihasilkan (de-DE) atau kode bahasa (de)",
        placeholder: "Semua setelan bahasa",
      },
      eventFrom: {
        label: "Dari",
        description: "Tanggal awal aktivitas email",
      },
      eventTo: {
        label: "Sampai",
        description: "Tanggal akhir aktivitas email",
      },
      page: {
        label: "Halaman",
        description: "Nomor halaman",
      },
      pageSize: {
        label: "Entri per halaman",
        description: "Jumlah entri di tiap halaman",
      },
      campaignType: {
        label: "Jenis kampanye",
        description: "Filter menurut jenis kampanye",
      },
    },
    response: {
      matchedAt: "Aktivitas terbaru yang cocok",
      matchedSubject: "Subjek email yang cocok dengan filter",
      daysOverdue: "Hari keterlambatan",
      nextSubject: "Subjek email terjadwal",
      leadId: "ID prospek",
      leadEmail: "Email",
      businessName: "Nama usaha",
      campaignType: "Jenis kampanye",
      journeyVariant: "Varian rangkaian email",
      currentStage: "Tahap saat ini",
      nextScheduledAt: "Email berikutnya",
      emailsSent: "Terkirim",
      emailsOpened: "Dibuka",
      emailsClicked: "Diklik",
      startedAt: "Waktu mulai",
      total: "Total",
      page: "Halaman",
      pageSize: "Entri per halaman",
      items: "Entri antrean",
    },
    errors: {
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk melihat antrean kampanye",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk melihat antrean kampanye",
      },
      server: {
        title: "Kesalahan server",
        description: "Antrean kampanye gagal dimuat",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      validation: {
        title: "Input tidak valid",
        description: "Parameter masukan tidak valid",
      },
    },
    success: {
      title: "Antrean dimuat",
      description: "Antrean kampanye berhasil dimuat",
    },
  },
  widget: {
    matchedEvents:
      "Tiap kontak tampil dalam satu baris, dengan aktivitas terbaru yang cocok dengan filter.",
    overdueDays: "Belum dikirim, sudah lewat {{days}} hari dari jadwal",
    titleWithCount: "Antrean kampanye ({{count}})",
    eventWindow: "Aktivitas email dari {{from}} sampai {{to}}",
    title: "Antrean kampanye",
    refresh: "Muat ulang",
    noData: "Antrean kampanye kosong",
    emptyDescription:
      "Email dalam antrean dan kontak di kampanye aktif akan muncul di sini.",
    back: "Kembali",
    loading: "Memuat antrean kampanye",
    selectedLead: "Kontak terpilih",
    clearFilters: "Hapus filter",
    leadEmpty: "Kontak ini tidak punya entri dalam antrean",
    firstPage: "Ke halaman pertama",
    scheduledFor: "Dijadwalkan untuk {{date}}",
    noScheduledEmail: "Belum ada email terjadwal",
    deliveryStats: "{{sent}} terkirim · {{opened}} dibuka · {{clicked}} diklik",
    startedOn: "Dimulai {{date}}",
    openLead: "Buka kontak",
    openLeadNamed: "Buka kontak {{recipient}}",
    previous: "Sebelumnya",
    next: "Berikutnya",
    pagination: "Halaman {{page}} dari {{totalPages}} · {{total}} kontak",
  },
};
