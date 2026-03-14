import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/UI/card';
import { Badge } from '@/components/UI/badge';
import { Users, FileText, GraduationCap, AlertTriangle, Eye, Loader2 } from 'lucide-react';
import { useAuth } from '@/Contexts/authcontexts';
import axios from 'axios';

export default function AdminDashboard() {
  const { user, token } = useAuth();
  const [dataStats, setDataStats] = useState({
    totalGuru: 0,
    totalSoal: 0,
    totalMapel: 0,
    kecurangan: 0
  });
  const [loading, setLoading] = useState(true);

  // Fungsi untuk mengambil data statistik asli dari Backend Node.js
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Mengambil data dari endpoint yang baru kita buat di index.js backend
        const res = await axios.get('http://localhost:5000/api/admin/stats', {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        setDataStats(res.data);
      } catch (error) {
        console.error("Gagal mengambil data dashboard", error);
      } finally {
        // Memberikan jeda sedikit agar transisi loading terasa halus
        setTimeout(() => setLoading(false), 500);
      }
    };

    if (token) {
      fetchDashboardData();
    }
  }, [token]);

  const stats = [
    { label: 'Total Guru', value: dataStats.totalGuru, icon: Users, color: 'text-primary bg-primary/10' },
    { label: 'Soal Terinput', value: dataStats.totalSoal, icon: FileText, color: 'text-accent bg-accent/10' },
    { label: 'Paket Ujian', value: dataStats.totalMapel, icon: GraduationCap, color: 'text-chart-4 bg-chart-4/10' },
    { label: 'Kecurangan Hari Ini', value: dataStats.kecurangan, icon: AlertTriangle, color: 'text-destructive bg-destructive/10' },
  ];

  // Data Dummy untuk UI Monitoring (Nanti bisa dihubungkan ke fitur monitoring real-time)
  const cheatingAlerts = [
    { id: 1, student: 'Ahmad Rizki', class: 'Kelas 10A', exam: 'UAS Matematika', type: 'Berpindah tab', time: '2 menit lalu', active: true },
    { id: 2, student: 'Siti Nurhaliza', class: 'Kelas 11B', exam: 'UAS Fisika', type: 'Copy-paste terdeteksi', time: '5 menit lalu', active: true },
    { id: 3, student: 'Dimas Prasetyo', class: 'Kelas 10C', exam: 'UAS Matematika', type: 'Berpindah tab (3x)', time: '8 menit lalu', active: false },
  ];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
        <p className="text-muted-foreground animate-pulse font-medium">Sinkronisasi data SMK Dharma Widya...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold italic text-blue-800">Halo, {user?.nama || 'Admin'} 👋</h1>
          <p className="text-muted-foreground text-sm mt-1">Status terkini sistem CBT SMK Dharma Widya</p>
        </div>
        <Badge variant="secondary" className="px-3 py-1 text-xs border-blue-200 text-blue-700 bg-blue-50">
          Super Admin Mode
        </Badge>
      </div>

      {/* Grid Statistik - Sekarang menampilkan data asli dari Database */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Card key={s.label} className="border-none shadow-sm hover:shadow-md transition-all duration-300">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{s.label}</p>
                  <p className="text-3xl font-bold mt-1 text-slate-800">{s.value}</p>
                </div>
                <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${s.color}`}>
                  <s.icon className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Monitor Kecurangan Real-time */}
      <Card className="border-destructive/20 shadow-sm overflow-hidden">
        <CardHeader className="pb-3 border-b border-destructive/5 bg-destructive/5">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-destructive/10 flex items-center justify-center">
              <Eye className="h-4 w-4 text-destructive" />
            </div>
            <div>
              <CardTitle className="text-lg">Monitor Kecurangan Real-time</CardTitle>
              <p className="text-xs text-muted-foreground">Deteksi aktivitas mencurigakan di browser siswa</p>
            </div>
            <div className="ml-auto flex items-center gap-2 bg-white px-3 py-1 rounded-full border border-destructive/20 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-destructive animate-pulse" />
              <span className="text-[10px] font-bold text-destructive uppercase tracking-tighter">Live Monitor</span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="space-y-3">
            {cheatingAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`flex items-center gap-4 p-3 rounded-lg border transition-all ${
                  alert.active ? 'bg-destructive/5 border-destructive/10 translate-x-1 shadow-sm' : 'bg-gray-50/50 border-gray-100 opacity-80'
                }`}
              >
                <div className={`h-2 w-2 rounded-full shrink-0 ${alert.active ? 'bg-destructive animate-ping' : 'bg-gray-300'}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-800">{alert.student}</span>
                    <span className="text-[10px] bg-slate-200 px-2 py-0.5 rounded text-slate-600 font-medium">{alert.class}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {alert.exam} — <span className="text-destructive font-bold">{alert.type}</span>
                  </p>
                </div>
                <span className="text-[10px] font-mono font-medium text-slate-400 bg-white px-2 py-1 rounded border shadow-sm">{alert.time}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}