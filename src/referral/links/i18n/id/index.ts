import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Rujukan",
  tags: {
    referral: "rujukan",
    links: "tautan",
  },
  get: {
    title: "Pelacakan tautan rujukan saya",
    titleShort: "Pelacakan tautan rujukan",
    description:
      "Gunakan satu tautan rujukan per penempatan. Lihat kunjungan, pendaftaran, dan penghasilan untuk masing-masing tautan.",
    response: {
      links: "Tautan",
    },
    widget: {
      title: "Pelacakan tautan rujukan",
      subtitle:
        "Pakai satu tautan untuk tiap penempatan. Lihat video, postingan, atau buletin mana yang menghasilkan komisi.",
      create: "Buat tautan",
      refresh: "Muat ulang",
      loading: "Memuat tautan Anda...",
      copy: "Salin",
      copied: "Disalin",
      visits: "Kunjungan",
      signups: "Pendaftaran",
      paid: "Pengguna berbayar",
      earned: "Penghasilan",
      pending: "{{amount}} tertunda",
      code: "Kode {{code}}",
      landsOn: "Menuju {{path}}",
      empty: {
        title: "Belum ada tautan rujukan",
        hint: "Buat satu tautan per video, postingan, atau edisi buletin. Kunjungan, pendaftaran, dan pembayaran dihitung untuk tiap tautan.",
        cta: "Buat tautan pertama",
      },
      cli: {
        header: "{{count}} tautan rujukan",
        funnel:
          "{{visits}} kunjungan, {{signups}} pendaftaran, {{paid}} pengguna berbayar, penghasilan {{earned}} ({{pending}} tertunda)",
      },
    },
  },
  post: {
    title: "Buat tautan rujukan",
    titleShort: "Buat tautan",
    description:
      "Buat satu tautan rujukan per penempatan. Tautan berisi kode rujukan dan tag UTM agar kunjungan, pendaftaran, dan pembayaran bisa dihitung per tautan.",
    submit: "Buat tautan",
    fields: {
      name: {
        label: "Nama",
        description:
          "Beri nama sesuai tempat Anda membagikannya. Hanya Anda yang bisa melihat nama ini.",
        placeholder: "Ulasan YouTube, November",
      },
      source: {
        label: "Tempat membagikan tautan",
        description:
          "Platform atau situs, misalnya youtube, newsletter, atau x",
        placeholder: "youtube",
      },
      campaign: {
        label: "Kampanye",
        description:
          "Kelompokkan tautan, misalnya untuk satu video atau satu edisi buletin. Opsional.",
        placeholder: "uncensored-ai-review",
      },
      medium: {
        label: "Media",
        description: "Jenis penempatan. Nilai bawaannya referral.",
        placeholder: "video",
      },
      destinationPath: {
        label: "Halaman tujuan",
        description: "Path di situs ini yang akan dibuka pengunjung",
        placeholder: "/",
      },
      code: {
        label: "Kode rujukan",
        description:
          "Pilih salah satu kode Anda. Jika kosong, kode aktif pertama akan dipakai.",
        placeholder: "MYCODE",
      },
    },
    response: {
      id: "ID tautan",
      url: "Tautan",
      code: "Kode rujukan",
    },
    widget: {
      back: "Kembali",
      hint: "Pakai satu tautan untuk tiap penempatan agar Anda tahu mana yang mendatangkan pengguna berbayar.",
      presets: "Di mana tautan ini akan dibagikan?",
      created: "Tautan Anda siap",
      copy: "Salin",
      copied: "Disalin",
    },
  },
  errors: {
    validation: {
      title: "Masukan tidak valid",
      description: "Periksa kolom yang ditandai",
    },
    unauthorized: {
      title: "Belum masuk",
      description: "Masuk untuk mengelola tautan Anda",
    },
    forbidden: {
      title: "Tidak diizinkan",
      description: "Anda tidak memiliki izin untuk mengelola tautan ini",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Tautan itu tidak ditemukan",
    },
    conflict: {
      title: "Konflik",
      description:
        "Data berubah sejak terakhir dimuat. Muat ulang dan coba lagi.",
    },
    server: {
      title: "Kesalahan server",
      description: "Gagal menyelesaikan permintaan",
    },
    network: {
      title: "Gangguan jaringan",
      description: "Permintaan tidak sampai ke server",
    },
    unknown: {
      title: "Kesalahan tak dikenal",
      description: "Terjadi kegagalan tak terduga",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan terlebih dahulu",
    },
    noCode:
      "Buat kode rujukan dulu. Kode itu dipakai untuk membuat tautan rujukan.",
    notYourCode: "Kode {{code}} bukan salah satu kode rujukan aktif Anda",
    invalidDestination:
      "Path tujuan harus diawali / dan mengarah ke halaman di situs ini",
  },
  success: {
    title: "Selesai",
    description: "Tautan siap",
  },
};
