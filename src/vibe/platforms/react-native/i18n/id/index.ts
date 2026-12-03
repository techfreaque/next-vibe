import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  errors: {
    missingUrlParam:
      "Parameter URL {{paramName}} tidak ada untuk endpoint {{endpoint}}",
    urlConstructionFailed: "Gagal menyusun URL: {{error}}",
    validationFailed: "Validasi gagal: {{error}}",
    htmlResponseReceived:
      "{{url}} mengirim respons HTML saat JSON diharapkan (status {{status}}). Pastikan server API berjalan dan endpoint tersedia.",
    networkError: "Terjadi kesalahan jaringan: {{error}}",
    failedToLoadPage: "Gagal memuat halaman",
  },
  generate: {
    post: {
      title: "Buat indeks Expo",
      titleShort: "Indeks Expo",
      description:
        "Buat pembungkus kompatibilitas Expo Router untuk halaman Next.js",
      response: {
        fields: {
          success: "Berhasil",
          created: "File yang dibuat",
          skipped: "File yang dilewati",
          errors: "Kesalahan",
          message: "Pesan",
        },
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "Parameter permintaan tidak valid",
        },
        unauthorized: {
          title: "Akses ditolak",
          description: "Anda tidak diizinkan melakukan tindakan ini",
        },
        server: {
          title: "Kesalahan server",
          description: "Terjadi kesalahan saat membuat indeks",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Terjadi gangguan jaringan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak punya izin untuk melakukan tindakan ini",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Direktori sumber tidak ditemukan",
        },
        unknown: {
          title: "Kesalahan tidak dikenal",
          description: "Terjadi kesalahan yang tidak diketahui",
        },
        conflict: {
          title: "Konflik",
          description: "Terjadi konflik",
        },
      },
      success: {
        title: "Berhasil",
        description:
          "{{created}} file dibuat, {{skipped}} file dilewati, {{errors}} kesalahan",
      },
    },
  },
};
