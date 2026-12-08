import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    studio: "Media Studio",
    defaults: "Default",
  },

  get: {
    title: "Default Studio",
    titleShort: "Default Studio",
    description:
      "Model dan format yang dipakai Studio gambar dan video saat dibuka. Juga berlaku saat panggilan generate_image atau generate_video tidak mengisi suatu kolom. Nilai yang diisi di panggilan selalu menang.",
    response: {
      image: "Gambar",
      video: "Video",
      model: "Model",
      aspectRatio: "Rasio aspek",
      size: "Ukuran",
      quality: "Kualitas",
      duration: "Durasi dalam detik",
      resolution: "Resolusi",
    },
    success: {
      title: "Default dimuat",
      description: "Default Studio yang kamu simpan.",
    },
  },

  post: {
    title: "Simpan default Studio",
    titleShort: "Simpan default",
    description:
      "Menyimpan model dan format awal sebuah alat Studio. Kirim set lengkap untuk alat itu: kolom yang dikosongkan tidak punya default. Yang tidak didukung model pilihan dilewati, tidak pernah dipaksakan.",
    fields: {
      kind: {
        label: "Alat",
        description: "image atau video.",
        image: "Gambar",
        video: "Video",
      },
      model: {
        label: "Model",
        description:
          "ID model dari katalog gambar atau video, misalnya qwen-edit. Kosong = pilihan biasa.",
      },
      aspectRatio: {
        label: "Rasio aspek",
        description:
          'Rasio default, misalnya 9:16. "auto" = tidak mengirim rasio, model yang menentukan (model edit mempertahankan bentuk gambar sumber).',
        auto: "Tidak diatur (model yang menentukan)",
        r1x1: "1:1",
        r16x9: "16:9",
        r9x16: "9:16",
        r4x3: "4:3",
        r3x4: "3:4",
        r3x2: "3:2",
        r2x3: "2:3",
        r21x9: "21:9",
        r9x21: "9:21 (video)",
      },
      size: {
        label: "Ukuran",
        description: "Khusus gambar. Untuk model dengan ukuran tetap.",
        square: "Persegi 1024",
        landscape: "Mendatar 1792",
        portrait: "Tegak 1792",
      },
      quality: {
        label: "Kualitas",
        description: "Khusus gambar. Untuk model dengan pengaturan kualitas.",
        standard: "Standar",
        hd: "HD",
      },
      duration: {
        label: "Durasi dalam detik",
        description: "Khusus video, misalnya 5 atau 10.",
      },
      resolution: {
        label: "Resolusi",
        description: "Khusus video, misalnya 720p atau 1080p.",
      },
    },
    submit: "Simpan default",
    success: {
      title: "Default disimpan",
      description: "Mulai sekarang Studio dibuka dengan pengaturan ini.",
    },
    errors: {
      wrongKind: "{{field}} tidak berlaku untuk default {{kind}}.",
      unknownModel: "{{model}} bukan model {{kind}}.",
      ratio: "Rasio {{ratio}} tidak tersedia untuk gambar.",
    },
  },

  widget: {
    empty: "Belum ada default. Studio dibuka dengan pilihan biasanya.",
    notSet: "Tidak diatur",
    usual: "Pilihan biasa",
    secondsValue: "{{seconds}} dtk",
    openStudio: "Buka Studio {{kind}}",
    loading: "Memuat default…",
  },

  errors: {
    validation: {
      title: "Default tidak valid",
      description: "Periksa alat, model, dan format, lalu coba lagi.",
    },
    unauthorized: {
      title: "Belum masuk",
      description: "Masuk untuk menyimpan default Studio.",
    },
    forbidden: {
      title: "Tidak ada akses",
      description: "Kamu hanya bisa mengubah default milikmu sendiri.",
    },
    notFound: {
      title: "Belum ada yang disimpan",
      description: "Belum ada default Studio yang disimpan.",
    },
    server: {
      title: "Gagal menyimpan",
      description: "Default kamu tidak bisa disimpan. Coba lagi.",
    },
    network: {
      title: "Koneksi terputus",
      description: "Periksa koneksi lalu coba lagi.",
    },
    unknown: {
      title: "Terjadi kesalahan",
      description: "Coba lagi.",
    },
    conflict: {
      title: "Diubah di tempat lain",
      description:
        "Default kamu berubah di tab lain. Muat ulang lalu coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahanmu dulu.",
    },
  },
};
