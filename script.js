const BULAN_INDO = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

const HARI_INDO = [
  'Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'
];

const PERSONIL_GROUPS = [
  {
    id: 'shift1',
    label: 'CS/OBPT — Shift/Group 1',
    badgeLabel: 'CS/OBPT · Shift 1',
    badgeClass: 'group-s1',
    names: [
      'Ivan Hardiasyah',
      'Mamit S',
      'Sahar',
      'Zainul',
      'Dillah',
      'Masji'
    ]
  },
  {
    id: 'shift2',
    label: 'CS/OBPT — Shift/Group 2',
    badgeLabel: 'CS/OBPT · Shift 2',
    badgeClass: 'group-s2',
    names: [
      'Suardiansyah',
      'Udin',
      'Zaenal S',
      'Kevin',
      'Deril Kurniawan',
      'Suharjana'
    ]
  },
  {
    id: 'inhouse',
    label: 'CS/OB-INHOUSE',
    badgeLabel: 'CS/OB-INHOUSE',
    badgeClass: 'group-inhouse',
    names: [
      'Syahroni',
      'Deco Debaza'
    ]
  }
];

const ALL_PERSONIL_NAMES = PERSONIL_GROUPS.flatMap(g => g.names);

const DEFAULT_CAKUPAN = 'Gedung InKes';
const DEFAULT_KETERANGAN = 'Terkondisi';

const CAKUPAN_AREA_OPTIONS = [
  'Gedung InKes',
  'Gedung RS',
  'Gedung K',
  'Halaman & Parkiran'
];

const KETERANGAN_OPTIONS = [
  'Terkondisi',
  'Area umum dalam',
  'Area umum luar',
  'Ruang kantor (Dosen/Staf)',
  'Ruang khusus',
  'Laboratorium',
  'Event',
  'General cleaning'
];

function getPersonilGroupMeta(name, isManual) {
  if (isManual) {
    return { badgeLabel: 'Manual', badgeClass: 'group-manual' };
  }
  const trimmed = String(name || '').trim();
  if (!trimmed) {
    return { badgeLabel: '', badgeClass: 'group-empty' };
  }
  const grp = PERSONIL_GROUPS.find(g => g.names.includes(trimmed));
  if (grp) {
    return { badgeLabel: grp.badgeLabel, badgeClass: grp.badgeClass };
  }
  return { badgeLabel: 'Manual', badgeClass: 'group-manual' };
}

function buildAreasFromPreset(presetId) {
  const groups = presetId === 'all'
    ? PERSONIL_GROUPS
    : PERSONIL_GROUPS.filter(g => g.id === presetId);
  return groups.flatMap(g => g.names.map(name => ({
    personil: name,
    isManualPersonil: false,
    cakupan: DEFAULT_CAKUPAN,
    isManualCakupan: false,
    keterangan: DEFAULT_KETERANGAN,
    isManualKeterangan: false,
    photos: []
  })));
}

const DEFAULT_AREAS = buildAreasFromPreset('all');

const DEFAULT_BARANG_AJUAN = [
  { nama: 'Cairan Pembersih Lantai (Karbol / Pel)', jumlah: 2, satuan: 'Jerigen (5L)', spesifikasi: 'Aroma sereh/pinus untuk pel harian', keterangan: 'Stok bulanan habis', photos: [] },
  { nama: 'Kain Pel Microfiber & Gagang', jumlah: 4, satuan: 'Set', spesifikasi: 'Daya serap tinggi, gagang aluminium', keterangan: 'Penggantian unit rusak', photos: [] },
  { nama: 'Kantong Sampah Hitam Besar', jumlah: 5, satuan: 'Pack', spesifikasi: 'Ukuran 90 x 120 cm tebal', keterangan: 'Kebutuhan rutin harian', photos: [] }
];

let areas = JSON.parse(JSON.stringify(DEFAULT_AREAS));
let barangAjuan = JSON.parse(JSON.stringify(DEFAULT_BARANG_AJUAN));
let activeTab = 'laporan';

let logoKiriObj = null;  // { dataUrl, width, height, mimeType }
let logoKananObj = null; // { dataUrl, width, height, mimeType }
let logoKananRemovedByUser = false;

function init() {
  setTodayDate();
  document.getElementById('tanggalSuratAjuan').value = document.getElementById('docDate').value;
  updateTanggalAjuanPreview();
  renderAreas();
  updateDocPhotoLayoutHint();
  renderBarangAjuan();
  preloadRepoLogos();
}

function getImageDimensions(dataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth || 4, height: img.naturalHeight || 3 });
    img.onerror = () => resolve({ width: 4, height: 3 });
    img.src = dataUrl;
  });
}

function fitSize(srcW, srcH, maxW, maxH) {
  if (!srcW || !srcH) return { width: maxW, height: maxH };
  const ratio = Math.min(maxW / srcW, maxH / srcH);
  return {
    width: Math.max(1, srcW * ratio),
    height: Math.max(1, srcH * ratio)
  };
}

function convertWebpToPngIfNeeded(dataUrl, mimeType) {
  const isWebp = (mimeType && mimeType.includes('webp')) || (dataUrl && dataUrl.startsWith('data:image/webp'));
  if (!isWebp) return Promise.resolve({ dataUrl, mimeType: mimeType || 'image/jpeg' });
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        canvas.getContext('2d').drawImage(img, 0, 0);
        resolve({ dataUrl: canvas.toDataURL('image/png'), mimeType: 'image/png' });
      } catch (_) {
        resolve({ dataUrl, mimeType: mimeType || 'image/jpeg' });
      }
    };
    img.onerror = () => resolve({ dataUrl, mimeType: mimeType || 'image/jpeg' });
    img.src = dataUrl;
  });
}

async function prepareImageObject(rawDataUrl, mimeType, fileName) {
  const converted = await convertWebpToPngIfNeeded(rawDataUrl, mimeType);
  const dims = await getImageDimensions(converted.dataUrl);
  return {
    name: fileName || 'image',
    mimeType: converted.mimeType,
    dataUrl: converted.dataUrl,
    width: dims.width,
    height: dims.height
  };
}

function isSafeImageDataUrl(dataUrl) {
  return typeof dataUrl === 'string' && /^data:image\/(jpeg|jpg|png|gif|bmp);base64,/i.test(dataUrl);
}

// Kompresi & normalisasi semua foto laporan ke JPEG standar (maks 1000px)
// agar ekspor PDF & Word tetap ringan dan stabil walau 14+ personil terisi penuh foto.
function prepareReportPhoto(rawDataUrl, mimeType, fileName, maxDim = 1000, quality = 0.82) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const natW = img.naturalWidth || 4;
        const natH = img.naturalHeight || 3;
        const scale = Math.min(1, maxDim / Math.max(natW, natH));
        const targetW = Math.max(1, Math.round(natW * scale));
        const targetH = Math.max(1, Math.round(natH * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const jpegUrl = canvas.toDataURL('image/jpeg', quality);
        resolve({
          name: fileName || 'image',
          mimeType: 'image/jpeg',
          dataUrl: jpegUrl,
          width: targetW,
          height: targetH
        });
      } catch (_) {
        prepareImageObject(rawDataUrl, mimeType, fileName).then(resolve);
      }
    };
    img.onerror = () => resolve(null);
    img.src = rawDataUrl;
  });
}

function resolveRowIndexFromHook(data, totalRows) {
  const rawCell = data && data.cell && data.cell.raw;
  if (rawCell && typeof rawCell === 'object' && Number.isInteger(rawCell._areaIdx)) {
    if (rawCell._areaIdx >= 0 && rawCell._areaIdx < totalRows) return rawCell._areaIdx;
  }
  const rawRow = data && data.row && data.row.raw;
  if (Array.isArray(rawRow) && rawRow.length > 0) {
    const first = typeof rawRow[0] === 'object' && rawRow[0] !== null ? rawRow[0].content : rawRow[0];
    const parsed = parseInt(first, 10) - 1;
    if (Number.isInteger(parsed) && parsed >= 0 && parsed < totalRows) return parsed;
  }
  if (data && data.row && Number.isInteger(data.row.index) && data.row.index >= 0 && data.row.index < totalRows) {
    return data.row.index;
  }
  return -1;
}

async function urlToDataUrl(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const blob = await res.blob();
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
  return { dataUrl, mimeType: blob.type || 'image/png' };
}

function handleWebHeaderLogoError() {
  const img = document.getElementById('webHeaderLogo');
  const fallback = document.getElementById('webHeaderLogoFallback');
  if (img) img.style.display = 'none';
  if (fallback) fallback.style.display = 'inline';
}

function handlePreviewLogoKananError() {
  const img = document.getElementById('previewLogoKanan');
  const empty = document.getElementById('previewLogoKananEmpty');
  const slotDelBtn = document.getElementById('btnDelLogoKananSlot');
  if (img) img.style.display = 'none';
  if (empty) empty.style.display = 'inline';
  if (slotDelBtn) slotDelBtn.style.display = 'none';
}

function syncLogoKananUI() {
  const hasLogo = !!(logoKananObj && isSafeImageDataUrl(logoKananObj.dataUrl));

  // Header atas aplikasi
  const webImg = document.getElementById('webHeaderLogo');
  const webFallback = document.getElementById('webHeaderLogoFallback');
  if (webImg) {
    if (hasLogo) {
      webImg.src = logoKananObj.dataUrl;
      webImg.style.display = 'block';
    } else {
      webImg.removeAttribute('src');
      webImg.style.display = 'none';
    }
  }
  if (webFallback) {
    webFallback.style.display = hasLogo ? 'none' : 'inline';
  }

  // Slot preview Kop Tab 2
  const previewImg = document.getElementById('previewLogoKanan');
  const previewEmpty = document.getElementById('previewLogoKananEmpty');
  const slotDelBtn = document.getElementById('btnDelLogoKananSlot');
  if (previewImg) {
    if (hasLogo) {
      previewImg.src = logoKananObj.dataUrl;
      previewImg.style.display = 'block';
    } else {
      previewImg.removeAttribute('src');
      previewImg.style.display = 'none';
    }
  }
  if (previewEmpty) previewEmpty.style.display = hasLogo ? 'none' : 'inline';
  if (slotDelBtn) slotDelBtn.style.display = hasLogo ? 'flex' : 'none';

  // Preview mini Tab 1
  const miniImg = document.getElementById('miniPreviewLogoKanan');
  const miniEmpty = document.getElementById('miniPreviewLogoKananEmpty');
  const miniStatus = document.getElementById('miniStatusLogoKanan');
  if (miniImg) {
    if (hasLogo) {
      miniImg.src = logoKananObj.dataUrl;
      miniImg.style.display = 'block';
    } else {
      miniImg.removeAttribute('src');
      miniImg.style.display = 'none';
    }
  }
  if (miniEmpty) miniEmpty.style.display = hasLogo ? 'none' : 'inline';
  if (miniStatus) {
    if (hasLogo) {
      miniStatus.innerHTML = `<b style="color:var(--success)">✓ ${escapeHtml(logoKananObj.name)}</b>`;
    } else if (logoKananRemovedByUser) {
      miniStatus.innerHTML = `<span style="color:var(--muted)">Dihapus (tidak muncul di PDF &amp; Word)</span>`;
    } else {
      miniStatus.innerHTML = `<span style="color:var(--danger)">Belum ada logo</span>`;
    }
  }

  // Status bar Tab 2
  const statusEl = document.getElementById('statusLogoKanan');
  if (statusEl) {
    if (hasLogo) {
      statusEl.innerHTML = `Logo Kanan: <b style="color:var(--success)">✓ ${escapeHtml(logoKananObj.name)}</b>`;
    } else if (logoKananRemovedByUser) {
      statusEl.innerHTML = `Logo Kanan: <span style="color:var(--muted)">Dihapus (kosong)</span>`;
    } else {
      statusEl.innerHTML = `Logo Kanan: <span style="color:var(--danger)">Belum terbaca otomatis (klik + Tambah Logo)</span>`;
    }
  }

  // Tombol Tambah/Ganti & Hapus (khusus Logo Kanan)
  ['btnAddLogoKanan', 'btnAddLogoKananTab1'].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) btn.textContent = hasLogo ? 'Ganti Logo' : '+ Tambah Logo';
  });
  ['btnRemoveLogoKanan', 'btnRemoveLogoKananTab1'].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) btn.disabled = !hasLogo;
  });
}

function triggerUploadLogoKanan() {
  const input = document.getElementById('uploadLogoKanan');
  if (input) input.click();
}

function removeLogoKanan() {
  logoKananRemovedByUser = true;
  logoKananObj = null;
  const input = document.getElementById('uploadLogoKanan');
  if (input) input.value = '';
  syncLogoKananUI();
}

async function preloadRepoLogos() {
  const kananCandidates = ['Picsart_26-11-02_07-27-49-998.png'];
  for (const path of kananCandidates) {
    if (logoKananRemovedByUser) break;
    try {
      const fetched = await urlToDataUrl(path);
      const prepared = await prepareImageObject(fetched.dataUrl, fetched.mimeType, path);
      if (logoKananRemovedByUser) break;
      if (prepared && isSafeImageDataUrl(prepared.dataUrl)) {
        logoKananObj = prepared;
        break;
      }
    } catch (_) {}
  }
  syncLogoKananUI();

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
      const fetched = await urlToDataUrl(encodeURI(path));
      logoKiriObj = await prepareImageObject(fetched.dataUrl, fetched.mimeType, path);
      document.getElementById('previewLogoKiri').src = logoKiriObj.dataUrl;
      document.getElementById('statusLogoKiri').innerHTML = `Logo Kiri: <b style="color:var(--success)">✓ ${escapeHtml(path)}</b>`;
      break;
    } catch (_) {}
  }
  if (!logoKiriObj) {
    document.getElementById('statusLogoKiri').innerHTML = `Logo Kiri: <span style="color:var(--danger)">Belum ditemukan otomatis (gunakan upload cadangan)</span>`;
  }
}

async function handleManualLogo(side, fileList) {
  const file = (fileList || [])[0];
  if (!file) return;
  try {
    const rawDataUrl = await fileToDataUrl(file);
    const imgObj = await prepareImageObject(rawDataUrl, file.type || 'image/png', file.name);
    if (!imgObj || !isSafeImageDataUrl(imgObj.dataUrl)) {
      alert(`File "${file.name}" tidak dapat dipakai sebagai logo. Gunakan format PNG, JPG, atau WebP.`);
      return;
    }
    if (side === 'kiri') {
      logoKiriObj = imgObj;
      document.getElementById('previewLogoKiri').src = imgObj.dataUrl;
      document.getElementById('statusLogoKiri').innerHTML = `Logo Kiri: <b style="color:var(--success)">✓ ${escapeHtml(file.name)}</b>`;
    } else {
      logoKananRemovedByUser = false;
      logoKananObj = imgObj;
      syncLogoKananUI();
    }
  } catch (err) {
    console.error(err);
    alert(`Gagal memuat logo "${file.name}": ` + (err.message || err));
  } finally {
    if (side === 'kanan') {
      const input = document.getElementById('uploadLogoKanan');
      if (input) input.value = '';
    }
  }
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

  // Format: Minggu ke-1, Bulan/Tahun
  const monthOffsets = [0, -1, 1];
  const options = [];
  monthOffsets.forEach(offset => {
    const ref = new Date(tahun, d.getMonth() + offset, 1);
    const bName = BULAN_INDO[ref.getMonth()];
    const yVal = ref.getFullYear();
    for (let w = 1; w <= 4; w++) {
      options.push(`Minggu ke-${w}, ${bName}/${yVal}`);
    }
  });

  select.innerHTML = options.map(opt => `<option value="${opt}">${opt}</option>`).join('');

  if (prevValue && options.includes(prevValue)) {
    select.value = prevValue;
  } else {
    const dayOfMonth = d.getDate();
    const estWeek = Math.min(4, Math.max(1, Math.ceil(dayOfMonth / 7)));
    const defaultOpt = `Minggu ke-${estWeek}, ${bulanNama}/${tahun}`;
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
  updateDocDatePreview();
}

function onDocDateChange() {
  const dateVal = document.getElementById('docDate').value;
  buildPeriodeDropdown(dateVal);
  updateDocDatePreview();
}

function formatHariTanggalIndo(dateStr) {
  if (!dateStr) return '-';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), 12, 0, 0);
  if (isNaN(d.getTime())) return dateStr;
  return `${HARI_INDO[d.getDay()]}, ${d.getDate()} ${BULAN_INDO[d.getMonth()]} ${d.getFullYear()}`;
}

function updateDocDatePreview() {
  const dateVal = document.getElementById('docDate').value;
  const el = document.getElementById('docDatePreview');
  if (el) el.textContent = `Format resmi di surat: Tangerang Selatan, ${formatHariTanggalIndo(dateVal)}`;
}

function updateTanggalAjuanPreview() {
  const dateVal = document.getElementById('tanggalSuratAjuan').value;
  const el = document.getElementById('tanggalAjuanPreview');
  if (el) el.textContent = `Format resmi di surat: Tangerang Selatan, ${formatHariTanggalIndo(dateVal)}`;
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
function exportActivePDF() {
  if (activeTab === 'pengajuan') return exportSuratPengajuanPDF();
  return exportPDF();
}

// ==================== TAB 1: AREA KEBERSIHAN (DOKUMENTASI MULTI-FOTO) ====================
function buildPersonilOptionsHtml(selectedVal) {
  let html = `<option value=""${selectedVal === '' ? ' selected' : ''}>-- Pilih Nama --</option>`;
  PERSONIL_GROUPS.forEach(group => {
    html += `<optgroup label="${escapeHtml(group.label)}">`;
    group.names.forEach(name => {
      const sel = selectedVal === name ? ' selected' : '';
      html += `<option value="${escapeHtml(name)}"${sel}>${escapeHtml(name)}</option>`;
    });
    html += `</optgroup>`;
  });
  html += `<option value="__MANUAL__"${selectedVal === '__MANUAL__' ? ' selected' : ''}>✎ Isi Manual (Nama Lain)...</option>`;
  return html;
}

function buildSelectOptionsHtml(options, selectedVal, emptyLabel, manualLabel) {
  let html = `<option value=""${selectedVal === '' ? ' selected' : ''}>${escapeHtml(emptyLabel)}</option>`;
  options.forEach(opt => {
    const sel = selectedVal === opt ? ' selected' : '';
    html += `<option value="${escapeHtml(opt)}"${sel}>${escapeHtml(opt)}</option>`;
  });
  html += `<option value="__MANUAL__"${selectedVal === '__MANUAL__' ? ' selected' : ''}>${escapeHtml(manualLabel)}</option>`;
  return html;
}

function renderAreas() {
  const container = document.getElementById('areaList');
  container.innerHTML = '';
  areas.forEach((area, idx) => {
    const isManual = !!area.isManualPersonil || (area.personil.trim() !== '' && !ALL_PERSONIL_NAMES.includes(area.personil));
    const selectVal = isManual ? '__MANUAL__' : (ALL_PERSONIL_NAMES.includes(area.personil) ? area.personil : '');
    const isManualCakupan = !!area.isManualCakupan || (area.cakupan.trim() !== '' && !CAKUPAN_AREA_OPTIONS.includes(area.cakupan));
    const cakupanSelectVal = isManualCakupan ? '__MANUAL__' : (CAKUPAN_AREA_OPTIONS.includes(area.cakupan) ? area.cakupan : '');
    const isManualKeterangan = !!area.isManualKeterangan || (area.keterangan.trim() !== '' && !KETERANGAN_OPTIONS.includes(area.keterangan));
    const keteranganSelectVal = isManualKeterangan ? '__MANUAL__' : (KETERANGAN_OPTIONS.includes(area.keterangan) ? area.keterangan : '');
    const titlePersonil = area.personil.trim() || 'Nama';
    const titleCakupan = area.cakupan.trim() || 'Cakupan Area';
    const meta = getPersonilGroupMeta(area.personil, isManual);
    const areaPhotos = Array.isArray(area.photos) ? area.photos : [];
    const photoSectionHtml = areaPhotos.length > 0 ? `
      <div class="photo-grid">
        ${areaPhotos.map((p, pIdx) => `
          <div class="photo-card">
            <img src="${p.dataUrl}" alt="Foto Dokumentasi ${pIdx + 1}" />
            <button type="button" class="del-photo" title="Hapus foto ini" onclick="removeAreaPhoto(${idx}, ${pIdx})">&times;</button>
            <div class="photo-caption">${escapeHtml(p.name)}</div>
          </div>
        `).join('')}
        <div class="doc-add-tile" onclick="document.getElementById('areaPhotoInput-${idx}').click()">+ Tambah Foto</div>
      </div>
    ` : `
      <div class="doc-empty-box" onclick="document.getElementById('areaPhotoInput-${idx}').click()">
        <span>Ketuk untuk upload satu atau banyak foto dokumentasi</span>
        <small>Bisa pilih banyak foto sekaligus (JPG, PNG, atau WebP)</small>
      </div>
    `;

    const div = document.createElement('div');
    div.className = 'area-item';
    div.innerHTML = `
      <div class="area-top">
        <div class="area-name">${idx + 1}. <span id="areaTitlePersonil-${idx}">${escapeHtml(titlePersonil)}</span><span id="areaGroupBadge-${idx}" class="group-badge ${meta.badgeClass}">${escapeHtml(meta.badgeLabel)}</span> &mdash; <span id="areaTitleCakupan-${idx}">${escapeHtml(titleCakupan)}</span></div>
        <div class="area-actions">
          <input type="file" id="areaPhotoInput-${idx}" accept="image/*" multiple hidden onchange="handleAreaPhotos(${idx}, this.files)" />
          <button type="button" class="btn btn-primary btn-sm" onclick="document.getElementById('areaPhotoInput-${idx}').click()">+ Upload Foto</button>
          <button type="button" class="btn btn-danger-outline btn-sm" onclick="removeArea(${idx})">Hapus</button>
        </div>
      </div>
      <div class="grid-3">
        <div class="form-group">
          <label for="personilSelect-${idx}">Nama Personil</label>
          <select id="personilSelect-${idx}" onchange="onPersonilSelectChange(${idx}, this.value)">
            ${buildPersonilOptionsHtml(selectVal)}
          </select>
          <div id="manualPersonilWrap-${idx}" class="manual-personil-wrap" style="display:${isManual ? 'block' : 'none'};">
            <input type="text" id="manualPersonilInput-${idx}" placeholder="Ketik nama personil" value="${isManual ? escapeHtml(area.personil) : ''}" oninput="updateAreaField(${idx}, 'personil', this.value)" />
          </div>
        </div>
        <div class="form-group">
          <label for="cakupanSelect-${idx}">Cakupan Area</label>
          <select id="cakupanSelect-${idx}" onchange="onCakupanSelectChange(${idx}, this.value)">
            ${buildSelectOptionsHtml(CAKUPAN_AREA_OPTIONS, cakupanSelectVal, '-- Pilih Area --', '✎ Isi Manual (Area Lain)...')}
          </select>
          <div id="manualCakupanWrap-${idx}" class="manual-personil-wrap" style="display:${isManualCakupan ? 'block' : 'none'};">
            <input type="text" id="manualCakupanInput-${idx}" placeholder="Ketik cakupan area manual" value="${isManualCakupan ? escapeHtml(area.cakupan) : ''}" oninput="updateAreaField(${idx}, 'cakupan', this.value)" />
          </div>
        </div>
        <div class="form-group">
          <label for="keteranganSelect-${idx}">Keterangan</label>
          <select id="keteranganSelect-${idx}" onchange="onKeteranganSelectChange(${idx}, this.value)">
            ${buildSelectOptionsHtml(KETERANGAN_OPTIONS, keteranganSelectVal, '-- Pilih Keterangan --', '✎ Isi Manual (Lainnya)...')}
          </select>
          <div id="manualKeteranganWrap-${idx}" class="manual-personil-wrap" style="display:${isManualKeterangan ? 'block' : 'none'};">
            <input type="text" id="manualKeteranganInput-${idx}" placeholder="Ketik keterangan aktivitas manual" value="${isManualKeterangan ? escapeHtml(area.keterangan) : ''}" oninput="updateAreaField(${idx}, 'keterangan', this.value)" />
          </div>
        </div>
      </div>
      <div class="doc-photo-section">
        <div class="doc-photo-header">
          <div class="doc-photo-title">
            FOTO DOKUMENTASI
            <span class="doc-photo-count${areaPhotos.length > 0 ? ' has-photo' : ''}">${areaPhotos.length} foto</span>
          </div>
          ${areaPhotos.length >= 2 ? `<button type="button" class="btn btn-danger-outline btn-xs" onclick="clearAreaPhotos(${idx})">Kosongkan Foto</button>` : ''}
        </div>
        ${photoSectionHtml}
      </div>
    `;
    container.appendChild(div);
  });
}

function updateGroupBadgeDom(idx) {
  const badgeEl = document.getElementById(`areaGroupBadge-${idx}`);
  if (!badgeEl) return;
  const area = areas[idx];
  const isManual = !!area.isManualPersonil || (area.personil.trim() !== '' && !ALL_PERSONIL_NAMES.includes(area.personil));
  const meta = getPersonilGroupMeta(area.personil, isManual);
  badgeEl.className = `group-badge ${meta.badgeClass}`;
  badgeEl.textContent = meta.badgeLabel;
}

function onPersonilSelectChange(idx, val) {
  const wrap = document.getElementById(`manualPersonilWrap-${idx}`);
  const manualInput = document.getElementById(`manualPersonilInput-${idx}`);
  const titleEl = document.getElementById(`areaTitlePersonil-${idx}`);
  if (val === '__MANUAL__') {
    areas[idx].isManualPersonil = true;
    areas[idx].personil = '';
    if (wrap) wrap.style.display = 'block';
    if (manualInput) {
      manualInput.value = '';
      manualInput.focus();
    }
    if (titleEl) titleEl.textContent = 'Nama';
  } else {
    areas[idx].isManualPersonil = false;
    areas[idx].personil = val;
    if (wrap) wrap.style.display = 'none';
    if (manualInput) manualInput.value = '';
    if (titleEl) titleEl.textContent = val.trim() || 'Nama';
  }
  updateGroupBadgeDom(idx);
}

function onCakupanSelectChange(idx, val) {
  const wrap = document.getElementById(`manualCakupanWrap-${idx}`);
  const manualInput = document.getElementById(`manualCakupanInput-${idx}`);
  const titleEl = document.getElementById(`areaTitleCakupan-${idx}`);
  if (val === '__MANUAL__') {
    areas[idx].isManualCakupan = true;
    areas[idx].cakupan = '';
    if (wrap) wrap.style.display = 'block';
    if (manualInput) {
      manualInput.value = '';
      manualInput.focus();
    }
    if (titleEl) titleEl.textContent = 'Cakupan Area';
  } else {
    areas[idx].isManualCakupan = false;
    areas[idx].cakupan = val;
    if (wrap) wrap.style.display = 'none';
    if (manualInput) manualInput.value = '';
    if (titleEl) titleEl.textContent = val.trim() || 'Cakupan Area';
  }
}

function onKeteranganSelectChange(idx, val) {
  const wrap = document.getElementById(`manualKeteranganWrap-${idx}`);
  const manualInput = document.getElementById(`manualKeteranganInput-${idx}`);
  if (val === '__MANUAL__') {
    areas[idx].isManualKeterangan = true;
    areas[idx].keterangan = '';
    if (wrap) wrap.style.display = 'block';
    if (manualInput) {
      manualInput.value = '';
      manualInput.focus();
    }
  } else {
    areas[idx].isManualKeterangan = false;
    areas[idx].keterangan = val;
    if (wrap) wrap.style.display = 'none';
    if (manualInput) manualInput.value = '';
  }
}

function updateAreaField(idx, field, value) {
  areas[idx][field] = value;
  if (field === 'personil') {
    const el = document.getElementById(`areaTitlePersonil-${idx}`);
    if (el) el.textContent = value.trim() || 'Nama';
    updateGroupBadgeDom(idx);
  } else if (field === 'cakupan') {
    const el = document.getElementById(`areaTitleCakupan-${idx}`);
    if (el) el.textContent = value.trim() || 'Cakupan Area';
  }
}

function loadPersonilPreset(presetId) {
  const hasFilledData = areas.some(a =>
    a.cakupan.trim() !== DEFAULT_CAKUPAN ||
    a.keterangan.trim() !== DEFAULT_KETERANGAN ||
    !!a.isManualCakupan ||
    !!a.isManualKeterangan ||
    (Array.isArray(a.photos) && a.photos.length > 0)
  );
  if (hasFilledData) {
    if (!confirm('Mengganti template baris akan mereset perubahan area, keterangan, dan menghapus foto yang sudah dimasukkan. Lanjutkan?')) {
      return;
    }
  }
  areas = buildAreasFromPreset(presetId);
  renderAreas();
}

function addArea() {
  areas.push({
    personil: '',
    isManualPersonil: false,
    cakupan: DEFAULT_CAKUPAN,
    isManualCakupan: false,
    keterangan: DEFAULT_KETERANGAN,
    isManualKeterangan: false,
    photos: []
  });
  renderAreas();
}

function removeArea(idx) {
  if (!confirm('Hapus baris laporan ini dari rekap?')) return;
  areas.splice(idx, 1);
  renderAreas();
}

function removeAreaPhoto(areaIdx, photoIdx) {
  if (!areas[areaIdx] || !Array.isArray(areas[areaIdx].photos)) return;
  areas[areaIdx].photos.splice(photoIdx, 1);
  renderAreas();
}

function clearAreaPhotos(areaIdx) {
  if (!areas[areaIdx] || !Array.isArray(areas[areaIdx].photos) || !areas[areaIdx].photos.length) return;
  if (!confirm(`Hapus semua (${areas[areaIdx].photos.length}) foto dokumentasi pada baris ini?`)) return;
  areas[areaIdx].photos = [];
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

async function handleAreaPhotos(areaIdx, fileList) {
  const files = Array.from(fileList || []);
  if (!files.length || !areas[areaIdx]) return;
  if (!Array.isArray(areas[areaIdx].photos)) areas[areaIdx].photos = [];
  let added = 0;
  for (const file of files) {
    try {
      const rawDataUrl = await fileToDataUrl(file);
      const photoObj = await prepareReportPhoto(rawDataUrl, file.type || 'image/jpeg', file.name);
      if (!photoObj) {
        alert(`File "${file.name}" tidak dapat dibaca sebagai gambar. Gunakan format JPG, PNG, atau WebP.`);
        continue;
      }
      if (!areas[areaIdx]) return;
      areas[areaIdx].photos.push(photoObj);
      added += 1;
    } catch (err) {
      console.error(err);
      alert(`Gagal memuat foto "${file.name}": ` + (err.message || err));
    }
  }
  if (added > 0) {
    renderAreas();
  } else {
    const inputEl = document.getElementById(`areaPhotoInput-${areaIdx}`);
    if (inputEl) inputEl.value = '';
  }
}

function getDocPhotoColsMode() {
  const el = document.getElementById('docPhotoCols');
  return el ? el.value : 'auto';
}

function resolveDocGridCols(photoCount, mode) {
  if (mode === '2' || mode === '3' || mode === '4') return Number(mode);
  if (photoCount <= 2) return 2;
  if (photoCount === 3) return 3;
  if (photoCount === 4) return 2;
  if (photoCount <= 9) return 3;
  return 4;
}

function getWordDocGridSpec(photoCount, mode) {
  const cols = resolveDocGridCols(photoCount, mode);
  if (cols >= 4) {
    return { cols: 4, slotW: 76, slotH: 57, gapText: '\u00A0', label: '2,0 \u00d7 1,5 cm', minRowTwips: 1020, minRowCm: '1,8 cm' };
  }
  if (cols === 3) {
    return { cols: 3, slotW: 102, slotH: 77, gapText: '\u00A0\u00A0', label: '2,7 \u00d7 2,0 cm', minRowTwips: 1320, minRowCm: '2,3 cm' };
  }
  return { cols: 2, slotW: 152, slotH: 110, gapText: '\u00A0\u00A0', label: '4,0 \u00d7 2,9 cm', minRowTwips: 1814, minRowCm: '3,2 cm' };
}

function updateDocPhotoLayoutHint() {
  const mode = getDocPhotoColsMode();
  const spec = getWordDocGridSpec(mode === 'auto' ? 2 : Number(mode), mode);
  const lbl = document.getElementById('wordPhotoPlaceholderLabelTab1');
  const hint = document.getElementById('wordPhotoPlaceholderHintTab1');
  if (lbl) {
    lbl.innerHTML = `Sertakan bingkai panduan foto (<b>Klik kanan &rarr; Ganti Gambar</b>, ${spec.label}) pada sel Dokumentasi kosong di Word`;
  }
  if (hint) {
    hint.textContent = `Satu kolom Dokumentasi mendukung banyak foto sekaligus per baris (otomatis tertata rapi di Word & PDF). Kunci lebar kolom, tinggi baris seragam (min. ${spec.minRowCm}), dan jarak paragraf rapat otomatis aktif. Hapus centang jika sel kosong hanya ingin menampilkan tanda (-).`;
  }
}

function computePdfDocLayout(photos, mode, innerW = 86, padY = 2, maxPageH = 255) {
  const validPhotos = (Array.isArray(photos) ? photos : []).filter(p => p && isSafeImageDataUrl(p.dataUrl));
  if (!validPhotos.length) {
    return { validPhotos: [], cols: 2, gapX: 3, gapY: 2.5, rowsData: [], totalGridH: 0, minCellHeight: 24 };
  }
  const presets = {
    2: { gapX: 3.0, gapY: 2.5, slotH: 29.0 },
    3: { gapX: 2.0, gapY: 2.0, slotH: 20.5 },
    4: { gapX: 1.8, gapY: 1.8, slotH: 15.5 },
    5: { gapX: 1.5, gapY: 1.5, slotH: 12.5 },
    6: { gapX: 1.2, gapY: 1.2, slotH: 10.5 }
  };
  let cols = resolveDocGridCols(validPhotos.length, mode);

  const calc = (c, scale = 1) => {
    const p = presets[c] || presets[6];
    const gapX = p.gapX * scale;
    const gapY = p.gapY * scale;
    const slotW = (innerW - gapX * (c - 1)) / c;
    const slotH = p.slotH * scale;
    const rowsData = [];
    for (let i = 0; i < validPhotos.length; i += c) {
      const items = validPhotos.slice(i, i + c).map(photo => ({
        photo,
        size: fitSize(photo.width, photo.height, slotW, slotH)
      }));
      const rowH = Math.max(...items.map(it => it.size.height));
      rowsData.push({ items, rowH });
    }
    const totalGridH = rowsData.reduce((acc, r) => acc + r.rowH, 0) + gapY * Math.max(0, rowsData.length - 1);
    return { validPhotos, cols: c, gapX, gapY, rowsData, totalGridH, minCellHeight: Math.max(24, totalGridH + padY * 2) };
  };

  let layout = calc(cols, 1);
  while (layout.minCellHeight > maxPageH && cols < 6) {
    cols += 1;
    layout = calc(cols, 1);
  }
  if (layout.minCellHeight > maxPageH && layout.totalGridH > 0) {
    const availH = Math.max(20, maxPageH - padY * 2);
    layout = calc(cols, availH / layout.totalGridH);
    layout.minCellHeight = Math.min(maxPageH, Math.max(24, layout.totalGridH + padY * 2));
  }
  return layout;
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
        <div class="area-name">${idx + 1}. <span id="barangTitle-${idx}">${escapeHtml(item.nama || 'Item Barang')}</span></div>
        <div class="area-actions">
          <input type="file" id="barangPhotoInput-${idx}" accept="image/*" multiple hidden onchange="handleBarangPhotos(${idx}, this.files)" />
          <button type="button" class="btn btn-accent btn-sm" onclick="document.getElementById('barangPhotoInput-${idx}').click()">+ Foto Barang</button>
          <button type="button" class="btn btn-danger-outline btn-sm" onclick="removeBarangAjuan(${idx})">Hapus</button>
        </div>
      </div>
      <div class="grid-4">
        <div class="form-group">
          <label>Nama Barang / Alat</label>
          <input type="text" value="${escapeHtml(item.nama)}" oninput="updateBarangField(${idx}, 'nama', this.value)" />
        </div>
        <div class="form-group">
          <label>Jumlah</label>
          <input type="number" min="1" value="${item.jumlah}" oninput="barangAjuan[${idx}].jumlah = Number(this.value) || 1" />
        </div>
        <div class="form-group">
          <label>Satuan</label>
          <input type="text" value="${escapeHtml(item.satuan)}" oninput="barangAjuan[${idx}].satuan = this.value" />
        </div>
        <div class="form-group">
          <label>Spesifikasi / Ukuran</label>
          <input type="text" value="${escapeHtml(item.spesifikasi)}" oninput="barangAjuan[${idx}].spesifikasi = this.value" />
        </div>
      </div>
      <div class="form-group" style="margin-top:8px;">
        <label>Keterangan / Alasan Kebutuhan</label>
        <input type="text" value="${escapeHtml(item.keterangan)}" oninput="barangAjuan[${idx}].keterangan = this.value" />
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

function updateBarangField(idx, field, value) {
  barangAjuan[idx][field] = value;
  if (field === 'nama') {
    const el = document.getElementById(`barangTitle-${idx}`);
    if (el) el.textContent = value.trim() || 'Item Barang';
  }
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
  if (!files.length || !barangAjuan[idx]) return;
  for (const file of files) {
    try {
      const rawDataUrl = await fileToDataUrl(file);
      const photoObj = await prepareReportPhoto(rawDataUrl, file.type || 'image/jpeg', file.name);
      if (!photoObj) {
        alert(`File "${file.name}" tidak dapat dibaca sebagai gambar. Gunakan format JPG, PNG, atau WebP.`);
        continue;
      }
      if (!barangAjuan[idx]) return;
      barangAjuan[idx].photos.push(photoObj);
    } catch (err) {
      console.error(err);
      alert(`Gagal memuat foto "${file.name}": ` + (err.message || err));
    }
  }
  renderBarangAjuan();
}

function removeBarangPhoto(barangIdx, photoIdx) {
  barangAjuan[barangIdx].photos.splice(photoIdx, 1);
  renderBarangAjuan();
}

// ==================== UTILITAS UMUM & DOWNLOAD ====================
function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function dataUrlToUint8Array(dataUrl) {
  if (typeof dataUrl !== 'string' || !dataUrl.includes(',')) {
    throw new Error('Format data gambar tidak valid');
  }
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

function sanitizeFilename(str) {
  return String(str || 'Dokumen').replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '');
}

function safeDownloadBlob(blob, filename) {
  if (typeof window.saveAs === 'function') {
    window.saveAs(blob, filename);
    return;
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 500);
}

// ==================== EKSPOR TAB 1: LAPORAN MINGGUAN (A4 PORTRAIT) ====================
function exportPDF() {
  if (!window.jspdf || !window.jspdf.jsPDF) {
    alert('Library PDF (jsPDF) belum termuat. Pastikan koneksi internet aktif lalu refresh halaman.');
    return;
  }
  try {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
    const margin = 10;
    const usableWidth = pageWidth - margin * 2; // 190mm

    const unit = document.getElementById('unitKerja').value.trim() || 'Institut Kesehatan Widya Dharma Husada Tangerang';
    const periodeTeks = document.getElementById('periodeLabel').value || '-';
    const tanggalSurat = formatHariTanggalIndo(document.getElementById('docDate').value);
    const pelapor = document.getElementById('petugasPelapor').value.trim() || 'Khusnul Adim';

    // Logo kop diperkecil agar proporsional (maks 15 x 15 mm)
    const logoBox = 15;
    if (logoKiriObj && isSafeImageDataUrl(logoKiriObj.dataUrl)) {
      try {
        const s = fitSize(logoKiriObj.width, logoKiriObj.height, logoBox, logoBox);
        doc.addImage(
          logoKiriObj.dataUrl,
          getImageFormatForPdf(logoKiriObj.dataUrl, logoKiriObj.mimeType),
          margin + (logoBox - s.width) / 2,
          9.5 + (logoBox - s.height) / 2,
          s.width,
          s.height
        );
      } catch (_) {}
    }
    if (logoKananObj && isSafeImageDataUrl(logoKananObj.dataUrl)) {
      try {
        const s = fitSize(logoKananObj.width, logoKananObj.height, logoBox, logoBox);
        doc.addImage(
          logoKananObj.dataUrl,
          getImageFormatForPdf(logoKananObj.dataUrl, logoKananObj.mimeType),
          pageWidth - margin - logoBox + (logoBox - s.width) / 2,
          9.5 + (logoBox - s.height) / 2,
          s.width,
          s.height
        );
      } catch (_) {}
    }

    doc.setFont(undefined, 'bold');
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text('LAPORAN MINGGUAN KEBERSIHAN (CS-INKES)', pageWidth / 2, 13.5, { align: 'center' });

    doc.setFontSize(9.5);
    doc.setTextColor(153, 27, 27);
    doc.text(unit.toUpperCase(), pageWidth / 2, 18.8, { align: 'center' });

    doc.setFont(undefined, 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);
    doc.text(`Periode Laporan: ${periodeTeks}`, pageWidth / 2, 23.5, { align: 'center' });
    doc.setTextColor(15, 23, 42);

    const exportAreas = areas.filter(Boolean);
    const docColsMode = getDocPhotoColsMode();
    const areaPdfLayouts = exportAreas.map(a => computePdfDocLayout(a.photos, docColsMode, 86, 2, 255));
    const tableBody = exportAreas.map((a, i) => [
      String(i + 1),
      String(a.personil || '').trim() || '-',
      String(a.cakupan || '').trim() || '-',
      String(a.keterangan || '').trim() || '-',
      { content: '', _areaIdx: i }
    ]);
    const drawnPhotoCells = new Set();

    // Total = 8 + 26 + 33 + 33 + 90 = 190mm (pas A4 Portrait)
    const colNo = 8;
    const colPersonil = 26;
    const colCakupan = 33;
    const colDok = 90;
    const colKet = usableWidth - colNo - colPersonil - colCakupan - colDok; // 33mm

    doc.autoTable({
      startY: 30,
      margin: { top: 12, bottom: 12, left: margin, right: margin },
      rowPageBreak: 'avoid',
      theme: 'grid',
      headStyles: {
        fillColor: [255, 255, 255],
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
        minCellHeight: 24,
        valign: 'middle'
      },
      styles: { fontSize: 7.8, cellPadding: 2, overflow: 'linebreak' },
      columnStyles: {
        0: { cellWidth: colNo, halign: 'center' },
        1: { cellWidth: colPersonil, fontStyle: 'bold' },
        2: { cellWidth: colCakupan },
        3: { cellWidth: colKet },
        4: { cellWidth: colDok, halign: 'center' }
      },
      head: [['No', 'Nama Personil', 'Cakupan Area', 'Keterangan', 'Dokumentasi']],
      body: tableBody,
      didParseCell: (data) => {
        if (data.section === 'body' && data.column.index === 4) {
          const rowIdx = resolveRowIndexFromHook(data, exportAreas.length);
          if (rowIdx >= 0 && areaPdfLayouts[rowIdx]) {
            data.cell.styles.minCellHeight = areaPdfLayouts[rowIdx].minCellHeight;
          }
        }
      },
      didDrawCell: (data) => {
        if (data.section === 'body' && data.column.index === 4) {
          try {
            const rowIdx = resolveRowIndexFromHook(data, exportAreas.length);
            if (rowIdx < 0 || drawnPhotoCells.has(rowIdx)) return;
            drawnPhotoCells.add(rowIdx);

            const layout = areaPdfLayouts[rowIdx];
            if (layout && layout.validPhotos.length > 0) {
              let curY = data.cell.y + (data.cell.height - layout.totalGridH) / 2;
              layout.rowsData.forEach(rowObj => {
                const rowTotalW = rowObj.items.reduce((s, it) => s + it.size.width, 0) + layout.gapX * Math.max(0, rowObj.items.length - 1);
                let curX = data.cell.x + (data.cell.width - rowTotalW) / 2;
                rowObj.items.forEach(({ photo, size }) => {
                  const imgY = curY + (rowObj.rowH - size.height) / 2;
                  doc.addImage(
                    photo.dataUrl,
                    getImageFormatForPdf(photo.dataUrl, photo.mimeType),
                    curX,
                    imgY,
                    size.width,
                    size.height
                  );
                  curX += size.width + layout.gapX;
                });
                curY += rowObj.rowH + layout.gapY;
              });
            } else {
              doc.setFontSize(7.5);
              doc.setTextColor(148, 163, 184);
              doc.text('-', data.cell.x + data.cell.width / 2, data.cell.y + data.cell.height / 2 + 1.5, { align: 'center' });
              doc.setTextColor(15, 23, 42);
            }
          } catch (cellErr) {
            console.warn('Gagal menggambar sel foto PDF:', cellErr);
          }
        }
      }
    });

    let sigY = doc.lastAutoTable.finalY + 12;
    if (sigY > 250) {
      doc.addPage();
      sigY = 22;
    }

    const leftCenterX = margin + 40;
    const rightCenterX = pageWidth - margin - 42;

    // Tanggal surat resmi di atas kolom tanda tangan kanan
    doc.setFont(undefined, 'normal');
    doc.setFontSize(8.8);
    doc.text(`Tangerang Selatan, ${tanggalSurat}`, rightCenterX, sigY, { align: 'center' });
    sigY += 6;

    doc.text('Mengetahui,', leftCenterX, sigY, { align: 'center' });
    doc.text('Dibuat oleh,', rightCenterX, sigY, { align: 'center' });
    sigY += 4.5;
    doc.setFont(undefined, 'bold');
    doc.text('Pimpinan / Kepala Bagian', leftCenterX, sigY, { align: 'center' });
    doc.text('CS-INKES', rightCenterX, sigY, { align: 'center' });

    sigY += 20;
    doc.setFont(undefined, 'normal');
    doc.text('( ........................................ )', leftCenterX, sigY, { align: 'center' });
    doc.setFont(undefined, 'bold');
    doc.text(`( ${pelapor} )`, rightCenterX, sigY, { align: 'center' });

    doc.save(`Laporan_Kebersihan_${sanitizeFilename(periodeTeks)}.pdf`);
  } catch (err) {
    console.error(err);
    alert('Gagal membuat PDF: ' + (err.message || err));
  }
}

let includeWordPhotoPlaceholder = true;
const wordPlaceholderCache = {};

function syncWordPlaceholderOption(checked) {
  includeWordPhotoPlaceholder = !!checked;
  const cb1 = document.getElementById('wordPhotoPlaceholderTab1');
  const cb2 = document.getElementById('wordPhotoPlaceholderTab2');
  if (cb1) cb1.checked = includeWordPhotoPlaceholder;
  if (cb2) cb2.checked = includeWordPhotoPlaceholder;
}

function shouldIncludeWordPhotoPlaceholder(tabId) {
  const el = document.getElementById(tabId === 'tab2' ? 'wordPhotoPlaceholderTab2' : 'wordPhotoPlaceholderTab1');
  return el ? !!el.checked : includeWordPhotoPlaceholder;
}

function createWordPhotoPlaceholderBytes(widthPx, heightPx, sizeLabel) {
  const key = `${widthPx}x${heightPx}:${sizeLabel}`;
  if (wordPlaceholderCache[key]) return wordPlaceholderCache[key];
  try {
    const scale = 3;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(widthPx * scale);
    canvas.height = Math.round(heightPx * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.scale(scale, scale);

    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, widthPx, heightPx);

    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 3]);
    ctx.strokeRect(2, 2, widthPx - 4, heightPx - 4);
    ctx.setLineDash([]);

    const cx = widthPx / 2;
    const compact = heightPx <= 74;
    const iconW = compact ? 16 : 18;
    const iconH = compact ? 12 : 14;
    const iconX = cx - iconW / 2;
    const iconY = Math.round(heightPx * 0.14);
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 1.15;
    ctx.strokeRect(iconX, iconY, iconW, iconH);
    ctx.beginPath();
    ctx.arc(iconX + iconW * 0.3, iconY + iconH * 0.33, compact ? 1.5 : 1.7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(iconX + 1.5, iconY + iconH - 1.5);
    ctx.lineTo(iconX + iconW * 0.38, iconY + iconH * 0.56);
    ctx.lineTo(iconX + iconW * 0.62, iconY + iconH * 0.78);
    ctx.lineTo(iconX + iconW * 0.76, iconY + iconH * 0.62);
    ctx.lineTo(iconX + iconW - 1.5, iconY + iconH - 1.5);
    ctx.stroke();

    ctx.fillStyle = '#334155';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `bold ${compact ? 7 : 8}px Arial, sans-serif`;
    ctx.fillText('Klik kanan \u2192', cx, heightPx * 0.53);
    ctx.fillText('Ganti Gambar', cx, heightPx * 0.67);
    ctx.fillStyle = '#64748B';
    ctx.font = `${compact ? 6.5 : 7}px Arial, sans-serif`;
    ctx.fillText(sizeLabel, cx, heightPx * 0.84);

    const bytes = dataUrlToUint8Array(canvas.toDataURL('image/png'));
    wordPlaceholderCache[key] = bytes;
    return bytes;
  } catch (e) {
    console.warn('Gagal membuat bingkai panduan foto Word:', e);
    return null;
  }
}

async function exportWord() {
  if (!window.docx || !window.docx.Document) {
    alert('Library Word (docx) belum termuat. Pastikan koneksi internet aktif lalu refresh halaman.');
    return;
  }
  try {
    const {
      Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
      WidthType, ImageRun, AlignmentType, BorderStyle, VerticalAlign, TableLayoutType, HeightRule
    } = window.docx;
    const tightSpacing = { before: 0, after: 0, line: 240 };
    const docColsMode = getDocPhotoColsMode();
    const defaultWordSpec = getWordDocGridSpec(docColsMode === 'auto' ? 2 : Number(docColsMode), docColsMode);
    const usePhotoPlaceholder = shouldIncludeWordPhotoPlaceholder('tab1');
    const placeholderBytesTab1 = usePhotoPlaceholder
      ? createWordPhotoPlaceholderBytes(defaultWordSpec.slotW, defaultWordSpec.slotH, defaultWordSpec.label)
      : null;

    const unit = document.getElementById('unitKerja').value.trim() || 'Institut Kesehatan Widya Dharma Husada Tangerang';
    const periodeTeks = document.getElementById('periodeLabel').value || '-';
    const tanggalSurat = formatHariTanggalIndo(document.getElementById('docDate').value);
    const pelapor = document.getElementById('petugasPelapor').value.trim() || 'Khusnul Adim';

    const kopTable = buildWordKopTable(
      Table, TableRow, TableCell, Paragraph, TextRun, ImageRun, WidthType, AlignmentType, BorderStyle, VerticalAlign, TableLayoutType,
      'LAPORAN MINGGUAN KEBERSIHAN (CS-INKES)',
      unit.toUpperCase(),
      `Periode Laporan: ${periodeTeks}`,
      false // tanpa garis bawah ganda (langsung menyambung ke tabel seperti template PDF)
    );

    // Total A4 Portrait dengan margin 10mm (567 twips) = 190mm = 10773 twips
    const colWidthsTwips = [454, 1474, 1871, 1871, 5103]; // total = 10773
    const gridBorder = { style: BorderStyle.SINGLE, size: 4, color: '1E293B' };
    const cellBorders = { top: gridBorder, bottom: gridBorder, left: gridBorder, right: gridBorder };
    const cellMargin = { top: 80, bottom: 80, left: 80, right: 80 };

    const headerRow = new TableRow({
      tableHeader: true,
      children: [
        new TableCell({
          width: { size: colWidthsTwips[0], type: WidthType.DXA },
          borders: cellBorders,
          margins: cellMargin,
          verticalAlign: VerticalAlign.CENTER,
          children: [new Paragraph({ alignment: AlignmentType.CENTER, spacing: tightSpacing, children: [new TextRun({ text: 'No', bold: true, size: 17 })] })]
        }),
        new TableCell({
          width: { size: colWidthsTwips[1], type: WidthType.DXA },
          borders: cellBorders,
          margins: cellMargin,
          verticalAlign: VerticalAlign.CENTER,
          children: [new Paragraph({ alignment: AlignmentType.CENTER, spacing: tightSpacing, children: [new TextRun({ text: 'Nama Personil', bold: true, size: 17 })] })]
        }),
        new TableCell({
          width: { size: colWidthsTwips[2], type: WidthType.DXA },
          borders: cellBorders,
          margins: cellMargin,
          verticalAlign: VerticalAlign.CENTER,
          children: [new Paragraph({ alignment: AlignmentType.CENTER, spacing: tightSpacing, children: [new TextRun({ text: 'Cakupan Area', bold: true, size: 17 })] })]
        }),
        new TableCell({
          width: { size: colWidthsTwips[3], type: WidthType.DXA },
          borders: cellBorders,
          margins: cellMargin,
          verticalAlign: VerticalAlign.CENTER,
          children: [new Paragraph({ alignment: AlignmentType.CENTER, spacing: tightSpacing, children: [new TextRun({ text: 'Keterangan', bold: true, size: 17 })] })]
        }),
        new TableCell({
          width: { size: colWidthsTwips[4], type: WidthType.DXA },
          borders: cellBorders,
          margins: cellMargin,
          verticalAlign: VerticalAlign.CENTER,
          children: [new Paragraph({ alignment: AlignmentType.CENTER, spacing: tightSpacing, children: [new TextRun({ text: 'Dokumentasi', bold: true, size: 17 })] })]
        })
      ]
    });

    function buildDocsCell(photosArr, colW) {
      const validPhotos = (Array.isArray(photosArr) ? photosArr : []).filter(p => p && isSafeImageDataUrl(p.dataUrl));
      const spec = getWordDocGridSpec(validPhotos.length || 1, docColsMode);
      const children = [];
      let photoRowsCount = 0;

      for (let i = 0; i < validPhotos.length; i += spec.cols) {
        const chunk = validPhotos.slice(i, i + spec.cols);
        const runs = [];
        chunk.forEach((photoObj) => {
          try {
            const s = fitSize(photoObj.width, photoObj.height, spec.slotW, spec.slotH);
            if (runs.length) runs.push(new TextRun({ text: spec.gapText, size: 12 }));
            runs.push(new ImageRun({
              data: dataUrlToUint8Array(photoObj.dataUrl),
              transformation: { width: Math.max(1, Math.round(s.width)), height: Math.max(1, Math.round(s.height)) }
            }));
          } catch (imgErr) {
            console.warn('Gagal menyisipkan foto ke Word:', imgErr);
          }
        });
        if (runs.length) {
          children.push(new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: photoRowsCount === 0 ? 0 : 60, after: 0, line: 240 },
            children: runs
          }));
          photoRowsCount += 1;
        }
      }

      if (!children.length && placeholderBytesTab1) {
        try {
          children.push(new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: tightSpacing,
            children: [new ImageRun({ data: placeholderBytesTab1, transformation: { width: defaultWordSpec.slotW, height: defaultWordSpec.slotH } })]
          }));
          photoRowsCount = 1;
        } catch (phErr) {
          console.warn('Gagal menyisipkan bingkai panduan foto Word:', phErr);
        }
      }
      if (!children.length) {
        children.push(new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: tightSpacing,
          children: [new TextRun({ text: '-', size: 16, color: '94A3B8' })]
        }));
      }
      return {
        photoRowsCount,
        minRowTwips: validPhotos.length ? spec.minRowTwips : defaultWordSpec.minRowTwips,
        cell: new TableCell({
          width: { size: colW, type: WidthType.DXA },
          borders: cellBorders,
          margins: { top: 60, bottom: 60, left: 60, right: 60 },
          verticalAlign: VerticalAlign.CENTER,
          children
        })
      };
    }

    const exportAreasWord = areas.filter(Boolean);
    const dataRows = exportAreasWord.map((a, i) => {
      const docsCell = buildDocsCell(a.photos, colWidthsTwips[4]);
      const rowHeight = HeightRule && HeightRule.ATLEAST
        ? { value: docsCell.minRowTwips, rule: HeightRule.ATLEAST }
        : undefined;
      return new TableRow({
        cantSplit: docsCell.photoRowsCount <= 6,
        ...(rowHeight ? { height: rowHeight } : {}),
        children: [
          new TableCell({
            width: { size: colWidthsTwips[0], type: WidthType.DXA },
            borders: cellBorders,
            margins: cellMargin,
            verticalAlign: VerticalAlign.CENTER,
            children: [new Paragraph({ alignment: AlignmentType.CENTER, spacing: tightSpacing, children: [new TextRun({ text: String(i + 1), size: 16 })] })]
          }),
          new TableCell({
            width: { size: colWidthsTwips[1], type: WidthType.DXA },
            borders: cellBorders,
            margins: cellMargin,
            verticalAlign: VerticalAlign.CENTER,
            children: [new Paragraph({ spacing: tightSpacing, children: [new TextRun({ text: String(a.personil || '').trim() || '-', bold: true, size: 16 })] })]
          }),
          new TableCell({
            width: { size: colWidthsTwips[2], type: WidthType.DXA },
            borders: cellBorders,
            margins: cellMargin,
            verticalAlign: VerticalAlign.CENTER,
            children: [new Paragraph({ spacing: tightSpacing, children: [new TextRun({ text: String(a.cakupan || '').trim() || '-', size: 16 })] })]
          }),
          new TableCell({
            width: { size: colWidthsTwips[3], type: WidthType.DXA },
            borders: cellBorders,
            margins: cellMargin,
            verticalAlign: VerticalAlign.CENTER,
            children: [new Paragraph({ spacing: tightSpacing, children: [new TextRun({ text: String(a.keterangan || '').trim() || '-', size: 16 })] })]
          }),
          docsCell.cell
        ]
      });
    });

    const noBorder = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
    const noBorders = { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder };
    const sigTable = new Table({
      width: { size: 10773, type: WidthType.DXA },
      columnWidths: [5386, 5387],
      layout: TableLayoutType.FIXED,
      rows: [
        new TableRow({
          cantSplit: true,
          children: [
            new TableCell({
              width: { size: 5386, type: WidthType.DXA },
              borders: noBorders,
              children: [
                new Paragraph(''),
                new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Mengetahui,', size: 18 })] }),
                new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Pimpinan / Kepala Bagian', bold: true, size: 18 })] }),
                new Paragraph(''),
                new Paragraph(''),
                new Paragraph(''),
                new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: '( ........................................ )', size: 18 })] })
              ]
            }),
            new TableCell({
              width: { size: 5387, type: WidthType.DXA },
              borders: noBorders,
              children: [
                new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `Tangerang Selatan, ${tanggalSurat}`, size: 18 })] }),
                new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Dibuat oleh,', size: 18 })] }),
                new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'CS-INKES', bold: true, size: 18 })] }),
                new Paragraph(''),
                new Paragraph(''),
                new Paragraph(''),
                new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `( ${pelapor} )`, bold: true, size: 18 })] })
              ]
            })
          ]
        })
      ]
    });

    const doc = new Document({
      sections: [{
        properties: {
          page: {
            size: { width: 11906, height: 16838 }, // A4 Portrait
            margin: { top: 567, right: 567, bottom: 567, left: 567 } // 10mm
          }
        },
        children: [
          kopTable,
          new Paragraph(''),
          new Table({
            width: { size: 10773, type: WidthType.DXA },
            columnWidths: colWidthsTwips,
            layout: TableLayoutType.FIXED,
            rows: [headerRow, ...dataRows]
          }),
          new Paragraph(''),
          new Paragraph(''),
          sigTable
        ]
      }]
    });

    const blob = await Packer.toBlob(doc);
    safeDownloadBlob(blob, `Laporan_Kebersihan_${sanitizeFilename(periodeTeks)}.docx`);
  } catch (err) {
    console.error(err);
    alert('Gagal membuat Word: ' + (err.message || err));
  }
}

// ==================== EKSPOR TAB 2: SURAT PENGAJUAN BARANG ====================
function buildWordKopTable(Table, TableRow, TableCell, Paragraph, TextRun, ImageRun, WidthType, AlignmentType, BorderStyle, VerticalAlign, TableLayoutType, titleText, institutionText, extraSubline, withDoubleLine) {
  const noBorder = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const bottomBorder = withDoubleLine ? { style: BorderStyle.DOUBLE, size: 8, color: '1E293B' } : noBorder;
  const kopBorders = { top: noBorder, left: noBorder, right: noBorder, bottom: bottomBorder };

  const leftCellChildren = [];
  if (logoKiriObj && isSafeImageDataUrl(logoKiriObj.dataUrl)) {
    try {
      const s = fitSize(logoKiriObj.width, logoKiriObj.height, 46, 46);
      leftCellChildren.push(new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new ImageRun({ data: dataUrlToUint8Array(logoKiriObj.dataUrl), transformation: { width: Math.round(s.width), height: Math.round(s.height) } })]
      }));
    } catch (_) {}
  }
  if (!leftCellChildren.length) leftCellChildren.push(new Paragraph(''));

  const rightCellChildren = [];
  if (logoKananObj && isSafeImageDataUrl(logoKananObj.dataUrl)) {
    try {
      const s = fitSize(logoKananObj.width, logoKananObj.height, 46, 46);
      rightCellChildren.push(new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new ImageRun({ data: dataUrlToUint8Array(logoKananObj.dataUrl), transformation: { width: Math.round(s.width), height: Math.round(s.height) } })]
      }));
    } catch (_) {}
  }
  if (!rightCellChildren.length) rightCellChildren.push(new Paragraph(''));

  return new Table({
    width: { size: 10773, type: WidthType.DXA },
    columnWidths: [1400, 7973, 1400],
    layout: TableLayoutType.FIXED,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 1400, type: WidthType.DXA },
            borders: kopBorders,
            verticalAlign: VerticalAlign.CENTER,
            children: leftCellChildren
          }),
          new TableCell({
            width: { size: 7973, type: WidthType.DXA },
            borders: kopBorders,
            verticalAlign: VerticalAlign.CENTER,
            margins: { bottom: withDoubleLine ? 100 : 40 },
            children: [
              new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: titleText, bold: true, size: 22 })] }),
              new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: institutionText, bold: true, size: 18, color: '991B1B' })] }),
              new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: extraSubline, size: 16, color: '334155' })] })
            ]
          }),
          new TableCell({
            width: { size: 1400, type: WidthType.DXA },
            borders: kopBorders,
            verticalAlign: VerticalAlign.CENTER,
            children: rightCellChildren
          })
        ]
      })
    ]
  });
}

function exportSuratPengajuanPDF() {
  if (!window.jspdf || !window.jspdf.jsPDF) {
    alert('Library PDF (jsPDF) belum termuat. Pastikan koneksi internet aktif lalu refresh halaman.');
    return;
  }
  try {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 12;
    const usableWidth = pageWidth - margin * 2;

    const nomor = document.getElementById('nomorSuratAjuan').value.trim();
    const lampiran = document.getElementById('lampiranAjuan').value.trim();
    const perihal = document.getElementById('perihalAjuan').value.trim();
    const tujuan = document.getElementById('tujuanSuratAjuan').value.trim();
    const tanggal = formatHariTanggalIndo(document.getElementById('tanggalSuratAjuan').value);
    const pembuka = document.getElementById('pembukaAjuan').value.trim();
    const penutup = document.getElementById('penutupAjuan').value.trim();
    const pemohon = document.getElementById('pemohonAjuan').value.trim() || 'Khusnul Adim';
    const mengetahui = document.getElementById('mengetahuiAjuan').value.trim();

    const logoBox = 16;
    if (logoKiriObj && isSafeImageDataUrl(logoKiriObj.dataUrl)) {
      try {
        const s = fitSize(logoKiriObj.width, logoKiriObj.height, logoBox, logoBox);
        doc.addImage(logoKiriObj.dataUrl, getImageFormatForPdf(logoKiriObj.dataUrl, logoKiriObj.mimeType), margin + (logoBox - s.width) / 2, 10 + (logoBox - s.height) / 2, s.width, s.height);
      } catch (_) {}
    }
    if (logoKananObj && isSafeImageDataUrl(logoKananObj.dataUrl)) {
      try {
        const s = fitSize(logoKananObj.width, logoKananObj.height, logoBox, logoBox);
        doc.addImage(logoKananObj.dataUrl, getImageFormatForPdf(logoKananObj.dataUrl, logoKananObj.mimeType), pageWidth - margin - logoBox + (logoBox - s.width) / 2, 10 + (logoBox - s.height) / 2, s.width, s.height);
      } catch (_) {}
    }

    doc.setFont(undefined, 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(15, 23, 42);
    doc.text('SURAT PENGAJUAN PENGADAAN BARANG (CS-INKES)', pageWidth / 2, 14.5, { align: 'center' });
    doc.setFontSize(9.5);
    doc.setTextColor(153, 27, 27);
    doc.text('INSTITUT KESEHATAN WIDYA DHARMA HUSADA TANGERANG', pageWidth / 2, 20, { align: 'center' });
    doc.setFont(undefined, 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(51, 65, 85);
    doc.text('Jl. Pajajaran No. 1, Pamulang, Kota Tangerang Selatan, Banten', pageWidth / 2, 25, { align: 'center' });
    doc.setTextColor(15, 23, 42);
    doc.setLineWidth(0.7);
    doc.line(margin, 29, pageWidth - margin, 29);
    doc.setLineWidth(0.25);
    doc.line(margin, 30, pageWidth - margin, 30);

    doc.setFontSize(9);
    doc.text(`Tangerang Selatan, ${tanggal}`, pageWidth - margin, 37, { align: 'right' });
    doc.text(`Nomor     : ${nomor}`, margin, 43);
    doc.text(`Lampiran  : ${lampiran}`, margin, 48);
    doc.text(`Perihal   : ${perihal}`, margin, 53);

    doc.text('Kepada Yth.', margin, 61);
    const tujuanLines = doc.splitTextToSize(tujuan, usableWidth - 4);
    doc.text(tujuanLines, margin, 66);
    let y = 66 + tujuanLines.length * 4.3 + 1.5;
    doc.text('Di Tempat', margin, y);
    y += 7;

    const pembukaLines = doc.splitTextToSize(pembuka, usableWidth);
    doc.text(pembukaLines, margin, y);
    y += pembukaLines.length * 4.3 + 3;

    const exportBarang = barangAjuan.filter(Boolean);
    const bodyRows = exportBarang.map((b, i) => [
      String(i + 1),
      b.nama || '-',
      `${b.jumlah} ${b.satuan}`,
      `${b.spesifikasi || '-'}\n(${b.keterangan || '-'})`,
      { content: '', _areaIdx: i }
    ]);
    const drawnBarangCells = new Set();

    doc.autoTable({
      startY: y,
      margin: { left: margin, right: margin },
      rowPageBreak: 'avoid',
      theme: 'grid',
      headStyles: {
        fillColor: [255, 255, 255],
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
        minCellHeight: 22,
        valign: 'middle'
      },
      styles: { fontSize: 8.2, cellPadding: 2.5 },
      columnStyles: {
        0: { cellWidth: 10, halign: 'center' },
        1: { cellWidth: 42, fontStyle: 'bold' },
        2: { cellWidth: 24, halign: 'center' },
        3: { cellWidth: usableWidth - 10 - 42 - 24 - 34 },
        4: { cellWidth: 34, halign: 'center' }
      },
      head: [['No', 'Nama Barang / Alat', 'Jumlah', 'Spesifikasi & Keterangan', 'Foto Barang']],
      body: bodyRows,
      didDrawCell: (data) => {
        if (data.section === 'body' && data.column.index === 4) {
          try {
            const rowIdx = resolveRowIndexFromHook(data, exportBarang.length);
            if (rowIdx < 0) return;
            if (drawnBarangCells.has(rowIdx)) return;
            drawnBarangCells.add(rowIdx);

            const item = exportBarang[rowIdx];
            const firstPhoto = item && item.photos && item.photos[0];
            if (firstPhoto && isSafeImageDataUrl(firstPhoto.dataUrl)) {
              const s = fitSize(firstPhoto.width, firstPhoto.height, 28, 19);
              const imgX = data.cell.x + (data.cell.width - s.width) / 2;
              const imgY = data.cell.y + (data.cell.height - s.height) / 2;
              doc.addImage(
                firstPhoto.dataUrl,
                getImageFormatForPdf(firstPhoto.dataUrl, firstPhoto.mimeType),
                imgX,
                imgY,
                s.width,
                s.height
              );
            } else {
              doc.setFontSize(7.5);
              doc.setTextColor(148, 163, 184);
              doc.text('-', data.cell.x + data.cell.width / 2, data.cell.y + data.cell.height / 2 + 1.5, { align: 'center' });
              doc.setTextColor(15, 23, 42);
            }
          } catch (cellErr) {
            console.warn('Gagal menggambar foto barang PDF:', cellErr);
          }
        }
      }
    });

    y = doc.lastAutoTable.finalY + 7;
    const penutupLines = doc.splitTextToSize(penutup, usableWidth);
    doc.text(penutupLines, margin, y);
    y += penutupLines.length * 4.3 + 10;

    if (y > 246) { doc.addPage(); y = 22; }
    doc.setFontSize(9);
    doc.text('Mengetahui,', margin + 35, y, { align: 'center' });
    doc.text('Dibuat oleh,', pageWidth - margin - 35, y, { align: 'center' });
    y += 4.5;
    doc.setFont(undefined, 'bold');
    doc.text('Pimpinan / Kepala Bagian', margin + 35, y, { align: 'center' });
    doc.text('Koordinator CS-INKES', pageWidth - margin - 35, y, { align: 'center' });
    y += 22;
    doc.setFont(undefined, 'normal');
    doc.text(`( ${mengetahui || '........................................'} )`, margin + 35, y, { align: 'center' });
    doc.setFont(undefined, 'bold');
    doc.text(`( ${pemohon} )`, pageWidth - margin - 35, y, { align: 'center' });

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
            const s = fitSize(p.width, p.height, 52, 40);
            doc.addImage(p.dataUrl, getImageFormatForPdf(p.dataUrl, p.mimeType), px + (52 - s.width) / 2, py + (40 - s.height) / 2, s.width, s.height);
          } catch (_) {}
          px += 56;
        });
        py += 46;
      });
    }

    doc.save(`Surat_Pengajuan_Barang_${sanitizeFilename(nomor)}.pdf`);
  } catch (err) {
    console.error(err);
    alert('Gagal membuat PDF Surat Pengajuan: ' + (err.message || err));
  }
}

async function exportSuratPengajuanWord() {
  if (!window.docx || !window.docx.Document) {
    alert('Library Word (docx) belum termuat. Pastikan koneksi internet aktif lalu refresh halaman.');
    return;
  }
  try {
    const {
      Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
      WidthType, ImageRun, AlignmentType, BorderStyle, VerticalAlign, TableLayoutType, HeightRule
    } = window.docx;
    const tightSpacing = { before: 0, after: 0, line: 240 };
    const rowHeightTab2 = HeightRule && HeightRule.ATLEAST ? { value: 1247, rule: HeightRule.ATLEAST } : undefined; // 2,2 cm
    const usePhotoPlaceholder = shouldIncludeWordPhotoPlaceholder('tab2');
    const placeholderBytesTab2 = usePhotoPlaceholder ? createWordPhotoPlaceholderBytes(98, 70, '2,6 \u00d7 1,85 cm') : null;

    const nomor = document.getElementById('nomorSuratAjuan').value.trim();
    const lampiran = document.getElementById('lampiranAjuan').value.trim();
    const perihal = document.getElementById('perihalAjuan').value.trim();
    const tujuan = document.getElementById('tujuanSuratAjuan').value.trim();
    const tanggal = formatHariTanggalIndo(document.getElementById('tanggalSuratAjuan').value);
    const pembuka = document.getElementById('pembukaAjuan').value.trim();
    const penutup = document.getElementById('penutupAjuan').value.trim();
    const pemohon = document.getElementById('pemohonAjuan').value.trim() || 'Khusnul Adim';
    const mengetahui = document.getElementById('mengetahuiAjuan').value.trim();

    const kopTable = buildWordKopTable(
      Table, TableRow, TableCell, Paragraph, TextRun, ImageRun, WidthType, AlignmentType, BorderStyle, VerticalAlign, TableLayoutType,
      'SURAT PENGAJUAN PENGADAAN BARANG (CS-INKES)',
      'INSTITUT KESEHATAN WIDYA DHARMA HUSADA TANGERANG',
      'Jl. Pajajaran No. 1, Pamulang, Kota Tangerang Selatan, Banten',
      true
    );

    const colWidthsTwips = [650, 2650, 1450, 3823, 2200]; // total = 10773
    const gridBorder = { style: BorderStyle.SINGLE, size: 4, color: '1E293B' };
    const cellBorders = { top: gridBorder, bottom: gridBorder, left: gridBorder, right: gridBorder };
    const cellMargin = { top: 80, bottom: 80, left: 80, right: 80 };

    const headerRow = new TableRow({
      tableHeader: true,
      children: ['No', 'Nama Barang / Alat', 'Jumlah', 'Spesifikasi & Keterangan', 'Foto Barang'].map((t, idx) =>
        new TableCell({
          width: { size: colWidthsTwips[idx], type: WidthType.DXA },
          borders: cellBorders,
          margins: cellMargin,
          verticalAlign: VerticalAlign.CENTER,
          children: [new Paragraph({
            alignment: idx === 0 || idx === 2 || idx === 4 ? AlignmentType.CENTER : AlignmentType.LEFT,
            spacing: tightSpacing,
            children: [new TextRun({ text: t, bold: true, size: 17 })]
          })]
        })
      )
    });

    const dataRows = barangAjuan.map((b, i) => {
      const photoChildren = [];
      const firstPhoto = b.photos && b.photos[0];
      if (firstPhoto && isSafeImageDataUrl(firstPhoto.dataUrl)) {
        try {
          const s = fitSize(firstPhoto.width, firstPhoto.height, 98, 70);
          photoChildren.push(new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: tightSpacing,
            children: [new ImageRun({ data: dataUrlToUint8Array(firstPhoto.dataUrl), transformation: { width: Math.round(s.width), height: Math.round(s.height) } })]
          }));
        } catch (_) {}
      }
      if (!photoChildren.length && placeholderBytesTab2) {
        try {
          photoChildren.push(new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: tightSpacing,
            children: [new ImageRun({ data: placeholderBytesTab2, transformation: { width: 98, height: 70 } })]
          }));
        } catch (_) {}
      }
      if (!photoChildren.length) {
        photoChildren.push(new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: tightSpacing,
          children: [new TextRun({ text: '-', size: 16, color: '94A3B8' })]
        }));
      }

      const specKet = `${b.spesifikasi || '-'}${b.keterangan ? ` (${b.keterangan})` : ''}`;

      return new TableRow({
        cantSplit: true,
        ...(rowHeightTab2 ? { height: rowHeightTab2 } : {}),
        children: [
          new TableCell({ width: { size: colWidthsTwips[0], type: WidthType.DXA }, borders: cellBorders, margins: cellMargin, verticalAlign: VerticalAlign.CENTER, children: [new Paragraph({ alignment: AlignmentType.CENTER, spacing: tightSpacing, children: [new TextRun({ text: String(i + 1), size: 17 })] })] }),
          new TableCell({ width: { size: colWidthsTwips[1], type: WidthType.DXA }, borders: cellBorders, margins: cellMargin, verticalAlign: VerticalAlign.CENTER, children: [new Paragraph({ spacing: tightSpacing, children: [new TextRun({ text: b.nama || '-', bold: true, size: 17 })] })] }),
          new TableCell({ width: { size: colWidthsTwips[2], type: WidthType.DXA }, borders: cellBorders, margins: cellMargin, verticalAlign: VerticalAlign.CENTER, children: [new Paragraph({ alignment: AlignmentType.CENTER, spacing: tightSpacing, children: [new TextRun({ text: `${b.jumlah} ${b.satuan}`, size: 17 })] })] }),
          new TableCell({ width: { size: colWidthsTwips[3], type: WidthType.DXA }, borders: cellBorders, margins: cellMargin, verticalAlign: VerticalAlign.CENTER, children: [new Paragraph({ spacing: tightSpacing, children: [new TextRun({ text: specKet, size: 17 })] })] }),
          new TableCell({ width: { size: colWidthsTwips[4], type: WidthType.DXA }, borders: cellBorders, margins: { top: 60, bottom: 60, left: 60, right: 60 }, verticalAlign: VerticalAlign.CENTER, children: photoChildren })
        ]
      });
    });

    const noBorder = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
    const noBorders = { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder };
    const sigTable = new Table({
      width: { size: 10773, type: WidthType.DXA },
      columnWidths: [5386, 5387],
      layout: TableLayoutType.FIXED,
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: 5386, type: WidthType.DXA },
              borders: noBorders,
              children: [
                new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Mengetahui,', size: 18 })] }),
                new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Pimpinan / Kepala Bagian', bold: true, size: 18 })] }),
                new Paragraph(''),
                new Paragraph(''),
                new Paragraph(''),
                new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `( ${mengetahui || '........................................'} )`, size: 18 })] })
              ]
            }),
            new TableCell({
              width: { size: 5387, type: WidthType.DXA },
              borders: noBorders,
              children: [
                new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Dibuat oleh,', size: 18 })] }),
                new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Koordinator CS-INKES', bold: true, size: 18 })] }),
                new Paragraph(''),
                new Paragraph(''),
                new Paragraph(''),
                new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `( ${pemohon} )`, bold: true, size: 18 })] })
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
      new Table({
        width: { size: 10773, type: WidthType.DXA },
        columnWidths: colWidthsTwips,
        layout: TableLayoutType.FIXED,
        rows: [headerRow, ...dataRows]
      }),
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
          if (!isSafeImageDataUrl(p.dataUrl)) return;
          try {
            const s = fitSize(p.width, p.height, 150, 115);
            imgRuns.push(new ImageRun({ data: dataUrlToUint8Array(p.dataUrl), transformation: { width: Math.round(s.width), height: Math.round(s.height) } }));
            imgRuns.push(new TextRun('   '));
          } catch (_) {}
        });
        if (imgRuns.length) docChildren.push(new Paragraph({ children: imgRuns }));
      });
    }

    const doc = new Document({
      sections: [{
        properties: {
          page: {
            size: { width: 11906, height: 16838 }, // A4 Portrait
            margin: { top: 567, right: 567, bottom: 567, left: 567 }
          }
        },
        children: docChildren
      }]
    });
    const blob = await Packer.toBlob(doc);
    safeDownloadBlob(blob, `Surat_Pengajuan_Barang_${sanitizeFilename(nomor)}.docx`);
  } catch (err) {
    console.error(err);
    alert('Gagal membuat Word Surat Pengajuan: ' + (err.message || err));
  }
}

init();
