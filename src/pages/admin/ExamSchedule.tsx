import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from '@/components/UI/card';
import { Button } from '@/components/UI/button';
import { Input } from '@/components/UI/input';
import { Label } from '@/components/UI/label';
import { Badge } from '@/components/UI/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/UI/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/UI/table';
import { Plus, Pencil, Trash2, Clock, Calendar, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import axios from 'axios';

// ============================================================
// INTERFACES
// ============================================================

interface Mapel {
  id: number;
  nama: string;
  kode: string;
}

interface UjianDisetujui {
  id: number;
  judul: string;
  jenisUjian: 'STS' | 'SAS';
  author: { jurusan: string; nama: string };
}

interface JadwalUjian {
  id: number;
  kelas: string;
  tanggal: string;
  waktuMulai: string;
  waktuSelesai: string;
  ujian: {
    id: number;
    judul: string;
    jenisUjian: 'STS' | 'SAS';
    author: { jurusan: string };
  };
  mapel: { id: number; nama: string; kode: string };
}

// ============================================================
// HELPER - Hitung status otomatis berdasarkan waktu sekarang
// ============================================================

const getStatus = (tanggal: string, waktuMulai: string, waktuSelesai: string) => {
  const now = new Date();
  const start = new Date(`${tanggal.split('T')[0]}T${waktuMulai}:00`);
  const end = new Date(`${tanggal.split('T')[0]}T${waktuSelesai}:00`);

  if (now < start) return 'upcoming';
  if (now >= start && now <= end) return 'ongoing';
  return 'completed';
};

const StatusBadge = ({ tanggal, waktuMulai, waktuSelesai }: { tanggal: string; waktuMulai: string; waktuSelesai: string }) => {
  const status = getStatus(tanggal, waktuMulai, waktuSelesai);

  if (status === 'upcoming') return (
    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Akan Datang</Badge>
  );
  if (status === 'ongoing') return (
    <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200 animate-pulse">Berlangsung</Badge>
  );
  return (
    <Badge variant="outline" className="bg-gray-100 text-gray-600 border-gray-200">Selesai</Badge>
  );
};

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function JadwalUjian() {
  const { toast } = useToast();
  const [jadwals, setJadwals] = useState<JadwalUjian[]>([]);
  const [ujianList, setUjianList] = useState<UjianDisetujui[]>([]);
  const [mapelList, setMapelList] = useState<Mapel[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<JadwalUjian | null>(null);
  const [expandedJenis, setExpandedJenis] = useState<string[]>(['STS', 'SAS']);
  const [expandedJurusan, setExpandedJurusan] = useState<string[]>([]);

  // Form state
  const [selectedUjianId, setSelectedUjianId] = useState('');
  const [formData, setFormData] = useState({
    kelas: '',
    tanggal: '',
    waktuMulai: '',
    waktuSelesai: ''
  });

  const getAuthHeader = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  });

  // Fetch semua data
  const fetchJadwals = useCallback(async () => {
    try {
      const res = await axios.get('http://localhost:3000/api/admin/jadwal-ujian', getAuthHeader());
      setJadwals(res.data);
    } catch {
      toast({ variant: "destructive", title: "Gagal memuat jadwal" });
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchDropdowns = useCallback(async () => {
    try {
      const [ujianRes, mapelRes] = await Promise.all([
        axios.get('http://localhost:3000/api/admin/ujian-disetujui', getAuthHeader()),
        axios.get('http://localhost:3000/api/admin/mapel-list', getAuthHeader())
      ]);
      setUjianList(ujianRes.data);
      setMapelList(mapelRes.data);
    } catch {
      toast({ variant: "destructive", title: "Gagal memuat data dropdown" });
    }
  }, []);

  useEffect(() => {
    fetchJadwals();
    fetchDropdowns();
  }, []);

  // Auto-refresh status setiap 1 menit
  useEffect(() => {
    const interval = setInterval(() => {
      setJadwals(prev => [...prev]); // trigger re-render untuk update status
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  // ============================================================
  // GROUPING - Kelompokkan jadwal per JenisUjian > Jurusan
  // ============================================================

  const grouped = jadwals.reduce((acc, j) => {
    const jenis = j.ujian.jenisUjian; // 'STS' | 'SAS'
    const jurusan = j.ujian.author.jurusan || 'Umum';

    if (!acc[jenis]) acc[jenis] = {};
    if (!acc[jenis][jurusan]) acc[jenis][jurusan] = [];
    acc[jenis][jurusan].push(j);
    return acc;
  }, {} as Record<string, Record<string, JadwalUjian[]>>);

  const jenisLabel: Record<string, string> = {
    STS: 'STS (Sumatif Tengah Semester)',
    SAS: 'SAS (Sumatif Akhir Semester)'
  };

  const toggleJenis = (jenis: string) => {
    setExpandedJenis(prev =>
      prev.includes(jenis) ? prev.filter(j => j !== jenis) : [...prev, jenis]
    );
  };

  const toggleJurusan = (key: string) => {
    setExpandedJurusan(prev =>
      prev.includes(key) ? prev.filter(j => j !== key) : [...prev, key]
    );
  };

  // ============================================================
  // CRUD
  // ============================================================

  const openTambah = () => {
    setEditing(null);
    setSelectedUjianId('');
    setFormData({ kelas: '', tanggal: '', waktuMulai: '', waktuSelesai: '' });
    setDialogOpen(true);
  };

  const openEdit = (jadwal: JadwalUjian) => {
    setEditing(jadwal);
    setSelectedUjianId(jadwal.ujian.id.toString());
    setFormData({
      kelas: jadwal.kelas,
      tanggal: jadwal.tanggal.split('T')[0],
      waktuMulai: jadwal.waktuMulai,
      waktuSelesai: jadwal.waktuSelesai
    });
    setDialogOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Cari mapelId dari ujian yang dipilih
      const ujianDipilih = ujianList.find(u => u.id === parseInt(selectedUjianId));
      if (!ujianDipilih) return;

      // Cari mapel berdasarkan nama jurusan guru (atau pilih dari dropdown)
      const payload = {
        ujianId: parseInt(selectedUjianId),
        mapelId: selectedMapelId,
        kelas: formData.kelas,
        tanggal: formData.tanggal,
        waktuMulai: formData.waktuMulai,
        waktuSelesai: formData.waktuSelesai
      };

      if (editing) {
        await axios.put(`http://localhost:3000/api/admin/jadwal-ujian/${editing.id}`, payload, getAuthHeader());
        toast({ title: "Jadwal berhasil diperbarui" });
      } else {
        await axios.post('http://localhost:3000/api/admin/jadwal-ujian', payload, getAuthHeader());
        toast({ title: "Jadwal berhasil ditambahkan" });
      }

      setDialogOpen(false);
      fetchJadwals();
    } catch {
      toast({ variant: "destructive", title: "Gagal menyimpan jadwal" });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Hapus jadwal ini?')) return;
    try {
      await axios.delete(`http://localhost:3000/api/admin/jadwal-ujian/${id}`, getAuthHeader());
      toast({ title: "Jadwal berhasil dihapus" });
      fetchJadwals();
    } catch {
      toast({ variant: "destructive", title: "Gagal menghapus jadwal" });
    }
  };

  // State untuk pilih mapel di form
  const [selectedMapelId, setSelectedMapelId] = useState<number>(0);

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <Loader2 className="animate-spin h-8 w-8 text-blue-600" />
    </div>
  );

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Jadwal Ujian</h1>
          <p className="text-muted-foreground text-sm mt-1">Atur jadwal dan durasi ujian semesteran</p>
        </div>
        <Button onClick={openTambah} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="h-4 w-4 mr-2" /> Tambah Jadwal
        </Button>
      </div>

      {/* GROUPED JADWAL */}
      <div className="space-y-4">
        {Object.keys(grouped).length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center text-muted-foreground">
              Belum ada jadwal ujian. Klik "Tambah Jadwal" untuk memulai.
            </CardContent>
          </Card>
        ) : (
          Object.entries(grouped).map(([jenis, jurusanMap]) => {
            const isJenisExpanded = expandedJenis.includes(jenis);
            const totalJadwal = Object.values(jurusanMap).flat().length;

            return (
              <Card key={jenis} className="overflow-hidden">
                {/* Header Jenis Ujian (STS/SAS) */}
                <div
                  className="flex items-center justify-between px-6 py-4 bg-muted/30 cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => toggleJenis(jenis)}
                >
                  <div className="flex items-center gap-2">
                    {isJenisExpanded
                      ? <ChevronDown className="h-4 w-4 text-muted-foreground" />
                      : <ChevronUp className="h-4 w-4 text-muted-foreground" />
                    }
                    <span className="font-semibold text-base">{jenisLabel[jenis] || jenis}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">{totalJadwal} jadwal</span>
                </div>

                {/* Konten Jenis Ujian */}
                {isJenisExpanded && (
                  <CardContent className="p-0">
                    {Object.entries(jurusanMap).map(([jurusan, jadwalList]) => {
                      const jurusanKey = `${jenis}-${jurusan}`;
                      const isJurusanExpanded = !expandedJurusan.includes(jurusanKey);

                      return (
                        <div key={jurusan} className="border-t">
                          {/* Header Jurusan */}
                          <div
                            className="flex items-center justify-between px-6 py-3 cursor-pointer hover:bg-muted/20 transition-colors"
                            onClick={() => toggleJurusan(jurusanKey)}
                          >
                            <div className="flex items-center gap-2">
                              {isJurusanExpanded
                                ? <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                                : <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" />
                              }
                              <span className="text-sm font-semibold text-blue-700 flex items-center gap-1">
                                🎓 {jurusan}
                              </span>
                              <span className="text-xs text-muted-foreground">({jadwalList.length} jadwal)</span>
                            </div>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs"
                              onClick={(e) => { e.stopPropagation(); openTambah(); }}
                            >
                              <Plus className="h-3 w-3 mr-1" /> Tambah Jadwal
                            </Button>
                          </div>

                          {/* Tabel Jadwal per Jurusan */}
                          {isJurusanExpanded && (
                            <div className="px-4 pb-4">
                              <Table>
                                <TableHeader>
                                  <TableRow className="bg-muted/20">
                                    <TableHead className="text-xs">Ujian</TableHead>
                                    <TableHead className="text-xs">Mapel</TableHead>
                                    <TableHead className="text-xs">Kelas</TableHead>
                                    <TableHead className="text-xs">Tanggal</TableHead>
                                    <TableHead className="text-xs">Waktu</TableHead>
                                    <TableHead className="text-xs">Status</TableHead>
                                    <TableHead className="text-xs text-right">Aksi</TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {jadwalList.map(j => (
                                    <TableRow key={j.id} className="hover:bg-muted/10">
                                      <TableCell className="font-medium text-sm">{j.ujian.judul}</TableCell>
                                      <TableCell className="text-sm">{j.mapel.nama}</TableCell>
                                      <TableCell className="text-sm">{j.kelas}</TableCell>
                                      <TableCell className="text-sm text-muted-foreground">
                                        <span className="flex items-center gap-1">
                                          <Calendar className="h-3.5 w-3.5" />
                                          {j.tanggal.split('T')[0]}
                                        </span>
                                      </TableCell>
                                      <TableCell className="text-sm text-muted-foreground">
                                        <span className="flex items-center gap-1">
                                          <Clock className="h-3.5 w-3.5" />
                                          {j.waktuMulai} - {j.waktuSelesai}
                                        </span>
                                      </TableCell>
                                      <TableCell>
                                        <StatusBadge
                                          tanggal={j.tanggal}
                                          waktuMulai={j.waktuMulai}
                                          waktuSelesai={j.waktuSelesai}
                                        />
                                      </TableCell>
                                      <TableCell className="text-right">
                                        <Button
                                          variant="ghost"
                                          size="icon"
                                          className="h-8 w-8 hover:text-blue-600"
                                          onClick={() => openEdit(j)}
                                        >
                                          <Pencil className="h-3.5 w-3.5" />
                                        </Button>
                                        <Button
                                          variant="ghost"
                                          size="icon"
                                          className="h-8 w-8 text-destructive hover:bg-red-50"
                                          onClick={() => handleDelete(j.id)}
                                        >
                                          <Trash2 className="h-3.5 w-3.5" />
                                        </Button>
                                      </TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </CardContent>
                )}
              </Card>
            );
          })
        )}
      </div>

      {/* MODAL TAMBAH / EDIT JADWAL */}
      <Dialog open={dialogOpen} onOpenChange={(v) => { setDialogOpen(v); if (!v) setEditing(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Jadwal' : 'Tambah Jadwal Baru'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4 pt-2">

            {/* Pilih Ujian */}
            <div className="space-y-2">
              <Label>Pilih Ujian</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={selectedUjianId}
                onChange={(e) => setSelectedUjianId(e.target.value)}
                required
              >
                <option value="">-- Pilih Ujian yang Disetujui --</option>
                {ujianList.map(u => (
                  <option key={u.id} value={u.id}>
                    [{u.jenisUjian}] {u.judul} - {u.author.nama}
                  </option>
                ))}
              </select>
              {ujianList.length === 0 && (
                <p className="text-xs text-orange-600">⚠️ Belum ada ujian yang disetujui superadmin</p>
              )}
            </div>

            {/* Pilih Mapel */}
            <div className="space-y-2">
              <Label>Mata Pelajaran</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={selectedMapelId}
                onChange={(e) => setSelectedMapelId(parseInt(e.target.value))}
                required
              >
                <option value={0}>-- Pilih Mata Pelajaran --</option>
                {mapelList.map(m => (
                  <option key={m.id} value={m.id}>{m.nama} ({m.kode})</option>
                ))}
              </select>
            </div>

            {/* Kelas */}
            <div className="space-y-2">
              <Label>Kelas</Label>
              <Input
                placeholder="Contoh: Kelas 10 AKL"
                value={formData.kelas}
                onChange={(e) => setFormData({ ...formData, kelas: e.target.value })}
                required
              />
            </div>

            {/* Tanggal */}
            <div className="space-y-2">
              <Label className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" /> Tanggal Ujian
              </Label>
              <Input
                type="date"
                value={formData.tanggal}
                onChange={(e) => setFormData({ ...formData, tanggal: e.target.value })}
                required
              />
            </div>

            {/* Waktu */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> Jam Mulai
                </Label>
                <Input
                  type="time"
                  value={formData.waktuMulai}
                  onChange={(e) => setFormData({ ...formData, waktuMulai: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> Jam Selesai
                </Label>
                <Input
                  type="time"
                  value={formData.waktuSelesai}
                  onChange={(e) => setFormData({ ...formData, waktuSelesai: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                {editing ? 'Simpan Perubahan' : 'Tambah Jadwal'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}