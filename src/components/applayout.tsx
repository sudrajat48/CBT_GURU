// ============================================================
// PERUBAHAN: AppHeader DIHAPUS dari file ini
// Sebelumnya: import { AppHeader } from "@/components/appheader";
// Sekarang tidak dipakai karena header sudah ada di DashboardLayout
//
// AppLayout ini sekarang TIDAK DIPAKAI LAGI di halaman manapun
// Semua halaman sudah pakai DashboardLayout via ProtectedRoute di App.tsx
// File ini boleh dihapus kalau sudah tidak ada yang import AppLayout
// ============================================================

// File ini sudah tidak aktif digunakan.
// Semua layout diurus oleh DashboardLayout di:
// src/components/layout/DashboardLayout.tsx

export function AppLayout({ children }: { children: React.ReactNode }) {
  // Langsung render children tanpa layout apapun
  // karena DashboardLayout sudah mengurus header dan sidebar
  return <>{children}</>;
}