import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/UI/card';
import { Button } from '@/components/UI/button';
import { Input } from '@/components/UI/input';
import { useAuth } from '@/Contexts/authcontexts';
import { toast } from "sonner";
import axios from 'axios';
import { UserPlus, Pencil, Trash2, Loader2, X, Check } from 'lucide-react';

interface Mapel {
  id: number;
  nama: string;
  kode: string;
}

interface Teacher {
  id: number;
  nama: string;
  email: string;
  nim?: string;
  jurusan?: string;
  kategoriGuru?: string;
  mengajarMapel?: string;
  mataPelajarans?: Mapel[];
}

const JURUSAN_OPTIONS = [
  'Akuntansi',
  'Bisnis Digital',
  'Desain Komunikasi Visual',
];

export default function TeacherAccounts() {
  const { token } = useAuth();
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [mapelList, setMapelList] = useState<Mapel[]>([]); // daftar semua mapel dari DB
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [editSelectedMapel, setEditSelectedMapel] = useState<number[]>([]); // mapel yang dipilih saat edit

  const [formData, setFormData] = useState({
    nama: '',
    email: '',
    password: '',
    nim: '',
    kategoriGuru: '',
    jurusan: '',
    role: 'GURU'
  });
  const [selectedMapelIds, setSelectedMapelIds] = useState<number[]>([]); // mapel dipilih saat tambah

  // Ambil data guru dan daftar mapel
  const fetchTeachers = async () => {
    try {
      const res = await axios.get('http://localhost:3000/api/admin/teachers', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTeachers(res.data);
    } catch {
      toast.error("Gagal mengambil data guru");
    } finally {
      setLoading(false);
    }
  };

  const fetchMapelList = async () => {
    try {
      const res = await axios.get('http://localhost:3000/api/admin/mapel-list', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMapelList(res.data);
    } catch {
      toast.error("Gagal mengambil daftar mata pelajaran");
    }
  };

  useEffect(() => {
    if (token) {
      fetchTeachers();
      fetchMapelList();
    }
  }, [token]);

  // Toggle pilih/batal pilih mapel
  const toggleMapel = (id: number, selected: number[], setSelected: (v: number[]) => void) => {
    if (selected.includes(id)) {
      setSelected(selected.filter(m => m !== id));
    } else {
      setSelected([...selected, id]);
    }
  };

  const handleNimChange = (value: string) => {
    setFormData({ ...formData, nim: value, password: value });
  };

  const handleKategoriChange = (value: string) => {
    setFormData({ ...formData, kategoriGuru: value, jurusan: '' });
  };

  // Tambah Guru
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // 1. Daftarkan guru
      const res = await axios.post('http://localhost:3000/api/admin/register', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // 2. Simpan relasi mapel jika ada yang dipilih
      if (selectedMapelIds.length > 0) {
        await axios.put(`http://localhost:3000/api/admin/guru-mapel/${res.data.id}`,
          { mapelIds: selectedMapelIds },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }

      toast.success("Akun Guru berhasil dibuat!");
      setShowForm(false);
      setFormData({ nama: '', email: '', password: '', nim: '', kategoriGuru: '', jurusan: '', role: 'GURU' });
      setSelectedMapelIds([]);
      fetchTeachers();
    } catch {
      toast.error("Gagal mendaftarkan guru");
    }
  };

  // Buka modal edit — isi mapel yang sudah dipilih sebelumnya
  const openEdit = (teacher: Teacher) => {
    setEditingTeacher(teacher);
    setEditSelectedMapel(teacher.mataPelajarans?.map(m => m.id) || []);
  };

  // Update Guru
  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTeacher) return;
    try {
      // 1. Update data dasar guru
      await axios.put(`http://localhost:3000/api/admin/update-user/${editingTeacher.id}`, editingTeacher, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // 2. Update relasi mapel
      await axios.put(`http://localhost:3000/api/admin/guru-mapel/${editingTeacher.id}`,
        { mapelIds: editSelectedMapel },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success("Data guru berhasil diperbarui");
      setEditingTeacher(null);
      fetchTeachers();
    } catch {
      toast.error("Gagal memperbarui data guru");
    }
  };

  const handleDelete = async (id: number, nama: string) => {
    if (window.confirm(`Hapus akun guru "${nama}"? Tindakan ini permanen.`)) {
      try {
        await axios.delete(`http://localhost:3000/api/admin/delete-user/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success("Guru berhasil dihapus");
        fetchTeachers();
      } catch {
        toast.error("Gagal menghapus guru.");
      }
    }
  };

  // Komponen multi-select mapel
  const MapelCheckboxList = ({
    selected,
    setSelected
  }: {
    selected: number[];
    setSelected: (v: number[]) => void;
  }) => (
    <div className="space-y-1">
      <label className="text-sm font-medium">Mata Pelajaran yang Diajarkan</label>
      <p className="text-xs text-muted-foreground mb-2">Pilih satu atau lebih mata pelajaran</p>
      {mapelList.length === 0 ? (
        <p className="text-xs text-muted-foreground italic">Belum ada mata pelajaran. Tambahkan dulu di menu Mata Pelajaran.</p>
      ) : (
        <div className="border rounded-md max-h-40 overflow-y-auto divide-y">
          {mapelList.map((mapel) => {
            const isSelected = selected.includes(mapel.id);
            return (
              <div
                key={mapel.id}
                onClick={() => toggleMapel(mapel.id, selected, setSelected)}
                className={`flex items-center justify-between px-3 py-2 cursor-pointer hover:bg-muted/30 transition-colors ${isSelected ? 'bg-blue-50' : ''}`}
              >
                <div>
                  <span className="text-sm font-medium">{mapel.nama}</span>
                  <span className="ml-2 text-xs text-muted-foreground font-mono">{mapel.kode}</span>
                </div>
                {isSelected && <Check className="h-4 w-4 text-blue-600" />}
              </div>
            );
          })}
        </div>
      )}
      {selected.length > 0 && (
        <p className="text-xs text-blue-600 mt-1">{selected.length} mata pelajaran dipilih</p>
      )}
    </div>
  );

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <Loader2 className="animate-spin h-8 w-8 text-blue-600" />
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Manajemen Akun Guru</h1>
          <p className="text-sm text-muted-foreground">Kelola hak akses pengajar SMK Dharma Widya</p>
        </div>
        <Button onClick={() => setShowForm(true)} className="bg-blue-600 hover:bg-blue-700">
          <UserPlus className="mr-2 h-4 w-4" />
          Tambah Guru
        </Button>
      </div>

      {/* MODAL TAMBAH GURU */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
          <Card className="w-full max-w-lg animate-in zoom-in-95 shadow-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader className="flex flex-row items-center justify-between border-b mb-2 sticky top-0 bg-white z-10">
              <CardTitle>Daftarkan Guru Baru</CardTitle>
              <Button variant="ghost" size="icon" onClick={() => setShowForm(false)}>
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">

                <div className="space-y-1">
                  <label className="text-sm font-medium">Nama Lengkap</label>
                  <Input
                    placeholder="Contoh: Budi Santoso"
                    value={formData.nama}
                    onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-medium">Email</label>
                  <Input
                    type="email"
                    placeholder="email@sekolah.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-medium">Nomor Induk Guru</label>
                  <Input
                    placeholder="Nomor Induk Guru"
                    value={formData.nim}
                    onChange={(e) => handleNimChange(e.target.value)}
                    required
                  />
                  <p className="text-xs text-muted-foreground">🔒 Password otomatis sama dengan Nomor Induk Guru</p>
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-medium">Kategori Guru</label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={formData.kategoriGuru}
                    onChange={(e) => handleKategoriChange(e.target.value)}
                    required
                  >
                    <option value="">-- Pilih Kategori Guru --</option>
                    <option value="GURU_BIDANG">Guru Bidang</option>
                    <option value="KEJURUAN">Guru Kejuruan</option>
                  </select>
                </div>

                {formData.kategoriGuru === 'KEJURUAN' && (
                  <div className="space-y-1">
                    <label className="text-sm font-medium">Pilih Jurusan</label>
                    <select
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={formData.jurusan}
                      onChange={(e) => setFormData({ ...formData, jurusan: e.target.value })}
                      required
                    >
                      <option value="">-- Pilih Jurusan --</option>
                      {JURUSAN_OPTIONS.map((j) => (
                        <option key={j} value={j}>{j}</option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Multi-select Mapel dari database */}
                {formData.kategoriGuru !== '' && (
                  <MapelCheckboxList
                    selected={selectedMapelIds}
                    setSelected={setSelectedMapelIds}
                  />
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Batal</Button>
                  <Button type="submit" className="bg-blue-600 hover:bg-blue-700">Daftarkan</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* MODAL EDIT GURU */}
      {editingTeacher && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
          <Card className="w-full max-w-lg animate-in zoom-in-95 shadow-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader className="flex flex-row items-center justify-between border-b mb-2 sticky top-0 bg-white z-10">
              <CardTitle>Edit Data Guru</CardTitle>
              <Button variant="ghost" size="icon" onClick={() => setEditingTeacher(null)}>
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUpdate} className="space-y-4">

                <div className="space-y-1">
                  <label className="text-sm font-medium">Nama Lengkap</label>
                  <Input
                    value={editingTeacher.nama}
                    onChange={(e) => setEditingTeacher({ ...editingTeacher, nama: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-medium">Email</label>
                  <Input
                    type="email"
                    value={editingTeacher.email}
                    onChange={(e) => setEditingTeacher({ ...editingTeacher, email: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-medium">Nomor Induk Guru</label>
                  <Input
                    value={editingTeacher.nim || ''}
                    onChange={(e) => setEditingTeacher({ ...editingTeacher, nim: e.target.value })}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-medium">Kategori Guru</label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={editingTeacher.kategoriGuru || ''}
                    onChange={(e) => setEditingTeacher({ ...editingTeacher, kategoriGuru: e.target.value, jurusan: '' })}
                  >
                    <option value="">-- Pilih Kategori Guru --</option>
                    <option value="GURU_BIDANG">Guru Bidang</option>
                    <option value="KEJURUAN">Guru Kejuruan</option>
                  </select>
                </div>

                {editingTeacher.kategoriGuru === 'KEJURUAN' && (
                  <div className="space-y-1">
                    <label className="text-sm font-medium">Pilih Jurusan</label>
                    <select
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={editingTeacher.jurusan || ''}
                      onChange={(e) => setEditingTeacher({ ...editingTeacher, jurusan: e.target.value })}
                    >
                      <option value="">-- Pilih Jurusan --</option>
                      {JURUSAN_OPTIONS.map((j) => (
                        <option key={j} value={j}>{j}</option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Multi-select Mapel dari database */}
                <MapelCheckboxList
                  selected={editSelectedMapel}
                  setSelected={setEditSelectedMapel}
                />

                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="outline" onClick={() => setEditingTeacher(null)}>Batal</Button>
                  <Button type="submit" className="bg-blue-600 hover:bg-blue-700">Simpan Perubahan</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* TABEL DAFTAR GURU */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/50 text-muted-foreground font-medium border-b">
                <tr>
                  <th className="p-4">Nama Guru</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">No. Induk</th>
                  <th className="p-4">Kategori</th>
                  <th className="p-4">Jurusan</th>
                  <th className="p-4">Mengajar Mapel</th>
                  <th className="p-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {teachers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-muted-foreground">
                      Belum ada data guru
                    </td>
                  </tr>
                ) : (
                  teachers.map((t) => (
                    <tr key={t.id} className="hover:bg-muted/20 transition-colors">
                      <td className="p-4 font-medium">{t.nama}</td>
                      <td className="p-4 text-muted-foreground">{t.email}</td>
                      <td className="p-4 text-xs font-mono">{t.nim || '-'}</td>
                      <td className="p-4">
                        {t.kategoriGuru === 'GURU_BIDANG' && (
                          <span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-700 font-medium">Guru Bidang</span>
                        )}
                        {t.kategoriGuru === 'KEJURUAN' && (
                          <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-700 font-medium">Guru Kejuruan</span>
                        )}
                        {!t.kategoriGuru && '-'}
                      </td>
                      <td className="p-4 italic">{t.jurusan || '-'}</td>
                      <td className="p-4">
                        {t.mataPelajarans && t.mataPelajarans.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {t.mataPelajarans.map((m) => (
                              <span key={m.id} className="px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-700 font-medium">
                                {m.nama}
                              </span>
                            ))}
                          </div>
                        ) : '-'}
                      </td>
                      <td className="p-4">
                        <div className="flex justify-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 w-8 p-0 border-blue-200 hover:bg-blue-50"
                            onClick={() => openEdit(t)}
                          >
                            <Pencil className="h-3.5 w-3.5 text-blue-600" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 w-8 p-0 border-destructive hover:bg-destructive/10"
                            onClick={() => handleDelete(t.id, t.nama)}
                          >
                            <Trash2 className="h-3.5 w-3.5 text-destructive" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}