# STPU Daftar (stpuitu/daftar)

Halaman pendaftaran / log masuk Sistem Tempahan Produk Unggas (S.T.P.U), Institut Teknologi Unggas, JPV.
Hosting: GitHub Pages → https://stpuitu.github.io/daftar/

## Aliran pengguna
1. Laman utama (`stpuitu/main`) → butang **Daftar** → halaman ini.
2. **Google Sign-In** (satu-satunya kaedah, daftar & log masuk; Dis 2026): token ID dihantar ke backend, disahkan di server.
   - Profil lengkap (nama, IC 12 digit, telefon, alamat) → terus ke tempah.
   - Profil belum lengkap → borang maklumat peribadi wajib diisi dahulu.
3. Daftar/log masuk e-mel + kata laluan telah DIBUANG (GAS v15). Lajur PASSWORD dalam sheet dikekalkan tetapi kosong.
4. Selepas log masuk, Token ID Google (sah 1 jam) disimpan dalam `sessionStorage` (`stpu_gcred`) supaya borang di `tempah` terbuka tanpa log masuk kali kedua. Server Tempahan mengesahkan token itu semula.

## Loading pendaftaran (16 Disember 2026)

Loader tiga blok Clay muncul ketika Google Sign-In dimuatkan, akaun disahkan, atau profil disimpan. Makluman dalam halaman memaparkan operasi semasa dan bertukar kepada keputusan, ralat atau borang profil apabila permintaan selesai. Permintaan ke Apps Script tamat masa selepas 30 saat. Tetapan **Kurangkan Gerakan** menghentikan animasi blok.

Selepas terbit, semak bahawa butang Google muncul, loader berakhir selepas respons, dan pengguna dengan profil lengkap dibawa ke Tempah dalam tab yang sama.

## Backend
- Kod GAS berada dalam `Code.gs`. Padankan versi repo dengan versi deployment selepas semakan di staging.
- Google Apps Script (akaun tempahanitu@gmail.com), deployment "DAFTAR STPU Security" v17.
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
- Deploy frontend `tempah` yang membaca penanda sesi sebelum frontend `daftar` ini. Borang tempahan kini borang STPU sendiri; pendaftaran disemak oleh server.
- Profil yang sudah dipautkan dikenal pasti melalui `GOOGLE_SUB`. Rekod lama tanpa `GOOGLE_SUB` dipadankan melalui e-mel yang dihoskan Google. Rekod lama untuk e-mel pihak ketiga memerlukan pengesahan pemilik sebelum pemetaan manual ke `GOOGLE_SUB`. Deploy frontend `daftar` sebelum GAS supaya klien lama tidak mengharapkan profil penuh daripada respons log masuk.

## Tema 3D dan CSP (24 Disember 2026)

- `tema.css`: tema langit dan ladang yang sama dengan `tempah`. `app.js`: semua skrip halaman.
- CSP tidak membenarkan skrip sebaris. Letak skrip dalam `app.js`, bukan dalam `index.html`.
- Naikkan `?v=` pada `tema.css` dan `app.js` apabila fail berubah.

## Animasi telur (24 Disember 2026)

`telur.js` dan `telur.css` memaparkan telur di tengah skrin semasa menyimpan: ia bergoyang sehingga server menjawab, kemudian menetas. Fail yang sama digunakan oleh `tempah`, `daftar` dan `admin`; ubah ketiga-tiganya bersama. Tetapan **Kurangkan Gerakan** dihormati.
