# Prompt Figma AI — SIM/Manajemen Magang (ID utama + EN variant)

Salin-tempel prompt ini ke Figma AI.

## 1) Konteks
Bangun desain UI/UX lengkap untuk "Sistem Informasi/Manajemen Magang" untuk instansi pemerintahan/korporat.
Tujuan: kelola proses magang end-to-end: pendaftaran, absensi, logbook, tugas, evaluasi, rekap, laporan, audit.
Target perangkat: desktop + tablet + mobile (responsive). Buat frame untuk desktop/tablet/mobile.
Bahasa UI utama: Bahasa Indonesia. Sediakan varian Bahasa Inggris (EN) via component variants/strings.
Aksesibilitas: WCAG 2.2 AA (kontras, fokus keyboard, label, error states, target sentuh).

## 2) Peran Pengguna (Role)
- Admin (HR/staff): manajemen program, data magang, approval, laporan, export.
- Pembimbing/Supervisor: daftar peserta, review logbook, nilai+feedback, approve cuti/izin.
- Peserta Magang: absensi, logbook harian, tugas, unggah bukti, profil, chat-notif.
- Auditor/Manajer: rekap + dashboard analytics read-only.

## 3) Struktur Informasi & Navigasi
Global layout:
- Header global
- Sidebar (collapsible)
- Topbar: search, language switcher, avatar
- Breadcrumbs
Responsif:
- <=768px: sidebar collapse, cards stack, tables switch ke card list.

Menu utama:
- Dashboard
- Absensi
- Logbook Harian
- Tugas & Project
- Data Magang
- Rekap & Laporan
- Evaluasi & Penilaian
- Notifikasi & Chat
- Pengaturan Program
- Audit & Log
- Bantuan & Onboarding

## 4) Layar (Deliverables)
Buat:
- 12 layar desktop kunci
- 6 layar mobile utama
- 1 Design System page
- 1 Component Library page (Auto Layout + Variants)

### 12 layar desktop
1. Landing / Login & SSO
2. Dashboard (role-based)
3. Absensi (QR + geofencing + manual foto)
4. Absensi — modal scan QR + konfirmasi metadata
5. Logbook Harian — daftar + status + komentar
6. Logbook — form buat entri (draft/submit)
7. Tugas & Project — list + detail
8. Tugas — Kanban board + relasi ke logbook
9. Data Magang — tabel peserta + import CSV/Excel
10. Evaluasi & Penilaian — rubrik + form + timeline
11. Rekap & Laporan — pilih periode + preview + export PDF/Excel + preview sertifikat
12. Audit & Log — aktivitas login, perubahan data, download

### 6 layar mobile
1. Login
2. Dashboard
3. Absensi (tombol scan + riwayat dalam card)
4. Logbook (buat entri cepat)
5. Tugas (list)
6. Notifikasi (list + thread komentar)

## 5) Komponen (Auto Layout + Variants)
Buat component library berikut:
- Header global
- Sidebar (collapsed/expanded)
- Topbar search
- Breadcrumbs
- Cards statistik
- Data table (sortable, paginable) + responsive card list
- Form fields: text, select, date/time, file upload, toggle
- Modal
- Toast
- Dropdown
- Filter chips
- Avatar
- Badges
- Timeline
- Calendar view

Button variants:
- primary / secondary / ghost / destructive / disabled

Input states:
- default / focus / error / disabled / success

Table row states:
- normal / hover / selected / locked

Aksesibilitas komponen:
- aria-label pada ikon-only
- focus states jelas
- kontras AA
- navigasi keyboard untuk dropdown/modal (focus trap)

## 6) Interaksi & Prototype Flows
Buat clickable prototype flows:
1) Login → Dashboard (role-specific)
2) Absensi QR: Absensi → modal kamera → scan → konfirmasi (foto/lokasi) → toast sukses
3) Logbook: buat entri → save draft → submit → supervisor notified → review → approve/reject + komentar → status berubah
4) Approvals flow: list pending → bulk approve/reject + catatan
5) Laporan: pilih periode → generate preview → export PDF/Excel

## 7) Visual & Design System
Gaya: profesional, netral.

### Token warna (HEX) — pastikan AA
- Primary: #1E3A8A
- Accent: #166534
- Danger: #B91C1C
- Background: #F8FAFC
- Surface: #FFFFFF
- Border: #CBD5E1
- Text: #0F172A
- Muted text: #475569

Tipografi:
- Inter (fallback Roboto)
- Scale: H1..H4, Body, Caption (jelas dan konsisten)

Spacing & grid:
- baseline 12pt
- increment 8px
- 12-column grid desktop

Ikon:
- gunakan set outline konsisten (Feather atau Material)
- sediakan assets SVG

Ilustrasi:
- subtle onboarding illustrations + empty states

## 8) Dev Notes (Annotations per layar)
Tambahkan anotasi di setiap layar:
- API endpoints mock contoh:
  - POST /api/auth/login
  - POST /api/auth/sso/google
  - POST /api/absensi/check-in
  - POST /api/absensi/check-out
  - GET /api/absensi?userId=&from=&to=
  - POST /api/logbook
  - PATCH /api/logbook/{id}
  - POST /api/logbook/{id}/submit
  - POST /api/logbook/{id}/review (approve/reject + comment)
  - GET /api/tugas?userId=&status=
  - PATCH /api/tugas/{id}
  - GET /api/laporan?periode=
  - POST /api/laporan/generate
  - GET /api/audit?from=&to=
- Komponen yang reusable
- Responsive rules (<=768px)
- A11y notes (labels, focus order, contrast)

## 9) Microcopy (ID + EN)
Tambahkan microcopy untuk:
- Tombol: "Simpan draft", "Kirim", "Setujui", "Tolak", "Generate", "Ekspor"
- Toast sukses: "Absensi berhasil tercatat."
- Error umum: "Terjadi kesalahan. Coba lagi." / "Akses ditolak."
- Empty state: "Belum ada entri logbook."

Email templates (subject + body singkat):
- Pendaftaran diterima
- Logbook menunggu review
- Approval izin/cuti
- Reminder submit logbook

## 10) Data Contoh untuk Prototype
Gunakan contoh berikut untuk populate tabel/kartu:
- Peserta:
  { "id":"MNG-001", "nama":"Dewangga Bintang", "nrp":"2024001", "jurusan":"Teknik Informatika", "periode":"2026-01-01—2026-03-31", "kontak":"0857xxxx", "status":"aktif" }
- Absensi:
  { "userId":"MNG-001", "date":"2026-01-07", "checkIn":"08:01", "checkOut":"17:10", "method":"QR", "lat":-6.2, "lng":106.8 }
- Logbook:
  { "id":"L-100", "userId":"MNG-001", "date":"2026-01-07", "start":"09:00", "end":"12:00", "activity":"Membuat modul autentikasi", "attachments":["screenshot.png"], "status":"submitted" }

## 11) Handoff / Export Assets
Siapkan export-ready:
- Icon SVG (outline)
- Illustrations (PNG/SVG)
- CSS tokens snippet
- Komponen (variants) + usage notes (storybook-like)
- Sample CSV dan sample JSON untuk seed
