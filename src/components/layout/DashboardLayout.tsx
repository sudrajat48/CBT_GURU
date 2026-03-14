import { ReactNode, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/Contexts/authcontexts';
import {
  LayoutDashboard, FileText, BookOpen, BookMarked, User,
  Users, GraduationCap, ClipboardCheck, Clock, LogOut,
  ShieldCheck, ChevronDown, PanelLeft,
} from 'lucide-react';

// ============================================================
// DATA NAVIGASI
// ============================================================
const teacherNav = [
  { label: 'Dashboard',       href: '/guru/dashboard',  icon: LayoutDashboard },
  { label: 'Soal Semesteran', href: '/guru/semesteran', icon: FileText },
  { label: 'Latihan',         href: '/guru/latihan',    icon: BookOpen },
  { label: 'Materi',          href: '/guru/materi',     icon: BookMarked },
  { label: 'Profil Saya',     href: '/guru/profil',     icon: User },
];

const adminNav = [
  { label: 'Dashboard',      href: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Akun Guru',      href: '/admin/guru',      icon: Users },
  { label: 'Mata Pelajaran', href: '/admin/mapel',     icon: GraduationCap },
  { label: 'Review Soal',    href: '/admin/review',    icon: ClipboardCheck },
  { label: 'Jadwal Ujian',   href: '/admin/jadwal',    icon: Clock },
];

// ============================================================
// MAIN COMPONENT
// ============================================================
export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [menuOpen, setMenuOpen]       = useState(true);

  // ✅ role pakai 'SUPERADMIN' sesuai backend
  const isAdmin    = user?.role === 'SUPERADMIN';
  const navItems   = isAdmin ? adminNav : teacherNav;
  const groupLabel = isAdmin ? 'Menu Admin' : 'Menu Utama';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userInitial = (user?.nama ?? 'U').charAt(0).toUpperCase();
  const userName    = user?.nama ?? 'Pengguna';
  const userEmail   = user?.email ?? '';

  return (
    // ✅ Pakai CSS variable --background dari index.css
    <div className="min-h-screen flex flex-row bg-background">

      {/* ══════════════════════════════════════════════════
          SIDEBAR — pakai gradient-sidebar dari index.css
      ══════════════════════════════════════════════════ */}
      <aside
        className={`
          relative shrink-0 flex flex-col
          gradient-sidebar                
          transition-all duration-300 overflow-hidden
          ${sidebarOpen ? 'w-64' : 'w-0'}
        `}
      >
        <div className="w-64 flex flex-col h-full">

          {/* ── Logo & Identitas ── */}
          {/* ✅ Pakai --sidebar-border dari index.css */}
          <div className="p-5 flex items-center gap-3 border-b border-sidebar-border">
            {/* ✅ Pakai gradient-primary dari index.css */}
            <div className="h-10 w-10 rounded-xl gradient-primary flex items-center justify-center shrink-0 shadow-lg">
              <GraduationCap className="h-6 w-6 text-primary-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              {/* ✅ Pakai --sidebar-primary-foreground dari index.css */}
              <h2 className="font-bold text-sidebar-primary-foreground text-base">CBT School</h2>
              {isAdmin ? (
                // ✅ Pakai --sidebar-primary dari index.css untuk warna biru
                <span className="text-xs text-sidebar-primary flex items-center gap-1">
                  <ShieldCheck className="h-3 w-3" />
                  Super Admin
                </span>
              ) : (
                // ✅ Pakai --sidebar-foreground dari index.css
                <span className="text-xs text-sidebar-foreground/60">
                  Panel Guru
                </span>
              )}
            </div>
          </div>

          {/* ── Navigasi ── */}
          <nav className="flex-1 p-3 overflow-y-auto">

            {/* Label grup collapsible */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="w-full flex items-center justify-between px-3 py-1.5 mb-2 group"
            >
              {/* ✅ Pakai --sidebar-foreground dari index.css */}
              <span className="text-[10px] uppercase tracking-widest font-semibold text-sidebar-foreground/50 group-hover:text-sidebar-foreground/80 transition-colors">
                {groupLabel}
              </span>
              <ChevronDown
                className={`h-3 w-3 text-sidebar-foreground/50 group-hover:text-sidebar-foreground/80 transition-all duration-300 ${
                  menuOpen ? 'rotate-0' : '-rotate-90'
                }`}
              />
            </button>

            {/* Daftar menu */}
            <div className={`overflow-hidden transition-all duration-300 ${
              menuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
            }`}>
              <div className="space-y-1">
                {navItems.map(item => {
                  const active = location.pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      to={item.href}
                      className={`
                        flex items-center gap-3 px-3 py-2.5 rounded-xl
                        text-sm font-medium transition-all duration-200 whitespace-nowrap
                        ${active
                          // ✅ Active: pakai --primary (biru solid) dari index.css
                          ? 'bg-primary text-primary-foreground shadow-lg font-semibold'
                          // ✅ Inactive: pakai --sidebar-foreground dari index.css
                          : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
                        }
                      `}
                    >
                      <item.icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>

          </nav>

          {/* ── Footer: Info User & Logout ── */}
          {/* ✅ Pakai --sidebar-border dari index.css */}
          <div className="p-4 border-t border-sidebar-border">
            <div className="flex items-center gap-3 px-2 mb-3">
              {/* ✅ Pakai --sidebar-accent dan --sidebar-primary dari index.css */}
              <div className="h-9 w-9 rounded-full bg-sidebar-accent border border-sidebar-primary/30 flex items-center justify-center text-sm font-bold text-sidebar-primary shrink-0">
                {userInitial}
              </div>
              <div className="flex-1 min-w-0">
                {/* ✅ Pakai --sidebar-primary-foreground dari index.css */}
                <p className="text-sm font-medium truncate text-sidebar-primary-foreground">{userName}</p>
                <p className="text-xs truncate text-sidebar-foreground/50">{userEmail}</p>
              </div>
            </div>

            {/* ✅ Hover merah pakai --destructive dari index.css */}
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm
                         text-sidebar-foreground/50 hover:text-destructive
                         hover:bg-destructive/10 transition-colors group"
            >
              <LogOut className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
              Keluar
            </button>
          </div>

        </div>
      </aside>

      {/* ══════════════════════════════════════════════════
          AREA KANAN: HEADER + KONTEN
      ══════════════════════════════════════════════════ */}
      <div className="flex-1 flex flex-col min-h-screen min-w-0">

        {/* ── Header ── */}
        {/* ✅ Pakai --card dan --border dari index.css */}
        <header className="bg-card border-b border-border px-4 md:px-6 py-3 flex items-center gap-3 sticky top-0 z-30">
          <button
            className="p-2 rounded-lg hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
            onClick={() => setSidebarOpen(prev => !prev)}
            title="Buka/Tutup Sidebar"
          >
            <PanelLeft className="h-5 w-5" />
          </button>

          <div className="flex-1" />

          {/* ✅ Pakai --muted-foreground dan --foreground dari index.css */}
          <span className="text-sm text-muted-foreground hidden sm:block">
            Selamat datang, <strong className="text-foreground">{userName}</strong>
          </span>
        </header>

        {/* ── Konten Halaman ── */}
        {/* ✅ Pakai animate-fade-in dari index.css */}
        <main className="flex-1 p-4 md:p-6 animate-fade-in">
          {children}
        </main>

      </div>
    </div>
  );
}