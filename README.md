# Sistem Pelaporan Mingguan Kebersihan (CS-INKES)

Aplikasi web berbasis HTML, CSS, dan JavaScript untuk mengelola **Laporan Mingguan Kebersihan** serta **Surat Pengajuan Pengadaan Barang** di **Institut Kesehatan Widya Dharma Husada Tangerang** (unit CS-INKES), lengkap dengan unggah dokumentasi ke Google Drive (melalui Google Apps Script) dan ekspor dokumen ke **Word (`.docx`)**, **Excel (`.xlsx`)**, serta **PDF**[span_4](start_span)[span_4](end_span)[span_5](start_span)[span_5](end_span).

## Fitur Utama

1. **Tab 1 — Laporan Mingguan Kebersihan**
   - Pengaturan identitas laporan: institusi/lokasi, folder minggu target (`MINGGU 1` – `MINGGU 4`), tanggal dokumentasi, periode laporan pada lampiran ekspor, dan nama pelapor/koordinator[span_6](start_span)[span_6](end_span)[span_7](start_span)[span_7](end_span).
   - Konfigurasi Google Drive & Google Apps Script Web App (`/exec`) untuk unggah foto satuan, foto massal, maupun file arsip `.zip` (mengekstrak gambar `.jpg`/`.png`/`.webp` dan mengirimkannya ke target folder)[span_8](start_span)[span_8](end_span)[span_9](start_span)[span_9](end_span).
   - Rekapitulasi area kebersihan (bawaan mencakup *Area Umum Dalam*, *Area Umum Luar*, *Ruangan Kantor*, *Ruang Khusus*, dan *General Cleaning*) dengan dukungan tambah/hapus area serta unggah foto manual per area[span_10](start_span)[span_10](end_span).
   - Ekspor laporan ke format **Word (`.docx`)**, **Excel (`.xlsx`)**, dan **PDF** (termasuk kop, tautan arsip Google Drive bila diisi, tabel rekap dengan sampel foto, dan blok tanda tangan)[span_11](start_span)[span_11](end_span)[span_12](start_span)[span_12](end_span).

2. **Tab 2 — Surat Pengajuan Pengadaan Barang**
   - Pratinjau kop surat resmi dengan slot **Logo Kiri** (`LOGO INKES PNG.png`) dan **Logo Kanan** (`Picsart_26-11-02_07-27-49-998.png`), serta opsi unggah logo cadangan secara manual[span_13](start_span)[span_13](end_span)[span_14](start_span)[span_14](end_span).
   - Pengisian identitas surat: nomor surat, lampiran, tanggal surat, perihal, tujuan (`Kepada Yth.`), paragraf pembuka & penutup, pemohon/koordinator CS, dan kolom mengetahui[span_15](start_span)[span_15](end_span)[span_16](start_span)[span_16](end_span).
   - Pengelolaan daftar barang/alat yang diajukan (nama barang, jumlah, satuan, spesifikasi/ukuran, keterangan, dan foto barang) serta ekspor ke **Word (`.docx`)**, **Excel (`.xlsx`)**, dan **PDF**[span_17](start_span)[span_17](end_span)[span_18](start_span)[span_18](end_span).

## Struktur Berkas

```text
laporan-bulanan-cs-inkes/
├── index.html                        # Antarmuka utama aplikasi (2 tab) & pemuatan pustaka ekspor/ZIP[span_19](start_span)[span_19](end_span)[span_20](start_span)[span_20](end_span)
├── script.js                         # Logika form, unggah Google Drive via GAS, dan generator DOCX/XLSX/PDF[span_21](start_span)[span_21](end_span)[span_22](start_span)[span_22](end_span)
├── style.css                         # Styling tata letak, kartu, grid foto, progress bar, dan kop surat[span_23](start_span)[span_23](end_span)[span_24](start_span)[span_24](end_span)
├── LOGO INKES PNG.png                # Logo institusi (kiri pada kop surat)[span_25](start_span)[span_25](end_span)[span_26](start_span)[span_26](end_span)
└── Picsart_26-11-02_07-27-49-998.png # Logo unit CS-INKES (header & kanan pada kop surat)[span_27](start_span)[span_27](end_span)[span_28](start_span)[span_28](end_span)[span_29](start_span)[span_29](end_span)
```

## Pustaka & Dependensi (CDN)

Aplikasi memuat pustaka pihak ketiga melalui CDN pada `index.html`[span_30](start_span)[span_30](end_span):
- **JSZip** — membaca dan mengekstrak berkas `.zip`[span_31](start_span)[span_31](end_span)[span_32](start_span)[span_32](end_span)
- **ExcelJS** & **FileSaver.js** — membuat dan mengunduh berkas `.xlsx`[span_33](start_span)[span_33](end_span)[span_34](start_span)[span_34](end_span)
- **jsPDF** & **jsPDF-AutoTable** — membuat dokumen `.pdf` beserta tabel[span_35](start_span)[span_35](end_span)[span_36](start_span)[span_36](end_span)
- **docx** — membuat dokumen `.docx`[span_37](start_span)[span_37](end_span)[span_38](start_span)[span_38](end_span)

## Cara Penggunaan & Deployment

1. Pastikan seluruh berkas (`index.html`, `script.js`, `style.css`, serta berkas logo) berada di direktori yang sama[span_39](start_span)[span_39](end_span)[span_40](start_span)[span_40](end_span)[span_41](start_span)[span_41](end_span)[span_42](start_span)[span_42](end_span).
2. Jalankan melalui web server lokal atau *deploy* ke **GitHub Pages** (menggunakan HTTPS sangat disarankan untuk kompatibilitas fetch/browser)[span_43](start_span)[span_43](end_span).
3. Pada **Tab 1 (Langkah 2)**:
   - Masukkan URL **Endpoint Web App Google Apps Script (`/exec`)** (pastikan akses Web App diatur ke **Siapa saja** / *Anyone*)[span_44](start_span)[span_44](end_span).
   - Masukkan **Link / ID Folder Induk Google Drive** tempat subfolder minggu dan dokumentasi disimpan[span_45](start_span)[span_45](end_span)[span_46](start_span)[span_46](end_span).
4. Isi data area kebersihan atau daftar barang pengajuan, lalu gunakan tombol ekspor **Word (`.docx`)**, **Excel (`.xlsx`)**, atau **PDF** sesuai kebutuhan[span_47](start_span)[span_47](end_span)[span_48](start_span)[span_48](end_span).
