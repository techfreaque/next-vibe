import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Rujukan",
  tags: {
    referral: "rujukan",
    admin: "admin",
  },
  post: {
    title: "Alihkan kode rujukan",
    titleShort: "Alihkan kode",
    description:
      "Pindahkan kode rujukan ke akun lain. Pengguna yang sudah mendaftar lewat kode itu tetap terkait dengan kode yang sama. Komisi berikutnya masuk ke pemilik baru, sedangkan penghasilan terdahulu tetap milik penerimanya. Secara bawaan, sistem hanya menjalankan simulasi.",
    fields: {
      code: {
        label: "Kode rujukan",
        description:
          "Kode yang akan dipindahkan, persis seperti yang terdaftar",
        placeholder: "quelllm",
      },
      targetUser: {
        label: "Pemilik baru",
        description: "ID pengguna atau email akun penerima kode",
        placeholder: "creator@example.com",
      },
      dryRun: {
        label: "Simulasi",
        description: "Pratinjau pemindahan tanpa mengubah data",
      },
    },
    response: {
      dryRun: "Simulasi",
      code: "Kode",
      fromUserId: "ID pemilik sebelumnya",
      fromEmail: "Pemilik sebelumnya",
      toUserId: "ID pemilik baru",
      toEmail: "Pemilik baru",
      referralsMoved: "Pengguna rujukan yang dipindahkan",
      selfReferralsKept:
        "Rujukan ke diri sendiri tetap pada pemilik sebelumnya",
      linksMoved: "Tautan terlacak yang dipindahkan",
      linksTotal: "Tautan kampanye yang memakai kode ini",
    },
    widget: {
      back: "Kembali",
      hint: "Komisi masuk ke pemilik kode. Jalankan simulasi terlebih dahulu, lalu nonaktifkan simulasi untuk memindahkan kode.",
      submit: "Alihkan kode",
      preview: "Ini simulasi. Belum ada perubahan.",
      done: "Kode dipindahkan.",
      summary: "{{code}}: {{from}} → {{to}}",
    },
    note: "{{admin}} memindahkan kode rujukan {{code}} dari {{from}} ke {{to}} pada {{at}}. Jumlah pengguna rujukan yang dipindahkan {{referrals}}. Jumlah tautan terlacak yang dipindahkan {{links}}. Penghasilan sebelumnya tetap sama.",
  },
  errors: {
    validation: {
      title: "Masukan tidak valid",
      description: "Periksa kode dan pemilik baru",
    },
    unauthorized: {
      title: "Belum masuk",
      description: "Masuk sebagai admin untuk mengalihkan kode",
    },
    forbidden: {
      title: "Khusus admin",
      description: "Hanya admin yang dapat mengalihkan kode rujukan",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Kode atau pengguna tidak ditemukan",
    },
    conflict: {
      title: "Konflik",
      description: "Kode ini sudah dimiliki oleh akun tujuan",
    },
    server: {
      title: "Kesalahan server",
      description: "Gagal mengalihkan kode",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Permintaan tidak sampai ke server",
    },
    unknown: {
      title: "Kesalahan tidak dikenal",
      description: "Terjadi kesalahan tak terduga",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan terlebih dahulu",
    },
    codeNotFound: "Kode rujukan {{code}} tidak ditemukan",
    userNotFound: "Tidak ada pengguna yang cocok dengan {{target}}",
    alreadyOwner: "{{target}} sudah memiliki kode rujukan {{code}}",
  },
  success: {
    title: "Selesai",
    description: "Kode rujukan dialihkan",
  },
};
