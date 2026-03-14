import { Bell, Menu, User } from "lucide-react";
import { SidebarTrigger } from "@/components/UI/sidebar";
import { Button } from "@/components/UI/button";
import { useState } from "react";

interface AppHeaderProps {
  children?: React.ReactNode;
  user?: { name: string };
}

export function AppHeader({ children, user }: AppHeaderProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex-1 flex flex-col min-h-screen min-w-0">
      <header className="flex h-14 items-center justify-between border-b bg-card px-4 sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <SidebarTrigger />
          <button
            className="lg:hidden p-2 rounded-lg hover:bg-secondary"
            onClick={() => setOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>
          <h1 className="text-sm font-semibold text-foreground">
            Aplikasi CBT Sekolah
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground hidden sm:block">
            Selamat datang,{" "}
            <strong className="text-foreground">{user?.name}</strong>
          </span>
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-4 w-4" />
            <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-secondary text-[10px] text-secondary-foreground">
              3
            </span>
          </Button>
        </div>
      </header>

      <main className="flex-1 p-4 md:p-6 animate-fade-in">
        {children}
      </main>
    </div>
  );
}

// import { Bell, User } from "lucide-react";
// import { SidebarTrigger } from "@/components/UI/sidebar";
// import { Button } from "@/components/UI/button";
// import { Menu } from 'lucide-react';

// export function AppHeader() {
//   return (
//     <header className="flex h-14 items-center justify-between border-b bg-card px-4">
//       <div className="flex items-center gap-3">
//         <SidebarTrigger />
//         <h1 className="text-sm font-semibold text-foreground">Aplikasi CBT Sekolah</h1>
//       </div>
//       <div className="flex items-center gap-2">
//         <Button variant="ghost" size="icon" className="relative">
//           <Bell className="h-4 w-4" />
//           <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-secondary text-[10px] text-secondary-foreground">
//             3
//           </span>
//         </Button>
//         <div className="flex-1 flex flex-col min-h-screen min-w-0">
//         <header className="bg-card border-b px-4 md:px-6 py-3 flex items-center gap-4 sticky top-0 z-30">
//           <button className="lg:hidden p-2 rounded-lg hover:bg-secondary" onClick={() => setOpen(true)}>
//             <Menu className="h-5 w-5" />
//           </button>
//           <div className="flex-1" />
//           <span className="text-sm text-muted-foreground hidden sm:block">
//             Selamat datang, <strong className="text-foreground">{User?.name}</strong>
//           </span>
//         </header>
//         <main className="flex-1 p-4 md:p-6 animate-fade-in">
//           {children}
//         </main>
//       </div>
//       </div>
//     </header>
//   );
// }
