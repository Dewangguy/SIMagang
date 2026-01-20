<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('spa');
});

// SPA fallback (avoid swallowing /api paths if later added)
Route::get('/{any}', function () {
    return view('spa');
})->where('any', '^(?!api).*$');
