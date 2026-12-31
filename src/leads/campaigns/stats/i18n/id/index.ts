import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/id";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  title: "Kinerja kampanye",
  description:
    "Pantau pengiriman email kampanye, antrean yang macet, dan kinerja tiap rangkaian email.",
  enums: {
    emailJourneyVariantFilter: {
      all: "Semua",
      uncensoredConvert: "Konversi tanpa sensor",
      sideHustle: "Penghasilan sampingan",
      quietRecommendation: "Rekomendasi halus",
      signupNurture: "Tindak lanjut pendaftaran",
      retention: "Retensi",
      winback: "Ajak kembali",
      newsletterMay2026: "Buletin Mei 2026",
      newsletterNov2026: "Buletin November 2026",
    },
    emailJourneyVariant: {
      uncensoredConvert: "Konversi tanpa sensor",
      sideHustle: "Penghasilan sampingan",
      quietRecommendation: "Rekomendasi halus",
      signupNurture: "Tindak lanjut pendaftaran",
      retention: "Retensi",
      winback: "Ajak kembali",
      newsletterMay2026: "Buletin Mei 2026",
      newsletterNov2026: "Buletin November 2026",
    },
    emailCampaignStageFilter: {
      all: "Semua",
    },
    emailCampaignStage: {
      notStarted: "Belum dimulai",
      initial: "Kontak awal",
      followup1: "Tindak lanjut 1",
      followup2: "Tindak lanjut 2",
      followup3: "Tindak lanjut 3",
      nurture: "Tindak lanjut",
      reactivation: "Aktivasi kembali",
    },
  },
  get: {
    title: "Kinerja kampanye",
    titleShort: "Kampanye",
    description:
      "Lihat status pengiriman, kondisi antrean, dan kinerja email dari waktu ke waktu. Pantau email terkirim, dibuka, diklik, berhenti langganan, terpental, atau gagal menurut rangkaian, tahap, dan bahasa. Klik angka untuk melihat prospeknya.",
    fields: {
      journeyVariant: {
        label: "Varian rangkaian",
        description: "Hanya rangkaian email ini",
        placeholder: "Semua rangkaian",
      },
      stage: {
        label: "Tahap",
        description: "Hanya email pada tahap kampanye ini",
        placeholder: "Semua tahap",
      },
      locale: {
        label: "Bahasa dan wilayah",
        description:
          "Kode bahasa dan wilayah email (de-DE) atau kode bahasa (de)",
        placeholder: "Semua bahasa dan wilayah",
      },
    },
    response: {
      variantTrend: "Pengiriman per rangkaian",
      window: "Periode",
      engine: "Status pengiriman",
      queue: "Kondisi antrean",
      kpis: "Indikator utama",
      totals: "Total",
      trend: "Terkirim, dibuka, diklik",
      problems: "Gagal, terpental, berhenti langganan",
      funnel: "Corong konversi email",
      byVariant: "Menurut varian rangkaian",
      byStage: "Menurut tahap",
      byLocale: "Menurut bahasa dan wilayah",
      topErrors: "Kesalahan pengiriman terbanyak",
    },
    errors: {
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk melihat statistik kampanye.",
      },
      forbidden: {
        title: "Akses ditolak",
        description:
          "Anda tidak memiliki izin untuk melihat statistik kampanye.",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal mengambil statistik kampanye.",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal.",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter masukan tidak valid.",
      },
    },
    success: {
      title: "Statistik dimuat",
      description: "Statistik kampanye berhasil dimuat.",
    },
  },
  widget: {
    noSends: "Tidak ada email terkirim pada periode ini.",
    bounceProcessingOff:
      "Jumlah email terpental mungkin lebih rendah dari angka sebenarnya. Pemrosesan pantulan sedang nonaktif.",
    groups: {
      now: "Saat ini",
      period: "Pada periode yang dipilih",
    },
    stuck: "Tidak ada pengiriman pada periode ini",
    title: "Kinerja kampanye",
    loading: "Memuat statistik kampanye...",
    filters: "Filter",
    openQueue: "Buka antrean",
    empty: "Tidak ada email terkirim pada periode ini.",
    emptySendingOff:
      "Tidak ada email terkirim pada periode ini. Lihat status pengiriman yang nonaktif di atas.",
    noProblems:
      "Tidak ada email gagal, terpental, atau berhenti langganan pada periode ini.",
    noErrors: "Tidak ada kesalahan pengiriman pada periode ini.",
    sentNoteOff:
      "Angka nol di sini berarti pengiriman nonaktif. Interaksi penerima tetap bisa tercatat.",
    errors: {
      duplicate: "Dilewati karena penerima duplikat",
      statusChange: "Dilewati karena status prospek berubah menjadi {{status}}",
    },
    engine: {
      dryRun: "Simulasi",
      dryRunNote: "Selama simulasi, antrean tidak mengirim email sungguhan.",
      delayed: "Pengiriman tertunda",
      delayedNote: "Periksa kondisi cron dan jadwal tugas pengiriman.",
      waiting: "Menunggu eksekusi pertama",
      waitingNote:
        "Tugas pengiriman sudah terjadwal dan menunggu eksekusi pertama.",
      details: "Detail otomatisasi",
      missingSummary: "Tugas pengiriman belum terjadwal.",
      disabledSummary: "Tugas pengiriman nonaktif.",
      starterOff:
        "Tugas campaign-starter juga nonaktif, sehingga prospek baru tidak masuk ke rangkaian email.",
      otherPath:
        "Email tersebut berasal dari pengiriman massal atau eksekusi manual di luar tugas pengiriman.",
      openDispatcher: "Buka pengaturan pengiriman",
      neverSent: "Belum pernah ada email kampanye yang terkirim.",
      lastSend:
        "Pengiriman terakhir {{when}}. Dalam 24 jam terakhir, {{count}} email terkirim.",
      offTitle: "Pengiriman nonaktif",
      failingTitle: "Tugas pengiriman gagal {{count}} kali berturut-turut",
      onTitle: "Pengiriman aktif",
      missing:
        "Tugas pengiriman email-campaigns belum memiliki jadwal cron. {{count}} email yang jatuh tempo tetap mengantre sampai jadwal dibuat.",
      disabled:
        "Tugas pengiriman email-campaigns nonaktif. {{count}} email yang jatuh tempo masih mengantre.",
      on: "Eksekusi terakhir {{last}}, berikutnya {{next}}.",
      noError: "Tidak ada pesan kesalahan yang tercatat.",
      openDue: "Tampilkan {{count}} prospek",
      state: {
        dryRun: "Simulasi",
        delayed: "Pengiriman tertunda",
        waiting: "Menunggu eksekusi pertama",
        missing: "belum terjadwal",
        disabled: "nonaktif",
        failing: "gagal",
        running: "berjalan",
      },
    },
    queue: {
      oldestBiggest:
        "{{emails}} prospek. Antrean terpanjang ada di {{journey}} ({{count}} email).",
      stuckClaims: "Pengiriman tersendat",
      stuckClaimsHint: "Pengiriman sudah dimulai, tetapi belum ada konfirmasi.",
      stuckDaysHint: "Jatuh tempo sejak {{when}}",
      stuckDays: "Terlambat paling lama (hari)",
      nothingScheduled: "Belum ada yang terjadwal",
      dueNow: "Email jatuh tempo",
      oldest: "{{emails}} prospek menunggu",
      nothingDue: "Tidak ada antrean",
      scheduled: "Dijadwalkan untuk nanti",
      scheduledHint: "{{count}} dalam 24 jam ke depan. Berikutnya {{when}}.",
    },
    kpi: {
      bouncedOff:
        "Tugas bounce-processor nonaktif, sehingga jumlah email terpental mungkin kurang dari yang sebenarnya. {{rate}} dari email terkirim.",
      ofSentRate: "{{rate}} dari email terkirim",
      skippedHint:
        "{{count}} email yang dilewati karena duplikat atau status tidak dihitung",
      sent: "Terkirim",
      openRate: "Persentase dibuka",
      clickRate: "Persentase diklik",
      ofSent: "{{count}} dari email terkirim",
      unsubscribed: "Berhenti berlangganan",
      bounced: "Terpental",
      failed: "Kesalahan pengiriman pada periode ini",
    },
    series: {
      sent: "Terkirim",
      opened: "Dibuka",
      clicked: "Diklik",
      failed: "Kesalahan pengiriman",
      bounced: "Terpental",
      unsubscribed: "Berhenti berlangganan",
    },
    charts: {
      errorsHint:
        "Hanya pengiriman yang gagal. {{count}} email dilewati karena duplikat atau status.",
      variantTrendHint: "Email terkirim per interval menurut varian rangkaian",
      variantTrend: "Pengiriman per rangkaian",
      trend: "Terkirim, dibuka, diklik",
      trendHint:
        "Lihat jumlah email yang terkirim tiap hari dan berapa yang kemudian dibuka atau diklik. Klik tanggal untuk melihat prospeknya.",
      problems: "Masalah",
      problemsHint:
        "Email gagal dikirim, terpental, atau berhenti langganan per interval",
      funnel: "Corong konversi email",
      funnelHint: "Email terkirim pada periode ini dan tindakan penerimanya",
      byVariant: "Menurut varian rangkaian",
      byVariantHint:
        "Email yang terkirim pada periode ini. Jatuh tempo berarti masih mengantre saat ini.",
      byStage: "Menurut tahap",
      byLocale: "Menurut bahasa dan wilayah",
      errors: "Kesalahan pengiriman",
    },
    columns: {
      failed: "Kesalahan pengiriman",
      sent: "Terkirim",
      openRate: "Dibuka",
      clickRate: "Diklik",
      unsubscribed: "Berhenti langganan",
      bounced: "Terpental",
      due: "Email jatuh tempo",
      variant: "Rangkaian",
      stage: "Tahap",
      locale: "Bahasa dan wilayah",
      error: "Kesalahan",
      count: "Jumlah",
    },
    definitions:
      "Persentase dibuka dan diklik dihitung dari email yang dikirim pada periode ini, kapan pun penerima membukanya atau mengekliknya. Jatuh tempo berarti email masih mengantre dan jadwalnya telah lewat. Hanya tugas email-campaigns yang mengirimkannya. Bahasa dan wilayah mengikuti versi email yang dibuat atau, jika belum ada, bahasa dan negara prospek.",
  },
  figures: {
    signupsJoined:
      "Pendaftaran dengan buletin dicentang yang benar-benar berlangganan",
    signupsJoinedOf:
      "{{joined}} dari {{ticked}} orang yang mencentang kotak dan mengonfirmasi alamatnya",
    latestNewsletter: "Buletin terakhir",
    newsletterIssue: "Edisi",
    newsletterDate: "Pengiriman pertama",
    newsletterDetails: "Lihat hasil edisi",
    noNewsletter: "Belum ada buletin yang dikirim.",
    title: "Email kampanye",
    description:
      "Email kampanye yang terkirim, dibuka, dan tertahan, dibandingkan dengan periode sebelumnya.",
    sent: "Email kampanye terkirim",
    openRate: "Email kampanye dibuka",
    clickRate: "Email kampanye diklik",
    unsubscribed: "Berhenti berlangganan email kampanye",
    bounced: "Email kampanye terpental",
    failed: "Email kampanye gagal",
    due: "Email kampanye terlambat",
    overTime: "Email kampanye dari waktu ke waktu",
    byJourney: "Email kampanye menurut alur",
  },
};
