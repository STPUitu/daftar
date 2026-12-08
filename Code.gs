/**
 * SISTEM TEMPAHAN PRODUK UNGGAS (S.T.P.U)
 * Database: DB_STPU_PEMBELI
 */

const SPREADSHEET_ID = '13OryN24gAaB7_SR6UZmkXv6Kfqnsdsio2Zs-Ge3fzHs';

// URL page tempahan utama — TUKAR kepada URL sebenar
const URL_TEMPAHAN = 'https://stpuitu.github.io/tempah/';

// Indeks kolum (0-based): A=0,B=1,C=2,D=3,E=4,F=5,G=6,H=7
const DB = { TIMESTAMP: 0, NAMA: 1, IC: 2, EMAIL: 3, PHONE: 4, ALAMAT: 5, PASSWORD: 6 };

// API JSON untuk frontend GitHub Pages (POST text/plain) — Google Sign-In sahaja, tiada kata laluan
function doPost(e) {
  var out;
  try {
    var raw = (e && e.postData && e.postData.contents) || '';
    if (raw.length > 5000) throw new Error('too large');
    var d = JSON.parse(raw);
    if (d.action === 'google_status') out = googleStatus_(d);
    else if (d.action === 'google_simpan') out = googleSimpan_(d);
    else out = { berjaya: false, mesej: 'Permintaan tidak sah.' };
  } catch (err) {
    out = { berjaya: false, mesej: 'Permintaan tidak sah.' };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return HtmlService.createTemplateFromFile('Index')
      .evaluate()
      .setTitle('Daftar / Log Masuk - S.T.P.U')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
      .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// ------------------------------------------------------------------
// KESELAMATAN — helper (fungsi bernama _ tidak boleh dipanggil dari luar)
// ------------------------------------------------------------------
function esc_(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function sha_(s) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)
    .map(function(b) { return ('0' + (b & 0xFF).toString(16)).slice(-2); }).join('');
}

function hantarEmailPendaftaran_(data) {
  const logoJata   = "https://stpuitu.github.io/main/assets/s_1-Jata-KPKM.png";
  const logoJPV    = "https://stpuitu.github.io/main/assets/s_2-Logo-DVS.png";
  const logoMadani = "https://stpuitu.github.io/main/assets/s_4-Malaysia-Madani.png";

  const htmlBody = `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #ddd;border-radius:12px;overflow:hidden;">
    <div style="background:#1b5e20;padding:20px;text-align:center;">
      <img src="${logoJata}"   width="60" style="margin-right:10px;">
      <img src="${logoJPV}"    width="60">
      <h2 style="color:white;margin:12px 0 4px;">SISTEM TEMPAHAN PRODUK UNGGAS</h2>
      <p  style="color:#a5d6a7;margin:0;font-size:13px;">Institut Teknologi Unggas (ITU)</p>
    </div>
    <div style="padding:28px 30px;">
      <p style="font-size:15px;">Assalamualaikum / Salam Sejahtera,</p>
      <p>Tahniah <strong>${esc_(data.nama.toUpperCase())}</strong>!</p>
      <p>Akaun anda dalam <strong>Sistem Tempahan Produk Unggas (S.T.P.U)</strong> telah berjaya didaftarkan.</p>
      <table style="background:#f1f8e9;border-radius:8px;padding:14px 18px;width:100%;margin:16px 0;font-size:13px;border-collapse:collapse;">
        <tr><td style="padding:5px 0;color:#555;">ID Pengguna</td><td style="padding:5px 0;font-weight:bold;">${esc_(data.email)}</td></tr>
        <tr><td style="padding:5px 0;color:#555;">Nama</td><td style="padding:5px 0;">${esc_(data.nama.toUpperCase())}</td></tr>
        <tr><td style="padding:5px 0;color:#555;">No. Telefon</td><td style="padding:5px 0;">${esc_(data.tel)}</td></tr>
      </table>
      <p>Klik butang di bawah untuk terus membuat tempahan produk unggas:</p>
      <div style="text-align:center;margin:24px 0;">
        <a href="${URL_TEMPAHAN}" style="background:#2e7d32;color:white;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:bold;font-size:14px;display:inline-block;">
          🐣 KLIK SINI UNTUK BUAT TEMPAHAN
        </a>
      </div>
      <p style="font-size:12px;color:#888;">Jika butang di atas tidak berfungsi, salin dan tampal pautan ini ke pelayar anda:<br>
        <a href="${URL_TEMPAHAN}" style="color:#2e7d32;">${URL_TEMPAHAN}</a>
      </p>
      <hr style="border:none;border-top:1px solid #eee;margin:24px 0;">
      <p style="font-size:11px;color:#aaa;text-align:center;">
        E-mel ini dihantar secara automatik. Sila jangan balas e-mel ini.<br>
        Untuk pertanyaan, hubungi kami melalui 
        <a href="https://tempahprodukitu.wasap.my" style="color:#25d366;">WhatsApp Admin</a>.
      </p>
    </div>
    <div style="background:#f5f5f5;padding:16px;text-align:center;">
      <img src="${logoMadani}" width="80" style="margin-bottom:8px;"><br>
      <small style="color:#888;">Copyright © 2026 Institut Teknologi Unggas · Jabatan Perkhidmatan Veterinar Malaysia</small>
    </div>
  </div>`;

  if (MailApp.getRemainingDailyQuota() < 1) return;
  MailApp.sendEmail({
    to      : data.email,
    subject : '✅ Pendaftaran Berjaya - Sistem Tempahan Produk Unggas (S.T.P.U)',
    htmlBody: htmlBody
  });
}



// ------------------------------------------------------------------
// GOOGLE SIGN-IN (ID token disahkan di server; tiada kata laluan)
// ------------------------------------------------------------------
const GOOGLE_CLIENT_ID = '33569332646-7iheshen1n91soshvl4ctahe7h6jo2na.apps.googleusercontent.com';
const COL_KEMASKINI = 7;   // H
const COL_KONFLIK = 9; // lajur J: penanda IC sama dengan e-mel lain
const COL_GSUB = 8;        // I

function verifyGoogleToken_(idToken) {
  idToken = String(idToken || '');
  if (!idToken || idToken.length > 4000) return null;
  var res = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idToken), { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) return null;
  var p = JSON.parse(res.getContentText());
  if (p.aud !== GOOGLE_CLIENT_ID) return null;
  if (p.iss !== 'accounts.google.com' && p.iss !== 'https://accounts.google.com') return null;
  if (Number(p.exp) < Date.now() / 1000) return null;
  if (String(p.email_verified) !== 'true') return null;
  return { email: String(p.email || '').toLowerCase(), name: String(p.name || ''), sub: String(p.sub || '') };
}

function profilLengkap_(row) {
  var ic = String(row[DB.IC] || '').replace(/\D/g, '');
  return !!(String(row[DB.NAMA] || '').trim() && ic.length === 12 && String(row[DB.PHONE] || '').trim() && String(row[DB.ALAMAT] || '').trim());
}

function googleStatus_(d) {
  try {
    var u = verifyGoogleToken_(d.credential);
    if (!u) return { berjaya: false, mesej: 'Log masuk Google tidak sah. Sila cuba lagi.' };
    var sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheets()[0];
    var rows = sheet.getDataRange().getValues();
    for (var i = 1; i < rows.length; i++) {
      if (String(rows[i][DB.EMAIL]).toLowerCase() === u.email) {
        var lengkap = profilLengkap_(rows[i]);
        return { berjaya: true, lengkap: lengkap, email: u.email,
                 profil: { nama: String(rows[i][DB.NAMA] || ''), ic: String(rows[i][DB.IC] || '').replace(/\D/g, ''), tel: String(rows[i][DB.PHONE] || ''), alamat: String(rows[i][DB.ALAMAT] || '') } };
      }
    }
    return { berjaya: true, lengkap: false, email: u.email, profil: { nama: u.name.toUpperCase(), ic: '', tel: '', alamat: '' } };
  } catch (err) {
    return { berjaya: false, mesej: 'Ralat sistem. Sila cuba lagi.' };
  }
}

function googleSimpan_(d) {
  var lock = LockService.getScriptLock();
  try {
    var u = verifyGoogleToken_(d.credential);
    if (!u) return { berjaya: false, mesej: 'Log masuk Google tidak sah. Sila cuba lagi.' };
    var nama = String(d.nama || '').trim(), tel = String(d.tel || '').trim(), alamat = String(d.alamat || '').trim();
    var ic = String(d.ic || '').replace(/\D/g, '');
    if (!nama || nama.length > 100) return { berjaya: false, mesej: 'Nama tidak sah.' };
    if (ic.length !== 12) return { berjaya: false, mesej: 'No. Kad Pengenalan mesti 12 digit.' };
    if (!tel || tel.length > 20) return { berjaya: false, mesej: 'No. telefon tidak sah.' };
    if (!alamat || alamat.length > 300) return { berjaya: false, mesej: 'Alamat tidak sah.' };
    lock.waitLock(20000);
    var sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheets()[0];
    var rows = sheet.getDataRange().getValues();
    var baris = -1, konflik = [];
    for (var i = 1; i < rows.length; i++) {
      if (String(rows[i][DB.EMAIL]).toLowerCase() === u.email) baris = i;
      else if (String(rows[i][DB.IC]).replace(/\D/g, '') === ic) konflik.push(String(rows[i][DB.EMAIL]));
    }
    // IC sama dengan e-mel lain: JANGAN sekat (elak IC squatting), tandakan untuk semakan admin
    var tandaKonflik = konflik.length ? 'IC sama dgn: ' + konflik.join(', ') : '';
    if (!sheet.getRange(1, COL_KONFLIK + 1).getValue()) sheet.getRange(1, COL_KONFLIK + 1).setValue('IC_KONFLIK').setFontWeight('bold');
    var now = new Date();
    if (baris === -1) {
      sheet.appendRow([now, nama.toUpperCase(), "'" + ic, u.email, "'" + tel, alamat, '', now, u.sub, tandaKonflik]);
      try { hantarEmailPendaftaran_({ nama: nama.toUpperCase(), ic: ic, email: u.email, tel: tel, alamat: alamat }); } catch (e) {}
    } else {
      sheet.getRange(baris + 1, DB.NAMA + 1, 1, 5).setValues([[nama.toUpperCase(), "'" + ic, u.email, "'" + tel, alamat]]);
      sheet.getRange(baris + 1, COL_KEMASKINI + 1).setValue(now);
      sheet.getRange(baris + 1, COL_GSUB + 1).setValue(u.sub);
      sheet.getRange(baris + 1, COL_KONFLIK + 1).setValue(tandaKonflik);
    }
    return { berjaya: true, mesej: 'Maklumat disimpan. Anda akan dipindahkan ke halaman tempahan...' };
  } catch (err) {
    return { berjaya: false, mesej: 'Ralat sistem. Sila cuba lagi.' };
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}

// Jalankan SEKALI dari editor: beri kebenaran UrlFetch + letak tajuk lajur baharu
function sediaGoogleSekali() {
  UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=x', { muteHttpExceptions: true });
  var sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheets()[0];
  sheet.getRange(1, 8, 1, 3).setValues([['DIKEMASKINI', 'GOOGLE_SUB', 'IC_KONFLIK']]).setFontWeight('bold');
  Logger.log('SEDIA');
}


// ------------------------------------------------------------------
// BACKUP MINGGUAN pangkalan data pendaftar ke Drive (simpan 8 salinan terkini)
// ------------------------------------------------------------------
const BACKUP_KEEP = 8;
const BACKUP_FOLDER = 'Backup DB_STPU_PEMBELI';

function backupMingguan() {
  var it0 = DriveApp.getFoldersByName(BACKUP_FOLDER);
  var folder = it0.hasNext() ? it0.next() : DriveApp.createFolder(BACKUP_FOLDER);
  var nama = 'DB_STPU_PEMBELI ' + Utilities.formatDate(new Date(), 'Asia/Kuala_Lumpur', 'yyyy-MM-dd HHmm');
  DriveApp.getFileById(SPREADSHEET_ID).makeCopy(nama, folder);
  var files = [], it = folder.getFiles();
  while (it.hasNext()) files.push(it.next());
  files.sort(function(a, b) { return b.getDateCreated() - a.getDateCreated(); });
  for (var i = BACKUP_KEEP; i < files.length; i++) files[i].setTrashed(true);
}

// Jalankan SEKALI dari editor: beri kebenaran Drive + pasang trigger setiap Isnin 3 pagi + backup pertama
function pasangBackupSekali() {
  ScriptApp.getProjectTriggers().forEach(function(t) {
    if (t.getHandlerFunction() === 'backupMingguan') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('backupMingguan').timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(3).create();
  backupMingguan();
  Logger.log('SEDIA');
}
