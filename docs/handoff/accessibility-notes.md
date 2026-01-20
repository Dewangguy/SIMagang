# Accessibility Notes (WCAG 2.2 AA)

Checklist ringkas untuk desain dan implementasi.

## Fokus & Keyboard
- Semua interaksi harus bisa via keyboard (Tab/Shift+Tab/Enter/Space/Escape).
- Fokus terlihat jelas (outline kontras, tidak dihapus).
- Modal: focus trap, Escape menutup, return focus ke pemicu.
- Dropdown/menu: arrow keys untuk navigasi item.

## Label & ARIA
- Setiap input punya label terkait (for/id) + hint/error dengan `aria-describedby`.
- Tombol ikon-only wajib punya `aria-label`.
- Table: pakai `<caption>` bila perlu + header scope.

## Kontras & Warna
- Kontras teks normal minimal 4.5:1.
- Jangan mengandalkan warna saja untuk status (tambahkan ikon/teks/badge).

## Target Sentuh (Mobile)
- Target minimal 44x44px.
- Spasi cukup antar kontrol agar tidak salah tap.

## Form Errors
- Error inline, jelas, spesifik.
- Fokus berpindah ke ringkasan error (opsional) atau field pertama bermasalah.

## Motion
- Hindari animasi berlebihan; hormati `prefers-reduced-motion`.

## Konten Dinamis
- Toast/notifikasi penting: `role="status"` atau `aria-live="polite"`.
- Error kritis: `aria-live="assertive"`.
