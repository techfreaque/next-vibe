import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Operasi basis data",

  dockerOperations: {
    title: "Operasi Docker",
    description: "Jalankan perintah Docker dan kelola kontainer",
    category: "Docker",
    tags: {
      docker: "Docker",
      utils: "Utilitas",
      dockeroperations: "Operasi Docker",
    },
    container: {
      title: "Operasi Docker",
      description:
        "Jalankan perintah Docker dan lihat detail jika terjadi kesalahan",
    },
    fields: {
      command: {
        label: "Perintah Docker",
        description: "Perintah Docker yang ingin dijalankan",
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
        label: "Keberhasilan perintah",
      },
      output: {
        label: "Keluaran perintah",
      },
      error: {
        label: "Detail kesalahan",
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter perintah Docker tidak valid",
      },
      unauthorized: {
        title: "Akses tidak sah",
        description: "Perlu autentikasi untuk menjalankan operasi Docker",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Izin untuk menjalankan operasi Docker tidak cukup",
      },
      internal: {
        title: "Kesalahan Docker",
        description: "Perintah Docker gagal dijalankan",
      },
      timeout: {
        title: "Batas waktu perintah habis",
        description: "Perintah Docker melewati batas waktu",
      },
      executionFailed: {
        title: "Eksekusi gagal",
        description: "Perintah Docker gagal dijalankan",
      },
      composeDownFailed: {
        title: "Compose down gagal",
        description: "Operasi Docker Compose down gagal",
      },
      composeUpFailed: {
        title: "Compose up gagal",
        description: "Operasi Docker Compose up gagal",
      },
    },
    success: {
      title: "Perintah Docker berhasil",
      description: "Perintah Docker berhasil dijalankan",
    },
    messages: {
      executingCommand: "Menjalankan perintah Docker: {command}",
      timeoutError:
        "Waktu perintah Docker habis setelah {timeout} md: {command}",
      commandFailed: "Perintah Docker gagal dengan kode {code}: {command}",
      executionFailed: "Gagal menjalankan perintah Docker: {command}",
      commandError: "Kesalahan perintah Docker: {error}",
    },
  },
  title: "Utilitas basis data",
  titleShort: "Utilitas basis data",
  description: "Fungsi utilitas untuk operasi basis data",
  tag: "Utilitas",
  includeDetails: {
    title: "Sertakan detail",
    description: "Sertakan informasi terperinci dalam respons",
  },
  checkConnections: {
    title: "Periksa koneksi",
    description: "Periksa status koneksi basis data",
  },
  status: {
    title: "Kondisi layanan",
  },
  timestamp: {
    title: "Waktu",
  },
  connections: {
    title: "Status koneksi",
    primary: "Koneksi utama",
    replica: "Koneksi replika",
  },
  details: {
    title: "Detail basis data",
    version: "Versi",
    uptime: "Lama aktif (detik)",
    activeConnections: "Koneksi aktif",
    maxConnections: "Batas koneksi",
  },
  errors: {
    health_check_failed: "Gagal memeriksa kondisi basis data: {{error}}",
    connection_failed: "Gagal terhubung ke basis data: {{error}}",
    stats_failed: "Gagal mengambil statistik basis data: {{error}}",
    docker_check_failed: "Gagal memeriksa ketersediaan Docker: {{error}}",
    reset_failed: "Gagal mengatur ulang basis data",
    manage_failed: "Gagal menjalankan operasi pengelolaan basis data",
    reset_operation_failed: "Pengaturan ulang gagal",
    validation: {
      title: "Kesalahan validasi",
      description: "Parameter utilitas basis data tidak valid",
    },
    unauthorized: {
      title: "Akses tidak sah",
      description: "Perlu autentikasi untuk menjalankan utilitas basis data",
    },
    internal: {
      title: "Kesalahan internal",
      description: "Operasi utilitas basis data gagal",
    },
  },
  success: {
    title: "Utilitas basis data berhasil",
    description: "Operasi utilitas basis data selesai",
  },
  docker: {
    executing_command: "Menjalankan perintah Docker: {{command}}",
    command_timeout:
      "Waktu perintah Docker habis setelah {{timeout}} md: {{command}}",
    command_failed: "Perintah Docker gagal dengan kode {{code}}: {{command}}",
    execution_failed: "Gagal menjalankan perintah Docker: {{command}}",
    command_error: "Kesalahan perintah Docker: {{error}}",
    stopping_containers: "Menghentikan kontainer Docker…",
    starting_containers: "Menjalankan kontainer Docker…",
  },
};
