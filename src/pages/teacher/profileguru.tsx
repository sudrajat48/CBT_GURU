import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/UI/card';
import { Button } from '@/components/UI/button';
import { Input } from '@/components/UI/input';
import { Label } from '@/components/UI/label';
import { Badge } from '@/components/UI/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/UI/select';
import { useAuth } from '@/Contexts/authcontexts';
import { User, Pencil, Save, X, Lock, Mail, Hash, BookOpen, GraduationCap, MapPin, Calendar, Users } from 'lucide-react';
import axios from 'axios';

interface ProfileData {
  nama: string;
  namaPanggilan: string;
  tempatLahir: string;
  tanggalLahir: string;
  jenisKelamin: string;
  email: string;
  nim: string;
  jurusan: string;
  mengajarMapel: string;
  role: string;
}

export default function TeacherProfile() {
  const { user, token } = useAuth();
  const [profile, setProfile] = useState<ProfileData>({
    nama: '', namaPanggilan: '', tempatLahir: '',
    tanggalLahir: '', jenisKelamin: '', email: '',
    nim: '', jurusan: '', mengajarMapel: '', role: '',
  });
  const [editForm, setEditForm] = useState<ProfileData>({ ...profile });
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/auth/profile/me', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = res.data;
        const mapped: ProfileData = {
          nama: data.nama || '',
          namaPanggilan: data.namaPanggilan || '',
          tempatLahir: data.tempatLahir || '',
          tanggalLahir: data.tanggalLahir ? data.tanggalLahir.split('T')[0] : '',
          jenisKelamin: data.jenisKelamin || '',
          email: data.email || '',
          nim: data.nim || '',
          jurusan: data.jurusan || '',
          mengajarMapel: data.mengajarMapel || '',
          role: data.role || '',
        };
        setProfile(mapped);
        setEditForm(mapped);
      } catch {
        // fallback ke data dari context
        setProfile(prev => ({ ...prev, nama: user?.nama || '', email: user?.email || '', role: user?.role || '' }));
      } finally {
        setLoading(false);
      }
    };
    if (token) fetchProfile();
  }, [token, user]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await axios.put('http://localhost:5000/api/auth/profile', {
        nama: editForm.nama,
        namaPanggilan: editForm.namaPanggilan,
        tempatLahir: editForm.tempatLahir,
        tanggalLahir: editForm.tanggalLahir || null,
        jenisKelamin: editForm.jenisKelamin,
      }, { headers: { Authorization: `Bearer ${token}` } });

      setProfile({ ...editForm });
      setIsEditing(false);
      showToast('Profil berhasil diperbarui!', 'success');
    } catch {
      showToast('Gagal menyimpan profil.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setEditForm({ ...profile });
    setIsEditing(false);
  };

  const mapels = profile.mengajarMapel
    ? profile.mengajarMapel.split(',').map(m => m.trim()).filter(Boolean)
    : [];

  const inisial = profile.nama
    ? profile.nama.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
    : 'U';

  const formatTanggal = (dateStr: string) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-60">
        <div className="h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-5 py-3 rounded-xl shadow-lg text-white text-sm font-medium transition-all ${toast.type === 'success' ? 'bg-emerald-600' : 'bg-red-600'}`}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Profil Saya</h1>
          <p className="text-muted-foreground text-sm mt-1">Kelola informasi profil Anda</p>
        </div>
        {!isEditing && (
          <Button onClick={() => setIsEditing(true)} className="gap-2 bg-blue-600 hover:bg-blue-700">
            <Pencil className="h-4 w-4" /> Edit Profil
          </Button>
        )}
      </div>

      {/* Profile Card */}
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-8">

          {/* Avatar + Info Utama */}
          <div className="flex items-center gap-6 pb-8 border-b border-slate-100">
            <div className="h-20 w-20 rounded-2xl bg-blue-600 flex items-center justify-center shrink-0 shadow-lg shadow-blue-200">
              <span className="text-2xl font-bold text-white">{inisial}</span>
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-slate-800">{profile.nama || '-'}</h2>
              {profile.namaPanggilan && (
                <p className="text-slate-500 text-sm mt-0.5">"{profile.namaPanggilan}"</p>
              )}
              <div className="flex flex-wrap gap-2 mt-3">
                <Badge className="bg-blue-100 text-blue-700 border-none">
                  <GraduationCap className="h-3 w-3 mr-1" />
                  {profile.role === 'GURU' ? 'Guru' : profile.role}
                </Badge>
                {profile.jurusan && (
                  <Badge variant="outline" className="text-slate-600">
                    {profile.jurusan}
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {/* Info Detail Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 py-8 border-b border-slate-100">
            <InfoItem icon={<Mail className="h-4 w-4" />} label="Email" value={profile.email} />
            <InfoItem icon={<Hash className="h-4 w-4" />} label="NIM / NIP" value={profile.nim} />
            <InfoItem icon={<Users className="h-4 w-4" />} label="Jenis Kelamin" value={profile.jenisKelamin} />
            <InfoItem icon={<MapPin className="h-4 w-4" />} label="Tempat Lahir" value={profile.tempatLahir} />
            <InfoItem icon={<Calendar className="h-4 w-4" />} label="Tanggal Lahir" value={formatTanggal(profile.tanggalLahir)} />
            <InfoItem icon={<BookOpen className="h-4 w-4" />} label="Jurusan" value={profile.jurusan} />
          </div>

          {/* Mata Pelajaran */}
          <div className="pt-6">
            <div className="flex items-center gap-2 mb-3">
              <Label className="text-slate-700 font-semibold">Mata Pelajaran</Label>
              <Badge variant="outline" className="text-xs gap-1 text-slate-500">
                <Lock className="h-3 w-3" /> Hanya Super Admin
              </Badge>
            </div>
            {mapels.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {mapels.map(m => (
                  <Badge key={m} className="bg-slate-100 text-slate-700 border-none text-sm py-1 px-3 hover:bg-slate-200">
                    {m}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-400">Belum ada mata pelajaran</p>
            )}
            <p className="text-xs text-muted-foreground mt-2">Hubungi Super Admin untuk mengubah mata pelajaran Anda.</p>
          </div>
        </CardContent>
      </Card>

      {/* Modal Edit Profil */}
      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(15,23,42,0.65)', backdropFilter: 'blur(6px)' }}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">

            {/* Header Modal */}
            <div className="flex items-center justify-between px-6 py-4 border-b bg-slate-50">
              <div>
                <h2 className="text-lg font-bold text-slate-800">Edit Profil</h2>
                <p className="text-xs text-slate-500 mt-0.5">Perubahan akan disimpan ke database</p>
              </div>
              <button onClick={handleCancel}
                className="h-9 w-9 rounded-xl flex items-center justify-center hover:bg-slate-200 transition-colors">
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>

            {/* Body Modal */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="font-semibold text-slate-700">Nama Lengkap</Label>
                  <Input
                    value={editForm.nama}
                    onChange={e => setEditForm({ ...editForm, nama: e.target.value })}
                    placeholder="Nama lengkap Anda"
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="font-semibold text-slate-700">Nama Panggilan</Label>
                  <Input
                    value={editForm.namaPanggilan}
                    onChange={e => setEditForm({ ...editForm, namaPanggilan: e.target.value })}
                    placeholder="cth. Pak Budi"
                    className="h-11"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="font-semibold text-slate-700">Tempat Lahir</Label>
                  <Input
                    value={editForm.tempatLahir}
                    onChange={e => setEditForm({ ...editForm, tempatLahir: e.target.value })}
                    placeholder="cth. Jakarta"
                    className="h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="font-semibold text-slate-700">Tanggal Lahir</Label>
                  <Input
                    type="date"
                    value={editForm.tanggalLahir}
                    onChange={e => setEditForm({ ...editForm, tanggalLahir: e.target.value })}
                    className="h-11"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="font-semibold text-slate-700">Jenis Kelamin</Label>
                <Select value={editForm.jenisKelamin} onValueChange={v => setEditForm({ ...editForm, jenisKelamin: v })}>
                  <SelectTrigger className="h-11"><SelectValue placeholder="Pilih jenis kelamin" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Laki-laki">Laki-laki</SelectItem>
                    <SelectItem value="Perempuan">Perempuan</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Info yang tidak bisa diedit */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Informasi yang tidak dapat diubah</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-slate-400">Email</p>
                    <p className="text-sm font-medium text-slate-600">{profile.email || '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">NIM / NIP</p>
                    <p className="text-sm font-medium text-slate-600">{profile.nim || '-'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Modal */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t bg-slate-50">
              <Button variant="outline" onClick={handleCancel} className="rounded-xl px-6">
                Batal
              </Button>
              <Button onClick={handleSave} disabled={saving} className="rounded-xl px-8 bg-blue-600 hover:bg-blue-700 gap-2">
                {saving
                  ? <><div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Menyimpan...</>
                  : <><Save className="h-4 w-4" /> Simpan Profil</>
                }
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Komponen kecil untuk info item
function InfoItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="h-8 w-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 text-slate-500 mt-0.5">
        {icon}
      </div>
      <div>
        <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">{label}</p>
        <p className="text-sm font-semibold text-slate-700 mt-0.5">{value || '-'}</p>
      </div>
    </div>
  );
}