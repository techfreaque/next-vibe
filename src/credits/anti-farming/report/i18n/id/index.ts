import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/id";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  tags: { antiFarming: "anti-farming", admin: "admin" },
  get: {
    title: "Laporan penyalahgunaan kredit gratis",
    titleShort: "Laporan anti-farming",
    description:
      "Siapa yang menyalahgunakan kredit gratis. Subnet teratas berdasarkan percobaan diblokir dan klaim kuota gratis, domain email teratas di antara pendaftaran ganda dan sekali pakai, serta batas yang aktif.",
    fields: {
      days: {
        label: "Rentang (hari)",
        description:
          "Tinjau ke belakang sebanyak jumlah hari ini untuk percobaan diblokir, kuota tamu, dan domain email. Kuota akun selalu dihitung berdasarkan bulan UTC berjalan.",
      },
    },
    response: {
      window: "Rentang",
      thresholds: "Batas aktif",
      totals: "Percobaan diblokir",
      subnetsByBlocked: "Subnet teratas berdasarkan percobaan diblokir",
      subnetsByClaims: "Subnet teratas berdasarkan klaim kuota gratis",
      emailDomains: "Domain email teratas",
    },
    success: {
      title: "Laporan siap",
      description: "Laporan anti-farming berhasil dibuat",
    },
    errors: {
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk terlebih dahulu",
      },
      forbidden: { title: "Akses ditolak", description: "Khusus admin" },
      server: {
        title: "Kesalahan server",
        description: "Gagal menyusun laporan anti-farming",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan",
      },
      validation: {
        title: "Permintaan tidak valid",
        description: "Jumlah hari harus antara 1 dan 365",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Data tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Permintaan saling bertabrakan",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Permintaan tidak sampai ke server",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahan terlebih dahulu",
      },
    },
  },
  widget: {
    shadowHits:
      "Mode bayangan: {{crawler}} permintaan crawler, {{cluster}} beban klaster, {{model}} beban model.",
    refresh: "Muat ulang",
    loading: "Memuat laporan anti-farming...",
    windowLine:
      "{{days}} hari terakhir (sejak {{from}}). Kuota akun: {{month}} (UTC).",
    kpi: {
      total: "Total diblokir",
      subnetAccountLimit: "Batas akun tercapai",
      subnetGuestLimit: "Batas tamu tercapai",
      duplicateEmail: "Email ganda",
      disposableEmail: "Email sekali pakai",
      subnetSignupLimit: "Batas daftar tercapai",
    },
    col: {
      value: "Nilai",
      subnet: "Subnet",
      blocked: "Diblokir",
      accountGranted: "Akun ok",
      accountBlocked: "Akun tolak",
      guestGranted: "Tamu ok",
      guestBlocked: "Tamu tolak",
      lastSeen: "Terakhir terlihat",
      domain: "Domain",
      duplicate: "Ganda",
      disposable: "Sekali pakai",
      total: "Total",
    },
    colHint:
      "Akun = kuota akun bulan ini, Tamu = kuota tamu dalam rentang. ok = dapat kredit gratis, tolak = jatah subnet penuh.",
    empty: {
      subnets: "Tidak ada aktivitas subnet dalam rentang ini.",
      domains:
        "Tidak ada pendaftaran ganda atau email sekali pakai dalam rentang ini.",
    },
    limits: {
      accountPerSubnet: "Kuota akun per subnet per bulan",
      guestPerSubnet: "Kuota tamu per subnet per hari",
      guestIpWindow: "Tamu di satu IP berbagi kuota selama (jam)",
      signupLookback: "Pemakaian tamu terbawa ke pendaftaran dari (jam)",
      subnetPrefix: "Ukuran subnet",
      signupsPerSubnet: "Akun baru per subnet per 24 jam",
    },
  },
  figures: {
    title: "Penyalahgunaan kredit gratis",
    description: "Upaya mengambil kredit gratis berkali-kali yang diblokir.",
    blocked: "Upaya penyalahgunaan yang diblokir",
    overTime: "Upaya penyalahgunaan yang diblokir menurut alasan",
    other: "Alasan lain",
  },
};
