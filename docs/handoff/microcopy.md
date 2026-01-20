# Microcopy (ID + EN)

## Tombol (Buttons)
- ID: Masuk | EN: Sign in
- ID: Lanjut dengan Google | EN: Continue with Google
- ID: Lanjut dengan SSO | EN: Continue with SSO
- ID: Simpan draft | EN: Save draft
- ID: Kirim | EN: Submit
- ID: Setujui | EN: Approve
- ID: Tolak | EN: Reject
- ID: Generate Preview | EN: Generate preview
- ID: Ekspor PDF | EN: Export PDF
- ID: Ekspor Excel | EN: Export Excel
- ID: Unggah bukti | EN: Upload proof

## Toast (Sukses)
- ID: Absensi berhasil tercatat.
- EN: Attendance has been recorded.
- ID: Logbook berhasil dikirim untuk review.
- EN: Logbook entry has been submitted for review.
- ID: Perubahan berhasil disimpan.
- EN: Changes saved successfully.

## Error umum
- ID: Terjadi kesalahan. Coba lagi.
- EN: Something went wrong. Please try again.
- ID: Akses ditolak.
- EN: Access denied.
- ID: Data tidak ditemukan.
- EN: Data not found.

## Empty state
- ID: Belum ada entri logbook.
- EN: No logbook entries yet.
- ID: Tidak ada tugas untuk ditampilkan.
- EN: No tasks to display.

## Email templates (ringkas)

### 1) Pendaftaran diterima
- Subject (ID): Pendaftaran Magang Diterima — {{program}}
- Subject (EN): Internship Application Received — {{program}}
- Body (ID):
  Halo {{nama}},\n\nPendaftaran magang Anda telah kami terima. Kami akan menginformasikan hasil seleksi melalui email ini.\n\nTerima kasih.
- Body (EN):
  Hi {{name}},\n\nWe have received your internship application. We will notify you of the selection result via this email.\n\nThank you.

### 2) Logbook menunggu review
- Subject (ID): Logbook Menunggu Review — {{tanggal}}
- Subject (EN): Logbook Pending Review — {{date}}
- Body (ID):
  Halo {{pembimbing}},\n\nAda entri logbook baru dari {{nama}} untuk tanggal {{tanggal}}. Silakan review dan beri keputusan.\n\nTerima kasih.
- Body (EN):
  Hi {{supervisor}},\n\nA new logbook entry from {{name}} for {{date}} is waiting for your review.\n\nThanks.

### 3) Approval izin/cuti
- Subject (ID): Permohonan Izin/Cuti — {{nama}}
- Subject (EN): Leave Request — {{name}}
- Body (ID):
  Halo {{pembimbing}},\n\n{{nama}} mengajukan izin/cuti pada {{tanggal}}. Silakan setujui atau tolak disertai catatan.\n\nTerima kasih.
- Body (EN):
  Hi {{supervisor}},\n\n{{name}} submitted a leave request for {{date}}. Please approve or reject with a note.\n\nThanks.

### 4) Reminder submit logbook
- Subject (ID): Pengingat: Submit Logbook Hari Ini
- Subject (EN): Reminder: Submit Your Logbook Today
- Body (ID):
  Halo {{nama}},\n\nJangan lupa mengisi dan mengirim logbook hari ini.\n\nTerima kasih.
- Body (EN):
  Hi {{name}},\n\nPlease remember to fill in and submit your logbook today.\n\nThanks.
