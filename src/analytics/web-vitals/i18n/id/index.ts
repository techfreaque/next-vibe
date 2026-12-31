import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/id";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    measurements: "Pengukuran kecepatan halaman",
  },
  ...analyticsTranslations,
  category: "Analitik",
  tags: {
    performance: "Performa",
    seo: "SEO",
  },

  enums: {
    metric: {
      lcp: "Largest Contentful Paint",
      inp: "Interaction to Next Paint",
      cls: "Cumulative Layout Shift",
      ttfb: "Time to First Byte",
      fcp: "First Contentful Paint",
    },
    rating: {
      good: "Baik",
      needsImprovement: "Perlu ditingkatkan",
      poor: "Buruk",
    },
    device: {
      mobile: "Perangkat seluler",
      desktop: "Desktop",
    },
    pageType: {
      storyHome: "Beranda",
      storyPage: "Halaman cerita",
      blogIndex: "Daftar artikel blog",
      blogPost: "Artikel blog",
      storyCompare: "Halaman perbandingan",
      models: "Daftar model",
      modelDetail: "Halaman model",
      modelCompare: "Perbandingan model",
      modelChangelog: "Riwayat perubahan model",
      skill: "Halaman skill",
      skills: "Daftar skill",
      docs: "Dokumentasi",
      help: "Bantuan",
      pricing: "Harga",
      create: "Pembuatan media",
      threads: "Obrolan",
      account: "Akun",
      tools: "Alat",
      other: "Lainnya",
    },
  },

  fields: {
    metric: "Metrik",
    value: "Nilai",
    rating: "Penilaian",
    navigationType: "Jenis navigasi",
    path: "Path halaman",
    device: "Perangkat",
    metrics: "Pengukuran",
    days: "Hari",
    pageType: "Jenis halaman",
    samples: "Sampel",
    p75: "p75",
    goodShare: "Baik",
    poorShare: "Buruk",
  },

  post: {
    title: "Laporkan Web Vitals",
    titleShort: "Laporkan Web Vitals",
    description:
      "Simpan Core Web Vitals (LCP, INP, CLS, TTFB, FCP) dari satu tayangan halaman oleh pengguna.",
    recorded: "Tersimpan",
    success: {
      title: "Web Vitals tersimpan",
      description: "Hasil pengukuran tersimpan.",
    },
  },

  get: {
    title: "Web Vitals",
    titleShort: "Web Vitals",
    description:
      "Core Web Vitals dari kunjungan pengguna menurut jenis halaman, dengan p75 serta persentase kunjungan berkinerja baik dan buruk.",
    empty: "Belum ada pengukuran pada periode ini.",
    since: "Sejak",
    total: "Pengukuran",
    targets:
      "Target p75 untuk LCP di bawah 2,5 dtk, INP di bawah 200 ms, dan CLS di bawah 0,1.",
    success: {
      title: "Web Vitals berhasil dimuat",
      description: "Pengukuran dari kunjungan pengguna menurut jenis halaman.",
    },
  },

  errors: {
    validation: {
      title: "Hasil pengukuran tidak valid",
      description: "Periksa nilai yang dikirim.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Permintaan tidak sampai ke server.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk melihat laporan ini.",
    },
    forbidden: {
      title: "Tidak ada akses",
      description: "Khusus admin.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Tidak ada hasil.",
    },
    server: {
      title: "Kesalahan server",
      description: "Hasil pengukuran tidak dapat diproses.",
    },
    unknown: {
      title: "Kesalahan tidak dikenal",
      description: "Terjadi kesalahan tak terduga.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan terlebih dahulu.",
    },
    conflict: {
      title: "Konflik",
      description: "Data telah berubah sejak terakhir dimuat.",
    },
  },
  figures: {
    title: "Kecepatan halaman",
    description:
      "Seberapa cepat halaman dimuat dan bereaksi bagi pengunjung sungguhan, menurut jenis halaman.",
    phones: "Kecepatan halaman di ponsel",
    desktop: "Kecepatan halaman di desktop",
    visible: "Waktu muat",
    reaction: "Waktu respons",
    shift: "Pergeseran tata letak",
  },
};
