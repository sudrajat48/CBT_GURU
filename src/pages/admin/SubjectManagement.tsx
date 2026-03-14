import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader } from '@/components/UI/card';
import { Button } from '@/components/UI/button';
import { Input } from '@/components/UI/input';
import { Label } from '@/components/UI/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/UI/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/UI/table';
import { Plus, Pencil, Trash2, Search, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import axios from 'axios';

// Interface sesuai dengan SubjectController.js
interface Subject {
  id: string;
  name: string;
  code: string;
  teacherCount: number;
}

export default function SubjectManagement() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Subject | null>(null);
  const { toast } = useToast();

  // Helper untuk Header Auth
  const getAuthHeader = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
  });

  // 1. Ambil Data (READ)
  const fetchSubjects = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:3000/api/admin/subjects', getAuthHeader());
      setSubjects(response.data);
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toast({
        variant: "destructive",
        title: "Gagal memuat data",
        description: err.response?.data?.message || "Koneksi server terputus"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  // 2. Simpan atau Update (CREATE / UPDATE)
  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get('name') as string,
      code: formData.get('code') as string
    };

    try {
      if (editing) {
        // UPDATE
        await axios.put(`http://localhost:3000/api/admin/subjects/${editing.id}`, data, getAuthHeader());
        toast({ title: 'Berhasil', description: 'Mata pelajaran diperbarui' });
      } else {
        // CREATE
        await axios.post('http://localhost:3000/api/admin/subjects', data, getAuthHeader());
        toast({ title: 'Berhasil', description: 'Mata pelajaran ditambahkan' });
      }
      setDialogOpen(false);
      setEditing(null);
      fetchSubjects(); // Refresh tabel
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toast({
        variant: "destructive",
        title: "Gagal menyimpan",
        description: err.response?.data?.message || "Kode mapel mungkin sudah ada"
      });
    }
  };

  // 3. Hapus Data (DELETE)
  const handleDelete = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus mata pelajaran ini?')) return;

    try {
      await axios.delete(`http://localhost:3000/api/admin/subjects/${id}`, getAuthHeader());
      toast({ title: 'Terhapus', description: 'Mata pelajaran telah dihapus' });
      fetchSubjects(); // Refresh tabel
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toast({
        variant: "destructive",
        title: "Gagal menghapus",
        description: err.response?.data?.message || "Data masih digunakan di sistem"
      });
    }
  };

  const filtered = subjects.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) || 
    s.code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Mata Pelajaran</h1>
          <p className="text-muted-foreground text-sm mt-1">Kelola daftar mata pelajaran sistem CBT</p>
        </div>
        
        <Dialog open={dialogOpen} onOpenChange={(v) => { setDialogOpen(v); if (!v) setEditing(null); }}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="h-4 w-4 mr-2" /> Tambah Mapel
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editing ? 'Edit Mata Pelajaran' : 'Tambah Mapel Baru'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSave} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Nama Mata Pelajaran</Label>
                <Input name="name" defaultValue={editing?.name} required placeholder="Contoh: Matematika" />
              </div>
              <div className="space-y-2">
                <Label>Kode Mapel</Label>
                <Input name="code" defaultValue={editing?.code} required placeholder="Contoh: MTK" />
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                  {editing ? 'Simpan Perubahan' : 'Tambah Mapel'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-none shadow-sm bg-white/50 backdrop-blur-sm">
        <CardHeader className="pb-3">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Cari nama atau kode..." 
              className="pl-10 bg-white" 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
            />
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
              <Loader2 className="h-8 w-8 animate-spin mb-2" />
              <p>Memuat data...</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama Mata Pelajaran</TableHead>
                  <TableHead>Kode</TableHead>
                  <TableHead>Jumlah Guru</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-10 text-muted-foreground">
                      Tidak ada data mata pelajaran.
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map(s => (
                    <TableRow key={s.id}>
                      <TableCell className="font-semibold text-slate-700">{s.name}</TableCell>
                      <TableCell>
                        <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-bold uppercase">
                          {s.code}
                        </span>
                      </TableCell>
                      <TableCell className="text-slate-500">{s.teacherCount || 0} Pengajar</TableCell>
                      <TableCell className="text-right">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => { setEditing(s); setDialogOpen(true); }}
                          className="hover:text-blue-600"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="text-destructive hover:bg-red-50" 
                          onClick={() => handleDelete(s.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}