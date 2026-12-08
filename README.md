# STPU Daftar (stpuitu/daftar)

Halaman pendaftaran / log masuk Sistem Tempahan Produk Unggas (S.T.P.U), Institut Teknologi Unggas, JPV.
Hosting: GitHub Pages → https://stpuitu.github.io/daftar/

## Aliran pengguna
1. Laman utama (`stpuitu/main`) → butang **Daftar** → halaman ini.
2. **Google Sign-In** (utama): token ID dihantar ke backend, disahkan di server.
   - Profil lengkap (nama, IC 12 digit, telefon, alamat) → terus ke tempah.
   - Profil belum lengkap → borang maklumat peribadi wajib diisi dahulu.
3. Alternatif: daftar / log masuk dengan e-mel + kata laluan (tab di bawah butang Google).
4. Profil disimpan dalam `localStorage` kunci `stpu_profil` (origin `stpuitu.github.io`, dikongsi dengan `/tempah/`) supaya tempah mengisi Google Form secara automatik.

## Backend
- Google Apps Script (akaun tempahanitu@gmail.com), deployment "DAFTAR STPU Security".
- `API_URL` dalam `index.html`; POST `text/plain` JSON (tiada data dalam URL).
- Tindakan: `daftar`, `login`, `google_status`, `google_simpan`.
- Sheet: DB_STPU_PEMBELI, tab `Pendaftar` — lajur TIMESTAMP, NAMA, IC, EMAIL, TELEFON, ALAMAT, PASSWORD, DIKEMASKINI, GOOGLE_SUB.
- Google OAuth: projek "STPU Sign-In", klien Web "STPU Web" (Client ID awam dalam kod; rahsia klien tidak disimpan). Authorized origin: https://stpuitu.github.io. Dasar privasi: https://stpuitu.github.io/main/privasi.html
- E-mel pengesahan pendaftaran memaut ke https://stpuitu.github.io/tempah/ (pemalar `URL_TEMPAHAN` dalam GAS dan `index.html`).

## Penyelenggaraan
- Kemaskini GAS: Deploy → Manage deployments → edit → Version baharu (URL /exec kekal).
- Selepas ubah `index.html`, semak versi cache jika ada service worker (halaman ini tiada).
- Had: tempah (Google Form) tidak boleh disekat jika pengguna terus membukanya tanpa daftar; isi automatik bergantung pada profil dalam browser yang sama.
