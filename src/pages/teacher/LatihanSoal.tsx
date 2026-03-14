// ══════════════════════════════════════════════════════════════════
// FILE: LatihanSoal.tsx
// Berisi: Halaman utama Latihan Soal
// ══════════════════════════════════════════════════════════════════
import { useEffect, useState, useCallback } from 'react';
import {
  Plus, Search, BookOpen, AlertCircle,
  FileText, List, AlignLeft, RefreshCw,
} from 'lucide-react';
import { api, emitDashboardRefresh, LatihanWithStats, Latihan } from './api-latihan';
import { CardLatihan, ModalFormLatihan, ModalMonitoring, ModalHapus } from './latihansoalmodals';

export default function LatihanSoalPage() {
  const [latihans,     setLatihans]     = useState<LatihanWithStats[]>([]);
  const [loading,      setLoading]      = useState(true);
  const [fetchError,   setFetchError]   = useState('');
  const [search,       setSearch]       = useState('');
  const [modalForm,    setModalForm]    = useState<{ open: boolean; data: Latihan | null }>({ open: false, data: null });
  const [modalMonitor, setModalMonitor] = useState<Latihan | null>(null);
  const [hapusState,   setHapusState]   = useState<{ latihan: Latihan | null; loading: boolean }>({ latihan: null, loading: false });

  // ── Load semua latihan ──
  const loadLatihans = useCallback(async () => {
    setLoading(true);
    setFetchError('');
    try {
      const data = await api.getLatihans();
      const withStats: LatihanWithStats[] = data.map(l => ({
        ...l,
        _total: l._count?.hasilLatihans ?? 0,
        _sudah: 0,
      }));
      setLatihans(withStats);
    } catch (err: unknown) {
      setFetchError(err instanceof Error ? err.message : 'Gagal memuat data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadLatihans(); }, [loadLatihans]);

  // ── Setelah create/edit ──
  function handleSaved(result: Latihan) {
    setLatihans(prev => {
      const idx = prev.findIndex(l => l.id === result.id);
      const item: LatihanWithStats = { ...result, _total: prev[idx]?._total ?? 0, _sudah: prev[idx]?._sudah ?? 0 };
      return idx >= 0 ? prev.map(l => l.id === result.id ? item : l) : [item, ...prev];
    });
    setModalForm({ open: false, data: null });
  }

  // ── Hapus latihan ──
  async function handleDelete() {
    if (!hapusState.latihan) return;
    setHapusState(s => ({ ...s, loading: true }));
    try {
      await api.deleteLatihan(hapusState.latihan.id);
      setLatihans(prev => prev.filter(l => l.id !== hapusState.latihan!.id));
      emitDashboardRefresh();
      setHapusState({ latihan: null, loading: false });
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Gagal menghapus');
      setHapusState(s => ({ ...s, loading: false }));
    }
  }

  const filtered = latihans.filter(l =>
    l.judul.toLowerCase().includes(search.toLowerCase()) ||
    (l.deskripsi ?? '').toLowerCase().includes(search.toLowerCase())
  );

  const totalSoal  = latihans.reduce((a, l) => a + l.soals.length, 0);
  const totalPG    = latihans.reduce((a, l) => a + l.soals.filter(s => s.tipe === 'PILIHAN_GANDA').length, 0);
  const totalEssay = latihans.reduce((a, l) => a + l.soals.filter(s => s.tipe === 'ESSAY').length, 0);

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Latihan Soal</h1>
          <p className="text-sm text-slate-500 mt-1">Kelola paket latihan soal dan pantau pengerjaan siswa</p>
        </div>
        <button onClick={() => setModalForm({ open: true, data: null })}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm self-start sm:self-auto">
          <Plus className="h-4 w-4" /> Buat Latihan
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Latihan', value: latihans.length, icon: BookOpen,   color: 'text-blue-600 bg-blue-50'       },
          { label: 'Total Soal',    value: totalSoal,       icon: FileText,   color: 'text-purple-600 bg-purple-50'   },
          { label: 'Pilihan Ganda', value: totalPG,         icon: List,       color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Essay',         value: totalEssay,      icon: AlignLeft,  color: 'text-amber-600 bg-amber-50'     },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3">
            <div className={`h-9 w-9 rounded-xl flex items-center justify-center ${s.color}`}>
              <s.icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-800">
                {loading
                  ? <span className="inline-block h-6 w-8 bg-slate-200 rounded animate-pulse" />
                  : s.value}
              </p>
              <p className="text-xs text-slate-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Search + Refresh */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            placeholder="Cari judul latihan..." />
        </div>
        <button onClick={loadLatihans} disabled={loading}
          className="h-10 w-10 rounded-xl border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition-colors disabled:opacity-50"
          title="Refresh">
          <RefreshCw className={`h-4 w-4 text-slate-500 ${loading ? 'animate-spin' : ''}`} />
        </button>
        <span className="text-xs text-slate-400 hidden sm:block">{filtered.length} latihan</span>
      </div>

      {/* Error */}
      {fetchError && (
        <div className="flex items-center gap-3 p-4 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{fetchError}</span>
          <button onClick={loadLatihans} className="ml-auto text-xs underline">Coba lagi</button>
        </div>
      )}

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="h-52 rounded-2xl bg-slate-100 animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <BookOpen className="h-12 w-12 text-slate-300" />
          <p className="text-slate-500 font-medium">{search ? 'Tidak ada latihan yang cocok' : 'Belum ada latihan'}</p>
          <p className="text-slate-400 text-sm">{search ? 'Coba kata kunci lain' : 'Buat paket latihan pertama Anda'}</p>
          {!search && (
            <button onClick={() => setModalForm({ open: true, data: null })}
              className="mt-2 flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors">
              <Plus className="h-4 w-4" /> Buat Latihan
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(l => (
            <CardLatihan key={l.id} latihan={l}
              onEdit={() => setModalForm({ open: true, data: l })}
              onDelete={() => setHapusState({ latihan: l, loading: false })}
              onMonitor={() => setModalMonitor(l)} />
          ))}
        </div>
      )}

      {/* Modals */}
      {modalForm.open && (
        <ModalFormLatihan
          editData={modalForm.data}
          onClose={() => setModalForm({ open: false, data: null })}
          onSaved={handleSaved}
        />
      )}
      {modalMonitor && (
        <ModalMonitoring latihan={modalMonitor} onClose={() => setModalMonitor(null)} />
      )}
      {hapusState.latihan && (
        <ModalHapus
          judul={hapusState.latihan.judul}
          loading={hapusState.loading}
          onConfirm={handleDelete}
          onClose={() => setHapusState({ latihan: null, loading: false })}
        />
      )}
    </div>
  );
}