# API Mock Spec (Laravel backend) — SIM Magang

Dokumen ini untuk anotasi Figma + acuan kontrak API (mock) saat prototyping.

## Auth
- POST `/api/auth/login`
  - body: `{ "identifier": "email-or-nrp", "password": "..." }`
- POST `/api/auth/sso/google`
- POST `/api/auth/sso/enterprise`
- POST `/api/auth/logout`
- GET `/api/me`
  - response: `{ "id": "USR-1", "role": "admin|supervisor|intern|auditor", "name": "...", "email": "...", "locale": "id|en" }`

## Absensi
- POST `/api/absensi/check-in`
  - body: `{ "userId":"MNG-001", "method":"QR|GEOFENCE|MANUAL", "photo":"base64-or-file-id", "lat":-6.2, "lng":106.8, "meta": {"device":"..."} }`
- POST `/api/absensi/check-out`
  - body: `{ "userId":"MNG-001", "photo":"...", "lat":-6.2, "lng":106.8 }`
- GET `/api/absensi?userId=&from=&to=&method=`
  - response: `{ "items": [ {"date":"2026-01-07","checkIn":"08:01","checkOut":"17:10","method":"QR","lat":-6.2,"lng":106.8} ] }`

## Logbook
- POST `/api/logbook`
  - body: `{ "userId":"MNG-001", "date":"YYYY-MM-DD", "start":"HH:mm", "end":"HH:mm", "category":"...", "activity":"<rich-text>", "attachments":["file-id"], "status":"draft" }`
- PATCH `/api/logbook/{id}`
- POST `/api/logbook/{id}/submit`
- POST `/api/logbook/{id}/review`
  - body: `{ "decision":"approve|reject", "comment":"..." }`
- GET `/api/logbook?userId=&from=&to=&status=`

## Tugas & Project
- GET `/api/tugas?userId=&status=&priority=`
- POST `/api/tugas`
- PATCH `/api/tugas/{id}`
- GET `/api/tugas/{id}`
- POST `/api/tugas/{id}/attachments`

## Data Magang (Admin)
- GET `/api/peserta?periode=&status=&q=`
- POST `/api/peserta`
- PATCH `/api/peserta/{id}`
- POST `/api/peserta/import` (CSV/Excel)

## Evaluasi
- GET `/api/rubrik`
- POST `/api/evaluasi`
- GET `/api/evaluasi?userId=&periode=`

## Rekap & Laporan
- POST `/api/laporan/generate`
  - body: `{ "periode": "2026-01", "from":"YYYY-MM-DD", "to":"YYYY-MM-DD", "format":"preview|pdf|xlsx" }`
- GET `/api/laporan/{id}`

## Notifikasi & Chat
- GET `/api/notifikasi`
- POST `/api/notifikasi/read`
- GET `/api/chat/thread?entity=logbook&id=L-100`
- POST `/api/chat/message`

## Pengaturan Program
- GET `/api/program/settings`
- PATCH `/api/program/settings`
- GET `/api/program/calendar/ical`
- POST `/api/program/calendar/google/connect`

## Audit & Log
- GET `/api/audit?from=&to=&actor=&action=`

## Konvensi Respons Error
- 400 validation: `{ "message": "Validasi gagal", "errors": { "field": ["pesan"] } }`
- 401 unauth: `{ "message": "Anda belum login" }`
- 403 forbidden: `{ "message": "Akses ditolak" }`
- 500: `{ "message": "Terjadi kesalahan. Coba lagi." }`
