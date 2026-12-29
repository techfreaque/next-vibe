import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    support: "Dukungan",
  },
  fields: {
    owner: {
      label: "Pemilik",
      description: "ID pengguna atau lead pemilik file.",
    },
    file: {
      label: "File",
      description: "Referensi file dari daftar: folder/nama.",
    },
  },
  get: {
    title: "Cari file buatan seorang pengguna",
    titleShort: "File pengguna",
    description:
      "Menampilkan gambar, video, dan audio tersimpan milik pengguna atau tamu: waktu, model, ukuran, dan biaya. Tanpa prompt, tanpa pratinjau. Untuk yang sudah membayar tetapi tidak bisa membuka filenya.",
    fields: {
      owner: {
        label: "Pengguna, tamu, atau pemotongan kredit",
        description:
          "ID pengguna, email, ID lead, ID generasi, atau ID pemotongan kredit.",
      },
      page: "Halaman",
      lookup: "Ditemukan lewat",
      userId: "ID pengguna",
      leadId: "ID lead",
      sharedLeads: "Browser bersama",
      createdAt: "Dibuat",
      kind: "Jenis",
      size: "Ukuran",
      model: "Model",
      credits: "Kredit",
      hidden: "Tidak ditampilkan",
    },
    success: {
      title: "File ditemukan",
      description: "File tersimpan milik pemilik ada di bawah.",
    },
  },
  post: {
    title: "Buat tautan ke file pengguna",
    titleShort: "Tautan file",
    description:
      "Membuat tautan unduhan ke satu file tersimpan, berlaku 7 hari, untuk dikirim ke pemiliknya. Setiap tautan dicatat bersama admin, pemilik, dan filenya.",
    fields: {
      url: "Tautan unduhan",
      expiresAt: "Berlaku sampai",
    },
    success: {
      title: "Tautan dibuat",
      description:
        "Kirim hanya ke pemiliknya. Siapa pun yang punya tautan ini bisa membuka file.",
    },
  },
  widget: {
    search: "Cari file",
    previous: "Sebelumnya",
    next: "Berikutnya",
    pageOf: "Halaman {{page}} dari {{count}}",
    empty: {
      title: "Tidak ada file buatan",
      message:
        "Tidak ada yang tersimpan untuk pemilik atau pemotongan ini. File lama mungkin tidak muncul lewat pemotongan: cari dengan ID pengguna atau lead.",
    },
    sharedHint:
      "Beberapa akun pernah masuk di browser ini, jadi filenya tidak ada di sini. Cari ID lead atau pemotongannya langsung:",
    hidden:
      "{{count}} file unggahan atau terhapus di halaman ini tidak ditampilkan.",
    createLink: "Buat tautan 7 hari",
    copy: "Salin tautan",
    copied: "Tersalin",
    copyFailed: "Gagal menyalin. Pilih tautannya dan salin sendiri.",
    validUntil: "Berlaku sampai {{date}}",
    byTime: "dicocokkan menurut waktu",
    credits: "{{credits}} kredit",
    unknownModel: "Model tidak diketahui",
    privacy: "Hanya metadata. Karya pengguna tetap privat.",
    allFiles: "Semua file pemilik ini",
    lookup: {
      user: "Pengguna",
      lead: "Tamu atau browser",
      generation: "Generasi",
      charge: "Pemotongan kredit",
    },
    kind: {
      image: "Gambar",
      video: "Video",
      audio: "Audio",
      other: "Lainnya",
    },
  },
  errors: {
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk dengan akun admin.",
    },
    forbidden: {
      title: "Khusus admin",
      description: "Hanya admin yang bisa mencari file dan membuat tautan.",
    },
    server: {
      title: "Pencarian gagal",
      description: "Cek log server untuk penyebabnya.",
    },
    unknown: {
      title: "Terjadi kesalahan",
      description: "Cek log server untuk penyebabnya.",
    },
    validation: {
      title: "Periksa isian",
      description:
        "Masukkan ID pengguna, lead, generasi, atau pemotongan kredit, atau alamat email.",
    },
    notFound: {
      title: "Pemilik tidak ditemukan",
      description:
        "Tidak ada pengguna, lead, generasi, atau pemotongan yang cocok.",
    },
    conflict: {
      title: "File berubah",
      description: "Cari lagi untuk melihat file terbaru.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Permintaan tidak sampai ke server. Coba lagi.",
    },
    unsaved: {
      title: "Perubahan belum disimpan",
      description: "Kirim atau batalkan formulir dulu.",
    },
    fileNotFound:
      "File buatan ini tidak ada di penyimpanan. Mungkin sudah dihapus.",
    ownerMismatch: "File ini bukan milik pemilik ini. Tautan tidak dibuat.",
  },
};
