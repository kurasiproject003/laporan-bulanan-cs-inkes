# Sistem Pelaporan Mingguan Kebersihan (CS-INKES)

Aplikasi web ringan berbasis HTML, CSS, dan JavaScript untuk membuat **Laporan Mingguan Kebersihan** dan **Surat Pengajuan Pengadaan Barang** di **Institut Kesehatan Widya Dharma Husada Tangerang** (unit CS-INKES) langsung dari ponsel maupun laptop, lengkap dengan ekspor ke **Word (`.docx`)** dan **PDF** (A4 Portrait).

## Fitur Utama

1. **Tab 1 — Laporan Mingguan Kebersihan**
   - Identitas laporan ringkas: institusi/lokasi, periode laporan (`Minggu ke-1, Bulan/Tahun`), tanggal surat dibuat (format resmi `Hari, Tanggal Bulan Tahun`), dan nama pelapor/koordinator.
   - Tabel rekapitulasi mingguan 5 kolom: **No**, **Nama Personil**, **Cakupan Area**, **Keterangan**, serta **Dokumentasi** (mendukung upload banyak foto sekaligus per baris dengan pilihan susunan Otomatis / 2 / 3 / 4 foto per baris di ekspor Word & PDF).
   - **14 baris personil bawaan** terisi otomatis dalam 3 kelompok (**CS/OBPT Shift/Group 1** [6 orang], **CS/OBPT Shift/Group 2** [6 orang], dan **CS/OB-INHOUSE** [2 orang]), dilengkapi **dropdown nama** per baris (termasuk opsi **Isi Manual...** untuk nama pengganti), isian default **Cakupan Area** (`Gedung InKes`) & **Keterangan** (`Terkondisi`) lengkap dengan menu dropdown pilihan serta opsi **Isi Manual...**, tombol muat cepat template per grup, serta tombol **+ Tambah Baris** / **Hapus**.
   - Rasio foto terjaga otomatis saat diekspor ke **Word (`.docx`)** maupun **PDF** (tanpa kompresi paksa).
   - Tanda tangan resmi lengkap dengan tanggal pembuatan surat (`Tangerang Selatan, Hari, DD Bulan YYYY`).

2. **Tab 2 — Surat Pengajuan Pengadaan Barang**
   - Pratinjau kop surat resmi dengan **Logo Kiri** (`LOGO INKES PNG.png`) dan **Logo Kanan** (`Picsart_26-11-02_07-27-49-998.png`), serta opsi unggah logo cadangan manual.
   - Pengisian nomor surat, lampiran, tanggal surat resmi (`Hari, DD Bulan YYYY`), perihal, tujuan, paragraf pembuka/penutup, pemohon, dan mengetahui.
   - Daftar barang/alat yang diajukan beserta unggah foto barang dan ekspor ke **Word (`.docx`)** serta **PDF** (foto tambahan otomatis ditempatkan pada halaman lampiran).

## Struktur Berkas

```text
laporan-bulanan-cs-inkes/
├── index.html                        # Antarmuka utama aplikasi (2 tab) & pemuatan pustaka ekspor
├── script.js                         # Logika form, manajemen foto, & generator DOCX/PDF
├── style.css                         # Styling responsif mobile & desktop
├── LOGO INKES PNG.png                # Logo institusi (kiri pada kop surat)
├── Picsart_26-11-02_07-27-49-998.png # Logo unit CS-INKES (header & kanan pada kop surat)
└── README.md                         # Dokumentasi proyek
```

## Pustaka & Dependensi (CDN)

- **FileSaver.js** — mengunduh berkas `.docx` (dilengkapi cadangan native `<a download>`)
- **jsPDF** & **jsPDF-AutoTable** — membuat dokumen `.pdf` A4 Portrait beserta tabel
- **docx** — membuat dokumen `.docx` A4 Portrait

## Cara Upload ke GitHub Pages

1. Ekstrak seluruh isi file ZIP (`index.html`, `script.js`, `style.css`, `README.md`).
2. Pastikan dua berkas logo (`LOGO INKES PNG.png` dan `Picsart_26-11-02_07-27-49-998.png`) tetap berada di repositori yang sama.
3. Unggah dan timpa keempat berkas tersebut ke cabang `main` repositori GitHub `laporan-bulanan-cs-inkes`.
4. Tunggu beberapa saat hingga GitHub Pages memperbarui halaman, lalu muat ulang browser (*hard refresh* jika tampilan lama masih tersimpan di cache).
