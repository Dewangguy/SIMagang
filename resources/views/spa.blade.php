<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>{{ config('app.name', 'SIM Magang') }}</title>

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.js'])
    </head>
    <body>
        <div id="app" style="padding:16px; font-family: ui-sans-serif, system-ui; color:#0f172a;">
            Memuat aplikasi…
            <noscript>
                <div style="margin-top:12px; color:#b91c1c;">
                    JavaScript nonaktif. Aktifkan JavaScript untuk menggunakan aplikasi.
                </div>
            </noscript>
        </div>
    </body>
</html>
