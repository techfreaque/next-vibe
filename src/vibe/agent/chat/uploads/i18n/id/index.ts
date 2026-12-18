import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "AI",
  tags: {
    uploads: "Unggahan",
  },
  start: {
    title: "Mulai unggahan besar",
    description:
      "Mengunggah video atau audio yang terlalu besar untuk satu pesan.",
    container: {
      title: "Mulai unggahan besar",
      description:
        "Mengunggah video atau audio yang terlalu besar untuk satu pesan.",
    },
    threadId: {
      label: "ID chat",
      description: "Chat tujuan file.",
    },
    rootFolderId: {
      label: "Folder utama",
      description: "Folder chat. Unggahan mode penyamaran milik browser ini.",
    },
    filename: {
      label: "Nama file",
      description: "Nama file yang dipilih.",
    },
    mimeType: {
      label: "Jenis file",
      description: "Tipe MIME file.",
      validation: "Hanya file video dan audio yang memakai unggahan besar.",
    },
    size: {
      label: "Ukuran dalam byte",
      description: "Ukuran pasti file.",
      validation: "File melebihi batas unggahan.",
    },
    response: {
      uploadToken: "Token unggahan",
      partSize: "Byte per bagian",
      partCount: "Jumlah bagian",
    },
    success: {
      title: "Unggahan dimulai",
      description: "Sekarang kirim bagian-bagiannya.",
    },
    errors: {
      validation: {
        title: "Unggahan tidak valid",
        description: "Periksa file lalu coba lagi.",
      },
      network: {
        title: "Koneksi terputus",
        description: "Unggahan terhenti. Coba lagi.",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk atau muat ulang halaman, lalu coba lagi.",
      },
      forbidden: {
        title: "Tidak diizinkan",
        description: "Unggahan ini milik orang lain.",
      },
      notFound: {
        title: "Unggahan tidak ditemukan",
        description: "Mulai unggahan dari awal.",
      },
      server: {
        title: "Unggahan gagal",
        description: "Penyimpanan tidak menerima file. Coba lagi.",
      },
      unknown: {
        title: "Unggahan gagal",
        description: "Terjadi kesalahan. Coba lagi.",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Selesaikan atau batalkan unggahan dulu.",
      },
      conflict: {
        title: "Konflik unggahan",
        description: "Unggahan ini sudah selesai. Mulai yang baru.",
      },
    },
  },
  part: {
    title: "Unggah bagian",
    description: "Menyimpan satu bagian dari unggahan besar.",
    container: {
      title: "Unggah bagian",
      description: "Menyimpan satu bagian dari unggahan besar.",
    },
    uploadToken: {
      label: "Token unggahan",
      description: "Token bertanda tangan dari langkah awal.",
    },
    partNumber: {
      label: "Nomor bagian",
      description: "Urutan bagian ini, mulai dari 1.",
    },
    chunk: {
      label: "Data bagian",
      description: "Byte bagian ini.",
      validation: "Bagian kosong atau melebihi ukuran yang diizinkan.",
    },
    response: {
      etag: "Checksum bagian",
    },
    success: {
      title: "Bagian tersimpan",
      description: "Bagian disimpan.",
    },
    errors: {
      validation: {
        title: "Unggahan tidak valid",
        description: "Periksa file lalu coba lagi.",
      },
      network: {
        title: "Koneksi terputus",
        description: "Unggahan terhenti. Coba lagi.",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk atau muat ulang halaman, lalu coba lagi.",
      },
      forbidden: {
        title: "Tidak diizinkan",
        description: "Unggahan ini milik orang lain.",
      },
      notFound: {
        title: "Unggahan tidak ditemukan",
        description: "Mulai unggahan dari awal.",
      },
      server: {
        title: "Unggahan gagal",
        description: "Penyimpanan tidak menerima file. Coba lagi.",
      },
      unknown: {
        title: "Unggahan gagal",
        description: "Terjadi kesalahan. Coba lagi.",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Selesaikan atau batalkan unggahan dulu.",
      },
      conflict: {
        title: "Konflik unggahan",
        description: "Unggahan ini sudah selesai. Mulai yang baru.",
      },
    },
  },
  complete: {
    title: "Selesaikan unggahan besar",
    description: "Menggabungkan semua bagian menjadi satu file tersimpan.",
    container: {
      title: "Selesaikan unggahan besar",
      description: "Menggabungkan semua bagian menjadi satu file tersimpan.",
    },
    uploadToken: {
      label: "Token unggahan",
      description: "Token bertanda tangan dari langkah awal.",
    },
    parts: {
      label: "Bagian",
      description: "Setiap nomor bagian beserta checksum-nya.",
    },
    response: {
      fileUrl: "Tautan file",
      fileId: "ID file",
      filename: "Nama file",
      mimeType: "Jenis file",
      size: "Ukuran dalam byte",
    },
    success: {
      title: "Unggahan selesai",
      description: "File siap dilampirkan.",
    },
    errors: {
      validation: {
        title: "Unggahan tidak valid",
        description: "Periksa file lalu coba lagi.",
      },
      network: {
        title: "Koneksi terputus",
        description: "Unggahan terhenti. Coba lagi.",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk atau muat ulang halaman, lalu coba lagi.",
      },
      forbidden: {
        title: "Tidak diizinkan",
        description: "Unggahan ini milik orang lain.",
      },
      notFound: {
        title: "Unggahan tidak ditemukan",
        description: "Mulai unggahan dari awal.",
      },
      server: {
        title: "Unggahan gagal",
        description: "Penyimpanan tidak menerima file. Coba lagi.",
      },
      unknown: {
        title: "Unggahan gagal",
        description: "Terjadi kesalahan. Coba lagi.",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Selesaikan atau batalkan unggahan dulu.",
      },
      conflict: {
        title: "Konflik unggahan",
        description: "Unggahan ini sudah selesai. Mulai yang baru.",
      },
    },
  },
  errors: {
    fileTypeNotAllowed: "File jenis {{fileType}} tidak bisa dilampirkan.",
    storageFailed: "Penyimpanan tidak menerima file. Coba lagi.",
    partMismatch:
      "Satu bagian file tiba dengan ukuran yang salah. Kirim file lagi.",
    partsIncomplete: "Tidak semua bagian file tiba. Kirim file lagi.",
    sessionExpired: "Unggahan ini kedaluwarsa. Kirim file lagi.",
    sessionInvalid: "Unggahan ini tidak valid. Kirim file lagi.",
    uploadInterrupted:
      "Unggahan file belum selesai. Periksa koneksi lalu kirim lagi.",
  },
};
