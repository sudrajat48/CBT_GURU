import { useState, useEffect, useRef, useCallback } from 'react';
import { Card, CardContent } from '@/components/UI/card';
import { Button } from '@/components/UI/button';
import { Input } from '@/components/UI/input';
import { Label } from '@/components/UI/label';
import { Textarea } from '@/components/UI/textarea';
import { useAuth } from '@/Contexts/authcontexts';
import {
  Plus, Pencil, Trash2, Search, FileText,
  Upload, X, Save, RefreshCw, Download, Eye, AlertCircle
} from 'lucide-react';

const BASE_URL = 'http://localhost:5000/api';

interface Materi {
  id: number;
  judul: string;
  mapel: string;
  kelas: string;
  deskripsi: string;
  filePdf: string | null;
  createdAt: string;
}

interface FormState {
  judul: string;
  mapel: string;
  kelas: string;
  deskripsi: string;
  file: File | null;
}

const emptyForm: FormState = { judul: '', mapel: '', kelas: '', deskripsi: '', file: null };

export default function MateriPage() {
  const { token } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);

  const [materis, setMateris] = useState<Materi[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Materi | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [hapusId, setHapusId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const headers = { Authorization: `Bearer ${token}` };

  // ── Load Materi ──
  const loadMateris = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${BASE_URL}/materi`, { headers });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal memuat materi');
      setMateris(Array.isArray(data) ? data : []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { loadMateris(); }, [loadMateris]);

  // ── Buka Modal ──
  const openModal = (item?: Materi) => {
    if (item) {
      setEditing(item);
      setForm({ judul: item.judul, mapel: item.mapel, kelas: item.kelas, deskripsi: item.deskripsi, file: null });
    } else {
      setEditing(null);
      setForm(emptyForm);
    }
    setFormError('');
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditing(null);
    setForm(emptyForm);
    setFormError('');
    if (fileRef.current) fileRef.current.value = '';
  };

  // ── Simpan Materi ──
  const handleSave = async () => {
    if (!form.judul.trim()) { setFormError('Judul wajib diisi!'); return; }
    if (!form.mapel.trim()) { setFormError('Mata pelajaran wajib diisi!'); return; }
    if (!editing && !form.file) { setFormError('File PDF wajib diupload!'); return; }

    setSaving(true);
    setFormError('');

    try {
      const fd = new FormData();
      fd.append('judul', form.judul);
      fd.append('mapel', form.mapel);
      fd.append('kelas', form.kelas);
      fd.append('deskripsi', form.deskripsi);
      if (form.file) fd.append('file', form.file);

      const url = editing
        ? `${BASE_URL}/materi/${editing.id}`
        : `${BASE_URL}/materi`;
      const method = editing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan');

      showToast(editing ? 'Materi berhasil diperbarui!' : 'Materi berhasil ditambahkan!');
      closeModal();
      loadMateris();
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Gagal menyimpan');
    } finally {
      setSaving(false);
    }
  };

  // ── Hapus Materi ──
  const handleDelete = async () => {
    if (!hapusId) return;
    setDeleting(true);
    try {
      const res = await fetch(`${BASE_URL}/materi/${hapusId}`, {
        method: 'DELETE',
        headers,
      });
      if (!res.ok) throw new Error('Gagal menghapus');
      showToast('Materi berhasil dihapus!');
      setMateris(prev => prev.filter(m => m.id !== hapusId));
    } catch {
      showToast('Gagal menghapus materi', 'error');
    } finally {
      setDeleting(false);
      setHapusId(null);
    }
  };

  const filtered = materis.filter(m =>
    m.judul.toLowerCase().includes(search.toLowerCase()) ||
    m.mapel.toLowerCase().includes(search.toLowerCase())
  );

  const formatTanggal = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <div className="space-y-6">

      {/* Toast */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-5 py-3 rounded-xl shadow-lg text-white text-sm font-medium ${toast.type === 'success' ? 'bg-emerald-600' : 'bg-red-600'}`}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Materi Pembelajaran</h1>
          <p className="text-muted-foreground text-sm mt-1">Kelola materi PDF untuk siswa</p>
        </div>
        <Button onClick={() => openModal()} className="gap-2 bg-blue-600 hover:bg-blue-700 self-start sm:self-auto">
          <Plus className="h-4 w-4" /> Tambah Materi
        </Button>
      </div>

      {/* Search + Refresh */}
      <div className="flex items-center gap-3">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Cari materi..." className="pl-10" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <button onClick={loadMateris} disabled={loading}
          className="h-10 w-10 rounded-xl border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition-colors disabled:opacity-50">
          <RefreshCw className={`h-4 w-4 text-slate-500 ${loading ? 'animate-spin' : ''}`} />
        </button>
        <span className="text-xs text-slate-400 hidden sm:block">{filtered.length} materi</span>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 p-4 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
          <button onClick={loadMateris} className="ml-auto text-xs underline">Coba lagi</button>
        </div>
      )}

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="h-48 rounded-2xl bg-slate-100 animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 border-2 border-dashed border-slate-200 rounded-3xl">
          <FileText className="h-12 w-12 text-slate-300" />
          <p className="text-slate-500 font-medium">{search ? 'Tidak ada materi yang cocok' : 'Belum ada materi'}</p>
          <p className="text-slate-400 text-sm">{search ? 'Coba kata kunci lain' : 'Tambah materi pertama Anda'}</p>
          {!search && (
            <Button onClick={() => openModal()} className="mt-2 gap-2 bg-blue-600 hover:bg-blue-700">
              <Plus className="h-4 w-4" /> Tambah Materi
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(item => (
            <Card key={item.id} className="hover:shadow-md transition-shadow rounded-2xl border-slate-200 overflow-hidden">
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center">
                    <FileText className="h-5 w-5 text-blue-600" />
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => openModal(item)}
                      className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-slate-100 transition-colors text-slate-500">
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => setHapusId(item.id)}
                      className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-red-50 transition-colors text-red-500">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="font-bold text-slate-800 mb-1 line-clamp-1">{item.judul}</h3>
                <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{item.deskripsi || '-'}</p>

                <div className="flex flex-wrap gap-1.5 mb-3">
                  {item.mapel && <span className="bg-slate-100 text-slate-600 text-xs px-2 py-0.5 rounded-full">{item.mapel}</span>}
                  {item.kelas && <span className="bg-slate-100 text-slate-600 text-xs px-2 py-0.5 rounded-full">{item.kelas}</span>}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <span className="text-xs text-slate-400">{formatTanggal(item.createdAt)}</span>
                  {item.filePdf ? (
                    <div className="flex gap-1.5">
                      <a href={`http://localhost:5000/uploads/${item.filePdf}`} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-1 text-xs text-blue-600 hover:underline">
                        <Eye className="h-3.5 w-3.5" /> Lihat
                      </a>
                      <span className="text-slate-300">|</span>
                      <a href={`http://localhost:5000/uploads/${item.filePdf}`} download
                        className="flex items-center gap-1 text-xs text-emerald-600 hover:underline">
                        <Download className="h-3.5 w-3.5" /> Unduh
                      </a>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400 italic">Tidak ada PDF</span>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Modal Tambah/Edit */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(15,23,42,0.65)', backdropFilter: 'blur(6px)' }}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg flex flex-col overflow-hidden">

            <div className="flex items-center justify-between px-6 py-4 border-b bg-slate-50">
              <h2 className="text-lg font-bold text-slate-800">
                {editing ? 'Edit Materi' : 'Tambah Materi Baru'}
              </h2>
              <button onClick={closeModal}
                className="h-9 w-9 rounded-xl flex items-center justify-center hover:bg-slate-200 transition-colors">
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>

            <div className="px-6 py-5 space-y-4 overflow-y-auto">

              <div className="space-y-2">
                <Label className="font-semibold text-slate-700">Judul Materi <span className="text-red-500">*</span></Label>
                <Input value={form.judul} onChange={e => setForm({ ...form, judul: e.target.value })}
                  placeholder="cth. Pengantar Aljabar" className="h-11" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="font-semibold text-slate-700">Mata Pelajaran <span className="text-red-500">*</span></Label>
                  <Input value={form.mapel} onChange={e => setForm({ ...form, mapel: e.target.value })}
                    placeholder="cth. Matematika" className="h-11" />
                </div>
                <div className="space-y-2">
                  <Label className="font-semibold text-slate-700">Kelas</Label>
                  <Input value={form.kelas} onChange={e => setForm({ ...form, kelas: e.target.value })}
                    placeholder="cth. Kelas 10" className="h-11" />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="font-semibold text-slate-700">Deskripsi</Label>
                <Textarea value={form.deskripsi} onChange={e => setForm({ ...form, deskripsi: e.target.value })}
                  placeholder="Deskripsi singkat materi..." rows={3} />
              </div>

              {/* Upload PDF */}
              <div className="space-y-2">
                <Label className="font-semibold text-slate-700">
                  File PDF {!editing && <span className="text-red-500">*</span>}
                  {editing && <span className="text-slate-400 font-normal text-xs ml-1">(kosongkan jika tidak ingin mengganti)</span>}
                </Label>
                <div
                  onClick={() => fileRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-colors ${
                    form.file ? 'border-emerald-400 bg-emerald-50' : 'border-slate-300 hover:border-blue-400 hover:bg-blue-50'
                  }`}>
                  {form.file ? (
                    <div className="flex items-center justify-center gap-2 text-emerald-700">
                      <FileText className="h-5 w-5" />
                      <span className="text-sm font-medium">{form.file.name}</span>
                      <button type="button" onClick={e => { e.stopPropagation(); setForm({ ...form, file: null }); if (fileRef.current) fileRef.current.value = ''; }}
                        className="ml-1 text-slate-400 hover:text-red-500">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-1 text-slate-400">
                      <Upload className="h-8 w-8" />
                      <p className="text-sm font-medium">Klik untuk upload PDF</p>
                      <p className="text-xs">Format: .pdf, maks 10MB</p>
                    </div>
                  )}
                </div>
                <input ref={fileRef} type="file" accept=".pdf" className="hidden"
                  onChange={e => setForm({ ...form, file: e.target.files?.[0] || null })} />
              </div>

              {formError && (
                <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">⚠️ {formError}</p>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t bg-slate-50">
              <Button variant="outline" onClick={closeModal} className="rounded-xl px-6">Batal</Button>
              <Button onClick={handleSave} disabled={saving} className="rounded-xl px-8 bg-blue-600 hover:bg-blue-700 gap-2">
                {saving
                  ? <><div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Menyimpan...</>
                  : <><Save className="h-4 w-4" /> {editing ? 'Simpan Perubahan' : 'Tambah Materi'}</>
                }
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus */}
      {hapusId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(15,23,42,0.65)', backdropFilter: 'blur(6px)' }}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 space-y-4">
            <div className="h-12 w-12 rounded-full bg-rose-100 flex items-center justify-center mx-auto">
              <Trash2 className="h-6 w-6 text-rose-600" />
            </div>
            <div className="text-center">
              <h3 className="text-base font-bold text-slate-800">Hapus Materi?</h3>
              <p className="text-sm text-slate-500 mt-1">File PDF dan data materi akan dihapus permanen.</p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setHapusId(null)} disabled={deleting} className="flex-1 rounded-xl">Batal</Button>
              <Button onClick={handleDelete} disabled={deleting}
                className="flex-1 rounded-xl bg-rose-600 hover:bg-rose-700 gap-2">
                {deleting ? <><RefreshCw className="h-3.5 w-3.5 animate-spin" /> Menghapus...</> : 'Ya, Hapus'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}