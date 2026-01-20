import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import { AuthProvider, useAuth } from './auth/AuthContext.jsx';
import { RequireAuth } from './auth/RequireAuth.jsx';
import { RequireRole } from './auth/RequireRole.jsx';

import { AppLayout } from './layout/AppLayout.jsx';
import { LoginPage } from './pages/LoginPage.jsx';

import { DashboardPage } from './pages/DashboardPage.jsx';
import { AbsensiPage } from './pages/AbsensiPage.jsx';
import { LogbookPage } from './pages/LogbookPage.jsx';
import { TugasPage } from './pages/TugasPage.jsx';
import { DataMagangPage } from './pages/DataMagangPage.jsx';
import { LaporanPage } from './pages/LaporanPage.jsx';
import { EvaluasiPage } from './pages/EvaluasiPage.jsx';
import { NotifikasiChatPage } from './pages/NotifikasiChatPage.jsx';
import { PengaturanProgramPage } from './pages/PengaturanProgramPage.jsx';
import { AuditLogPage } from './pages/AuditLogPage.jsx';
import { BantuanOnboardingPage } from './pages/BantuanOnboardingPage.jsx';

import { DivisiPage } from './pages/DivisiPage.jsx';
import { PermintaanPage } from './pages/PermintaanPage.jsx';
import { ProfilPage } from './pages/ProfilPage.jsx';
import { PesertaBimbinganPage } from './pages/PesertaBimbinganPage.jsx';
import { PegawaiSupervisorPage } from './pages/PegawaiSupervisorPage.jsx';

function AppRoutes() {
    const { ready, token } = useAuth();

    const loginElement = ready && token ? <Navigate to="/dashboard" replace /> : <LoginPage />;

    return (
        <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={loginElement} />

            <Route
                element={
                    <RequireAuth>
                        <AppLayout />
                    </RequireAuth>
                }
            >
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/absensi" element={<AbsensiPage />} />
                <Route path="/logbook" element={<LogbookPage />} />
                <Route path="/tugas" element={<TugasPage />} />
                <Route path="/data-magang" element={<DataMagangPage />} />
                <Route
                    path="/supervisor"
                    element={
                        <RequireRole roles={['admin']}>
                            <PegawaiSupervisorPage />
                        </RequireRole>
                    }
                />
                <Route path="/laporan" element={<LaporanPage />} />
                <Route path="/evaluasi" element={<EvaluasiPage />} />
                <Route path="/notifikasi" element={<NotifikasiChatPage />} />
                <Route
                    path="/pengaturan"
                    element={
                        <RequireRole roles={['admin']}>
                            <PengaturanProgramPage />
                        </RequireRole>
                    }
                />
                <Route
                    path="/audit"
                    element={
                        <RequireRole roles={['admin']}>
                            <AuditLogPage />
                        </RequireRole>
                    }
                />
                <Route path="/bantuan" element={<BantuanOnboardingPage />} />

                <Route
                    path="/divisi"
                    element={
                        <RequireRole roles={['admin']}>
                            <DivisiPage />
                        </RequireRole>
                    }
                />
                <Route
                    path="/permintaan"
                    element={
                        <RequireRole roles={['admin', 'peserta']}>
                            <PermintaanPage />
                        </RequireRole>
                    }
                />
                <Route
                    path="/peserta-bimbingan"
                    element={
                        <RequireRole roles={['admin', 'pembimbing']}>
                            <PesertaBimbinganPage />
                        </RequireRole>
                    }
                />
                <Route path="/profil" element={<ProfilPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
    );
}

export function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <AppRoutes />
            </BrowserRouter>
        </AuthProvider>
    );
}
