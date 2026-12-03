import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Kirim URL lewat IndexNow",
    titleShort: "IndexNow",
    description:
      "Beri tahu Bing, Yandex, Seznam, Naver, dan Yep tentang setiap URL sitemap yang baru atau berubah. Hanya berjalan di produksi dan melewati URL yang sudah dikirim.",
    tag: "SEO",
    container: {
      title: "Proses IndexNow",
      description: "URL yang dikirim ke mesin pencari",
    },
    fields: {
      force: {
        label: "Kirim ulang semua URL",
        description:
          "Kirim ulang semua URL sitemap, termasuk yang belum berubah.",
      },
      dryRun: {
        label: "Simulasi",
        description: "Hitung URL yang menunggu tanpa mengirimkannya.",
      },
    },
    response: {
      status: "Status",
      host: "Host",
      totalUrls: "URL sitemap",
      pendingUrls: "URL menunggu pengiriman",
      submittedUrls: "URL yang dikirim",
      requests: "Permintaan terkirim",
    },
    errors: {
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk sebagai admin untuk mengirim URL.",
      },
      forbidden: {
        title: "Khusus admin",
        description: "Hanya admin yang dapat mengirim URL ke IndexNow.",
      },
      server: {
        title: "Pengiriman gagal",
        description:
          "IndexNow menolak pengiriman atau sitemap gagal dibuat. Periksa log server.",
      },
      unknown: {
        title: "Kesalahan tak terduga",
        description: "Terjadi kesalahan saat mengirim URL.",
      },
      validation: {
        title: "Masukan tidak valid",
        description: "Periksa opsi yang dikirim.",
      },
      keyUnreachable: {
        title: "Berkas kunci tidak dapat diakses",
        description:
          "Berkas kunci IndexNow di root situs tidak mengembalikan status 200 beserta kuncinya. Tidak ada URL yang dikirim. Periksa log server.",
      },
      network: {
        title: "IndexNow tidak dapat dijangkau",
        description:
          "API IndexNow tidak merespons. Sistem akan mencoba mengirim URL yang tertunda pada proses berikutnya.",
      },
    },
    success: { title: "Selesai", description: "Proses IndexNow selesai." },
  },
  enums: {
    status: {
      submitted: "Terkirim",
      unchanged: "Tidak ada yang baru",
      dryRun: "Simulasi",
      notProduction: "Dilewati (di luar produksi)",
    },
  },
  task: {
    description:
      "Setiap 15 menit, kirim URL sitemap yang baru atau berubah ke IndexNow (Bing, Yandex, dan mitra).",
  },
};
