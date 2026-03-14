// ══════════════════════════════════════════════════════════════════
// FILE: LatihanSoalModals.tsx
// Berisi: ProgressBar, SoalDraftCard, CardLatihan,
//         ModalFormLatihan, ModalMonitoring, ModalHapus
// ══════════════════════════════════════════════════════════════════
import { useEffect, useState, useRef } from 'react';
import {
  X, CheckCircle2, Clock, Trash2, Pencil, Upload,
  Users, FileText, List, AlignLeft, MoreVertical,
  RefreshCw, Download, Save, Search, AlertCircle,
} from 'lucide-react';
import {
  api, emitDashboardRefresh, formatMenit, genUid, emptyDraft,
  downloadTemplateSoal, pctColor, pctTextColor,
  OPSI_KEYS, OPSI_LABEL,
  Latihan, Soal, SoalDraft, TipeSoal, MonitoringResponse, LatihanWithStats,
} from './api-latihan';

// ══════════════════════════════════════════════════════════════════
// PROGRESS BAR
// ══════════════════════════════════════════════════════════════════
export function ProgressBar({ done, total }: { done: number; total: number }) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-slate-500">{done}/{total} siswa</span>
        <span className={`font-semibold ${pctTextColor(pct)}`}>{pct}%</span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-700 ${pctColor(pct)}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
// SOAL DRAFT CARD
// ══════════════════════════════════════════════════════════════════
export function SoalDraftCard({ draft, nomor, onUpdate, onRemove }: {
  draft: SoalDraft;
  nomor: number;
  onUpdate: (uid: number, patch: Partial<SoalDraft>) => void;
  onRemove: (uid: number) => void;
}) {
  return (
    <div className="border border-amber-200 rounded-2xl p-4 space-y-3 bg-amber-50/30">
      <div className="flex items-center gap-2">
        <span className="h-7 w-7 rounded-lg bg-amber-500 text-white text-xs font-bold flex items-center justify-center shrink-0">
          {nomor}
        </span>
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
          draft.tipe === 'PILIHAN_GANDA' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'}`}>
          {draft.tipe === 'PILIHAN_GANDA' ? 'Pilihan Ganda' : 'Essay'}
        </span>
        <div className="flex items-center gap-1.5 ml-auto">
          <span className="text-xs text-slate-500">Bobot:</span>
          <input type="number" min={1} max={100} value={draft.bobot}
            onChange={e => onUpdate(draft._uid, { bobot: Number(e.target.value) })}
            className="w-14 px-2 py-1 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 text-center bg-white" />
        </div>
        <button onClick={() => onRemove(draft._uid)}
          className="h-7 w-7 rounded-lg hover:bg-rose-100 flex items-center justify-center transition-colors">
          <Trash2 className="h-3.5 w-3.5 text-rose-500" />
        </button>
      </div>

      <textarea value={draft.pertanyaan} rows={2}
        onChange={e => onUpdate(draft._uid, { pertanyaan: e.target.value })}
        className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm resize-none bg-white"
        placeholder={`Pertanyaan soal nomor ${nomor}...`} />

      {draft.tipe === 'PILIHAN_GANDA' && (
        <div className="space-y-2">
          {OPSI_KEYS.map((key, ki) => (
            <div key={key} className="flex items-center gap-2">
              <button onClick={() => onUpdate(draft._uid, { kunciJawaban: OPSI_LABEL[ki] })}
                className={`h-7 w-7 rounded-full text-xs font-bold flex items-center justify-center transition-colors shrink-0 border-2 ${
                  draft.kunciJawaban === OPSI_LABEL[ki]
                    ? 'bg-emerald-500 border-emerald-500 text-white'
                    : 'bg-white border-slate-300 text-slate-500 hover:border-emerald-400'}`}>
                {OPSI_LABEL[ki]}
              </button>
              <input value={draft[key] as string}
                onChange={e => onUpdate(draft._uid, { [key]: e.target.value })}
                className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
                placeholder={`Opsi ${OPSI_LABEL[ki]}`} />
              {draft.kunciJawaban === OPSI_LABEL[ki] && (
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
              )}
            </div>
          ))}
          <p className="text-xs text-slate-400 pl-9">Klik lingkaran untuk menandai jawaban benar</p>
        </div>
      )}

      {draft.tipe === 'ESSAY' && (
        <div>
          <label className="block text-xs text-slate-500 mb-1">
            Kunci jawaban / rubrik <span className="text-slate-400">(hanya terlihat guru)</span>
          </label>
          <textarea value={draft.kunciJawaban} rows={2}
            onChange={e => onUpdate(draft._uid, { kunciJawaban: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-dashed border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-400 text-sm resize-none bg-white"
            placeholder="Tulis kunci jawaban atau rubrik penilaian..." />
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
// CARD LATIHAN
// ══════════════════════════════════════════════════════════════════
export function CardLatihan({ latihan, onEdit, onDelete, onMonitor }: {
  latihan: LatihanWithStats;
  onEdit: () => void; onDelete: () => void; onMonitor: () => void;
}) {
  const pct     = latihan._total > 0 ? Math.round((latihan._sudah / latihan._total) * 100) : 0;
  const pgCount = latihan.soals.filter(s => s.tipe === 'PILIHAN_GANDA').length;
  const esCount = latihan.soals.filter(s => s.tipe === 'ESSAY').length;
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenu(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  function soalLabel() {
    if (pgCount === 0 && esCount === 0) return '0 soal';
    const parts = [];
    if (pgCount > 0) parts.push(`${pgCount} PG`);
    if (esCount > 0) parts.push(`${esCount} Essay`);
    return parts.join(' + ');
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 hover:border-blue-300 hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col">
      <div className={`h-1 w-full ${pctColor(pct)}`} />
      <div className="p-5 flex-1 flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-bold text-slate-800 text-base leading-snug flex-1 min-w-0">{latihan.judul}</h3>
          <div className="relative shrink-0" ref={menuRef}>
            <button onClick={() => setMenu(m => !m)}
              className="h-8 w-8 rounded-xl flex items-center justify-center hover:bg-slate-100 transition-colors text-slate-400">
              <MoreVertical className="h-4 w-4" />
            </button>
            {menu && (
              <div className="absolute right-0 top-full mt-1 bg-white rounded-xl border border-slate-200 shadow-lg z-10 overflow-hidden w-44">
                <button onClick={() => { onEdit(); setMenu(false); }}
                  className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50">
                  <Pencil className="h-4 w-4" /> Edit Latihan
                </button>
                <button onClick={() => { onMonitor(); setMenu(false); }}
                  className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50">
                  <Users className="h-4 w-4" /> Monitoring
                </button>
                <button onClick={() => { api.exportNilai(latihan.id, latihan.judul); setMenu(false); }}
                  className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-emerald-600 hover:bg-emerald-50">
                  <Download className="h-4 w-4" /> Export Nilai
                </button>
                <div className="border-t" />
                <button onClick={() => { onDelete(); setMenu(false); }}
                  className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50">
                  <Trash2 className="h-4 w-4" /> Hapus
                </button>
              </div>
            )}
          </div>
        </div>

        {latihan.deskripsi && (
          <p className="text-xs text-slate-500 line-clamp-2">{latihan.deskripsi}</p>
        )}

        <div className="flex flex-wrap gap-2 text-xs text-slate-500">
          <span className="flex items-center gap-1 bg-slate-100 px-2 py-0.5 rounded-full">
            <FileText className="h-3 w-3" /> {soalLabel()}
          </span>
          <span className="flex items-center gap-1 bg-slate-100 px-2 py-0.5 rounded-full">
            <Clock className="h-3 w-3" /> {formatMenit(latihan.waktuPengerjaan)}
          </span>
          {latihan.minimalWaktu > 0 && (
            <span className="flex items-center gap-1 bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full border border-amber-200">
              Min. {formatMenit(latihan.minimalWaktu)}
            </span>
          )}
        </div>

        <div className="mt-auto pt-1">
          <ProgressBar done={latihan._sudah} total={latihan._total} />
        </div>
      </div>

      <div className="grid grid-cols-2 divide-x border-t">
        <button onClick={onMonitor}
          className="flex items-center justify-center gap-1.5 py-3 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors">
          <Users className="h-3.5 w-3.5" /> Monitoring
        </button>
        <button onClick={onEdit}
          className="flex items-center justify-center gap-1.5 py-3 text-xs font-medium text-blue-600 hover:bg-blue-50 transition-colors">
          <Pencil className="h-3.5 w-3.5" /> Edit
        </button>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
// MODAL FORM LATIHAN + SOAL
// ══════════════════════════════════════════════════════════════════
export function ModalFormLatihan({ editData, onClose, onSaved }: {
  editData: Latihan | null;
  onClose: () => void;
  onSaved: (l: Latihan) => void;
}) {
  const isEdit  = !!editData;
  const fileRef = useRef<HTMLInputElement>(null);

  const [judul,           setJudul]           = useState(editData?.judul ?? '');
  const [deskripsi,       setDeskripsi]       = useState(editData?.deskripsi ?? '');
  const [waktuPengerjaan, setWaktuPengerjaan] = useState(editData?.waktuPengerjaan ?? 60);
  const [minimalWaktu,    setMinimalWaktu]    = useState(editData?.minimalWaktu ?? 0);
  const [savedLatihan,    setSavedLatihan]    = useState<Latihan | null>(isEdit ? editData : null);
  const [tab,             setTab]             = useState<'info' | 'soal'>(isEdit ? 'soal' : 'info');
  const [drafts,          setDrafts]          = useState<SoalDraft[]>([]);
  const [savedSoals,      setSavedSoals]      = useState<Soal[]>(editData?.soals ?? []);
  const [savingInfo,      setSavingInfo]      = useState(false);
  const [savingDrafts,    setSavingDrafts]    = useState(false);
  const [uploadMsg,       setUploadMsg]       = useState('');
  const [error,           setError]           = useState('');

  const totalSoal = savedSoals.length + drafts.length;

  async function handleSaveInfo() {
    if (!judul.trim()) { setError('Judul wajib diisi!'); return; }
    if (waktuPengerjaan < 1) { setError('Waktu minimal 1 menit!'); return; }
    setError('');
    setSavingInfo(true);
    try {
      if (isEdit) {
        setSavedLatihan({ ...editData!, judul, deskripsi, waktuPengerjaan, minimalWaktu });
        setTab('soal');
      } else {
        const res = await api.createLatihan({ judul: judul.trim(), deskripsi: deskripsi.trim(), waktuPengerjaan, minimalWaktu });
        setSavedLatihan({ ...res.latihan, soals: [] });
        setTab('soal');
        emitDashboardRefresh();
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Gagal menyimpan latihan');
    } finally {
      setSavingInfo(false);
    }
  }

  function addDraft(tipe: TipeSoal) { setDrafts(d => [...d, emptyDraft(tipe)]); }
  function updateDraft(uid: number, patch: Partial<SoalDraft>) {
    setDrafts(d => d.map(s => s._uid === uid ? { ...s, ...patch } : s));
  }
  function removeDraft(uid: number) { setDrafts(d => d.filter(s => s._uid !== uid)); }

  async function handleDeleteSoal(soalId: number) {
    try {
      await api.deleteSoal(soalId);
      setSavedSoals(s => s.filter(q => q.id !== soalId));
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : 'Gagal menghapus soal');
    }
  }

  async function handleSaveDrafts() {
    if (!savedLatihan) return;
    if (drafts.length === 0) { onSaved({ ...savedLatihan, soals: savedSoals }); return; }
    setSavingDrafts(true);
    setError('');
    const newlySaved: Soal[] = [];
    for (const d of drafts) {
      if (!d.pertanyaan.trim()) continue;
      try {
        const res = await api.addSoal({
          latihanId: savedLatihan.id, pertanyaan: d.pertanyaan, tipe: d.tipe,
          opsiA: d.opsiA, opsiB: d.opsiB, opsiC: d.opsiC, opsiD: d.opsiD, opsiE: d.opsiE,
          kunciJawaban: d.kunciJawaban, bobot: d.bobot,
        });
        newlySaved.push(res.soal);
      } catch (e) { console.error('Gagal simpan soal:', e); }
    }
    const allSoals = [...savedSoals, ...newlySaved];
    setSavedSoals(allSoals);
    setDrafts([]);
    setSavingDrafts(false);
    onSaved({ ...savedLatihan, soals: allSoals });
    emitDashboardRefresh();
  }

  // ✅ FIX: Error message tampil + token terkirim via api.importSoalExcel
  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !savedLatihan) return;
    if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
      setUploadMsg('❌ Format harus .xlsx atau .xls');
      return;
    }
    setUploadMsg('⏳ Sedang mengimpor soal dari Excel...');
    try {
      const res = await api.importSoalExcel(savedLatihan.id, file);
      setUploadMsg(`✅ ${res.message}`);
      const updated = await api.getLatihans();
      const fresh = updated.find(l => l.id === savedLatihan.id);
      if (fresh) setSavedSoals(fresh.soals);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Error tidak diketahui';
      setUploadMsg(`❌ Gagal mengimpor: ${msg}`);
    }
    setTimeout(() => setUploadMsg(''), 8000);
    if (fileRef.current) fileRef.current.value = '';
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(15,23,42,0.65)', backdropFilter: 'blur(6px)' }}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b bg-slate-50">
          <div>
            <h2 className="text-lg font-bold text-slate-800">{isEdit ? 'Edit Latihan' : 'Buat Latihan Baru'}</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {savedLatihan ? `ID: ${savedLatihan.id} · ${totalSoal} soal` : 'Langkah 1: isi info → Langkah 2: tambah soal'}
            </p>
          </div>
          <button onClick={onClose} className="h-9 w-9 rounded-xl flex items-center justify-center hover:bg-slate-200 transition-colors">
            <X className="h-5 w-5 text-slate-500" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b px-6 bg-white">
          {(['info', 'soal'] as const).map(t => (
            <button key={t} onClick={() => { if (t === 'soal' && !savedLatihan) return; setTab(t); }}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                tab === t ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'
              } ${t === 'soal' && !savedLatihan ? 'opacity-40 cursor-not-allowed' : ''}`}>
              {t === 'info' ? '📋 Informasi' : `📝 Soal (${totalSoal})`}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">

          {/* TAB INFO */}
          {tab === 'info' && (
            <div className="space-y-5">
              {!savedLatihan && (
                <div className="flex items-center gap-3 p-4 bg-blue-50 border border-blue-200 rounded-xl text-sm text-blue-700">
                  <div className="h-7 w-7 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold shrink-0">1</div>
                  Isi informasi latihan, lalu klik <strong>"Simpan & Lanjut ke Soal"</strong>.
                </div>
              )}
              {savedLatihan && (
                <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-700">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  Latihan tersimpan dengan ID <strong>{savedLatihan.id}</strong>.
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Judul Latihan <span className="text-rose-500">*</span></label>
                <input value={judul} onChange={e => setJudul(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  placeholder="cth. Latihan Aljabar Kelas 10" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Deskripsi</label>
                <textarea value={deskripsi} onChange={e => setDeskripsi(e.target.value)} rows={3}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm resize-none"
                  placeholder="Deskripsi singkat latihan ini..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Waktu Pengerjaan (menit) <span className="text-rose-500">*</span></label>
                  <input type="number" min={1} max={480} value={waktuPengerjaan}
                    onChange={e => setWaktuPengerjaan(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
                  <p className="text-xs text-slate-400 mt-1">= {formatMenit(waktuPengerjaan)}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Minimal Waktu (menit)</label>
                  <input type="number" min={0} value={minimalWaktu}
                    onChange={e => setMinimalWaktu(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
                  <p className="text-xs text-slate-400 mt-1">Siswa tidak bisa submit sebelum {formatMenit(minimalWaktu)}</p>
                </div>
              </div>
            </div>
          )}

          {/* TAB SOAL */}
          {tab === 'soal' && savedLatihan && (
            <div className="space-y-4">
              {/* Toolbar */}
              <div className="flex flex-wrap items-center gap-2">
                <button onClick={() => addDraft('PILIHAN_GANDA')}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors">
                  <List className="h-4 w-4" /> + Pilihan Ganda
                </button>
                <button onClick={() => addDraft('ESSAY')}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-700 text-white text-sm font-medium hover:bg-slate-800 transition-colors">
                  <AlignLeft className="h-4 w-4" /> + Essay
                </button>
                <button onClick={() => fileRef.current?.click()}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-dashed border-slate-300 text-slate-600 text-sm hover:bg-slate-50 transition-colors">
                  <Upload className="h-4 w-4" /> Import Excel
                </button>
                {/* ✅ Tombol Download Template */}
                <button onClick={downloadTemplateSoal}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-emerald-200 text-emerald-600 text-sm hover:bg-emerald-50 transition-colors">
                  <Download className="h-4 w-4" /> Download Template
                </button>
                <input ref={fileRef} type="file" accept=".xlsx,.xls" className="hidden" onChange={handleUpload} />
              </div>

              {/* Upload feedback */}
              {uploadMsg && (
                <div className={`p-3 rounded-xl text-sm border ${
                  uploadMsg.startsWith('✅') ? 'bg-emerald-50 border-emerald-200 text-emerald-700' :
                  uploadMsg.startsWith('❌') ? 'bg-rose-50 border-rose-200 text-rose-700' :
                  'bg-blue-50 border-blue-200 text-blue-700'}`}>
                  {uploadMsg}
                </div>
              )}

              {/* Soal tersimpan di DB */}
              {savedSoals.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Soal Tersimpan ({savedSoals.length})</p>
                  {savedSoals.map((soal, idx) => (
                    <div key={soal.id} className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 group">
                      <span className="h-7 w-7 rounded-lg bg-emerald-600 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-slate-800 line-clamp-2">{soal.pertanyaan}</p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${soal.tipe === 'PILIHAN_GANDA' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'}`}>
                            {soal.tipe === 'PILIHAN_GANDA' ? 'PG' : 'Essay'}
                          </span>
                          {soal.kunciJawaban && <span className="text-xs text-emerald-600 font-medium">Kunci: {soal.kunciJawaban}</span>}
                          <span className="text-xs text-slate-400">Bobot: {soal.bobot}</span>
                        </div>
                      </div>
                      <button onClick={() => handleDeleteSoal(soal.id)}
                        className="h-7 w-7 rounded-lg hover:bg-rose-100 flex items-center justify-center transition-colors opacity-0 group-hover:opacity-100">
                        <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Draft soal baru */}
              {drafts.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-amber-600 uppercase tracking-wide flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500 inline-block" />
                    Soal Baru — Belum Disimpan ({drafts.length})
                  </p>
                  {drafts.map((draft, idx) => (
                    <SoalDraftCard key={draft._uid} draft={draft} nomor={savedSoals.length + idx + 1}
                      onUpdate={updateDraft} onRemove={removeDraft} />
                  ))}
                </div>
              )}

              {/* Empty state */}
              {totalSoal === 0 && (
                <div className="flex flex-col items-center justify-center py-14 gap-3 border-2 border-dashed border-slate-200 rounded-2xl text-center">
                  <FileText className="h-12 w-12 text-slate-300" />
                  <p className="text-sm text-slate-500">Belum ada soal. Tambah manual atau import dari Excel.</p>
                  <p className="text-xs text-slate-400">Gunakan tombol <strong>Download Template</strong> untuk mendapatkan format Excel yang benar</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="px-6 py-2 bg-rose-50 border-t border-rose-200">
            <p className="text-xs text-rose-600">⚠️ {error}</p>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t bg-slate-50">
          {tab === 'info' ? (
            <>
              <p className="text-xs text-slate-400">{savedLatihan ? `✅ Latihan ID ${savedLatihan.id} tersimpan` : 'Belum disimpan'}</p>
              <div className="flex gap-3">
                <button onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-100 transition-colors">Batal</button>
                <button onClick={handleSaveInfo} disabled={savingInfo}
                  className="px-5 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50 flex items-center gap-2">
                  {savingInfo && <RefreshCw className="h-3.5 w-3.5 animate-spin" />}
                  {savedLatihan ? 'Update Info' : 'Simpan & Lanjut ke Soal →'}
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="text-xs text-slate-500">
                {drafts.length > 0
                  ? <span className="text-amber-600 font-medium">{drafts.length} soal belum disimpan</span>
                  : `${savedSoals.length} soal tersimpan`}
              </p>
              <div className="flex gap-3">
                <button onClick={() => setTab('info')} className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-100 transition-colors">← Info</button>
                <button onClick={handleSaveDrafts} disabled={savingDrafts}
                  className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 transition-colors shadow-sm disabled:opacity-50 flex items-center gap-2">
                  {savingDrafts
                    ? <><RefreshCw className="h-3.5 w-3.5 animate-spin" /> Menyimpan...</>
                    : <><Save className="h-3.5 w-3.5" /> Simpan Semua Soal</>}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
// MODAL MONITORING
// ══════════════════════════════════════════════════════════════════
export function ModalMonitoring({ latihan, onClose }: { latihan: Latihan; onClose: () => void }) {
  const [data,      setData]      = useState<MonitoringResponse | null>(null);
  const [loading,   setLoading]   = useState(true);
  const [filterTab, setFilterTab] = useState<'semua' | 'sudah' | 'belum'>('semua');
  const [search,    setSearch]    = useState('');
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    api.getMonitoring(latihan.id).then(setData).catch(console.error).finally(() => setLoading(false));
  }, [latihan.id]);

  const stat = data?.statistik;
  const semuaRows = data ? [
    ...data.daftarSudah.map(h => ({
      id: h.userId, nama: h.user.nama, nim: h.user.nim, jurusan: h.user.jurusan,
      status: 'sudah' as const, nilai: h.nilai, waktuSelesai: h.waktuSelesai,
    })),
    ...data.daftarBelum.map(u => ({
      id: u.id, nama: u.nama, nim: u.nim, jurusan: u.jurusan,
      status: 'belum' as const, nilai: undefined as number | undefined, waktuSelesai: null,
    })),
  ] : [];

  const filtered = semuaRows
    .filter(r => filterTab === 'semua' || r.status === filterTab)
    .filter(r => r.nama.toLowerCase().includes(search.toLowerCase()) || (r.nim ?? '').includes(search));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(15,23,42,0.65)', backdropFilter: 'blur(6px)' }}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex items-start justify-between px-6 py-4 border-b bg-slate-50">
          <div>
            <h2 className="text-lg font-bold text-slate-800">Monitoring Siswa</h2>
            <p className="text-xs text-slate-500 mt-0.5">{latihan.judul} · {formatMenit(latihan.waktuPengerjaan)}</p>
          </div>
          <button onClick={onClose} className="h-9 w-9 rounded-xl flex items-center justify-center hover:bg-slate-200 transition-colors">
            <X className="h-5 w-5 text-slate-500" />
          </button>
        </div>

        <div className="grid grid-cols-3 divide-x border-b">
          {[
            { label: 'Total Siswa', value: stat?.totalSiswa ?? '–', color: 'text-slate-700' },
            { label: 'Sudah', value: stat?.sudahMengerjakan ?? '–', color: 'text-emerald-600' },
            { label: 'Belum', value: stat?.belumMengerjakan ?? '–', color: 'text-rose-500' },
          ].map(s => (
            <div key={s.label} className="flex flex-col items-center py-3">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="px-6 py-3 flex flex-wrap items-center gap-3 border-b">
          <div className="flex rounded-xl border border-slate-200 overflow-hidden">
            {(['semua', 'sudah', 'belum'] as const).map(t => (
              <button key={t} onClick={() => setFilterTab(t)}
                className={`px-3 py-1.5 text-xs font-medium capitalize transition-colors ${filterTab === t ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}>
                {t}
              </button>
            ))}
          </div>
          <div className="flex-1 min-w-40 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Cari nama atau NIM..." />
          </div>
          <button onClick={() => { setExporting(true); api.exportNilai(latihan.id, latihan.judul); setTimeout(() => setExporting(false), 2000); }}
            disabled={exporting || loading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700 transition-colors disabled:opacity-50">
            {exporting ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
            Export Excel
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-3 space-y-2">
          {loading ? (
            [...Array(5)].map((_, i) => <div key={i} className="h-14 rounded-xl bg-slate-100 animate-pulse" />)
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center py-10 gap-2">
              <Users className="h-10 w-10 text-slate-300" />
              <p className="text-sm text-slate-400">Tidak ada data siswa</p>
            </div>
          ) : filtered.map(r => (
            <div key={r.id} className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
              <div className="h-9 w-9 rounded-full bg-slate-200 flex items-center justify-center shrink-0">
                <span className="text-xs font-bold text-slate-600">
                  {r.nama.split(' ').map((n: string) => n[0]).slice(0, 2).join('')}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-800 truncate">{r.nama}</p>
                <p className="text-xs text-slate-500">{r.nim ?? '–'} · {r.jurusan ?? '–'}</p>
              </div>
              {r.status === 'sudah' ? (
                <div className="text-right shrink-0 mr-2">
                  <p className="text-sm font-bold text-emerald-600">{r.nilai?.toFixed(0)}</p>
                  <p className="text-xs text-slate-400">
                    {r.waktuSelesai ? new Date(r.waktuSelesai).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '–'}
                  </p>
                </div>
              ) : (
                <span className="text-xs px-2.5 py-1 rounded-full bg-rose-50 text-rose-600 font-medium border border-rose-100 mr-2 shrink-0">Belum</span>
              )}
              <span className={`h-7 w-7 rounded-full flex items-center justify-center shrink-0 ${r.status === 'sudah' ? 'bg-emerald-100' : 'bg-slate-100'}`}>
                {r.status === 'sudah' ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <Clock className="h-4 w-4 text-slate-400" />}
              </span>
            </div>
          ))}
        </div>

        <div className="px-6 py-3 border-t bg-slate-50">
          <button onClick={onClose} className="w-full py-2 rounded-xl border border-slate-200 text-sm text-slate-600 hover:bg-slate-100 transition-colors">Tutup</button>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
// MODAL HAPUS
// ══════════════════════════════════════════════════════════════════
export function ModalHapus({ judul, loading, onConfirm, onClose }: {
  judul: string; loading: boolean; onConfirm: () => void; onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(15,23,42,0.65)', backdropFilter: 'blur(6px)' }}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 space-y-4">
        <div className="h-12 w-12 rounded-full bg-rose-100 flex items-center justify-center mx-auto">
          <Trash2 className="h-6 w-6 text-rose-600" />
        </div>
        <div className="text-center">
          <h3 className="text-base font-bold text-slate-800">Hapus Latihan?</h3>
          <p className="text-sm text-slate-500 mt-1">
            <span className="font-semibold">"{judul}"</span> beserta semua soal dan hasil siswa akan dihapus permanen.
          </p>
        </div>
        <div className="flex gap-3">
          <button onClick={onClose} disabled={loading}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 disabled:opacity-50">Batal</button>
          <button onClick={onConfirm} disabled={loading}
            className="flex-1 px-4 py-2.5 rounded-xl bg-rose-600 text-white text-sm font-medium hover:bg-rose-700 flex items-center justify-center gap-2 disabled:opacity-50">
            {loading && <RefreshCw className="h-3.5 w-3.5 animate-spin" />}
            Ya, Hapus
          </button>
        </div>
      </div>
    </div>
  );
}