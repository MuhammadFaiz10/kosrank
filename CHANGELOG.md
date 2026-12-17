# Changelog

Semua perubahan penting pada proyek KosRank didokumentasikan di file ini.

Format mengikuti [Keep a Changelog](https://keepachangelog.com/id/1.1.0/)
dan versioning mengikuti [Semantic Versioning](https://semver.org/lang/id/).

## [0.2.0] - Unreleased

> Seluruh perubahan di bawah ini masih **belum di-commit** (basis: commit `f684ce9`).

### Added

- **Pemilih lokasi referensi & transparansi SAW di `/rekomendasi`**: user dapat memilih titik acuan lokasi melalui preset sekitar kampus UBSI Margonda, geolokasi perangkat, input koordinat manual, atau peta interaktif Leaflet, lalu menghitung ulang peringkat melalui `GET /api/kos/recommendations?lat=&lng=` (validasi zod, mengembalikan metadata kriteria, extrema, skor mentah, normalisasi, dan kontribusi terbobot). UI menampilkan rincian bobot kriteria, rumus normalisasi, tabel matriks (tab kontribusi terbobot, skor rubrik, dan normalisasi), rincian rumus per kos, serta state loading, empty, dan error.
- **Chat Inbox Admin (`/admin/chats`) dan User (`/dashboard`)**: komponen interaktif `ChatInbox` (pencarian ruang, loading skeleton, empty state, error state dengan retry, validasi pesan zod, polling otomatis, layout responsif mobile/desktop), halaman `/admin/chats` beserta tautan "Pesan" di `AdminSidebar`, seksi Kotak Masuk Pesan di `/dashboard`, dukungan akses admin pada `/api/chats/rooms` dan `/api/chats/rooms/[roomId]/messages`, serta pengarahan `NotificationBell` ke `/admin/chats` untuk ADMIN dan `/dashboard` untuk USER.
- **Registrasi pengguna**: halaman `/auth/register` + `POST /api/auth/register` (bcrypt, validasi, auto-login setelah daftar, link silang dengan login).
- **Lupa & reset password**: `POST /api/auth/forgot-password` (token acak, disimpan sebagai hash SHA-256, kedaluwarsa 1 jam), `POST /api/auth/reset-password` (token sekali pakai), halaman `/auth/forgot-password` dan `/auth/reset-password`, kolom `resetToken`/`resetTokenExpiry` di model `User`.
- **Dashboard USER** `/dashboard`: riwayat pengajuan sewa (kos, durasi, tanggal mulai, estimasi biaya), badge status, kartu statistik, empty state dengan CTA.
- **Halaman publik `/saw`**: transparansi penuh perhitungan SAW tanpa login (kriteria & rubrik, alternatif A01–A05, matriks keputusan X, matriks ternormalisasi R, perkalian W×R per langkah, ranking akhir), `force-dynamic`, plus `loading.tsx` dan empty state.
- **Kelola booking untuk admin** `/admin/bookings`: daftar seluruh pengajuan sewa dengan tombol Setujui/Tolak (server action berguard role ADMIN), menu baru di AdminSidebar.
- **Seeder katalog real** `prisma/seed_kost.ts` + script `npm run seed:kost`: membaca `data_kost.xlsx` langsung (dependency `xlsx`) dan mengisi **233 kos asli**; dedup per nama+kecamatan, rating "Not found" → null, harga digits-only, kecamatan dinormalisasi, koordinat level kecamatan dengan offset deterministik, fasilitas dipetakan ke 12 fasilitas kanonik, 55 booking sampel, recompute SAW.
- **Input gambar & rating pada form kos admin**: textarea URL gambar multi-baris (sinkronisasi tabel `KosImage` di create/update, termasuk modal AdminKosTable) dan input rating 0–5 (kolom baru `Kos.rating`).
- **Filter Eksplor**: checkbox fasilitas (query `fasilitas`) dan dropdown kampus/lokasi yang diambil dari data DB.
- **Notifikasi**: `GET /api/notifikasi/unread` menghitung data nyata (admin: booking PENDING; user: booking yang sudah diputuskan) + bell badge di Navbar.
- **Testing**: Vitest + `npm test`, 8 test termasuk oracle `data_kost.xlsx` (A04 = 0.9333 rank 1; urutan A04 → A03 → A05 → A01 → A02).
- **Validasi zod** di seluruh boundary API (register, bookings, chat rooms & messages, forgot/reset password) serta `parseKosInput` dan `updateBookingStatus` di server actions.
- `POST /api/bookings` kini menerima `startDate` dan BuyBox mengirimkannya (input tanggal di modal sewa).

### Changed

- **Deploy Cloudflare Workers + D1**: aplikasi kini berjalan sebagai Worker `kosrank` di akun Hafizh System pada `kosrank.hafizhfadh.id`, memakai Cloudflare D1 (`DB`, migrasi `prisma/d1-migrations/`) berisi katalog 233 kos real dari `data_kost.xlsx` beserta data SAW, cache incremental R2 `kosrank-cache`, dan secret `AUTH_SECRET`. Driver Prisma diganti dari `@prisma/adapter-pg`/`pg` ke `@prisma/adapter-d1`; seeder dan script verifikasi memakai binding D1 lokal Wrangler.

- **Rebranding aplikasi: KosRank menjadi PilKos** di seluruh UI (wordmark navbar/footer/auth, metadata title, copy landing dan FAQ, aria-label) tanpa mengubah fungsionalitas apa pun.

- **Redesign UI menyeluruh ke design system Brick** (dokumen desain di `docs/design/`): sistem token `globals.css` diganti ke putih bersih + hairline `#E5E5E5` + aksen sky `#42B4FF` (hover `#2AA3F5`) + gelap `#111111`; `--radius` menjadi `0px` sehingga seluruh sudut antarmuka tajam. Font display & body menjadi **Inter** (Archivo dan Source Sans 3 dilepas). Navbar baru ala Brick: logo 3 batang + wordmark `KOSRANK`, search bar lebar di tengah (submit ke `/explore`), divider hairline, dan drawer navigasi full-width; top bar navy dihapus. Footer gelap `#111111` tanpa watermark. Landing baru: hero full-bleed dengan foto kos + kartu pencarian mengambang (satu-satunya elevasi shadow) yang memfilter katalog secara live, section editorial dua baris, Pilihan Teratas (4 kartu), 3 pilar hairline, katalog dengan chip area tajam, split peta + FAQ hairline, dan banner gelap dengan metrik dari data nyata. Seluruh halaman (explore, detail kos, rekomendasi, dashboard, profile, auth) dimigrasi ke token Brick: tag badge tajam (tier via `fit-tier.ts` baru), tombol utama `bg-skycta text-ink`, sekunder outlined ink, input hairline `focus:border-ink`, pagination & status tajam. Badge status booking: PENDING surface, APPROVED sky, REJECTED merah. Marker peta `KosMiniMap` sky dengan teks ink, panel chat membuang pola titik dekoratif dan blur. Lolos `npm test` (21 test, oracle SAW tak berubah) dan `npm run build`.

- **Transformasi UX end-user: istilah teknis SPK/SAW dihilangkan dari seluruh UI publik**. Menu, footer, hero, dan CTA tidak lagi menyebut "SAW", "SPK", "kriteria", "bobot", "matriks", atau "normalisasi"; bahasa diganti ke istilah produk ("Rekomendasi Untukmu", "Cocok X%", "Prioritas Kamu", "Teratas #n", "Ajukan Sewa", "Chat Pemilik Kos"). Rute lama dialihkan halus via `next.config.ts` redirects: `/saw` ke `/rekomendasi`, serta `/kos`, `/kos/kriteria|sub-kriteria|alternatif|bobot|hasil` ke `/explore` (detail `/kos/[slug]` tetap hidup; panel `/admin` dan modul `/app` tidak berubah). Halaman publik `/saw` dihapus dan digantikan halaman **Rekomendasi Untukmu** (12 kos paling cocok dari mesin rekomendasi yang sama, tanpa jargon). Landing: hero + quick-filter tipe kos (Putra/Putri/Campur), badge showcase ("Pilihan Teratas", "Paling Dekat Kampus", "Paling Worth It"), band keunggulan layanan, dan FAQ mahasiswa (01-05) menggantikan akordeon kriteria. Explore: grup filter "Prioritas Kamu" dengan label konsumen per aspek. Detail kos: estimasi jarak ± menit jalan kaki ke UBSI Margonda dihitung dari koordinat, kartu "Kenapa kos ini cocok buat mahasiswa" hanya dari data nyata (harga vs rata-rata katalog, jarak, fasilitas, rating), peta asli via KosMiniMap, kolom booking sticky, status kamar mengikuti `isActive` (tombol Ajukan Sewa disembunyikan bila tidak aktif). Klaim tanpa dasar dihapus: "Survei Bisa Hari Ini", "Terverifikasi", skor bintang fallback 0.82. Mesin rekomendasi (`src/features/saw/*`, `src/features/spk/*`) tetap utuh di balik layar; seluruh unit test tetap lulus.
- **Marketplace bebas angka & jargon perangkingan**: badge "TERATAS #n" dan persen "Cocok X%" diganti label verbal dari helper baru `src/lib/fit-tier.ts` (Sangat cocok / Cocok / Menarik) di KosCard, landing showcase, galeri, dan panel detail kos; baris "Ranking dihitung live dari data" diganti "Rekomendasi selalu diperbarui dari data terbaru"; panel "Kecocokan" berisi "Teratas #n dari seluruh kos" diganti panel "Rekomendasi" tanpa persen dan nomor peringkat global; angka bobot (0.35) pada slider Prioritas Kamu disembunyikan; footer "Tugas Akhir Sistem Pendukung Keputusan" diganti deskripsi produk; teks profil admin tidak lagi menyebut kriteria/bobot SAW.
- **Modul SPK legacy dimatikan dari app end-user**: folder `src/app/kos/*` (varian publik), `src/app/app/kos/*` (varian berlogin), `src/components/spk/*`, dan `src/features/spk/actions.ts` dihapus; redirect `/app/kos/:path*` → `/explore` ditambahkan di `next.config.ts`. Logika murni `features/spk/{spk,mapping,default-rubric}.ts` dan seeder tetap dipertahankan.

- **Redesign UI menyeluruh (palet PilKos + layout editorial MOSS)**: sistem token di `globals.css` diganti ke warm cream (`#FAF7F2`/`#F5EFE6`), terracotta (`#C86428`/`#E8760F`, hover `#A8501C`), dan deep navy slate (`#253445`); seluruh gradient biru/ungu dan token `badge-blue` dihapus. Font display baru **Archivo** untuk headline editorial. Navbar didesain ulang (top bar navy berisi jumlah katalog live + header bersih dengan underline nav, search pindah ke hero dan sidebar explore). Footer navy dengan watermark tipografi besar; chip pembayaran & klaim tanpa bukti dihapus. Landing page baru: hero asimetris dengan showcase Top 3 kos (badge `RANK #1` / `TERDEKAT KAMPUS` / `BEST VALUE` dari data nyata), band 3 pilar di permukaan gelap, split peta + akordeon kriteria `C1-C5` bernomor, katalog chip area dengan `layoutId`. Halaman `/explore`: sidebar filter akordeon (pencarian, area/kelurahan multi-pilih dengan hitungan dari DB, harga, fasilitas, tipe & kampus) plus **mode Bobot Preferensi**: bobot C1-C5 diatur via slider dan skor/urutan dihitung ulang di klien memakai fungsi SAW murni yang sama (tanpa mengubah logika backend); kartu kos baru dengan tag area uppercase, harga tebal kanan, dan chip `Cocok X%`. Halaman `/saw`: restyle editorial bernomor (01-06) dengan reveal-on-scroll; data perhitungan tidak berubah. Animasi `framer-motion` (stagger, layout reorder, hover zoom `scale 1.03`) menghormati `useReducedMotion()` dan hanya menganimasikan `transform`/`opacity` (akordeon memakai animasi height sekali-pakai saat interaksi pengguna).

- **Role disederhanakan menjadi `ADMIN` dan `USER`** (sebelumnya `SUPER_ADMIN`, `SELLER`, `USER`); seluruh fitur panel seller dilebur ke panel admin; akses `/seller/*` dialihkan ke `/admin`; data existing dimigrasi non-destruktif; seed diperbarui (email & password akun tidak berubah).
- **Kriteria SAW: 6 → 5 kriteria** sesuai `data_kost.xlsx` — C1 Harga 0.30 (Cost), C2 Fasilitas 0.30 (Benefit), C3 Jarak 0.20 (Cost), C4 Ukuran Ruangan 0.10 (Benefit), C5 Rating 0.10 (Benefit) — beserta scorer baru (fasilitas berbasis jumlah fasilitas, rating baru) dan matriks skor eksak untuk 5 alternatif studi kasus.
- **Konsistensi ranking global**: override skor hardcoded 5 kos studi kasus tidak lagi bocor ke perhitungan global; ranking `finalScore`/`ranking` di DB sekarang murni dihitung dari data (terverifikasi: hitung ulang independen = DB untuk 233/233 kos). Override eksak Excel hanya berlaku pada tampilan terisolasi `/saw`.
- **Copy & fakta diperbarui**: "Condong Catur" → Depok (metadata, footer, eksplor, placeholder form), "6 kriteria" → 5 kriteria dengan bobot baru di halaman detail kos, subtitle login tidak lagi "khusus administrator".
- **Halaman auth didesain ulang**: latar solid `brand-900` menggantikan gradient biru generik, `min-h-screen` (memperbaiki strip putih di bawah halaman), logo & teks adaptif latar gelap.
- **Pass anti-slop (skill antislop + antislop-ui)**: 0 em dash pada copy UI, klaim tanpa bukti dihapus ("Pemilik Kos Terverifikasi", "diverifikasi", "Support 24/7"), dot `animate-pulse` dekoratif dihapus, CTA generik "Eksplor" → "Cari Kos Sekarang", ikon `Zap` → `Calculator`, link bento landing & footer mengarah ke filter lokasi yang benar-benar berisi data (Beji/Cinere/Cimanggis/Limo).
- Navbar: link "Perhitungan SAW" di navigasi utama dan util bar; kartu "Titik Acuan Rekomendasi" tetap berfungsi (terverifikasi: titik jauh mengubah skor & jarak).

### Fixed

- `/dashboard` sebelumnya 404 untuk role USER (route tidak pernah dibuat padahal Navbar mengarah ke sana).
- Funnel booking macet: booking hanya bisa dibuat, tidak pernah bisa disetujui/ditolak oleh siapa pun — kini lengkap di sisi admin.
- Link `/seller/kos/[id]/edit` 404 (alur edit kos kini melalui `/admin/kos`).
- Tanggal mulai sewa (`startDate`) tidak pernah diterima API meski ada di skema dan form.
- Notifikasi API sebelumnya hardcoded `{ unread: 0 }` tanpa query database.
- Ranking global tidak konsisten dengan tampilan landing (akibat bocornya override skor nama) — kini identik dan terverifikasi independen.

### Removed

- Panel seller (`/seller/*`, `SellerSidebar`, action `createSellerKos`/`updateSellerKos`/`assertKosOwner`) — fungsionalitasnya dilebur ke panel admin.
- Kriteria lama C1–C6 beserta scorer-nya (digantikan 5 kriteria baru).
- Komponen `KosForm` yang tidak lagi terpakai.

### Security

- Token reset password disimpan sebagai hash SHA-256 (bukan plain), kedaluwarsa 1 jam, sekali pakai.
- bcrypt dengan rounds eksplisit (10) di seeder baru.
- Validasi zod di seluruh body API mencegah input malformed; guard role ADMIN pada aksi perubahan status booking.
- Guard ownership dihapus bersama panel seller; akses admin dilindungi `proxy.ts` (role ADMIN).

## [0.1.0] - 2026-06-15

### Added

- Versi awal aplikasi: landing rekomendasi SAW, eksplor + filter, detail kos, panel admin (kos, kriteria, sub-kriteria, perhitungan, hasil akhir, pengguna), login, profil, chat user-pemilik, booking, seeding demo, engine SAW 6 kriteria.
