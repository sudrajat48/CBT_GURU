import {
  LayoutDashboard, ClipboardList, BookOpen,
  GraduationCap, Users, LogOut, FileCheck,
  Calendar, BookText, UserCircle, ShieldCheck
} from "lucide-react";
import { NavLink } from "@/components/navlink";
import { useAuth } from "@/Contexts/authcontexts";
import {
  Sidebar, SidebarContent, SidebarGroup,
  SidebarGroupContent, SidebarMenu,
  SidebarMenuItem, SidebarHeader, SidebarFooter,
} from "@/components/UI/sidebar";

export function AppSidebar() {
  const { user, logout } = useAuth();

  const teacherItems = [
    { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
    { title: "Soal Semesteran", url: "/soal-semester", icon: ClipboardList },
    { title: "Latihan", url: "/latihan", icon: BookText },
    { title: "Materi", url: "/materi", icon: BookOpen },
    { title: "Profil Saya", url: "/profil", icon: UserCircle },
  ];

  const adminItems = [
    { title: "Dashboard", url: "/admin/dashboard", icon: LayoutDashboard },
    { title: "Akun Guru", url: "/admin/teachers", icon: Users },
    { title: "Mata Pelajaran", url: "/admin/subjects", icon: BookOpen },
    { title: "Review Soal", url: "/admin/review", icon: FileCheck },
    { title: "Jadwal Ujian", url: "/admin/schedule", icon: Calendar },
  ];

  const isAdmin = user?.role === "SUPERADMIN";
  const activeItems = isAdmin ? adminItems : teacherItems;

  return (
    <Sidebar collapsible="none" className="bg-[#0a192f] border-none">

      {/* HEADER */}
      <SidebarHeader className="p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl 
                          bg-[#3b82f6] shadow-lg shadow-blue-500/20">
            <GraduationCap className="h-7 w-7 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold text-white">CBT School</span>
            {isAdmin ? (
              <span className="flex items-center gap-1 text-xs text-blue-400">
                <ShieldCheck className="h-3 w-3" />
                Super Admin
              </span>
            ) : (
              <span className="text-xs text-gray-400">Panel Guru</span>
            )}
          </div>
        </div>
      </SidebarHeader>

      {/* MENU */}
      <SidebarContent className="px-4">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {activeItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  {/* ✅ Tidak pakai asChild — NavLink handle semua styling */}
                  <NavLink
                    to={item.url}
                    end={item.url.endsWith("dashboard")} // exact match untuk dashboard
                    className="flex items-center gap-4 rounded-xl px-4 py-3 w-full
                               text-gray-400 transition-all duration-200
                               hover:bg-white/5 hover:text-white"
                    activeClassName="!bg-[#1d4ed8] !text-white shadow-lg 
                                     shadow-blue-900/40"
                  >
                    <item.icon className="h-5 w-5 shrink-0" />
                    <span className="text-[15px] font-medium">{item.title}</span>
                  </NavLink>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* FOOTER */}
      <SidebarFooter className="p-6 mt-auto border-t border-white/5">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-full
                          bg-[#1e3a5f] border border-blue-500/30
                          text-blue-400 font-bold text-sm shrink-0">
            {user?.nama?.charAt(0)?.toUpperCase() || 'A'}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-semibold text-white truncate">
              {user?.nama || 'Admin Sekolah'}
            </span>
            <span className="text-xs text-gray-500 truncate">
              {user?.email || 'admin@cbt.id'}
            </span>
          </div>
        </div>

        <button
          onClick={logout}
          className="flex items-center gap-3 px-2 py-2 text-gray-500
                     hover:text-red-400 transition-colors w-full group"
        >
          <LogOut className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          <span className="text-sm font-medium">Keluar</span>
        </button>
      </SidebarFooter>

    </Sidebar>
  );
}