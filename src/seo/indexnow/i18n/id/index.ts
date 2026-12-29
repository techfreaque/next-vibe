import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Kirim URL lewat IndexNow",
    titleShort: "IndexNow",
    description:
      "Beri tahu Bing, Yandex, Seznam, Naver, dan Yep tentang setiap URL sitemap yang baru atau berubah. Hanya berjalan di produksi dan melewati URL yang sudah dikirim.",
    tag: "SEO",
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
  widget: {
    intro:
      "Periksa halaman mana dalam peta situs yang masih perlu dikirim ke IndexNow.",
    url: "URL halaman",
    urlHelp:
      "Kosongkan kolom untuk memeriksa seluruh peta situs. Anda juga bisa memasukkan URL lengkap atau jalur seperti /en-GLOBAL/story.",
    checkUrl: "Periksa halaman ini",
    checkSitemap: "Periksa URL yang belum dikirim",
    working: "Memeriksa peta situs…",
    submissionOptions: "Opsi pengiriman",
    clearUrl: "Hapus URL halaman untuk mengirim pembaruan peta situs.",
    submitHelp:
      "Hanya situs yang sudah tayang yang dapat memberi tahu mesin pencari.",
    submit: "Kirim URL baru dan yang berubah",
    cancel: "Batal",
    indexingNote:
      "IndexNow menunjukkan bahwa URL telah dikirim. Mesin pencari menentukan apakah halaman akan diindeks.",
    checkedUrl: "Halaman yang diperiksa",
    inSitemap: "Ada di peta situs dan menunggu pengiriman",
    alreadySent: "Versi ini sudah dikirim ke IndexNow",
    outsideSitemap: "Halaman ini tidak ada di peta situs",
  },
  enums: {
    status: {
      submitted: "Terkirim",
      unchanged: "Tidak ada yang baru",
      dryRun: "Peta situs sudah diperiksa",
      notProduction: "Dilewati (di luar produksi)",
    },
  },
  task: {
    description:
      "Setiap 15 menit, kirim URL sitemap yang baru atau berubah ke IndexNow (Bing, Yandex, dan mitra).",
  },
};
