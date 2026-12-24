'use strict';
if (window.top !== window.self) { document.documentElement.hidden = true; throw new Error('Paparan berbingkai tidak dibenarkan.'); }
// Backend (Google Apps Script) — hanya terima POST JSON; data tidak dihantar melalui URL.
const API_URL = 'https://script.google.com/macros/s/AKfycbyzKoMR4GFEx-qMc2OO7dkIMZij4vYwpL3JyqR0f-lBo7NVEGB4pW-iP6a8deYwvaK4rg/exec';
// Halaman tempahan
const URL_TEMPAHAN = 'https://stpuitu.github.io/tempah/';
function tandakanSesi() {
  // Token ID Google (sah 1 jam) dikongsi dengan halaman tempah pada tab yang sama; server mengesahkannya semula.
  try { sessionStorage.setItem('stpu_gcred', gCred); } catch (e) {}
  try { localStorage.removeItem('stpu_profil'); } catch (e) {}
}

function setStatus(id, msg, jenis) {
  const el = document.getElementById(id);
  document.getElementById(id + 'Text').textContent = msg;
  el.hidden = !msg;
  el.className = 'status-msg ' + jenis;
}

async function panggilApi(action, data) {
  const controller = new AbortController();
  const timer = setTimeout(function() { controller.abort(); }, 30000);
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(Object.assign({ action: action }, data)),
      signal: controller.signal
    });
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

// ---- Google Sign-In ----
const GOOGLE_CLIENT_ID = '33569332646-7iheshen1n91soshvl4ctahe7h6jo2na.apps.googleusercontent.com';
let gCred = '';
function gUlasan(res) {
  gCred = res.credential;
  setStatus('statusGoogle', 'Mengesahkan akaun Google…', 'loading');
  panggilApi('google_status', { credential: gCred }).then(function(r) {
    if (!r || !r.berjaya) { setStatus('statusGoogle', '❌ ' + ((r && r.mesej) || 'Ralat sistem.'), 'error'); return; }
    if (r.lengkap) {
      tandakanSesi();
      setStatus('statusGoogle', '✅ Log masuk berjaya. Menuju ke halaman tempahan...', 'success');
      setTimeout(function() { window.location.href = URL_TEMPAHAN; }, 1200);
      return;
    }
    document.getElementById('g_email').textContent = r.email;
    document.getElementById('g_nama').value = r.profil.nama || '';
    document.getElementById('g_ic').value = r.profil.ic || '';
    document.getElementById('g_tel').value = r.profil.tel || '';
    document.getElementById('g_alamat').value = r.profil.alamat || '';
    document.getElementById('g_profil').style.display = 'block';
    setStatus('statusGoogle', '', '');
  }).catch(function() { setStatus('statusGoogle', '❌ Ralat sistem. Sila cuba lagi.', 'error'); });
}
async function simpanProfilGoogle() {
  const nama = document.getElementById('g_nama').value.trim();
  const ic = document.getElementById('g_ic').value.replace(/\D/g, '');
  const tel = document.getElementById('g_tel').value.trim();
  const alamat = document.getElementById('g_alamat').value.trim();
  if (!nama || !tel || !alamat) { setStatus('statusGoogle', '⚠️ Sila lengkapkan semua maklumat.', 'error'); return; }
  if (ic.length !== 12) { setStatus('statusGoogle', '⚠️ No. IC mesti 12 digit.', 'error'); return; }
  const btn = document.getElementById('btnGSimpan'); btn.disabled = true;
  setStatus('statusGoogle', '', '');
  const telur = Telur.mula('Mendaftarkan akaun STPU…', 'ayam');
  try {
    const r = await panggilApi('google_simpan', { credential: gCred, nama, ic, tel, alamat });
    if (r && r.berjaya) {
      tandakanSesi();
      await telur.menetas('Pendaftaran berjaya!', 'Jom buat tempahan.');
      window.location.href = URL_TEMPAHAN;
      return;
    }
    telur.batal();
    setStatus('statusGoogle', '❌ ' + ((r && r.mesej) || 'Ralat sistem.'), 'error');
  } catch (e) { telur.batal(); setStatus('statusGoogle', '❌ Ralat sistem. Sila cuba lagi.', 'error'); }
  btn.disabled = false;
}
window.addEventListener('load', function() {
  var t = 0, iv = setInterval(function() {
    if (window.google && google.accounts && google.accounts.id) {
      clearInterval(iv);
      google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: gUlasan });
      google.accounts.id.renderButton(document.getElementById('g_btn'), { theme: 'outline', size: 'large', text: 'continue_with', locale: 'ms', width: 280 });
      setStatus('statusGoogle', '', '');
      // Baru log masuk di halaman tempah: guna token yang sama, tidak perlu log masuk dua kali.
      try {
        const t = sessionStorage.getItem('stpu_gcred') || '';
        const p = JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
        if (p.exp * 1000 > Date.now() + 300000) gUlasan({ credential: t });
      } catch (e) { /* tiada token sah */ }
    } else if (++t > 50) {
      clearInterval(iv);
      setStatus('statusGoogle', 'Google Sign-In tidak dapat dimuatkan. Sila muat semula halaman atau cuba pelayar lain.', 'error');
    }
  }, 100);
});
document.getElementById('btnGSimpan').addEventListener('click', simpanProfilGoogle);
