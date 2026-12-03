import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "SSH",

  enums: {
    shell: {
      bash: "/bin/bash",
      zsh: "/usr/bin/zsh",
      sh: "/bin/sh",
      fish: "/usr/bin/fish",
      dash: "/bin/dash",
      nologin: "Tanpa shell login",
    },
  },

  errors: {
    localModeOnly: {
      title: "Hanya mode lokal",
    },
    invalidUsername:
      "Nama pengguna tidak valid. Awali dengan huruf. Karakter berikutnya hanya boleh huruf kecil, angka, atau tanda hubung (maksimal 32 karakter).",
    userAlreadyExists: "Nama pengguna itu sudah dipakai",
    connectionNotFound: "Koneksi SSH tidak ditemukan",
    encryptionFailed: "Enkripsi gagal. JWT_SECRET_KEY mungkin tidak valid",
    connectTimeout: "Koneksi melampaui batas waktu",
    sshAuthFailed: "Autentikasi SSH gagal",
    sshConnectionFailed: "Koneksi SSH gagal",
    sudoAuthFailed:
      "Autentikasi sudo gagal. Kata sandi salah atau hak akses sudo tidak memadai",
    permissionDenied:
      "Akses ditolak. Masukkan kata sandi sudo untuk membuat pengguna sistem operasi",
    fingerprintMismatch:
      "Sidik jari host berubah. Ada kemungkinan serangan MITM. Beri konfirmasi untuk lanjut.",
  },

  post: {
    title: "Buat pengguna Linux",
    titleShort: "Buat pengguna",
    description:
      "Buat akun pengguna sistem operasi baru. Menjalankan useradd di host tujuan. Khusus admin.",
    fields: {
      connectionId: {
        label: "Koneksi SSH",
        description:
          "Pilih server tempat akun akan dibuat. Kosongkan untuk memakai koneksi bawaan atau mode lokal.",
        placeholder: "Pilih koneksi…",
      },
      username: {
        label: "Nama pengguna",
        description:
          "Awali dengan huruf. Karakter berikutnya hanya boleh huruf kecil, angka, atau tanda hubung. Maksimal 32 karakter.",
        placeholder: "alice",
      },
      groups: {
        label: "Grup tambahan",
        description:
          "Grup tambahan untuk pengguna (opsional, pisahkan dengan koma). Contoh: docker, www-data.",
        placeholder: "docker,www-data",
      },
      shell: {
        label: "Shell login",
        description:
          "Shell yang terbuka saat pengguna ini masuk secara interaktif.",
      },
      homeDir: {
        label: "Direktori home",
        description:
          "Jalur ke direktori home pengguna. Jika dikosongkan, jalurnya /home/<username>.",
        placeholder: "/home/alice",
      },
      sudoAccess: {
        label: "Berikan akses sudo",
        description:
          "Tambahkan pengguna ke grup sudo agar bisa menjalankan perintah sebagai root. Gunakan dengan hati-hati.",
      },
      sudoPassword: {
        label: "Kata sandi sudo",
        description:
          "Kata sandi sudo untuk menjalankan useradd dengan hak akses tambahan. Kosongkan jika sudo sudah diatur tanpa kata sandi.",
        placeholder: "Masukkan kata sandi sudo…",
      },
    },
    response: {
      ok: { title: "Berhasil" },
      uid: { title: "UID" },
      gid: { title: "GID" },
      homeDirectory: { title: "Direktori home" },
      shell: { title: "Shell" },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian formulir, lalu coba lagi",
      },
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Akses admin diperlukan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Mode lokal belum diaktifkan di server ini",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal membuat akun pengguna",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Koneksi SSH tidak ditemukan",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan yang tidak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Nama pengguna sudah dipakai",
        description: "Nama pengguna ini sudah dipakai di server",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Server tidak dapat dijangkau",
      },
      timeout: {
        title: "Batas waktu",
        description: "Permintaan melampaui batas waktu",
      },
    },
    success: {
      title: "Pengguna dibuat",
      description: "Akun pengguna sistem operasi berhasil dibuat",
    },
    submitButton: {
      text: "Buat pengguna",
      loadingText: "Membuat…",
    },
  },
  widget: {
    title: "Buat pengguna Linux",
    createButton: "Buat pengguna",
    creating: "Membuat…",
    sudoWarning:
      "Akses sudo memberi pengguna hak setara root. Berikan akses ini hanya kepada pengguna yang sepenuhnya Anda percayai.",
  },
};
