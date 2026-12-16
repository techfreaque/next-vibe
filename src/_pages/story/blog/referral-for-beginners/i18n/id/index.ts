import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Dua cara menghasilkan. Tak perlu memilih salah satu.",
    description:
      "Program referral {{appName}} dengan bahasa sederhana. Bagikan tautan, dapat {{directPct}}. Buat skill, dapat {{skillBonusPct}} pasif meski orang lain yang membagikannya.",
    category: "Program Affiliate",
    imageAlt: "Seseorang membagikan tautan dan mendapat uang secara pasif",
    keywords:
      "program referral, affiliate marketing pemula, penghasilan pasif AI, penghasilan dari skill",
  },
  hero: {
    backToBlog: "Kembali ke Blog",
    category: "Untuk pemula",
    readTime: "5 menit baca",
    title: "Dua cara menghasilkan. Tak perlu memilih salah satu.",
    subtitle:
      "Bagikan tautan. Atau buat skill. Atau keduanya. Begini persisnya cara kerjanya.",
    quote:
      '"Saya juga dulu tidak tahu apa itu program referral. Begini cara saya menjelaskannya ke ibu saya."',
  },
  intro: {
    title: "Kita mulai dari nol",
    p1: "Ada dua cara menghasilkan di {{appName}}. Anda bisa memakai salah satu atau keduanya. Tidak butuh pengalaman apa pun.",
    p2: "Cara pertama: bagikan tautan. Saat seseorang berlangganan lewat tautan itu, Anda mendapat {{directPct}} dari setiap pembayaran yang pernah mereka lakukan. Bukan hanya bulan pertama: setiap bulan, selamanya, selama mereka berlangganan. Cara kedua: buat skill. Skill adalah setelan AI khusus yang Anda atur dan terbitkan. Saat seseorang mendaftar lewat tautan skill Anda, Anda mendapat tambahan {{skillBonusPct}} dari pembayaran mereka, untuk seterusnya. Lebih baik lagi: {{skillBonusPct}} itu milik Anda sebagai pembuat skill, bahkan saat orang lain yang membagikan skill Anda. Sekali buat, terus bekerja.",
  },
  different: {
    title: "Sekali bayar vs berulang: kenapa penting",
    p1: "Kebanyakan program referral membayar Anda sekali. Program {{appName}} membayar Anda selamanya. Begini gambarannya dalam praktik:",
    tableHeaderType: "Jenis",
    tableHeaderYouEarn: "Yang Anda dapat",
    tableHeaderWhen: "Kapan",
    row1Type: "Bonus sekali (misalnya voucher restoran)",
    row1Earn: "Hadiah tetap",
    row1When: "Sekali",
    row2Type: "Affiliate per penjualan (misalnya Amazon)",
    row2Earn: "~3–10% dari penjualan",
    row2When: "Sekali per pembelian",
    row3Type: "Referral {{appName}}",
    row3Earn: "{{directPct}} dari langganan",
    row3When: "Setiap bulan, selamanya",
    p2: "Referensikan seseorang di bulan Januari. Jika ia masih berlangganan di bulan Desember, Anda sudah mendapat bayaran darinya 12 kali. Anda hanya bekerja sekali.",
  },
  skillAngle: {
    title: "Jalur skill: penghasilan pasif yang dibangun sekali",
    p1: "Skill adalah persona AI khusus yang Anda atur: beri nama, kepribadian, dan system prompt. Lalu terbitkan. Siapa pun bisa menemukan dan memakainya, dan saat mereka mendaftar lewat tautan anggota lain ke skill Anda, Anda mendapat {{skillBonusPct}} dari pembayaran mereka, selamanya. Tautan skill milik Anda sendiri membayar penuh {{directPct}} langsung.",
    p2: "{{skillBonusPct}} itu mengikuti pembuatnya. Jika seseorang menemukan skill Anda di direktori, memberikan tautannya ke teman, lalu temannya mendaftar, Anda tetap tercatat. Skill Anda terus menghasilkan bahkan saat Anda tidak sedang mempromosikannya.",
    p3: "Membuat skill itu gratis. Tidak perlu paket berbayar. Mulai dari yang sederhana: skill untuk hobi, pekerjaan, atau bahasa ibu Anda. Terbitkan. Tambahkan tautan skill di mana pun Anda biasa membicarakan AI. Setiap pendaftaran lewat tautan Anda sendiri membayar Anda {{directPct}}, selamanya. Setiap pendaftaran yang dibawa orang lain ke skill Anda membayar Anda {{skillBonusPct}}.",
  },
  multilevel: {
    title: "Ada juga rantainya: begini cara kerjanya",
    p1: "Bagian ini terdengar rumit, padahal tidak. Saat orang yang Anda referensikan mereferensikan orang lain, Anda juga mendapat potongan kecil dari pembayaran tersebut. Ini rinciannya:",
    explanation:
      "Anda mereferensikan Alice. Begitu ia berlangganan, Anda mendapat {{directPct}} dari pembayarannya selama ia membayar. Saat Alice mereferensikan Bob dan Bob berlangganan, Anda mendapat sekitar {{skillBonusPct}} dari pembayarannya, setengah dari tarif untuk Alice. Jika Bob mereferensikan Carol, Anda mendapat sekitar {{level3Pct}} saat Carol membayar. Setiap level mendapat setengah tarif dari level di atasnya, hingga lima level.",
    p2: "Dalam praktik: {{directPct}} langsung dari orang yang Anda referensikan sendiri adalah sumber hampir semua penghasilan Anda. Bonus rantai itu nyata tapi kecil. Jangan mengandalkannya: anggap saja bonus.",
    p3: "Anda sama sekali tidak perlu memikirkan rantainya untuk memulai. Buat tautan, bagikan, dapatkan {{directPct}} dari siapa pun yang mendaftar.",
  },
  expectations: {
    title: "Ekspektasi realistis: tanpa hype",
    p1: "Ini hitungan jujurnya:",
    scenario1Label: "Pelanggan Starter",
    scenario1Spend: "Paket {{planPrice}}/bln",
    scenario1Earn: "= {{planEarn}}/bln per referral",
    scenario2Label: "Power user (agen, API, gambar, dan video)",
    scenario2Spend:
      "Paket {{planPrice}} + {{powerPacks}} paket kredit seharga {{packPrice}} = {{powerSpend}}/bln",
    scenario2Earn: "= {{powerEarn}}/bln per referral",
    note: "Satu power user membayar Anda sebanyak {{powerVsPlan}} pelanggan paket. Developer yang menjalankan agen dan API menghabiskan banyak kredit dan jarang berhenti berlangganan. Merekalah target bernilai tinggi.",
    example:
      "Referensikan 10 pelanggan Starter: {{tenPlanEarn}}/bln untuk Anda. Tidak mengubah hidup. Tapi itu uang yang Anda dapat dengan mengatakan hal yang memang akan Anda katakan.",
  },
  firststeps: {
    title: "Langkah pertama Anda (5 menit)",
    step1Title: "Buat akun gratis",
    step1Body:
      "Tidak perlu paket berbayar. Program referral terbuka untuk semua orang.",
    step2Title: "Buka dashboard referral Anda",
    step2Link: "Buka halaman referral.",
    step2Suffix: " Buat kode: apa pun yang mudah diingat bisa dipakai.",
    step3Title: "Bagikan tautan atau terbitkan skill",
    step3Body:
      "Tautan referral: pasang di mana pun Anda biasa menyebut tool AI. Tautan skill: buat skill sederhana dulu, lalu bagikan tautannya. Keduanya bisa. Keduanya menghasilkan.",
    step4Title: "Cek dashboard Anda",
    step4Body:
      "Pengunjung, pendaftaran, dan penghasilan diperbarui secara real-time. Tanpa belanja minimum untuk mulai dilacak.",
  },
  close: {
    title: "Memang hanya itu",
    p1: "Anda tidak butuh blog. Anda tidak butuh pengikut. Anda tidak perlu paham hitungan multi-level. Anda cukup memberi tahu orang tentang sesuatu yang benar-benar Anda pakai, dan kalau mau, membuat skill sederhana yang menghasilkan sendiri.",
    p2: "Gabung ke Discord kami untuk mendalami struktur komisi, menemukan cara lebih baik mempromosikan tautan Anda, atau bertanya bagaimana orang lain melakukannya.",
    createCode: "Dapatkan kode referral Anda",
    joinDiscord: "Gabung ke Discord",
  },
};
