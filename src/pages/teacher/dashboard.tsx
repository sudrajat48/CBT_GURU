import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/UI/card';
import { FileText, BookOpen, BookMarked, CheckCircle, AlertCircle, BarChart2, Users, Clock, Loader2 } from 'lucide-react';
import { useAuth } from '@/Contexts/authcontexts';
import axios from 'axios';

// ============================================================
// TYPES
// ============================================================
interface StatData {
  soal_semesteran: number;
  latihan: number;
  materi: number;
  selesai_review: number;
}

interface StudentNotDone {
  id: number;
  nama: string;
  kelas: string;
  latihan: string;
  mata_pelajaran: string;
  deadline: string;
}

interface LatihanStats {
  latihan: string;
  mata_pelajaran: string;
  total_siswa: number;
  sudah_mengerjakan: number;
  belum_mengerjakan: number;
}

// ============================================================
// HELPER
// ============================================================
function deadlineLabel(dateStr: string): { label: string; urgent: boolean } {
  const deadline = new Date(dateStr);
  const now = new Date();
  const diffMs = deadline.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return { label: `Terlambat ${Math.abs(diffDays)} hari`, urgent: true };
  if (diffDays === 0) return { label: 'Hari ini', urgent: true };
  if (diffDays === 1) return { label: 'Besok', urgent: true };
  return { label: `${diffDays} hari lagi`, urgent: false };
}

// ============================================================
// MAIN COMPONENT
// ============================================================
export default function TeacherDashboard() {
  const { token } = useAuth();
  const [stats, setStats] = useState<StatData | null>(null);
  const [studentsNotDone, setStudentsNotDone] = useState<StudentNotDone[]>([]);
  const [latihanStats, setLatihanStats] = useState<LatihanStats[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const headers = { Authorization: `Bearer ${token}` };

        const [statsRes, studentsRes, latihanRes] = await Promise.all([
          axios.get('http://localhost:5000/api/dashboard/stats', { headers }),
          axios.get('http://localhost:5000/api/dashboard/siswa-belum-mengerjakan', { headers }),
          axios.get('http://localhost:5000/api/dashboard/statistik-latihan', { headers }),
        ]);

        setStats(statsRes.data);
        setStudentsNotDone(studentsRes.data);
        setLatihanStats(latihanRes.data);
      } catch (error) {
        console.error("Gagal mengambil data dashboard guru", error);
      } finally {
        setTimeout(() => setLoading(false), 500);
      }
    };

    if (token) fetchAll();
  }, [token]);

  const statCards = [
    {
      label: 'Soal Semesteran',
      value: stats?.soal_semesteran ?? 0,
      icon: FileText,
      color: 'text-primary bg-primary/10',
    },
    {
      label: 'Latihan',
      value: stats?.latihan ?? 0,
      icon: BookOpen,
      color: 'text-accent bg-accent/10',
    },
    {
      label: 'Materi',
      value: stats?.materi ?? 0,
      icon: BookMarked,
      color: 'text-chart-4 bg-chart-4/10',
    },
    {
      label: 'Selesai Review',
      value: stats?.selesai_review ?? 0,
      icon: CheckCircle,
      color: 'text-chart-5 bg-chart-5/10',
    },
  ];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
        <p className="text-muted-foreground animate-pulse font-medium">Memuat data dashboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* ── Judul Halaman ── */}
      <div>
        <h1 className="text-2xl font-bold">Dashboard Guru</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Ringkasan aktivitas dan pengelolaan Anda
        </p>
      </div>

      {/* ── Kartu Statistik ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((s) => (
          <Card key={s.label} className="animate-slide-up">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{s.label}</p>
                  <p className="text-3xl font-bold mt-1">{s.value}</p>
                </div>
                <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${s.color}`}>
                  <s.icon className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ── Grid: Monitoring + Statistik Latihan ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* ── Monitoring Siswa Belum Mengerjakan ── */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-destructive/10 flex items-center justify-center">
                <Users className="h-4 w-4 text-destructive" />
              </div>
              <CardTitle className="text-lg">Siswa Belum Mengerjakan</CardTitle>
            </div>
            <p className="text-xs text-muted-foreground">
              Daftar siswa yang belum menyelesaikan soal latihan
            </p>
          </CardHeader>
          <CardContent>
            {studentsNotDone.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center gap-2">
                <CheckCircle className="h-10 w-10 text-chart-5 opacity-60" />
                <p className="text-sm text-muted-foreground">Semua siswa sudah mengerjakan 🎉</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {studentsNotDone.map((s) => {
                  const { label, urgent } = deadlineLabel(s.deadline);
                  return (
                    <div
                      key={s.id}
                      className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                    >
                      <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <span className="text-xs font-semibold text-primary">
                          {s.nama.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{s.nama}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {s.kelas} · {s.latihan}
                        </p>
                      </div>
                      <span className={`shrink-0 text-xs px-2 py-0.5 rounded-full font-medium ${urgent ? 'bg-destructive/10 text-destructive' : 'bg-muted text-muted-foreground'}`}>
                        <Clock className="inline h-3 w-3 mr-0.5 -mt-0.5" />
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* ── Statistik Pengerjaan per Latihan ── */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <BarChart2 className="h-4 w-4 text-primary" />
              </div>
              <CardTitle className="text-lg">Statistik Pengerjaan</CardTitle>
            </div>
            <p className="text-xs text-muted-foreground">
              Persentase siswa yang sudah mengerjakan per latihan
            </p>
          </CardHeader>
          <CardContent>
            {latihanStats.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center gap-2">
                <AlertCircle className="h-10 w-10 text-muted-foreground opacity-40" />
                <p className="text-sm text-muted-foreground">Belum ada data statistik latihan</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
                {latihanStats.map((ls, i) => {
                  const pct = ls.total_siswa > 0
                    ? Math.round((ls.sudah_mengerjakan / ls.total_siswa) * 100)
                    : 0;
                  return (
                    <div key={i} className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium truncate">{ls.latihan}</p>
                          <p className="text-xs text-muted-foreground">{ls.mata_pelajaran}</p>
                        </div>
                        <span className="text-sm font-semibold ml-4 shrink-0">
                          {ls.sudah_mengerjakan}
                          <span className="text-muted-foreground font-normal">/{ls.total_siswa}</span>
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${pct >= 80 ? 'bg-chart-5' : pct >= 50 ? 'bg-primary' : 'bg-destructive'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="text-xs text-right text-muted-foreground">{pct}% selesai</p>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

      </div>
    </div>
  );
}