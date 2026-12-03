import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Operasi Docker",
  titleShort: "Basis data Docker",
  description: "Jalankan perintah Docker dan kelola kontainer",
  category: "Docker",
  tags: {
    docker: "Docker",
    utils: "Utilitas",
    dockeroperations: "Operasi Docker",
  },
  container: {
    title: "Operasi Docker",
    description: "Jalankan perintah Docker dengan penanganan kesalahan",
  },
  fields: {
    command: {
      label: "Perintah Docker",
      description: "Perintah Docker yang akan dijalankan",
      placeholder: "docker ps",
    },
    options: {
      label: "Opsi eksekusi",
      description: "Pengaturan untuk menjalankan perintah",
      placeholder: "Atur batas waktu dan pencatatan log",
    },
  },
  response: {
    success: {
      label: "Status perintah",
    },
    output: {
      label: "Keluaran perintah",
    },
    error: {
      label: "Rincian kesalahan",
    },
  },
  errors: {
    validation: {
      title: "Kesalahan validasi",
      description: "Parameter perintah Docker tidak valid",
    },
    unauthorized: {
      title: "Autentikasi diperlukan",
      description: "Autentikasi diperlukan untuk menjalankan operasi Docker",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Izin untuk menjalankan operasi Docker tidak memadai",
    },
    internal: {
      title: "Kesalahan Docker",
      description: "Gagal menjalankan perintah Docker",
    },
    timeout: {
      title: "Waktu tunggu perintah habis",
      description: "Perintah Docker melampaui batas waktu",
    },
    executionFailed: {
      title: "Gagal menjalankan perintah: {{error}}",
      description: "Gagal menjalankan perintah Docker",
    },
    composeDownFailed: {
      title: "Compose down gagal: {{error}}",
      description: "Operasi Docker Compose down gagal",
    },
    composeUpFailed: {
      title: "Compose up gagal: {{error}}",
      description: "Operasi Docker Compose up gagal",
    },
  },
  success: {
    title: "Perintah Docker berhasil",
    description: "Perintah Docker selesai dijalankan",
  },
  messages: {
    executingCommand: "Menjalankan perintah Docker: {command}",
    timeoutError:
      "Waktu tunggu perintah Docker habis setelah {timeout} ms: {command}",
    commandFailed: "Perintah Docker gagal dengan kode {code}: {command}",
    executionFailed: "Gagal menjalankan perintah Docker: {command}",
    commandError: "Kesalahan perintah Docker: {error}",
  },
};
