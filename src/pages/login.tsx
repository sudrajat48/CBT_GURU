import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/Contexts/authcontexts';
import { Button } from '@/components/UI/button';
import { Input } from '@/components/UI/input';
import { Label } from '@/components/UI/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/UI/card';
import { GraduationCap, BookOpen, Shield, Eye, EyeOff } from 'lucide-react';
import loginBg from '@/assets/Login/LoginBG.jpg';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // 1. Memanggil fungsi login dari AuthContext (yang terhubung ke backend Node.js)
      const success = await login(email, password);

      if (success) {
        // 2. Mengambil data user yang disimpan di localStorage setelah login sukses
        // Key disesuaikan dengan yang kita set di backend/authcontext
        const userStr = localStorage.getItem('user') || localStorage.getItem('cbt_user');
        const user = JSON.parse(userStr || '{}');

        // 3. Logika Pengalihan (Redirect) berdasarkan Role dari Backend
        // Role menggunakan huruf kapital sesuai Enum di Prisma
        if (user.role === 'SUPERADMIN') {
          navigate('/admin/dashboard');
        } else if (user.role === 'GURU') {
          navigate('/guru/dashboard');
        } else if (user.role === 'SISWA') {
          navigate('/siswa/dashboard');
        } else {
          navigate('/'); // Fallback jika role tidak dikenal
        }
      } else {
        setError('Email atau password salah. Pastikan akun sudah didaftarkan Superadmin.');
      }
    } catch (err) {
      setError('Terjadi kesalahan koneksi ke server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Kolom Kiri: Branding (Hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden gradient-primary items-center justify-center p-12 bg-blue-600">
        <div className="relative z-10 max-w-lg text-white">
          <div className="flex items-center gap-3 mb-8">
            <div className="h-14 w-14 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">
              <GraduationCap className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold">CBT SMK DW</h1>
              <p className="text-sm opacity-80">SMK Dharma Widya Platform</p>
            </div>
          </div>
          <p className="text-lg opacity-90 mb-10 leading-relaxed">
            Platform ujian berbasis komputer untuk pengelolaan soal kejuruan, latihan, dan monitoring siswa secara real-time.
          </p>
          <div className="space-y-4">
            <div className="flex items-center gap-4 bg-white/10 backdrop-blur rounded-xl p-4 border border-white/20">
              <BookOpen className="h-6 w-6 shrink-0" />
              <div>
                <p className="font-semibold text-sm">Manajemen Soal & Bobot</p>
                <p className="text-xs opacity-75">Import soal via Excel dengan sistem bobot nilai otomatis</p>
              </div>
            </div>
            <div className="flex items-center gap-4 bg-white/10 backdrop-blur rounded-xl p-4 border border-white/20">
              <Shield className="h-6 w-6 shrink-0" />
              <div>
                <p className="font-semibold text-sm">Sistem Keamanan Ujian</p>
                <p className="text-xs opacity-75">Pembatasan waktu minimal pengerjaan dan monitoring guru</p>
              </div>
            </div>
          </div>
        </div>
        <div className="absolute inset-0 opacity-10">
          <img src={loginBg} alt="" className="w-full h-full object-cover" />
        </div>
      </div>

      {/* Kolom Kanan: Form Login */}
      <div className="flex-1 flex items-center justify-center p-6 bg-background">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center justify-center gap-2 mb-8">
            <div className="h-10 w-10 rounded-xl bg-blue-600 flex items-center justify-center">
              <GraduationCap className="h-6 w-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-blue-600">CBT SMK DW</span>
          </div>

          <Card className="border-0 shadow-none lg:shadow-xl lg:border">
            <CardHeader className="text-center pb-2">
              <CardTitle className="text-2xl font-bold">Masuk ke Portal</CardTitle>
              <CardDescription>Masukkan kredensial Anda untuk melanjutkan</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg font-medium border border-red-100">
                    {error}
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="email">Email / Akun</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="nama@dw.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password (NIM)</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPw ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      onClick={() => setShowPw(!showPw)}
                    >
                      {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <Button type="submit" className="w-full font-semibold bg-blue-600 hover:bg-blue-700 text-white" disabled={loading}>
                  {loading ? 'Memverifikasi...' : 'Masuk'}
                </Button>
              </form>

              <div className="mt-6 p-4 bg-gray-50 rounded-xl border border-gray-100">
                <p className="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wider">Info Login:</p>
                <div className="space-y-1 text-xs text-gray-500">
                  <p>Gunakan <strong>Email</strong> yang didaftarkan Admin.</p>
                  <p>Password default adalah <strong>NIM/NIP</strong> Anda.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Login;