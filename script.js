const BULAN_INDO = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

const DEFAULT_AREAS = [
  {
    personil: 'Syahroni',
    cakupan: 'Area Umum Dalam (Toilet, Perpustakaan, Mushola, Koridor, Lobi, Lift)',
    keterangan: 'Penyapuan dan pengepelan lantai rutin, sanitasi serta pengisian ulang perlengkapan toilet, pembersihan kaca lobi/koridor, dan perawatan mushola, perpustakaan, & lift.',
    fotoSebelum: null,
    fotoSesudah: null
  },
  {
    personil: '',
    cakupan: 'Area Umum Luar (Parkiran, Halaman, Taman, Teras, TPS Basement 2)',
    keterangan: 'Penyapuan area parkir dan halaman kampus, pembersihan guguran daun di taman, serta penyapuan dan pengepelan area teras, membuang sampah ke TPS basement 2.',
    fotoSebelum: null,
    fotoSesudah: null
  },
  {
    personil: '',
    cakupan: 'Ruangan Kantor (Ruang Dosen, Ruang TU/Administrasi/Tendik, Ruang Laboratorium)',
    keterangan: 'Dusting meja kerja dosen dan staf tendik, pengosongan tempat sampah, pengepelan lantai, serta pembersihan steril meja praktikum laboratorium.',
    fotoSebelum: null,
    fotoSesudah: null
  },
  {
    personil: '',
    cakupan: 'Ruang Khusus (Ruang Pimpinan, Aula, Teleconference, CBT Center, OSCE Center)',
    keterangan: 'Pembersihan menyeluruh dan penataan Ruang Pimpinan, Aula, Teleconference, CBT Center, dan OSCE Center sebelum serta sesudah kegiatan akademik, ujian CBT, ujian praktik OSCE, dan rapat teleconference.',
    fotoSebelum: null,
    fotoSesudah: null
  },
  {
    personil: '',
    cakupan: 'General Cleaning (Kaca tinggi, plafon, keset, kisi AC, deep cleaning area prioritas)',
    keterangan: 'Pelaksanaan general cleaning mingguan meliputi pembersihan kaca, plafon, keset, kisi AC, dan perapian menyeluruh area prioritas.',
    fotoSebelum: null,
    fotoSesudah: null
  }
];

const DEFAULT_BARANG_AJUAN = [
  { nama: 'Cairan Pembersih Lantai (Karbol / Pel)', jumlah: 2, satuan: 'Jerigen (5L)', spesifikasi: 'Aroma sereh/pinus untuk pel harian', keterangan: 'Stok bulanan habis', photos: [] },
  { nama: 'Kain Pel Microfiber & Gagang', jumlah: 4, satuan: 'Set', spesifikasi: 'Daya serap tinggi, gagang aluminium', keterangan: 'Penggantian unit rusak', photos: [] },
  { nama: 'Kantong Sampah Hitam Besar', jumlah: 5, satuan: 'Pack', spesifikasi: 'Ukuran 90 x 120 cm tebal', keterangan: 'Kebutuhan rutin harian', photos: [] }
];

let areas = JSON.parse(JSON.stringify(DEFAULT_AREAS));
let barangAjuan = JSON.parse(JSON.stringify(DEFAULT_BARANG_AJUAN));
let activeTab = 'laporan';

let logoKiriDataUrl = null;
let logoKananDataUrl = null;

function init() {
  const savedGas = localStorage.getItem('cs_inkes_gas_endpoint') || 'https://script.google.com/macros/s/AKfycbyvSbZ_vzKwKKX6hUjG3kcnJz3yWpl-kIAnCZSURHDK8-z7CgrerjYgAcBZLs3B1tqK/exec';
  const savedParent = localStorage.getItem('cs_inkes_parent_folder') || '';
  document.getElementById('gasEndpoint').value = savedGas;
  document.getElementById('parentFolderUrl').value = savedParent;
  setTodayDate();
  document.getElementById('tanggalSuratAjuan').value = document.getElementById('docDate').value;
  renderAreas();
  renderBarangAjuan();
  preloadRepoLogos();
}

async function urlToDataUrl(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const blob = await res.blob();
  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

async function preloadRepoLogos() {
  const kananCandidates = ['Picsart_26-11-02_07-27-49-998.png'];
  for (const path of kananCandidates) {
    try {
      const dataUrl = await urlToDataUrl(path);
      logoKananDataUrl = dataUrl;
      document.getElementById('previewLogoKanan').src = dataUrl;
      document.getElementById('webHeaderLogo').src = dataUrl;
      document.getElementById('statusLogoKanan').innerHTML = `Logo Kanan: <b style="color:var(--success)">✓ ${path}</b>`;
      break;
    } catch (_) {}
  }
  if (!logoKananDataUrl) {
    document.getElementById('statusLogoKanan').innerHTML = `Logo Kanan: <span style="color:var(--danger)">Belum terbaca otomatis (gunakan upload cadangan jika perlu)</span>`;
  }

  const kiriCandidates = [
    'LOGO INKES PNG.png',
    'LOGO INKES.png',
    'LOGO_INKES_PNG.png',
    'LOGO_INKES.png',
    'logo-inkes.png',
    'LOGO INKES PNG'
  ];
  for (const path of kiriCandidates) {
    try {
      const dataUrl = await urlToDataUrl(encodeURI(path));
      logoKiriDataUrl = dataUrl;
      document.getElementById('previewLogoKiri').src = dataUrl;
      document.getElementById('statusLogoKiri').innerHTML = `Logo Kiri: <b style="color:var(--success)">✓ ${path}</b>`;
      break;
    } catch (_) {}
  }
  if (!logoKiriDataUrl) {
    document.getElementById('statusLogoKiri').innerHTML = `Logo Kiri: <span style="color:var(--danger)">File "LOGO INKES PNG" belum ditemukan otomatis (pilih lewat upload cadangan)</span>`;
  }
}

async function handleManualLogo(side, fileList) {
  const file = (fileList || [])[0];
  if (!file) return;
  const dataUrl = await fileToDataUrl(file);
  if (side === 'kiri') {
    logoKiriDataUrl = dataUrl;
    document.getElementById('previewLogoKiri').src = dataUrl;
    document.getElementById('statusLogoKiri').innerHTML = `Logo Kiri: <b style="color:var(--success)">✓ ${escapeHtml(file.name)}</b>`;
  } else {
    logoKananDataUrl = dataUrl;
    document.getElementById('previewLogoKanan').src = dataUrl;
    document.getElementById('webHeaderLogo').src = dataUrl;
    document.getElementById('statusLogoKanan').innerHTML = `Logo Kanan: <b style="color:var(--success)">✓ ${escapeHtml(file.name)}</b>`;
  }
}

function saveConfig() {
  localStorage.setItem('cs_inkes_gas_endpoint', document.getElementById('gasEndpoint').value.trim());
  localStorage.setItem('cs_inkes_parent_folder', document.getElementById('parentFolderUrl').value.trim());
}

function buildPeriodeDropdown(dateStr) {
  const select = document.getElementById('periodeLabel');
  const prevValue = select.value;
  let d = new Date();
  if (dateStr) {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), 12, 0, 0);
    }
  }
  const bulanNama = BULAN_INDO[d.getMonth()];
  const tahun = d.getFullYear();

  const monthOffsets = [0, -1, 1];
  const options = [];
  monthOffsets.forEach(offset => {
    const ref = new Date(tahun, d.getMonth() + offset, 1);
    const bName = BULAN_INDO[ref.getMonth()];
    const yVal = ref.getFullYear();
    for (let w = 1; w <= 4; w++) {
      options.push(`(Minggu ke-${w}, ${bName}/${yVal})`);
    }
  });

  select.innerHTML = options.map(opt => `<option value="${opt}">${opt}</option>`).join('');

  if (prevValue && options.includes(prevValue)) {
    select.value = prevValue;
  } else {
    const weekSelect = document.getElementById('weekFolder').value || 'MINGGU 1';
    const weekNum = weekSelect.replace(/\D/g, '') || '1';
    const defaultOpt = `(Minggu ke-${weekNum}, ${bulanNama}/${tahun})`;
    if (options.includes(defaultOpt)) {
      select.value = defaultOpt;
    }
  }
}

function setTodayDate() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const dateVal = `${yyyy}-${mm}-${dd}`;
  document.getElementById('docDate').value = dateVal;
  buildPeriodeDropdown(dateVal);
  updatePathPreview();
}

function onDocDateChange() {
  const dateVal = document.getElementById('docDate').value;
  buildPeriodeDropdown(dateVal);
  updatePathPreview();
}

function formatHariTanggal(dateStr) {
  if (!dateStr) return '(Tanpa subfolder tanggal)';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), 12, 0, 0);
  if (isNaN(d.getTime())) return dateStr;
  const hariList = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const hari = hariList[d.getDay()];
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${hari}, ${dd}-${mm}-${yyyy}`;
}

function formatTanggalIndo(dateStr) {
  if (!dateStr) return '-';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), 12, 0, 0);
  if (isNaN(d.getTime())) return dateStr;
  return `${d.getDate()} ${BULAN_INDO[d.getMonth()]} ${d.getFullYear()}`;
}

function formatPeriodeTanpaKurung(periodeStr) {
  return String(periodeStr || '').replace(/^\(\s*|\s*\)$/g, '').replace(/\//g, ' ');
}

function updatePathPreview() {
  const week = document.getElementById('weekFolder').value;
  const docDate = document.getElementById('docDate').value;
  const dayFolder = formatHariTanggal(docDate);
  document.getElementById('pathPreview').innerHTML =
    `Target Folder Drive: <b>Folder Induk Manual</b> &rarr; <b>${week}</b> &rarr; <b>${dayFolder}</b>`;
}

function switchTab(tabId, btn) {
  activeTab = tabId;
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('tab-' + tabId).classList.add('active');
}

function exportActiveWord() {
  if (activeTab === 'pengajuan') return exportSuratPengajuanWord();
  return exportWord();
}
function exportActiveExcel() {
  if (activeTab === 'pengajuan') return exportSuratPengajuanExcel();
  return exportExcel();
}
function exportActivePDF() {
  if (activeTab === 'pengajuan') return exportSuratPengajuanPDF();
  return exportPDF();
}

// ==================== TAB 1: AREA KEBERSIHAN (FORMAT SEBELUM & SESUDAH) ====================
function renderAreas() {
  const container = document.getElementById('areaList');
  container.innerHTML = '';
  areas.forEach((area, idx) => {
    const div = document.createElement('div');
    div.className = 'area-item';
    div.innerHTML = `
      <div class="area-top">
        <div class="area-name">${idx + 1}. ${escapeHtml(area.personil || 'Personil Belum Diisi')} — ${escapeHtml(area.cakupan || 'Cakupan Area')}</div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <input type="file" id="fotoSebelumInput-${idx}" accept="image/*" hidden onchange="handleSlotPhoto(${idx}, 'sebelum', this.files)" />
          <input type="file" id="fotoSesudahInput-${idx}" accept="image/*" hidden onchange="handleSlotPhoto(${idx}, 'sesudah', this.files)" />
          <button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById('fotoSebelumInput-${idx}').click()">+ Foto Sebelum</button>
          <button type="button" class="btn btn-primary btn-sm" onclick="document.getElementById('fotoSesudahInput-${idx}').click()">+ Foto Sesudah</button>
          <button type="button" class="btn btn-danger-outline btn-sm" onclick="removeArea(${idx})">Hapus</button>
        </div>
      </div>
      <div class="grid-3">
        <div class="form-group">
          <label>Nama Personil</label>
          <input type="text" placeholder="Contoh: Syahroni" value="${escapeHtml(area.personil)}" onchange="areas[${idx}].personil = this.value; renderAreas();" />
        </div>
        <div class="form-group">
          <label>Cakupan Area</label>
          <input type="text" placeholder="Contoh: Toilet Lt. 1, Koridor" value="${escapeHtml(area.cakupan)}" onchange="areas[${idx}].cakupan = this.value; renderAreas();" />
        </div>
        <div class="form-group">
          <label>Keterangan</label>
          <input type="text" placeholder="Uraian pekerjaan yang dilakukan" value="${escapeHtml(area.keterangan)}" onchange="areas[${idx}].keterangan = this.value" />
        </div>
      </div>
      <div class="grid-2" style="margin-top:10px;">
        <div class="photo-card" style="padding:8px; text-align:center;">
          <div style="font-size:0.75rem; font-weight:700; color:var(--primary-dark); margin-bottom:6px;">FOTO SEBELUM</div>
          ${area.fotoSebelum ? `
            <img src="${area.fotoSebelum.dataUrl}" alt="Sebelum" style="width:100%; height:130px; object-fit:cover; border-radius:6px;" />
            <button type="button" class="del-photo" title="Hapus foto sebelum" onclick="removeSlotPhoto(${idx}, 'sebelum')">&times;</button>
            <div class="photo-caption">${escapeHtml(area.fotoSebelum.name)}</div>
          ` : `
            <div style="height:100px; display:flex; align-items:center; justify-content:center; border:1px dashed var(--border); border-radius:6px; color:var(--muted); font-size:0.78rem;">Belum ada foto sebelum</div>
          `}
        </div>
        <div class="photo-card" style="padding:8px; text-align:center;">
          <div style="font-size:0.75rem; font-weight:700; color:var(--success); margin-bottom:6px;">FOTO SESUDAH</div>
          ${area.fotoSesudah ? `
            <img src="${area.fotoSesudah.dataUrl}" alt="Sesudah" style="width:100%; height:130px; object-fit:cover; border-radius:6px;" />
            <button type="button" class="del-photo" title="Hapus foto sesudah" onclick="removeSlotPhoto(${idx}, 'sesudah')">&times;</button>
            <div class="photo-caption">${escapeHtml(area.fotoSesudah.name)}</div>
          ` : `
            <div style="height:100px; display:flex; align-items:center; justify-content:center; border:1px dashed var(--border); border-radius:6px; color:var(--muted); font-size:0.78rem;">Belum ada foto sesudah</div>
          `}
        </div>
      </div>
    `;
    container.appendChild(div);
  });
}

function addArea() {
  areas.push({
    personil: '',
    cakupan: 'Area Tambahan',
    keterangan: 'Pembersihan rutin.',
    fotoSebelum: null,
    fotoSesudah: null
  });
  renderAreas();
}

function removeArea(idx) {
  if (!confirm('Hapus baris laporan ini dari rekap?')) return;
  areas.splice(idx, 1);
  renderAreas();
}

function removeSlotPhoto(areaIdx, slot) {
  if (slot === 'sebelum') areas[areaIdx].fotoSebelum = null;
  if (slot === 'sesudah') areas[areaIdx].fotoSesudah = null;
  renderAreas();
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function handleSlotPhoto(areaIdx, slot, fileList) {
  const file = (fileList || [])[0];
  if (!file) return;
  const dataUrl = await fileToDataUrl(file);
  const labelPrefix = slot === 'sebelum' ? 'SEBELUM_' : 'SESUDAH_';
  const photoObj = {
    name: file.name,
    uploadName: `${labelPrefix}${file.name}`,
    mimeType: file.type || 'image/jpeg',
    dataUrl
  };
  if (slot === 'sebelum') {
    areas[areaIdx].fotoSebelum = photoObj;
  } else {
    areas[areaIdx].fotoSesudah = photoObj;
  }
  renderAreas();

  const gasUrl = document.getElementById('gasEndpoint').value.trim();
  const parentUrl = document.getElementById('parentFolderUrl').value.trim();
  if (gasUrl && parentUrl) {
    await uploadItemsToDrive([{ name: photoObj.uploadName, mimeType: photoObj.mimeType, dataUrl: photoObj.dataUrl }]);
  }
}

async function handleBatchPhotos(fileList) {
  const files = Array.from(fileList || []);
  if (!files.length) return;
  const items = [];
  for (const file of files) {
    const dataUrl = await fileToDataUrl(file);
    items.push({ name: file.name, mimeType: file.type || 'image/jpeg', dataUrl });
  }
  await uploadItemsToDrive(items);
  document.getElementById('batchPhotoInput').value = '';
}

async function handleZipUpload(fileList) {
  const file = (fileList || [])[0];
  if (!file) return;
  try {
    const zip = await JSZip.loadAsync(file);
    const imageEntries = [];
    zip.forEach((relativePath, zipEntry) => {
      if (!zipEntry.dir && /\.(jpe?g|png|webp)$/i.test(zipEntry.name)) {
        imageEntries.push(zipEntry);
      }
    });
    if (!imageEntries.length) {
      alert('Tidak ada file gambar (.jpg/.png/.webp) di dalam file ZIP tersebut.');
      return;
    }
    const items = [];
    for (const entry of imageEntries) {
      const base64 = await entry.async('base64');
      const cleanName = entry.name.split('/').pop();
      const mime = /\.png$/i.test(cleanName) ? 'image/png' : 'image/jpeg';
      items.push({
        name: cleanName,
        mimeType: mime,
        dataUrl: `data:${mime};base64,${base64}`
      });
    }
    await uploadItemsToDrive(items);
  } catch (err) {
    alert('Gagal membaca file ZIP: ' + (err.message || err));
  } finally {
    document.getElementById('zipInput').value = '';
  }
}

async function uploadItemsToDrive(items) {
  const gasUrl = document.getElementById('gasEndpoint').value.trim();
  const parentFolderUrl = document.getElementById('parentFolderUrl').value.trim();
  const weekFolder = document.getElementById('weekFolder').value;
  const docDate = document.getElementById('docDate').value;

  if (!gasUrl || !parentFolderUrl) {
    alert('Isi terlebih dahulu Endpoint Web App (/exec) dan Link/ID Folder Induk Google Drive pada Langkah 2.');
    return;
  }

  const box = document.getElementById('progressBox');
  const summary = document.getElementById('progressSummary');
  const percent = document.getElementById('progressPercent');
  const fill = document.getElementById('progressFill');
  const log = document.getElementById('uploadLog');

  box.classList.add('show');
  log.innerHTML = '';
  let successCount = 0;

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const pct = Math.round(((i) / items.length) * 100);
    summary.textContent = `Mengunggah ${i + 1} dari ${items.length} foto ke "${weekFolder}"...`;
    percent.textContent = `${pct}%`;
    fill.style.width = `${pct}%`;

    const payload = {
      parentFolderUrl: parentFolderUrl,
      targetFolderName: weekFolder,
      weekFolder: weekFolder,
      docDate: docDate,
      fileName: item.name,
      mimeType: item.mimeType,
      base64Data: item.dataUrl
    };

    try {
      const res = await fetch(gasUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
      const result = await res.json();
      if (result.status === 'success') {
        successCount++;
        const line = document.createElement('div');
        line.className = 'log-ok';
        line.textContent = `✓ ${item.name} -> "${result.weekFolder || weekFolder}" / "${result.folderName}"`;
        log.appendChild(line);
      } else {
        throw new Error(result.message || 'Gagal upload');
      }
    } catch (err) {
      const line = document.createElement('div');
      line.className = 'log-err';
      line.textContent = `✗ ${item.name} -> Gagal: ${err.message || err}`;
      log.appendChild(line);
    }
    log.scrollTop = log.scrollHeight;
  }

  summary.textContent = `Selesai: ${successCount} dari ${items.length} foto diproses ke folder "${weekFolder}".`;
  percent.textContent = '100%';
  fill.style.width = '100%';
}

// ==================== TAB 2: SURAT PENGAJUAN PENGADAAN BARANG ====================
function renderBarangAjuan() {
  const container = document.getElementById('barangAjuanList');
  container.innerHTML = '';
  barangAjuan.forEach((item, idx) => {
    const div = document.createElement('div');
    div.className = 'barang-item';
    div.innerHTML = `
      <div class="area-top">
        <div class="area-name">${idx + 1}. ${escapeHtml(item.nama || 'Item Barang')}</div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <input type="file" id="barangPhotoInput-${idx}" accept="image/*" multiple hidden onchange="handleBarangPhotos(${idx}, this.files)" />
          <button type="button" class="btn btn-accent btn-sm" onclick="document.getElementById('barangPhotoInput-${idx}').click()">+ Upload Foto Barang</button>
          <button type="button" class="btn btn-danger-outline btn-sm" onclick="removeBarangAjuan(${idx})">Hapus</button>
        </div>
      </div>
      <div class="grid-4">
        <div class="form-group">
          <label>Nama Barang / Alat</label>
          <input type="text" value="${escapeHtml(item.nama)}" onchange="barangAjuan[${idx}].nama = this.value" />
        </div>
        <div class="form-group">
          <label>Jumlah</label>
          <input type="number" min="1" value="${item.jumlah}" onchange="barangAjuan[${idx}].jumlah = Number(this.value) || 1" />
        </div>
        <div class="form-group">
          <label>Satuan</label>
          <input type="text" value="${escapeHtml(item.satuan)}" onchange="barangAjuan[${idx}].satuan = this.value" />
        </div>
        <div class="form-group">
          <label>Spesifikasi / Ukuran</label>
          <input type="text" value="${escapeHtml(item.spesifikasi)}" onchange="barangAjuan[${idx}].spesifikasi = this.value" />
        </div>
      </div>
      <div class="form-group" style="margin-top:8px;">
        <label>Keterangan / Alasan Kebutuhan</label>
        <input type="text" value="${escapeHtml(item.keterangan)}" onchange="barangAjuan[${idx}].keterangan = this.value" />
      </div>
      <div class="photo-grid">
        ${item.photos.map((p, pIdx) => `
          <div class="photo-card">
            <img src="${p.dataUrl}" alt="${escapeHtml(p.name)}" />
            <button type="button" class="del-photo" title="Hapus foto barang" onclick="removeBarangPhoto(${idx}, ${pIdx})">&times;</button>
            <div class="photo-caption">${escapeHtml(p.name)}</div>
          </div>
        `).join('')}
      </div>
    `;
    container.appendChild(div);
  });
}

function addBarangAjuan() {
  barangAjuan.push({
    nama: 'Barang / Alat Baru',
    jumlah: 1,
    satuan: 'Unit',
    spesifikasi: '-',
    keterangan: 'Kebutuhan operasional kebersihan',
    photos: []
  });
  renderBarangAjuan();
}

function removeBarangAjuan(idx) {
  if (!confirm('Hapus item barang ini dari daftar pengajuan?')) return;
  barangAjuan.splice(idx, 1);
  renderBarangAjuan();
}

async function handleBarangPhotos(idx, fileList) {
  const files = Array.from(fileList || []);
  if (!files.length) return;
  for (const file of files) {
    const dataUrl = await fileToDataUrl(file);
    barangAjuan[idx].photos.push({ name: file.name, mimeType: file.type || 'image/jpeg', dataUrl });
  }
  renderBarangAjuan();
}

function removeBarangPhoto(barangIdx, photoIdx) {
  barangAjuan[barangIdx].photos.splice(photoIdx, 1);
  renderBarangAjuan();
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function dataUrlToUint8Array(dataUrl) {
  const base64 = dataUrl.split(',')[1];
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function getImageFormatForPdf(dataUrl, mimeType) {
  if ((mimeType && mimeType.includes('png')) || (dataUrl && dataUrl.startsWith('data:image/png'))) return 'PNG';
  return 'JPEG';
}

// ==================== EKSPOR TAB 1: LAPORAN MINGGUAN ====================
async function exportExcel() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Laporan Mingguan');
  const unit = document.getElementById('unitKerja').value;
  const week = document.getElementById('weekFolder').value;
  const periodeTeks = formatPeriodeTanpaKurung(document.getElementById('periodeLabel').value);
  const pelapor = document.getElementById('petugasPelapor').value;
  const parentUrl = document.getElementById('parentFolderUrl').value.trim();

  ws.addRow(['LAPORAN MINGGUAN KEBERSIHAN (CS-INKES)']);
  ws.addRow([unit]);
  ws.addRow([`Periode Laporan: ${periodeTeks}`]);
  if (parentUrl) ws.addRow([`Arsip Dokumentasi Lengkap (Google Drive): ${parentUrl}`]);
  ws.addRow([]);

  const headerRow = ws.addRow(['No', 'Nama Personil', 'Cakupan Area', 'Keterangan', 'Foto Sebelum', 'Foto Sesudah']);
  headerRow.font = { bold: true };

  areas.forEach((a, i) => {
    ws.addRow([
      i + 1,
      a.personil || '-',
      a.cakupan || '-',
      a.keterangan || '-',
      a.fotoSebelum ? 'Ada' : '-',
      a.fotoSesudah ? 'Ada' : '-'
    ]);
  });

  ws.addRow([]);
  ws.addRow(['Mengetahui, Pimpinan / Kepala Bagian', '', '', '', `Dibuat oleh, Koordinator CS-INKES (${pelapor})`, '']);

  ws.columns = [
    { width: 6 }, { width: 20 }, { width: 32 }, { width: 42 }, { width: 16 }, { width: 16 }
  ];

  const buf = await wb.xlsx.writeBuffer();
  saveAs(new Blob([buf]), `Laporan_Kebersihan_${week.replace(/\s+/g, '_')}.xlsx`);
}

function exportPDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'landscape' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 12;
  const usableWidth = pageWidth - margin * 2;

  const unit = document.getElementById('unitKerja').value;
  const week = document.getElementById('weekFolder').value;
  const periodeTeks = formatPeriodeTanpaKurung(document.getElementById('periodeLabel').value);
  const pelapor = document.getElementById('petugasPelapor').value;
  const parentUrl = document.getElementById('parentFolderUrl').value.trim();

  if (logoKiriDataUrl) {
    try { doc.addImage(logoKiriDataUrl, getImageFormatForPdf(logoKiriDataUrl), margin, 8, 20, 20); } catch (_) {}
  }
  if (logoKananDataUrl) {
    try { doc.addImage(logoKananDataUrl, getImageFormatForPdf(logoKananDataUrl), pageWidth - margin - 20, 8, 20, 20); } catch (_) {}
  }

  doc.setFont(undefined, 'bold');
  doc.setFontSize(13);
  doc.text('LAPORAN MINGGUAN KEBERSIHAN (CS-INKES)', pageWidth / 2, 14, { align: 'center' });

  doc.setFontSize(10);
  doc.setTextColor(153, 27, 27);
  doc.text(String(unit || '').toUpperCase(), pageWidth / 2, 20, { align: 'center' });

  doc.setFont(undefined, 'normal');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  doc.text(`Periode Laporan: ${periodeTeks}`, pageWidth / 2, 25.5, { align: 'center' });
  doc.setTextColor(15, 23, 42);

  let y = 32;
  if (parentUrl) {
    doc.setFontSize(8);
    doc.setFont(undefined, 'bold');
    doc.text('Arsip Dokumentasi Lengkap (Google Drive): ', margin, y);
    const labelW = doc.getTextWidth('Arsip Dokumentasi Lengkap (Google Drive): ');
    doc.setFont(undefined, 'normal');
    doc.setTextColor(37, 99, 235);
    doc.text(parentUrl, margin + labelW, y);
    doc.setTextColor(15, 23, 42);
    y += 5;
  }

  const tableBody = areas.map((a, i) => [
    String(i + 1),
    a.personil || '-',
    a.cakupan || '-',
    a.keterangan || '-',
    '',
    ''
  ]);

  const colNo = 10;
  const colPersonil = 32;
  const colCakupan = 52;
  const colFoto = 44;
  const colKet = usableWidth - colNo - colPersonil - colCakupan - (colFoto * 2);

  doc.autoTable({
    startY: y + 1,
    margin: { left: margin, right: margin },
    theme: 'grid',
    headStyles: {
      fillColor: [241, 245, 249],
      textColor: [15, 23, 42],
      fontStyle: 'bold',
      halign: 'center',
      valign: 'middle',
      lineColor: [30, 41, 59],
      lineWidth: 0.35
    },
    bodyStyles: {
      textColor: [15, 23, 42],
      lineColor: [30, 41, 59],
      lineWidth: 0.35,
      minCellHeight: 30,
      valign: 'middle'
    },
    styles: { fontSize: 8.5, cellPadding: 2.5 },
    columnStyles: {
      0: { cellWidth: colNo, halign: 'center' },
      1: { cellWidth: colPersonil, fontStyle: 'bold' },
      2: { cellWidth: colCakupan },
      3: { cellWidth: colKet },
      4: { cellWidth: colFoto, halign: 'center' },
      5: { cellWidth: colFoto, halign: 'center' }
    },
    head: [
      [
        { content: 'No', rowSpan: 2 },
        { content: 'Nama Personil', rowSpan: 2 },
        { content: 'Cakupan Area', rowSpan: 2 },
        { content: 'Keterangan', rowSpan: 2 },
        { content: 'Dokumentasi', colSpan: 2 }
      ],
      ['Sebelum', 'Sesudah']
    ],
    body: tableBody,
    didDrawCell: (data) => {
      if (data.section === 'body' && (data.column.index === 4 || data.column.index === 5)) {
        const areaObj = areas[data.row.index];
        const photo = data.column.index === 4 ? areaObj.fotoSebelum : areaObj.fotoSesudah;
        if (photo && photo.dataUrl) {
          try {
            const imgW = 38;
            const imgH = 25;
            const imgX = data.cell.x + (data.cell.width - imgW) / 2;
            const imgY = data.cell.y + (data.cell.height - imgH) / 2;
            doc.addImage(
              photo.dataUrl,
              getImageFormatForPdf(photo.dataUrl, photo.mimeType),
              imgX,
              imgY,
              imgW,
              imgH
            );
          } catch (_) {}
        } else {
          doc.setFontSize(7.5);
          doc.setTextColor(100, 116, 139);
          doc.text('-', data.cell.x + data.cell.width / 2, data.cell.y + data.cell.height / 2 + 2, { align: 'center' });
          doc.setTextColor(15, 23, 42);
        }
      }
    }
  });

  let sigY = doc.lastAutoTable.finalY + 12;
  if (sigY > 170) {
    doc.addPage();
    sigY = 22;
  }
  doc.setFont(undefined, 'normal');
  doc.setFontSize(9);
  doc.text('Mengetahui,', margin + 40, sigY, { align: 'center' });
  doc.text('Dibuat oleh,', pageWidth - margin - 40, sigY, { align: 'center' });
  sigY += 4.5;
  doc.setFont(undefined, 'bold');
  doc.text('Pimpinan / Kepala Bagian', margin + 40, sigY, { align: 'center' });
  doc.text('CS-INKES', pageWidth - margin - 40, sigY, { align: 'center' });

  sigY += 20;
  doc.setFont(undefined, 'normal');
  doc.text('( ........................................ )', margin + 40, sigY, { align: 'center' });
  doc.setFont(undefined, 'bold');
  doc.text(`( ${pelapor || 'Khusnul Adim'} )`, pageWidth - margin - 40, sigY, { align: 'center' });

  doc.save(`Laporan_Kebersihan_${week.replace(/\s+/g, '_')}.pdf`);
}

async function exportWord() {
  const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ImageRun, AlignmentType, BorderStyle, PageOrientation } = window.docx;
  const unit = document.getElementById('unitKerja').value;
  const week = document.getElementById('weekFolder').value;
  const periodeTeks = formatPeriodeTanpaKurung(document.getElementById('periodeLabel').value);
  const pelapor = document.getElementById('petugasPelapor').value;
  const parentUrl = document.getElementById('parentFolderUrl').value.trim();

  const kopTable = buildWordKopTable(
    Document, Table, TableRow, TableCell, Paragraph, TextRun, ImageRun, WidthType, AlignmentType, BorderStyle,
    'LAPORAN MINGGUAN KEBERSIHAN (CS-INKES)',
    `Periode Laporan: ${periodeTeks}`
  );

  const gridBorder = { style: BorderStyle.SINGLE, size: 4, color: '1E293B' };
  const cellBorders = { top: gridBorder, bottom: gridBorder, left: gridBorder, right: gridBorder };

  const headerRow1 = new TableRow({
    tableHeader: true,
    children: [
      new TableCell({
        rowSpan: 2,
        width: { size: 5, type: WidthType.PERCENTAGE },
        borders: cellBorders,
        children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'No', bold: true, size: 18 })] })]
      }),
      new TableCell({
        rowSpan: 2,
        width: { size: 15, type: WidthType.PERCENTAGE },
        borders: cellBorders,
        children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Nama Personil', bold: true, size: 18 })] })]
      }),
      new TableCell({
        rowSpan: 2,
        width: { size: 22, type: WidthType.PERCENTAGE },
        borders: cellBorders,
        children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Cakupan Area', bold: true, size: 18 })] })]
      }),
      new TableCell({
        rowSpan: 2,
        width: { size: 24, type: WidthType.PERCENTAGE },
        borders: cellBorders,
        children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Keterangan', bold: true, size: 18 })] })]
      }),
      new TableCell({
        columnSpan: 2,
        width: { size: 34, type: WidthType.PERCENTAGE },
        borders: cellBorders,
        children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Dokumentasi', bold: true, size: 18 })] })]
      })
    ]
  });

  const headerRow2 = new TableRow({
    tableHeader: true,
    children: [
      new TableCell({
        width: { size: 17, type: WidthType.PERCENTAGE },
        borders: cellBorders,
        children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Sebelum', bold: true, size: 18 })] })]
      }),
      new TableCell({
        width: { size: 17, type: WidthType.PERCENTAGE },
        borders: cellBorders,
        children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Sesudah', bold: true, size: 18 })] })]
      })
    ]
  });

  function buildPhotoCell(photoObj) {
    const children = [];
    if (photoObj && photoObj.dataUrl) {
      try {
        children.push(new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [new ImageRun({ data: dataUrlToUint8Array(photoObj.dataUrl), transformation: { width: 115, height: 80 } })]
        }));
      } catch (_) {}
    }
    if (!children.length) {
      children.push(new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: '-', size: 16, color: '64748B' })]
      }));
    }
    return new TableCell({
      width: { size: 17, type: WidthType.PERCENTAGE },
      borders: cellBorders,
      children
    });
  }

  const dataRows = areas.map((a, i) => new TableRow({
    children: [
      new TableCell({ width: { size: 5, type: WidthType.PERCENTAGE }, borders: cellBorders, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: String(i + 1), size: 18 })] })] }),
      new TableCell({ width: { size: 15, type: WidthType.PERCENTAGE }, borders: cellBorders, children: [new Paragraph({ children: [new TextRun({ text: a.personil || '-', bold: true, size: 18 })] })] }),
      new TableCell({ width: { size: 22, type: WidthType.PERCENTAGE }, borders: cellBorders, children: [new Paragraph({ children: [new TextRun({ text: a.cakupan || '-', size: 18 })] })] }),
      new TableCell({ width: { size: 24, type: WidthType.PERCENTAGE }, borders: cellBorders, children: [new Paragraph({ children: [new TextRun({ text: a.keterangan || '-', size: 18 })] })] }),
      buildPhotoCell(a.fotoSebelum),
      buildPhotoCell(a.fotoSesudah)
    ]
  }));

  const noBorder = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const sigTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 50, type: WidthType.PERCENTAGE },
            borders: { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder },
            children: [
              new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Mengetahui,', size: 18 })] }),
              new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Pimpinan / Kepala Bagian', bold: true, size: 18 })] }),
              new Paragraph(''),
              new Paragraph(''),
              new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: '( ........................................ )', size: 18 })] })
            ]
          }),
          new TableCell({
            width: { size: 50, type: WidthType.PERCENTAGE },
            borders: { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder },
            children: [
              new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Dibuat oleh,', size: 18 })] }),
              new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'CS-INKES', bold: true, size: 18 })] }),
              new Paragraph(''),
              new Paragraph(''),
              new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `( ${pelapor || 'Khusnul Adim'} )`, bold: true, size: 18 })] })
            ]
          })
        ]
      })
    ]
  });

  const children = [kopTable, new Paragraph('')];
  if (parentUrl) {
    children.push(new Paragraph({
      children: [
        new TextRun({ text: 'Arsip Dokumentasi Lengkap (Google Drive): ', bold: true, size: 17 }),
        new TextRun({ text: parentUrl, size: 17, color: '2563EB' })
      ]
    }));
    children.push(new Paragraph(''));
  }
  children.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [headerRow1, headerRow2, ...dataRows] }));
  children.push(new Paragraph(''));
  children.push(sigTable);

  const doc = new Document({
    sections: [{
      properties: {
        page: {
          size: { orientation: PageOrientation.LANDSCAPE }
        }
      },
      children
    }]
  });
  const blob = await Packer.toBlob(doc);
  saveAs(blob, `Laporan_Kebersihan_${week.replace(/\s+/g, '_')}.docx`);
}

// ==================== EKSPOR TAB 2: SURAT PENGAJUAN ====================
function buildWordKopTable(Document, Table, TableRow, TableCell, Paragraph, TextRun, ImageRun, WidthType, AlignmentType, BorderStyle, subTitle, extraSubline) {
  const noBorder = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const bottomDouble = { style: BorderStyle.DOUBLE, size: 12, color: '1E293B' };

  const leftCellChildren = [];
  if (logoKiriDataUrl) {
    try {
      leftCellChildren.push(new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new ImageRun({ data: dataUrlToUint8Array(logoKiriDataUrl), transformation: { width: 62, height: 62 } })]
      }));
    } catch (_) {}
  }
  if (!leftCellChildren.length) leftCellChildren.push(new Paragraph(''));

  const rightCellChildren = [];
  if (logoKananDataUrl) {
    try {
      rightCellChildren.push(new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new ImageRun({ data: dataUrlToUint8Array(logoKananDataUrl), transformation: { width: 62, height: 62 } })]
      }));
    } catch (_) {}
  }
  if (!rightCellChildren.length) rightCellChildren.push(new Paragraph(''));

  const centerParas = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: subTitle, bold: true, size: 22 })]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: 'INSTITUT KESEHATAN WIDYA DHARMA HUSADA TANGERANG', bold: true, size: 19, color: '991B1B' })]
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: extraSubline || 'Jl. Pajajaran No. 1, Pamulang, Kota Tangerang Selatan, Banten', size: 17 })]
    })
  ];

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 16, type: WidthType.PERCENTAGE },
            borders: { top: noBorder, left: noBorder, right: noBorder, bottom: bottomDouble },
            children: leftCellChildren
          }),
          new TableCell({
            width: { size: 68, type: WidthType.PERCENTAGE },
            borders: { top: noBorder, left: noBorder, right: noBorder, bottom: bottomDouble },
            children: centerParas
          }),
          new TableCell({
            width: { size: 16, type: WidthType.PERCENTAGE },
            borders: { top: noBorder, left: noBorder, right: noBorder, bottom: bottomDouble },
            children: rightCellChildren
          })
        ]
      })
    ]
  });
}

function exportSuratPengajuanPDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 14;
  const usableWidth = pageWidth - margin * 2;

  const nomor = document.getElementById('nomorSuratAjuan').value;
  const lampiran = document.getElementById('lampiranAjuan').value;
  const perihal = document.getElementById('perihalAjuan').value;
  const tujuan = document.getElementById('tujuanSuratAjuan').value;
  const tanggal = formatTanggalIndo(document.getElementById('tanggalSuratAjuan').value);
  const pembuka = document.getElementById('pembukaAjuan').value;
  const penutup = document.getElementById('penutupAjuan').value;
  const pemohon = document.getElementById('pemohonAjuan').value;
  const mengetahui = document.getElementById('mengetahuiAjuan').value;

  if (logoKiriDataUrl) {
    try { doc.addImage(logoKiriDataUrl, getImageFormatForPdf(logoKiriDataUrl), margin, 10, 22, 22); } catch (_) {}
  }
  if (logoKananDataUrl) {
    try { doc.addImage(logoKananDataUrl, getImageFormatForPdf(logoKananDataUrl), pageWidth - margin - 22, 10, 22, 22); } catch (_) {}
  }

  doc.setFont(undefined, 'bold');
  doc.setFontSize(12);
  doc.text('SURAT PENGAJUAN PENGADAAN BARANG (CS-INKES)', pageWidth / 2, 16, { align: 'center' });
  doc.setFontSize(9.5);
  doc.setTextColor(153, 27, 27);
  doc.text('INSTITUT KESEHATAN WIDYA DHARMA HUSADA TANGERANG', pageWidth / 2, 22, { align: 'center' });
  doc.setFont(undefined, 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  doc.text('Jl. Pajajaran No. 1, Pamulang, Kota Tangerang Selatan, Banten', pageWidth / 2, 27.5, { align: 'center' });
  doc.setTextColor(15, 23, 42);
  doc.setLineWidth(0.7);
  doc.line(margin, 33, pageWidth - margin, 33);

  doc.setFontSize(9);
  doc.text(`Tangerang Selatan, ${tanggal}`, pageWidth - margin, 39, { align: 'right' });
  doc.text(`Nomor     : ${nomor}`, margin, 44.5);
  doc.text(`Lampiran  : ${lampiran}`, margin, 49.5);
  doc.text(`Perihal   : ${perihal}`, margin, 54.5);

  doc.text('Kepada Yth.', margin, 62.5);
  const tujuanLines = doc.splitTextToSize(tujuan, usableWidth - 4);
  doc.text(tujuanLines, margin, 67.5);
  let y = 67.5 + tujuanLines.length * 4.2 + 2;
  doc.text('Di Tempat', margin, y);
  y += 7;

  const pembukaLines = doc.splitTextToSize(pembuka, usableWidth);
  doc.text(pembukaLines, margin, y);
  y += pembukaLines.length * 4.2 + 3;

  const bodyRows = barangAjuan.map((b, i) => [
    String(i + 1),
    b.nama || '-',
    `${b.jumlah} ${b.satuan}`,
    `${b.spesifikasi || '-'}\n(${b.keterangan || '-'})`,
    ''
  ]);

  doc.autoTable({
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    headStyles: {
      fillColor: [255, 255, 255],
      textColor: [15, 23, 42],
      fontStyle: 'bold',
      lineColor: [30, 41, 59],
      lineWidth: 0.35
    },
    bodyStyles: {
      textColor: [15, 23, 42],
      lineColor: [30, 41, 59],
      lineWidth: 0.35,
      minCellHeight: 22,
      valign: 'middle'
    },
    styles: { fontSize: 8.2, cellPadding: 2.5 },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 42, fontStyle: 'bold' },
      2: { cellWidth: 24, halign: 'center' },
      3: { cellWidth: usableWidth - 10 - 42 - 24 - 32 },
      4: { cellWidth: 32, halign: 'center' }
    },
    head: [['No', 'Nama Barang / Alat', 'Jumlah', 'Spesifikasi & Keterangan', 'Foto Barang']],
    body: bodyRows,
    didDrawCell: (data) => {
      if (data.section === 'body' && data.column.index === 4) {
        const item = barangAjuan[data.row.index];
        const firstPhoto = item && item.photos && item.photos[0];
        if (firstPhoto && firstPhoto.dataUrl) {
          try {
            const imgW = 26;
            const imgH = 18;
            const imgX = data.cell.x + (data.cell.width - imgW) / 2;
            const imgY = data.cell.y + (data.cell.height - imgH) / 2;
            doc.addImage(
              firstPhoto.dataUrl,
              getImageFormatForPdf(firstPhoto.dataUrl, firstPhoto.mimeType),
              imgX,
              imgY,
              imgW,
              imgH
            );
          } catch (_) {}
        } else {
          doc.setFontSize(7.5);
          doc.setTextColor(100, 116, 139);
          doc.text('-', data.cell.x + data.cell.width / 2, data.cell.y + data.cell.height / 2 + 2, { align: 'center' });
          doc.setTextColor(15, 23, 42);
        }
      }
    }
  });

  y = doc.lastAutoTable.finalY + 7;
  const penutupLines = doc.splitTextToSize(penutup, usableWidth);
  doc.text(penutupLines, margin, y);
  y += penutupLines.length * 4.2 + 10;

  if (y > 246) { doc.addPage(); y = 22; }
  doc.setFontSize(9);
  doc.text('Mengetahui,', margin + 32, y, { align: 'center' });
  doc.text('Dibuat oleh,', pageWidth - margin - 32, y, { align: 'center' });
  y += 4.5;
  doc.setFont(undefined, 'bold');
  doc.text('Pimpinan / Kepala Bagian', margin + 32, y, { align: 'center' });
  doc.text('Koordinator CS-INKES', pageWidth - margin - 32, y, { align: 'center' });
  y += 22;
  doc.setFont(undefined, 'normal');
  doc.text(`( ${mengetahui || '........................................'} )`, margin + 32, y, { align: 'center' });
  doc.setFont(undefined, 'bold');
  doc.text(`( ${pemohon || 'Khusnul Adim'} )`, pageWidth - margin - 32, y, { align: 'center' });

  const extraPhotos = barangAjuan.filter(b => b.photos && b.photos.length > 1);
  if (extraPhotos.length > 0) {
    doc.addPage();
    doc.setFont(undefined, 'bold');
    doc.setFontSize(11);
    doc.text('LAMPIRAN FOTO TAMBAHAN BARANG AJUAN', pageWidth / 2, 16, { align: 'center' });
    let py = 24;
    extraPhotos.forEach((b, idx) => {
      if (py > 235) { doc.addPage(); py = 20; }
      doc.setFontSize(9);
      doc.text(`${idx + 1}. ${b.nama} (${b.jumlah} ${b.satuan})`, margin, py);
      py += 5;
      let px = margin;
      b.photos.slice(1).forEach(p => {
        if (px + 55 > pageWidth - margin) { px = margin; py += 46; }
        if (py + 42 > 282) { doc.addPage(); py = 20; px = margin; }
        try {
          doc.addImage(p.dataUrl, getImageFormatForPdf(p.dataUrl, p.mimeType), px, py, 52, 40);
        } catch (_) {}
        px += 56;
      });
      py += 46;
    });
  }

  doc.save(`Surat_Pengajuan_Barang_${nomor.replace(/[^a-zA-Z0-9_-]+/g, '_')}.pdf`);
}

async function exportSuratPengajuanWord() {
  const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ImageRun, AlignmentType, BorderStyle } = window.docx;
  const nomor = document.getElementById('nomorSuratAjuan').value;
  const lampiran = document.getElementById('lampiranAjuan').value;
  const perihal = document.getElementById('perihalAjuan').value;
  const tujuan = document.getElementById('tujuanSuratAjuan').value;
  const tanggal = formatTanggalIndo(document.getElementById('tanggalSuratAjuan').value);
  const pembuka = document.getElementById('pembukaAjuan').value;
  const penutup = document.getElementById('penutupAjuan').value;
  const pemohon = document.getElementById('pemohonAjuan').value;
  const mengetahui = document.getElementById('mengetahuiAjuan').value;

  const kopTable = buildWordKopTable(
    Document, Table, TableRow, TableCell, Paragraph, TextRun, ImageRun, WidthType, AlignmentType, BorderStyle,
    'SURAT PENGAJUAN PENGADAAN BARANG (CS-INKES)',
    'Jl. Pajajaran No. 1, Pamulang, Kota Tangerang Selatan, Banten'
  );

  const gridBorder = { style: BorderStyle.SINGLE, size: 4, color: '1E293B' };
  const cellBorders = { top: gridBorder, bottom: gridBorder, left: gridBorder, right: gridBorder };

  const headerRow = new TableRow({
    tableHeader: true,
    children: ['No', 'Nama Barang / Alat', 'Jumlah', 'Spesifikasi & Keterangan', 'Foto Barang'].map((t, idx) => {
      const widths = [7, 25, 14, 34, 20];
      return new TableCell({
        width: { size: widths[idx], type: WidthType.PERCENTAGE },
        borders: cellBorders,
        children: [new Paragraph({
          alignment: idx === 0 || idx === 2 || idx === 4 ? AlignmentType.CENTER : AlignmentType.LEFT,
          children: [new TextRun({ text: t, bold: true, size: 18 })]
        })]
      });
    })
  });

  const dataRows = barangAjuan.map((b, i) => {
    const photoChildren = [];
    const firstPhoto = b.photos && b.photos[0];
    if (firstPhoto && firstPhoto.dataUrl) {
      try {
        photoChildren.push(new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [new ImageRun({ data: dataUrlToUint8Array(firstPhoto.dataUrl), transformation: { width: 95, height: 68 } })]
        }));
      } catch (_) {}
    }
    if (!photoChildren.length) {
      photoChildren.push(new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: '-', size: 16, color: '64748B' })]
      }));
    }

    const specKet = `${b.spesifikasi || '-'}${b.keterangan ? ` (${b.keterangan})` : ''}`;
    const widths = [7, 25, 14, 34, 20];

    return new TableRow({
      children: [
        new TableCell({ width: { size: widths[0], type: WidthType.PERCENTAGE }, borders: cellBorders, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: String(i + 1), size: 18 })] })] }),
        new TableCell({ width: { size: widths[1], type: WidthType.PERCENTAGE }, borders: cellBorders, children: [new Paragraph({ children: [new TextRun({ text: b.nama || '-', bold: true, size: 18 })] })] }),
        new TableCell({ width: { size: widths[2], type: WidthType.PERCENTAGE }, borders: cellBorders, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `${b.jumlah} ${b.satuan}`, size: 18 })] })] }),
        new TableCell({ width: { size: widths[3], type: WidthType.PERCENTAGE }, borders: cellBorders, children: [new Paragraph({ children: [new TextRun({ text: specKet, size: 18 })] })] }),
        new TableCell({ width: { size: widths[4], type: WidthType.PERCENTAGE }, borders: cellBorders, children: photoChildren })
      ]
    });
  });

  const noBorder = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const sigTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 50, type: WidthType.PERCENTAGE },
            borders: { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder },
            children: [
              new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Mengetahui,', size: 18 })] }),
              new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Pimpinan / Kepala Bagian', bold: true, size: 18 })] }),
              new Paragraph(''),
              new Paragraph(''),
              new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `( ${mengetahui || '........................................'} )`, size: 18 })] })
            ]
          }),
          new TableCell({
            width: { size: 50, type: WidthType.PERCENTAGE },
            borders: { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder },
            children: [
              new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Dibuat oleh,', size: 18 })] }),
              new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Koordinator CS-INKES', bold: true, size: 18 })] }),
              new Paragraph(''),
              new Paragraph(''),
              new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `( ${pemohon || 'Khusnul Adim'} )`, bold: true, size: 18 })] })
            ]
          })
        ]
      })
    ]
  });

  const docChildren = [
    kopTable,
    new Paragraph(''),
    new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: `Tangerang Selatan, ${tanggal}`, size: 18 })] }),
    new Paragraph({ children: [new TextRun({ text: `Nomor     : ${nomor}`, size: 18 })] }),
    new Paragraph({ children: [new TextRun({ text: `Lampiran  : ${lampiran}`, size: 18 })] }),
    new Paragraph({ children: [new TextRun({ text: `Perihal   : ${perihal}`, size: 18 })] }),
    new Paragraph(''),
    new Paragraph({ children: [new TextRun({ text: 'Kepada Yth.', size: 18 })] }),
    new Paragraph({ children: [new TextRun({ text: tujuan, size: 18 })] }),
    new Paragraph({ children: [new TextRun({ text: 'Di Tempat', size: 18 })] }),
    new Paragraph(''),
    new Paragraph({ children: [new TextRun({ text: pembuka, size: 18 })] }),
    new Paragraph(''),
    new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [headerRow, ...dataRows] }),
    new Paragraph(''),
    new Paragraph({ children: [new TextRun({ text: penutup, size: 18 })] }),
    new Paragraph(''),
    sigTable
  ];

  const extraPhotos = barangAjuan.filter(b => b.photos && b.photos.length > 1);
  if (extraPhotos.length > 0) {
    docChildren.push(new Paragraph(''));
    docChildren.push(new Paragraph({ children: [new TextRun({ text: 'LAMPIRAN FOTO TAMBAHAN BARANG AJUAN', bold: true, size: 22 })] }));
    extraPhotos.forEach((b, idx) => {
      docChildren.push(new Paragraph({ children: [new TextRun({ text: `${idx + 1}. ${b.nama} (${b.jumlah} ${b.satuan})`, bold: true, size: 18 })] }));
      const imgRuns = [];
      b.photos.slice(1).forEach(p => {
        try {
          imgRuns.push(new ImageRun({ data: dataUrlToUint8Array(p.dataUrl), transformation: { width: 150, height: 115 } }));
          imgRuns.push(new TextRun('   '));
        } catch (_) {}
      });
      if (imgRuns.length) docChildren.push(new Paragraph({ children: imgRuns }));
    });
  }

  const doc = new Document({ sections: [{ children: docChildren }] });
  const blob = await Packer.toBlob(doc);
  saveAs(blob, `Surat_Pengajuan_Barang_${nomor.replace(/[^a-zA-Z0-9_-]+/g, '_')}.docx`);
}

async function exportSuratPengajuanExcel() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Pengajuan Barang');
  const nomor = document.getElementById('nomorSuratAjuan').value;
  const perihal = document.getElementById('perihalAjuan').value;
  const tanggal = formatTanggalIndo(document.getElementById('tanggalSuratAjuan').value);
  const pemohon = document.getElementById('pemohonAjuan').value;

  ws.addRow(['SURAT PENGAJUAN PENGADAAN BARANG (CS-INKES)']);
  ws.addRow(['INSTITUT KESEHATAN WIDYA DHARMA HUSADA TANGERANG']);
  ws.addRow(['Nomor Surat', nomor, 'Tanggal', tanggal]);
  ws.addRow(['Perihal', perihal]);
  ws.addRow([]);
  const headerRow = ws.addRow(['No', 'Nama Barang / Alat', 'Jumlah', 'Satuan', 'Spesifikasi & Keterangan', 'Jumlah Foto']);
  headerRow.font = { bold: true };

  barangAjuan.forEach((b, i) => {
    ws.addRow([i + 1, b.nama, b.jumlah, b.satuan, `${b.spesifikasi} (${b.keterangan})`, b.photos.length]);
  });

  ws.addRow([]);
  ws.addRow(['Mengetahui, Pimpinan / Kepala Bagian', '', '', '', `Dibuat oleh, Koordinator CS-INKES (${pemohon})`]);

  ws.columns = [
    { width: 6 }, { width: 32 }, { width: 10 }, { width: 14 }, { width: 42 }, { width: 14 }
  ];

  const buf = await wb.xlsx.writeBuffer();
  saveAs(new Blob([buf]), `Pengajuan_Barang_${nomor.replace(/[^a-zA-Z0-9_-]+/g, '_')}.xlsx`);
}

init();
