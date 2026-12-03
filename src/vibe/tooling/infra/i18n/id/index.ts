import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Infrastruktur",
  type: "Infrastruktur",

  enums: {
    infraStatus: {
      pending: "Menunggu",
      provisioning: "Sedang disiapkan",
      ready: "Siap",
      degraded: "Kinerja menurun",
      error: "Kesalahan",
    },
    componentStatus: {
      unknown: "Tidak diketahui",
      healthy: "Berfungsi normal",
      degraded: "Kinerja menurun",
      down: "Tidak beroperasi",
    },
    scaleComponent: {
      web: "Web (Next.js)",
      tasks: "Pelaksana tugas",
      storage: "Penyimpanan (MinIO)",
    },
  },

  errors: {
    noControlPlane:
      "Belum ada koneksi SSH dengan tag control-plane. Tambahkan tag ini ke server di pengaturan SSH.",
    noClusterNodes:
      "Belum ada koneksi SSH yang ditandai sebagai node klaster. Tandai setidaknya satu server sebagai control-plane.",
    kubeconfigMissing:
      "Kubeconfig tidak ditemukan. Jalankan cluster-init terlebih dahulu.",
    pulumiNotInstalled:
      "Pulumi CLI belum terpasang. Pasang dengan perintah curl -fsSL https://get.pulumi.com | sh",
    sshExecFailed: "Perintah SSH gagal dijalankan pada node",
    k3sInstallFailed: "Pemasangan k3s gagal",
    scaleTargetNotFound: "Deployment tidak ditemukan di klaster",
    connectionNotFound: "Koneksi SSH tidak ditemukan",
    encryptionFailed: "Kredensial gagal didekripsi",
    connectTimeout: "Koneksi SSH melewati batas waktu",
    sshAuthFailed: "Autentikasi SSH gagal",
    sshConnectionFailed: "Koneksi SSH gagal",
    fingerprintMismatch: "Sidik jari kunci host SSH tidak cocok",
  },

  cluster: {
    init: {
      post: {
        title: "Inisialisasi klaster",
        titleShort: "Siapkan klaster",
        description:
          "Siapkan k3s pada server yang ditandai di pengaturan SSH. Proses ini memasang k3s, basis data, Redis, MinIO, dan ingress.",
        container: { title: "Penyiapan klaster" },
        fields: {
          clusterName: {
            label: "Nama klaster",
            description: "Nama klaster ini (digunakan di kubeconfig dan label)",
            placeholder: "next-vibe-prod",
          },
          domain: {
            label: "Domain",
            description:
              "Domain dasar untuk ingress (misalnya example.com → app.example.com)",
            placeholder: "example.com",
          },
          email: {
            label: "Email",
            description: "Email kontak untuk sertifikat TLS Let's Encrypt",
            placeholder: "admin@example.com",
          },
          k3sVersion: {
            label: "Versi k3s",
            description: "Rilis k3s yang akan dipasang",
            placeholder: "v1.31.0+k3s1",
          },
          dryRun: {
            label: "Simulasi",
            description:
              "Lihat apa saja yang akan dipasang tanpa menerapkan perubahan",
          },
          skipDatabase: {
            label: "Lewati basis data",
            description: "Lewati pemasangan CloudNativePG PostgreSQL",
          },
          skipRedis: {
            label: "Lewati Redis",
            description: "Lewati pemasangan Redis Sentinel",
          },
          skipStorage: {
            label: "Lewati penyimpanan",
            description: "Lewati pemasangan penyimpanan terdistribusi MinIO",
          },
          skipIngress: {
            label: "Lewati ingress",
            description: "Lewati pemasangan nginx-ingress dan cert-manager",
          },
        },
        response: {
          success: { title: "Berhasil" },
          message: { title: "Pesan" },
          nodesProvisioned: { title: "Node yang disiapkan" },
          componentsInstalled: { title: "Komponen yang terpasang" },
          kubeconfig: { title: "Kubeconfig" },
          duration: { title: "Durasi (ms)" },
        },
        success: {
          title: "Klaster siap",
          description: "Klaster k3s berhasil disiapkan",
        },
        errors: {
          validation: {
            title: "Kesalahan validasi",
            description: "Konfigurasi klaster tidak valid",
          },
          unauthorized: {
            title: "Perlu masuk",
            description: "Perlu autentikasi",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Perlu akses admin",
          },
          server: {
            title: "Penyiapan gagal",
            description: "Inisialisasi klaster gagal",
          },
          notFound: {
            title: "Node tidak ditemukan",
            description:
              "Belum ada koneksi SSH yang ditandai sebagai node klaster",
          },
          unknown: {
            title: "Kesalahan tak dikenal",
            description: "Terjadi kesalahan tak terduga",
          },
          unsavedChanges: {
            title: "Perubahan belum disimpan",
            description: "Terdeteksi perubahan yang belum disimpan",
          },
          conflict: {
            title: "Konflik",
            description: "Klaster sudah ada atau sedang disiapkan",
          },
          network: {
            title: "Kesalahan jaringan",
            description: "Node klaster tidak dapat dijangkau",
          },
        },
      },
    },
    status: {
      get: {
        title: "Status klaster",
        titleShort: "Status klaster",
        description:
          "Tampilkan kondisi node k8s, jumlah pod, dan status komponen",
        container: { title: "Status klaster" },
        response: {
          nodes: { title: "Node" },
          components: { title: "Komponen" },
          overallStatus: { title: "Status keseluruhan" },
          podCounts: { title: "Jumlah pod" },
        },
        success: {
          title: "Status dimuat",
          description: "Status klaster berhasil dimuat",
        },
        errors: {
          validation: {
            title: "Kesalahan validasi",
            description: "Parameter tidak valid",
          },
          unauthorized: {
            title: "Perlu masuk",
            description: "Perlu autentikasi",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Perlu akses admin",
          },
          server: {
            title: "Kesalahan server",
            description: "Status klaster gagal dimuat",
          },
          notFound: {
            title: "Belum ada klaster",
            description:
              "Belum ada klaster yang disiapkan. Jalankan cluster-init terlebih dahulu.",
          },
          unknown: {
            title: "Kesalahan tak dikenal",
            description: "Terjadi kesalahan tak terduga",
          },
          unsavedChanges: {
            title: "Perubahan belum disimpan",
            description: "Terdeteksi perubahan yang belum disimpan",
          },
          conflict: { title: "Konflik", description: "Terjadi konflik" },
          network: {
            title: "Kesalahan jaringan",
            description: "Klaster tidak dapat dijangkau",
          },
        },
      },
    },
  },

  deploy: {
    push: {
      post: {
        title: "Terapkan perubahan",
        titleShort: "Terapkan perubahan",
        description:
          "Terapkan perubahan infrastruktur lewat Pulumi (pulumi up)",
        container: { title: "Terapkan perubahan" },
        fields: {
          stack: {
            label: "Stack",
            description: "Nama stack Pulumi",
            placeholder: "prod",
          },
          skipPreview: {
            label: "Lewati pratinjau",
            description: "Terapkan perubahan tanpa menampilkan pratinjau",
          },
        },
        response: {
          success: { title: "Berhasil" },
          message: { title: "Pesan" },
          changes: { title: "Perubahan" },
          duration: { title: "Durasi (ms)" },
        },
        success: {
          title: "Perubahan diterapkan",
          description: "Perubahan infrastruktur berhasil diterapkan",
        },
        errors: {
          validation: {
            title: "Kesalahan validasi",
            description: "Konfigurasi deployment tidak valid",
          },
          unauthorized: {
            title: "Perlu masuk",
            description: "Perlu autentikasi",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Perlu akses admin",
          },
          server: {
            title: "Deployment gagal",
            description: "Perintah pulumi up gagal",
          },
          notFound: {
            title: "Belum ada klaster",
            description: "Belum ada klaster yang disiapkan",
          },
          unknown: {
            title: "Kesalahan tak dikenal",
            description: "Terjadi kesalahan tak terduga",
          },
          unsavedChanges: {
            title: "Perubahan belum disimpan",
            description: "Terdeteksi perubahan yang belum disimpan",
          },
          conflict: {
            title: "Konflik",
            description: "Deployment sedang berjalan",
          },
          network: {
            title: "Kesalahan jaringan",
            description: "Klaster tidak dapat dijangkau",
          },
        },
      },
    },
    preview: {
      post: {
        title: "Pratinjau deployment",
        titleShort: "Pratinjau",
        description:
          "Lihat perubahan infrastruktur sebelum menerapkannya (pulumi preview)",
        container: { title: "Pratinjau deployment" },
        fields: {
          stack: {
            label: "Stack",
            description: "Nama stack Pulumi",
            placeholder: "prod",
          },
        },
        response: {
          success: { title: "Berhasil" },
          message: { title: "Pesan" },
          preview: { title: "Pratinjau" },
          duration: { title: "Durasi (ms)" },
        },
        success: {
          title: "Pratinjau siap",
          description: "Pratinjau berhasil dibuat",
        },
        errors: {
          validation: {
            title: "Kesalahan validasi",
            description: "Konfigurasi tidak valid",
          },
          unauthorized: {
            title: "Perlu masuk",
            description: "Perlu autentikasi",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Perlu akses admin",
          },
          server: {
            title: "Pratinjau gagal",
            description: "Perintah pulumi preview gagal",
          },
          notFound: {
            title: "Belum ada klaster",
            description: "Belum ada klaster yang disiapkan",
          },
          unknown: {
            title: "Kesalahan tak dikenal",
            description: "Terjadi kesalahan tak terduga",
          },
          unsavedChanges: {
            title: "Perubahan belum disimpan",
            description: "Terdeteksi perubahan yang belum disimpan",
          },
          conflict: { title: "Konflik", description: "Terjadi konflik" },
          network: {
            title: "Kesalahan jaringan",
            description: "Klaster tidak dapat dijangkau",
          },
        },
      },
    },
  },

  scale: {
    replicas: {
      post: {
        title: "Atur jumlah replika",
        titleShort: "Atur jumlah replika",
        description: "Ubah jumlah replika deployment dalam klaster",
        container: { title: "Atur replika deployment" },
        fields: {
          component: {
            label: "Komponen",
            description: "Pilih deployment yang jumlah replikanya ingin diubah",
          },
          replicas: {
            label: "Replika",
            description: "Jumlah replika yang diinginkan (0 = jeda)",
            placeholder: "2",
          },
        },
        response: {
          success: { title: "Berhasil" },
          message: { title: "Pesan" },
          previousReplicas: { title: "Jumlah replika sebelumnya" },
          newReplicas: { title: "Jumlah replika baru" },
        },
        success: {
          title: "Jumlah replika diubah",
          description: "Jumlah replika deployment berhasil diubah",
        },
        errors: {
          validation: {
            title: "Kesalahan validasi",
            description: "Parameter pengaturan replika tidak valid",
          },
          unauthorized: {
            title: "Perlu masuk",
            description: "Perlu autentikasi",
          },
          forbidden: {
            title: "Akses ditolak",
            description: "Perlu akses admin",
          },
          server: {
            title: "Pengaturan replika gagal",
            description: "Jumlah replika deployment gagal diubah",
          },
          notFound: {
            title: "Deployment tidak ditemukan",
            description: "Deployment tidak ditemukan di klaster",
          },
          unknown: {
            title: "Kesalahan tak dikenal",
            description: "Terjadi kesalahan tak terduga",
          },
          unsavedChanges: {
            title: "Perubahan belum disimpan",
            description: "Terdeteksi perubahan yang belum disimpan",
          },
          conflict: { title: "Konflik", description: "Terjadi konflik" },
          network: {
            title: "Kesalahan jaringan",
            description: "Klaster tidak dapat dijangkau",
          },
        },
      },
    },
  },
};
