import { useState } from "react";
import { Shield, Eye, AlertTriangle, Monitor, Wifi, WifiOff, UserX, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/UI/card";
import { Badge } from "@/components/UI/badge";
import { Button } from "@/components/UI/button";
import { AppLayout } from "@/components/applayout";

interface SiswaSession {
  id: number;
  name: string;
  kelas: string;
  ujian: string;
  status: "online" | "offline" | "curang";
  kecurangan: string[];
  waktuMulai: string;
  progress: number;
}

const siswaData: SiswaSession[] = [
  {
    id: 1, name: "Andi Pratama", kelas: "10-A", ujian: "UAS Matematika",
    status: "curang", kecurangan: ["Berpindah tab 3x", "Membuka aplikasi lain"],
    waktuMulai: "08:00", progress: 45,
  },
  {
    id: 2, name: "Bella Safitri", kelas: "10-A", ujian: "UAS Matematika",
    status: "online", kecurangan: [],
    waktuMulai: "08:00", progress: 72,
  },
  {
    id: 3, name: "Cahyo Nugroho", kelas: "10-B", ujian: "UAS Fisika",
    status: "curang", kecurangan: ["Screenshot terdeteksi"],
    waktuMulai: "08:15", progress: 30,
  },
  {
    id: 4, name: "Dina Marlina", kelas: "10-A", ujian: "UAS Matematika",
    status: "online", kecurangan: [],
    waktuMulai: "08:00", progress: 88,
  },
  {
    id: 5, name: "Eko Setiawan", kelas: "10-B", ujian: "UAS Fisika",
    status: "offline", kecurangan: ["Koneksi terputus mendadak"],
    waktuMulai: "08:15", progress: 12,
  },
  {
    id: 6, name: "Fitri Handayani", kelas: "11-A", ujian: "UAS Kimia",
    status: "online", kecurangan: [],
    waktuMulai: "09:00", progress: 55,
  },
];

const statusConfig = {
  online: { label: "Online", icon: Wifi, className: "bg-success text-success-foreground" },
  offline: { label: "Offline", icon: WifiOff, className: "bg-muted text-muted-foreground" },
  curang: { label: "Terdeteksi Curang", icon: AlertTriangle, className: "bg-destructive text-destructive-foreground" },
};

export default function AdminMonitor() {
  const [filter, setFilter] = useState<"semua" | "curang" | "online" | "offline">("semua");

  const filtered = filter === "semua" ? siswaData : siswaData.filter((s) => s.status === filter);
  const totalCurang = siswaData.filter((s) => s.status === "curang").length;
  const totalOnline = siswaData.filter((s) => s.status === "online").length;
  const totalOffline = siswaData.filter((s) => s.status === "offline").length;

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Monitor Kecurangan</h2>
            <p className="text-muted-foreground">Pantau aktivitas siswa secara real-time</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 rounded-full bg-success/20 px-3 py-1 text-xs font-medium text-success-foreground">
              <span className="h-2 w-2 animate-pulse rounded-full bg-success" />
              Live Monitoring
            </span>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="border-0 shadow-sm cursor-pointer" onClick={() => setFilter("semua")}>
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <Monitor className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{siswaData.length}</p>
                <p className="text-xs text-muted-foreground">Total Peserta</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm cursor-pointer" onClick={() => setFilter("online")}>
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-success text-success-foreground">
                <Wifi className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{totalOnline}</p>
                <p className="text-xs text-muted-foreground">Online</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm cursor-pointer border-destructive/20" onClick={() => setFilter("curang")}>
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-destructive text-destructive-foreground">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold text-destructive">{totalCurang}</p>
                <p className="text-xs text-muted-foreground">Terdeteksi Curang</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm cursor-pointer" onClick={() => setFilter("offline")}>
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                <WifiOff className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{totalOffline}</p>
                <p className="text-xs text-muted-foreground">Offline</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2">
          {(["semua", "curang", "online", "offline"] as const).map((f) => (
            <Button
              key={f}
              variant={filter === f ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter(f)}
              className={filter === f && f === "curang" ? "bg-destructive text-destructive-foreground hover:bg-destructive/90" : ""}
            >
              {f === "semua" ? "Semua" : f === "curang" ? `Curang (${totalCurang})` : f === "online" ? `Online (${totalOnline})` : `Offline (${totalOffline})`}
            </Button>
          ))}
        </div>

        {/* Student List */}
        <div className="space-y-3">
          {filtered.map((siswa) => {
            const config = statusConfig[siswa.status];
            return (
              <Card
                key={siswa.id}
                className={`border-0 shadow-sm ${siswa.status === "curang" ? "ring-2 ring-destructive/30" : ""}`}
              >
                <CardContent className="p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`flex h-11 w-11 items-center justify-center rounded-full ${
                        siswa.status === "curang" ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"
                      }`}>
                        {siswa.status === "curang" ? <UserX className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">{siswa.name}</p>
                        <p className="text-sm text-muted-foreground">
                          Kelas {siswa.kelas} • {siswa.ujian}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        Mulai {siswa.waktuMulai}
                      </div>

                      {/* Progress */}
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-20 rounded-full bg-muted">
                          <div
                            className="h-2 rounded-full bg-primary transition-all"
                            style={{ width: `${siswa.progress}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium text-foreground">{siswa.progress}%</span>
                      </div>

                      <Badge className={config.className}>
                        <config.icon className="mr-1 h-3 w-3" />
                        {config.label}
                      </Badge>
                    </div>
                  </div>

                  {/* Cheating Details */}
                  {siswa.kecurangan.length > 0 && (
                    <div className="mt-3 rounded-lg bg-destructive/5 p-3">
                      <p className="mb-1 text-xs font-semibold text-destructive flex items-center gap-1">
                        <Shield className="h-3 w-3" />
                        Pelanggaran terdeteksi:
                      </p>
                      <ul className="space-y-0.5">
                        {siswa.kecurangan.map((k, i) => (
                          <li key={i} className="text-xs text-destructive/80">• {k}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
}