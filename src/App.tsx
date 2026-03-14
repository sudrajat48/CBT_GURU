import { Toaster } from "@/components/UI/toaster";
import { Toaster as Sonner } from "@/components/UI/sonner";
import { TooltipProvider } from "@/components/UI/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./Contexts/authcontexts";
import TeacherProfile from "./pages/teacher/profileguru";

import Login from "./pages/login";
// import BankSoal from "./pages/bankujian";
import BuatUjian from "./pages/teacher/buatujian";
import LatihanSoal from "./pages/teacher/LatihanSoal";
import Materi from "./pages/teacher/materi";
import NotFound from "./pages/notfound";
import TeacherDashboard from "./pages/teacher/dashboard";
import Index from "./pages";
import DashboardLayout from "./components/layout/DashboardLayout";
import AdminDashboard from "./pages/admin/admindashborad";
import TeacherAccounts from "./pages/admin/TeacherAccounts";
import SubjectManagement from "./pages/admin/SubjectManagement";
import ExamSchedule from "./pages/admin/ExamSchedule";
import AdminMonitor from "./pages/admin/adminmonitoring";
import ReviewSoal from "./pages/admin/ReviewSoal";

const queryClient = new QueryClient();

// Fungsi untuk memproteksi halaman berdasarkan Role dari Backend
function ProtectedRoute({ children, role }: { children: React.ReactNode; role?: 'GURU' | 'SUPERADMIN' | 'SISWA' }) {
  const { user, token, loading } = useAuth();

  // Jika sedang loading mengecek token, tampilkan loading sebentar
  if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>;

  // Jika tidak ada token (belum login), lempar ke halaman login
  if (!token) return <Navigate to="/login" replace />;

  // Cek apakah Role user sesuai dengan yang diminta (GURU / SUPERADMIN)
  // Kita gunakan .toUpperCase() agar aman dari perbedaan penulisan
  if (role && user?.role !== role) {
    return <Navigate to="/" replace />;
  }

  return <DashboardLayout>{children}</DashboardLayout>;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Landing Page */}
            <Route path="/" element={<Index />} />
            
            {/* Login Page */}
            <Route path="/login" element={<Login />} />

            {/* Guru Routes (Hanya untuk Role GURU) */}
            <Route path="/guru/dashboard" element={<ProtectedRoute role="GURU"><TeacherDashboard /></ProtectedRoute>} />
            <Route path="/guru/semesteran" element={<ProtectedRoute role="GURU"><BuatUjian /></ProtectedRoute>} />
            <Route path="/guru/latihan" element={<ProtectedRoute role="GURU"><LatihanSoal /></ProtectedRoute>} />
            <Route path="/guru/materi" element={<ProtectedRoute role="GURU"><Materi /></ProtectedRoute>} />
            <Route path="/guru/profil" element={<ProtectedRoute role="GURU"><TeacherProfile /></ProtectedRoute>} />

            {/* Admin Routes (Hanya untuk Role SUPERADMIN) */}
            <Route path="/admin/dashboard" element={<ProtectedRoute role="SUPERADMIN"><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/guru" element={<ProtectedRoute role="SUPERADMIN"><TeacherAccounts /></ProtectedRoute>} />
            <Route path="/admin/mapel" element={<ProtectedRoute role="SUPERADMIN"><SubjectManagement /></ProtectedRoute>} />
            <Route path="/admin/review" element={<ProtectedRoute role="SUPERADMIN"><ReviewSoal /></ProtectedRoute>} />
            <Route path="/admin/jadwal" element={<ProtectedRoute role="SUPERADMIN"><ExamSchedule /></ProtectedRoute>} />
            <Route path="/admin/monitoring" element={<ProtectedRoute role="SUPERADMIN"><AdminMonitor /></ProtectedRoute>} />

            {/* 404 Not Found */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;