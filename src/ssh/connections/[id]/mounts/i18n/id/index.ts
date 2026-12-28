import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "SSH",

  errors: {
    noRowReturned: "Tidak ada baris yang dikembalikan dari proses simpan",
    notYourConnection: "Koneksi ini bukan milik Anda",
    mountNotFound: "Mount tidak ditemukan",
  },

  list: {
    title: "Direktori terpasang",
    titleShort: "Mount",
    description:
      "Pintasan direktori bernama untuk koneksi ini. Setiap mount tampil sebagai /ssh/<connection>/<name>/ di cortex. Terminal dimulai di direktori mount bawaan. Masukkan UUID koneksi di id.",
    fields: {
      connectionId: {
        label: "Koneksi",
        description: "Koneksi SSH pemilik mount ini",
      },
    },
    response: {
      mounts: { title: "Mount" },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa input lalu coba lagi",
      },
      unauthorized: { title: "Perlu masuk", description: "Harus masuk" },
      forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
      server: {
        title: "Kesalahan server",
        description: "Gagal memuat daftar mount",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Koneksi tidak ditemukan",
      },
      unknown: {
        title: "Kesalahan tak terduga",
        description: "Terjadi kesalahan yang tidak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Nama mount sudah ada pada koneksi ini",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Server tidak dapat dijangkau",
      },
    },
    success: {
      title: "Mount dimuat",
      description: "Daftar mount direktori untuk koneksi ini",
    },
  },

  create: {
    title: "Tambah mount",
    titleShort: "Tambah mount",
    description:
      "Tambahkan pintasan folder. Masukkan UUID koneksi di id dan lokasi absolut folder di mesin jarak jauh di path. Pintasan memakai nama folder terakhir pada lokasi tersebut.",
    fields: {
      connectionId: {
        label: "ID koneksi",
        description: "Koneksi SSH tujuan penambahan mount",
      },
      path: {
        label: "Jalur direktori",
        description:
          "Jalur absolut di mesin, mis. /home/deploy/project. Segmen cortex = nama folder akhir. Menjadi direktori kerja awal terminal bila dijadikan bawaan.",
        placeholder: "/home/user/project",
      },
      isDefault: {
        label: "Mount bawaan",
        description:
          "Sesi terminal baru dimulai di direktori ini. Hanya satu mount bawaan per koneksi.",
      },
    },
    response: {
      id: { title: "ID mount" },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa kolom formulir lalu coba lagi",
      },
      unauthorized: { title: "Perlu masuk", description: "Harus masuk" },
      forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
      server: {
        title: "Kesalahan server",
        description: "Gagal menyimpan mount",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Koneksi tidak ditemukan",
      },
      unknown: {
        title: "Kesalahan tak terduga",
        description: "Terjadi kesalahan yang tidak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Nama sudah dipakai",
        description: "Mount dengan nama ini sudah ada pada koneksi ini",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Server tidak dapat dijangkau",
      },
    },
    success: {
      title: "Mount ditambahkan",
      description: "Mount direktori berhasil ditambahkan",
    },
  },

  detail: {
    titleGet: "Mount",
    titleShortGet: "Mount",
    descriptionGet: "Lihat pintasan direktori terpasang.",
    titlePatch: "Edit mount",
    titleShortPatch: "Edit mount",
    descriptionPatch: "Ganti nama atau pindahkan pintasan direktori terpasang.",
    titleDelete: "Hapus mount",
    titleShortDelete: "Hapus mount",
    descriptionDelete: "Hapus pintasan mount direktori dari koneksi ini.",
    fields: {
      mountId: {
        label: "ID mount",
        description: "Pengenal unik mount ini",
      },
      path: {
        label: "Jalur direktori",
        description:
          "Jalur absolut di mesin. Segmen cortex = nama folder akhir.",
        placeholder: "/home/user/project",
      },
      isDefault: {
        label: "Mount bawaan",
        description: "Sesi terminal baru dimulai di direktori ini",
      },
    },
    response: {
      id: { title: "ID mount" },
      name: { title: "Nama" },
      path: { title: "Jalur" },
      isDefault: { title: "Bawaan" },
      createdAt: { title: "Dibuat" },
      updatedAt: { title: "Diperbarui" },
      deleted: { title: "Dihapus" },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa input lalu coba lagi",
      },
      unauthorized: { title: "Perlu masuk", description: "Harus masuk" },
      forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
      server: {
        title: "Kesalahan server",
        description: "Gagal memperbarui mount",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Mount tidak ditemukan",
      },
      unknown: {
        title: "Kesalahan tak terduga",
        description: "Terjadi kesalahan yang tidak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Nama sudah dipakai",
        description: "Mount dengan nama ini sudah ada pada koneksi ini",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Server tidak dapat dijangkau",
      },
    },
    successGet: { title: "Mount dimuat", description: "Detail mount" },
    successPatch: {
      title: "Mount diperbarui",
      description: "Mount berhasil diperbarui",
    },
    successDelete: {
      title: "Mount dihapus",
      description: "Mount berhasil dihapus",
    },
    widget: {
      confirmDelete: "Hapus mount ini?",
    },
  },

  widget: {
    noMounts: "Belum ada mount dikonfigurasi",
    noMountsHint:
      "Tambahkan mount untuk membuat pintasan direktori. Terminal akan dimulai di direktori mount bawaan.",
    addMount: "Tambah mount",
    defaultBadge: "bawaan",
    cortexPath: "Jalur cortex",
    cortexPathPrefix: "/ssh/…/",
    pathArrow: "→",
  },
};
