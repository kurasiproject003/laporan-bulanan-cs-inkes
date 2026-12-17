# Sistem Pelaporan Mingguan Kebersihan (CS-INKES)

Aplikasi web berbasis HTML, CSS, dan JavaScript untuk mengelola **Laporan Mingguan Kebersihan** serta **Surat Pengajuan Pengadaan Barang** di **Institut Kesehatan Widya Dharma Husada Tangerang** (unit CS-INKES), lengkap dengan unggah dokumentasi ke Google Drive (melalui Google Apps Script) dan ekspor dokumen ke **Word (`.docx`)**, **Excel (`.xlsx`)**, serta **PDF**.

## Fitur Utama

1. **Tab 1 — Laporan Mingguan Kebersihan**
   - Pengaturan identitas laporan: institusi/lokasi, folder minggu target (`MINGGU 1` – `MINGGU 4`), tanggal dokumentasi, periode laporan pada lampiran ekspor, dan nama pelapor/koordinator.
   - Konfigurasi Google Drive & Google Apps Script Web App (`/exec`) untuk unggah foto satuan, foto massal, maupun file arsip `.zip` (mengekstrak gambar `.jpg`/`.png`/`.webp` dan mengirimkannya ke target folder).
   - Rekapitulasi area kebersihan (bawaan mencakup *Area Umum Dalam*, *Area Umum Luar*, *Ruangan Kantor*, *Ruang Khusus*, dan *General Cleaning*) dengan dukungan tambah/hapus area serta unggah foto manual per area.
   - Ekspor laporan ke format **Word (`.docx`)**, **Excel (`.xlsx`)**, dan **PDF** (termasuk kop, tautan arsip Google Drive bila diisi, tabel rekap dengan sampel foto, dan blok tanda tangan).

2. **Tab 2 — Surat Pengajuan Pengadaan Barang**
   - Pratinjau kop surat resmi dengan slot **Logo Kiri** (`LOGO INKES PNG.png`) dan **Logo Kanan** (`Picsart_26-11-02_07-27-49-998.png`), serta opsi unggah logo cadangan secara manual.
   - Pengisian identitas surat: nomor surat, lampiran, tanggal surat, perihal, tujuan (`Kepada Yth.`), paragraf pembuka & penutup, pemohon/koordinator CS, dan kolom mengetahui.
   - Pengelolaan daftar barang/alat yang diajukan (nama barang, jumlah, satuan, spesifikasi/ukuran, keterangan, dan foto barang) serta ekspor ke **Word (`.docx`)**, **Excel (`.xlsx`)**, dan **PDF**.

## Struktur Berkas

```text
laporan-bulanan-cs-inkes/
├── index.html                        # Antarmuka utama aplikasi (2 tab) & pemuatan pustaka ekspor/ZIP
├── script.js                         # Logika form, unggah Google Drive via GAS, dan generator DOCX/XLSX/PDF
├── style.css                         # Styling tata letak, kartu, grid foto, progress bar, dan kop surat
├── LOGO INKES PNG.png                # Logo institusi (kiri pada kop surat)
├── Picsart_26-11-02_07-27-49-998.png # Logo unit CS-INKES (header & kanan pada kop surat)
└── README.md                         # Dokumentasi proyek
```

## Pustaka & Dependensi (CDN)

Aplikasi memuat pustaka pihak ketiga melalui CDN pada `index.html`:
- **JSZip** — membaca dan mengekstrak berkas `.zip`
- **ExcelJS** & **FileSaver.js** — membuat dan mengunduh berkas `.xlsx`
- **jsPDF** & **jsPDF-AutoTable** — membuat dokumen `.pdf` beserta tabel
- **docx** — membuat dokumen `.docx`

## Cara Penggunaan & Deployment

1. Pastikan seluruh berkas (`index.html`, `script.js`, `style.css`, serta berkas logo) berada di direktori yang sama.
2. Jalankan melalui web server lokal atau *deploy* ke **GitHub Pages** (menggunakan HTTPS sangat disarankan untuk kompatibilitas fetch/browser).
3. Pada **Tab 1 (Langkah 2)**:
   - Masukkan URL **Endpoint Web App Google Apps Script (`/exec`)** (pastikan akses Web App diatur ke **Siapa saja** / *Anyone*).
   - Masukkan **Link / ID Folder Induk Google Drive** tempat subfolder minggu dan dokumentasi disimpan.
4. Isi data area kebersihan atau daftar barang pengajuan, lalu gunakan tombol ekspor **Word (`.docx`)**, **Excel (`.xlsx`)**, atau **PDF** sesuai kebutuhan.

## Kode Google Apps Script (`Code.gs`)

Gunakan kode berikut pada Google Apps Script untuk membuat endpoint Web App (`/exec`) yang menerima unggahan foto dan membuat subfolder otomatis (`MINGGU 1–4` → `Hari, DD-MM-YYYY`) di Google Drive:

```javascript
function doPost(e) {
  try {
    var payload = JSON.parse(e.postData.contents);
    var parentFolderUrl = payload.parentFolderUrl || '';
    var weekFolderName = payload.weekFolder || payload.targetFolderName || 'MINGGU 1';
    var docDateStr = payload.docDate || '';
    var fileName = payload.fileName || ('foto_' + new Date().getTime() + '.jpg');
    var mimeType = payload.mimeType || 'image/jpeg';
    var base64Data = payload.base64Data || '';

    // 1. Ambil ID Folder Induk dari URL atau langsung ID
    var parentId = extractFolderId(parentFolderUrl);
    if (!parentId) {
      return jsonResponse({ status: 'error', message: 'ID atau URL Folder Induk Google Drive tidak valid.' });
    }
    var parentFolder = DriveApp.getFolderById(parentId);

    // 2. Buat atau ambil subfolder Minggu (MINGGU 1 - MINGGU 4)
    var weekFolder = getOrCreateSubfolder(parentFolder, weekFolderName);

    // 3. Buat atau ambil subfolder Tanggal (format: Hari, DD-MM-YYYY)
    var dayFolderName = formatHariTanggalIndo(docDateStr);
    var targetFolder = dayFolderName ? getOrCreateSubfolder(weekFolder, dayFolderName) : weekFolder;

    // 4. Dekode base64 dan simpan file ke Google Drive
    var rawBase64 = base64Data.indexOf(',') > -1 ? base64Data.split(',')[1] : base64Data;
    var blob = Utilities.newBlob(Utilities.base64Decode(rawBase64), mimeType, fileName);
    var savedFile = targetFolder.createFile(blob);

    return jsonResponse({
      status: 'success',
      fileId: savedFile.getId(),
      fileName: savedFile.getName(),
      weekFolder: weekFolder.getName(),
      folderName: targetFolder.getName(),
      fileUrl: savedFile.getUrl()
    });
  } catch (err) {
    return jsonResponse({
      status: 'error',
      message: err.toString()
    });
  }
}

function extractFolderId(urlOrId) {
  if (!urlOrId) return '';
  var match = urlOrId.match(/[-\w]{25,}/);
  return match ? match[0] : '';
}

function getOrCreateSubfolder(parent, name) {
  var folders = parent.getFoldersByName(name);
  if (folders.hasNext()) {
    return folders.next();
  }
  return parent.createFolder(name);
}

function formatHariTanggalIndo(dateStr) {
  if (!dateStr) return '';
  var parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), 12, 0, 0);
  if (isNaN(d.getTime())) return dateStr;
  var hariList = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  var hari = hariList[d.getDay()];
  var dd = ('0' + d.getDate()).slice(-2);
  var mm = ('0' + (d.getMonth() + 1)).slice(-2);
  var yyyy = d.getFullYear();
  return hari + ', ' + dd + '-' + mm + '-' + yyyy;
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
```

### Langkah Deploy `Code.gs`
1. Buka [script.google.com](https://script.google.com/) dan buat proyek baru.
2. Tempel seluruh kode `Code.gs` di atas lalu simpan.
3. Klik **Deploy** → **New deployment** → pilih jenis **Web app**.
4. Atur **Execute as**: `Me` dan **Who has access**: `Anyone` (*Siapa saja*).
5. Klik **Deploy**, izinkan akses Google Drive, lalu salin URL `/exec` ke kolom **Endpoint Web App** di aplikasi.
