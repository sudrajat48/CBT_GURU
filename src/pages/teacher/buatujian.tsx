import { useEffect, useState, useCallback } from 'react';
import { Card, CardContent } from '@/components/UI/card';
import { Button } from '@/components/UI/button';
import { Badge } from '@/components/UI/badge';
import { Plus, Pencil, Trash2, Download, Loader2, AlertTriangle } from 'lucide-react';
import { DialogFormUjian } from './FormUjianDialog';
import { api, getErr, Ujian } from './api-utils';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/UI/alert-dialog";

export default function BuatUjianPage() {
  const [ujians, setUjians] = useState<Ujian[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.getAll();
      setUjians(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error("Gagal memuat data:", getErr(e));
      setUjians([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      setDeleting(true);
      await api.deleteUjian(deleteId); // Menggunakan nama fungsi yang benar
      toast.success("Paket ujian berhasil dihapus");
      loadData();
    } catch (e) {
      toast.error("Gagal menghapus: " + getErr(e));
    } finally {
      setDeleting(false);
      setDeleteId(null);
    }
  };

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Manajemen Ujian</h1>
        <DialogFormUjian 
           onSaved={loadData} 
           editData={null} 
           trigger={<Button className="rounded-xl shadow-sm"><Plus className="mr-2 h-4 w-4" /> Buat Paket</Button>} 
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : (
        <div className="grid gap-4">
          {ujians.map(u => (
            <Card key={u.id} className="border-slate-200 hover:shadow-md transition-shadow rounded-2xl overflow-hidden">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-lg text-slate-800">{u.judul}</h3>
                    <Badge variant={u.status === 'DISETUJUI' ? 'default' : 'secondary'} className="rounded-lg">
                      {u.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-slate-500 mt-1">
                    Jenis: <span className="font-semibold text-slate-700">{u.jenisUjian}</span> • 
                    <span className="ml-1">{u._count?.soalUjians || 0} Soal</span>
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="rounded-xl border-slate-200" onClick={() => api.exportNilai(u.id)}>
                    <Download className="h-4 w-4 mr-1" /> Nilai
                  </Button>
                  <DialogFormUjian 
                    onSaved={loadData} 
                    editData={u} 
                    trigger={<Button size="sm" variant="secondary" className="rounded-xl"><Pencil className="h-4 w-4" /></Button>} 
                  />
                  <Button 
                    size="sm" 
                    variant="destructive" 
                    className="rounded-xl shadow-sm"
                    onClick={() => setDeleteId(u.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {ujians.length === 0 && (
            <div className="text-center py-20 border-2 border-dashed rounded-3xl border-slate-200 text-slate-400">
              Belum ada paket ujian yang dibuat.
            </div>
          )}
        </div>
      )}

      {/* MODAL KONFIRMASI MODERN (TANPA LOCALHOST) */}
      <AlertDialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent className="rounded-3xl border-none shadow-2xl">
          <AlertDialogHeader>
            <div className="mx-auto w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mb-2">
                <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
            <AlertDialogTitle className="text-center text-xl font-bold">Hapus Paket Ujian?</AlertDialogTitle>
            <AlertDialogDescription className="text-center text-slate-500">
              Tindakan ini permanen. Semua data soal dan jadwal terkait akan ikut terhapus dari sistem SMK Dharma Widya.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="sm:justify-center gap-3 mt-4">
            <AlertDialogCancel className="rounded-2xl px-6 border-slate-200">Batal</AlertDialogCancel>
            <AlertDialogAction 
              onClick={(e) => { e.preventDefault(); handleDelete(); }}
              className="bg-red-600 hover:bg-red-700 rounded-2xl px-8 shadow-lg shadow-red-200"
              disabled={deleting}
            >
              {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Ya, Hapus"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}