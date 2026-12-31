import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    experimentPrimary: "Hasil eksperimen per varian",
  },
  tags: {
    leads: "prospek",
    analytics: "analitik",
    experiments: "eksperimen",
  },
  enums: {
    experiment: {
      all: "Semua eksperimen",
      modelStarterV1: "Prompt pembuka model (v1)",
      pricingGuestSignupV1: "Kartu pendaftaran tamu di halaman harga (v1)",
      lowCreditPackNudgeV1: "Pengingat paket saat saldo menipis (v1)",
      guestCreditWallV1: "Bantuan saat batas kredit tamu habis (v1)",
    },
    gateStatus: {
      underpowered: "Sampel belum memadai",
      instrumentationAlert: "Peringatan pelacakan",
      winner: "Pemenang",
      retire: "Hentikan",
      keepRunning: "Lanjutkan",
    },
  },
  get: {
    title: "Eksperimen pertumbuhan",
    titleShort: "Eksperimen",
    description:
      "Ringkasan harian dan kumulatif eksperimen pertumbuhan yang aktif, mencakup tayangan kepada pengguna manusia, klik CTA, hasil setelah masa pengamatan lengkap, pemeriksaan rasio sampel, dan interval peningkatan 95%.",
    fields: {
      experiment: {
        label: "Eksperimen",
        description: "Lihat semua eksperimen atau pilih salah satu.",
      },
      startedAt: {
        label: "Awal laporan (UTC)",
        description: "Masukkan tanggal dan waktu UTC dalam format ISO 8601.",
      },
    },
    response: {
      startedAt: "Waktu mulai (UTC)",
      queriedAt: "Waktu kueri (UTC)",
      experiments: "Ringkasan eksperimen",
      daily: "Rekap harian (UTC)",
    },
    errors: {
      unauthorized: {
        title: "Akses ditolak",
        description: "Masuk sebagai admin untuk melihat metrik eksperimen.",
      },
      validation: {
        title: "Parameter tidak valid",
        description:
          "Masukkan tanggal dan waktu ISO 8601 yang valid, misalnya 2026-11-28T01:19:00Z.",
      },
      server: {
        title: "Gagal membuat laporan",
        description: "Laporan eksperimen pertumbuhan tidak dapat dihitung.",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description:
          "Terjadi kesalahan tak terduga saat memuat hasil eksperimen.",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Server tidak dapat dijangkau.",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Perlu akses admin.",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Tidak ada data eksperimen yang cocok dengan kueri.",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Terapkan atau buang perubahan filter.",
      },
      conflict: {
        title: "Konflik",
        description: "Data eksperimen telah berubah. Muat ulang laporan.",
      },
    },
    success: {
      title: "Eksperimen berhasil dimuat",
      description: "Metrik eksperimen pertumbuhan sudah dihitung.",
    },
  },
  widget: {
    loading: "Memuat metrik eksperimen...",
    dailyTitle: "Rincian harian (UTC)",
    colExperiment: "Eksperimen",
    colArm: "Kelompok",
    colDay: "Hari (UTC)",
    colCrossovers: "Pindah kelompok",
    colModelUse24h: "Pemakaian model dalam 24 jam",
    colChat24h: "Obrolan pertama dalam 24 jam",
    colPackRefunds: "Pengembalian dana paket",
    metric: "Metrik",
    sampleSize: "Sampel yang bisa dinilai",
    gate: "Hasil evaluasi",
    liftLabel: "Perlakuan dikurangi kontrol",
    intervalLabel: "Interval kepercayaan 95%",
    noInterval: "Data belum cukup",
    unavailable: "Tidak tersedia",
    armDetails: "Rincian kelompok",
    srmLabel: "Pembagian trafik manusia (nilai p)",
    dailySignups: "Pendaftaran yang teramati dalam 7 hari",
    dailyPackBuyers: "Pembeli paket yang teramati",
    colRaw: "Semua paparan",
    colHuman: "Paparan ke pengguna manusia",
    colClicks: "Klik tombol",
    colMature24h: "Pemantauan 24 jam penuh",
    colMature7d: "Pemantauan 7 hari penuh",
    colSignups7d: "Pendaftaran (7 hari penuh / teramati)",
    colPackBuyers: "Pembeli paket (7 hari penuh / teramati)",
    colPaidObs: "Pengguna berbayar yang teramati",
    colPackNetUsd: "Pendapatan bersih paket (USD)",
    empty: "Tidak ada paparan harian pada periode ini.",
    intervalRange: "{{low}} hingga {{high}}",
    percentagePoints: "{{value}} poin persentase",
    reportWindow: "{{start}} – {{end}} (UTC)",
    arm: {
      control: "Kontrol",
      treatment: "Perlakuan",
    },
    lifecycle: {
      active: "Aktif",
      ended: "Selesai",
      pending_approval: "Menunggu persetujuan",
    },
    primaryMetric: {
      usedModel24h: "Penggunaan model dalam 24 jam",
      signedUp7d: "Pendaftaran dalam 7 hari",
      netPackRevenue7dUsd:
        "Pendapatan bersih paket per peserta dalam 7 hari (USD)",
    },
  },
};
