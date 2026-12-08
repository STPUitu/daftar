# STPU Daftar (stpuitu/daftar)

Halaman pendaftaran / log masuk Sistem Tempahan Produk Unggas (S.T.P.U), Institut Teknologi Unggas, JPV.
Hosting: GitHub Pages → https://stpuitu.github.io/daftar/

## Aliran pengguna
1. Laman utama (`stpuitu/main`) → butang **Daftar** → halaman ini.
2. **Google Sign-In** (satu-satunya kaedah, daftar & log masuk; Dis 2026): token ID dihantar ke backend, disahkan di server.
   - Profil lengkap (nama, IC 12 digit, telefon, alamat) → terus ke tempah.
   - Profil belum lengkap → borang maklumat peribadi wajib diisi dahulu.
3. Daftar/log masuk e-mel + kata laluan telah DIBUANG (GAS v15). Lajur PASSWORD dalam sheet dikekalkan tetapi kosong.
4. Profil disimpan dalam `localStorage` kunci `stpu_profil` (origin `stpuitu.github.io`, dikongsi dengan `/tempah/`) supaya tempah mengisi Google Form secara automatik.

## Backend
- Salinan kod GAS: `Code.gs` dalam repo ini (sama dengan GAS live v15, SHA-256 `ec05562ac15ba2e6…`). Ubah di GAS dahulu, kemudian salin ke sini supaya kekal selari.
- Google Apps Script (akaun tempahanitu@gmail.com), deployment "DAFTAR STPU Security".
- `API_URL` dalam `index.html`; POST `text/plain` JSON (tiada data dalam URL).
- Tindakan: `google_status`, `google_simpan` sahaja (`daftar` & `login` dibuang).
- Sheet: DB_STPU_PEMBELI, tab `Pendaftar` — lajur TIMESTAMP, NAMA, IC, EMAIL, TELEFON, ALAMAT, PASSWORD, DIKEMASKINI, GOOGLE_SUB, IC_KONFLIK.
- IC yang sama dengan e-mel lain **tidak disekat** (elak IC squatting); baris ditanda di lajur IC_KONFLIK untuk semakan admin.
- Google OAuth: projek "STPU Sign-In", klien Web "STPU Web" (Client ID awam dalam kod; rahsia klien tidak disimpan). Authorized origin: https://stpuitu.github.io. Dasar privasi: https://stpuitu.github.io/main/privasi.html
- E-mel pengesahan pendaftaran memaut ke https://stpuitu.github.io/tempah/ (pemalar `URL_TEMPAHAN` dalam GAS dan `index.html`).

## Penyelenggaraan
- Backup: fungsi GAS `backupMingguan` (trigger setiap Isnin ~3 pagi) menyalin DB_STPU_PEMBELI ke folder Drive "Backup DB_STPU_PEMBELI", simpan 8 salinan terkini. Pasang semula dengan menjalankan `pasangBackupSekali` sekali dari editor.
- Deployment lama "DAFTAR STPU" & "Untitled" telah diarkibkan; hanya "DAFTAR STPU Security" aktif.
- Kemaskini GAS: Deploy → Manage deployments → edit → Version baharu (URL /exec kekal).
- Selepas ubah `index.html`, semak versi cache jika ada service worker (halaman ini tiada).
- Had: tempah (Google Form) tidak boleh disekat jika pengguna terus membukanya tanpa daftar; isi automatik bergantung pada profil dalam browser yang sama.
