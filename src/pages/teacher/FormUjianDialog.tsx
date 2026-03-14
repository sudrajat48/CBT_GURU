import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { Button } from '@/components/UI/button';
import { Input } from '@/components/UI/input';
import { Label } from '@/components/UI/label';
import { Badge } from '@/components/UI/badge';
import { Textarea } from '@/components/UI/textarea';
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle, DialogTrigger,
} from '@/components/UI/dialog';
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from '@/components/UI/select';
import {
  Trash2, ChevronLeft, ChevronRight, Save, CheckCircle2,
  Upload, FileSpreadsheet, X, FileCheck2, Loader2
} from 'lucide-react';
import { api, getErr, Ujian, SoalUjian, JenisUjian, UjianInput, MataPelajaran } from './api-utils';
import { toast } from 'sonner';
import * as XLSX from 'xlsx';

const OPSI_KEYS = ['opsiA', 'opsiB', 'opsiC', 'opsiD', 'opsiE'] as const;

// --- SUB-KOMPONEN: CARD SOAL ---
function SoalDraftCard({ draft, nomor, onUpdate, onRemove }: {
  draft: SoalUjian;
  nomor: number;
  onUpdate: (uid: number, p: Partial<SoalUjian>) => void;
  onRemove: (uid: number) => void;
}) {
  return (
    <div className="border border-amber-200 rounded-xl p-4 space-y-3 bg-amber-50/30 shadow-sm">
      <div className="flex items-center gap-2">
        <span className="h-7 w-7 rounded-lg bg-amber-500 text-white text-xs font-bold flex items-center justify-center">{nomor}</span>
        <Badge variant="secondary" className="text-[10px]">{draft.tipe}</Badge>
        {draft.id && <span className="text-[10px] text-slate-400">(tersimpan)</span>}
        <div className="flex items-center gap-1.5 ml-auto">
          <Label className="text-[10px] font-bold uppercase text-amber-700">Bobot</Label>
          <input
            type="number"
            value={draft.bobot}
            onChange={e => onUpdate(draft._uid!, { bobot: Number(e.target.value) })}
            className="w-16 h-7 text-xs border border-amber-300 rounded px-1 focus:ring-amber-500 outline-none"
          />
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-red-50" onClick={() => onRemove(draft._uid!)}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      <Textarea
        value={draft.pertanyaan}
        onChange={e => onUpdate(draft._uid!, { pertanyaan: e.target.value })}
        placeholder="Tulis pertanyaan di sini..."
        className="text-sm bg-white"
      />

      {draft.tipe === 'PILIHAN_GANDA' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {OPSI_KEYS.map((k, ki) => (
            <div key={k} className="flex items-center gap-2 bg-white p-1 rounded-lg border border-gray-100">
              <button
                type="button"
                onClick={() => onUpdate(draft._uid!, { kunciJawaban: String.fromCharCode(65 + ki) })}
                className={`h-7 w-7 shrink-0 rounded-full text-xs font-bold border-2 transition-all ${
                  draft.kunciJawaban === String.fromCharCode(65 + ki)
                    ? 'bg-emerald-500 border-emerald-500 text-white shadow-md'
                    : 'bg-white border-gray-200 text-gray-400 hover:border-emerald-200'
                }`}
              >
                {String.fromCharCode(65 + ki)}
              </button>
              <input
                value={draft[k] as string}
                onChange={e => onUpdate(draft._uid!, { [k]: e.target.value })}
                placeholder={`Opsi ${String.fromCharCode(65 + ki)}`}
                className="w-full h-8 text-xs border-none focus:ring-0 px-1 bg-transparent outline-none"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// --- KOMPONEN UTAMA ---
export function DialogFormUjian({ trigger, editData, onSaved }: {
  trigger: React.ReactNode;
  editData: Ujian | null;
  onSaved: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'info' | 'soal' | 'jadwal'>('info');
  const [savedUjian, setSavedUjian] = useState<Ujian | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [loadingSoal, setLoadingSoal] = useState(false);

  const [judul, setJudul] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [waktuPengerjaan, setWaktuPengerjaan] = useState(90);
  const [minimalWaktu, setMinimalWaktu] = useState(0);
  const [jenisUjian, setJenisUjian] = useState<JenisUjian>('STS');

  const [drafts, setDrafts] = useState<SoalUjian[]>([]);
  const [deletedSoalIds, setDeletedSoalIds] = useState<number[]>([]);
  const [mapels, setMapels] = useState<MataPelajaran[]>([]);
  const [jForm, setJForm] = useState({ mapelId: '', kelas: '', tanggal: '', waktuMulai: '', waktuSelesai: '' });

  // State Import Excel
  const [showImportPanel, setShowImportPanel] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);
  const [importedInfo, setImportedInfo] = useState<{ fileName: string; jumlah: number } | null>(null);
  const importFileRef = useRef<HTMLInputElement>(null);

  // Load mapel
  useEffect(() => {
    if (open) {
      api.getMapels()
        .then(setMapels)
        .catch(() => toast.error("Gagal mengambil daftar mata pelajaran"));
    }
  }, [open]);

  // ✅ Load soal existing saat mode edit dan pindah ke tab soal
  useEffect(() => {
    if (open && isEditMode && savedUjian && tab === 'soal' && drafts.length === 0) {
      setLoadingSoal(true);
      api.getSoalByUjian(savedUjian.id)
        .then((soals) => {
          const mapped = soals.map((s, i) => ({
            ...s,
            _uid: Date.now() + i,
          }));
          setDrafts(mapped);
        })
        .catch(() => toast.error("Gagal memuat soal ujian"))
        .finally(() => setLoadingSoal(false));
    }
  }, [tab, open, isEditMode, savedUjian]);

  const totalBobot = useMemo(() => {
    return drafts.reduce((acc, s) => acc + (Number(s.bobot) || 0), 0);
  }, [drafts]);

  const reset = useCallback(() => {
    setTab('info');
    const data = editData;
    setSavedUjian(data);
    setIsEditMode(!!data);
    setJudul(data?.judul ?? '');
    setDeskripsi(data?.deskripsi ?? '');
    setWaktuPengerjaan(data?.waktuPengerjaan ?? 90);
    setMinimalWaktu(data?.minimalWaktu ?? 0);
    setJenisUjian(data?.jenisUjian ?? 'STS');
    setDrafts([]);
    setDeletedSoalIds([]);
    setJForm({ mapelId: '', kelas: '', tanggal: '', waktuMulai: '', waktuSelesai: '' });
    setShowImportPanel(false);
    setImportFile(null);
    setImportedInfo(null);
  }, [editData]);

  const handleSaveInfo = async () => {
    try {
      if (!judul) return toast.error("Judul wajib diisi");
      const body: UjianInput = { judul, deskripsi, waktuPengerjaan, minimalWaktu, jenisUjian };
      const res = (isEditMode && savedUjian)
        ? await api.update(savedUjian.id, body)
        : await api.create(body);
      setSavedUjian(res.ujian);
      setIsEditMode(true);
      setTab('soal');
      toast.success(editData ? "Informasi diperbarui" : "Informasi awal berhasil disimpan");
    } catch (e) { toast.error(getErr(e)); }
  };

  const handleRemoveDraft = (uid: number) => {
    const soal = drafts.find(x => x._uid === uid);
    // Kalau soal sudah tersimpan di DB, tandai untuk dihapus
    if (soal?.id) {
      setDeletedSoalIds(prev => [...prev, soal.id!]);
    }
    setDrafts(drafts.filter(x => x._uid !== uid));
  };

  const handleSaveSoal = async () => {
    if (!savedUjian) return toast.error("Data ujian induk tidak ditemukan");
    try {
      // Hapus soal yang ditandai untuk dihapus
      for (const soalId of deletedSoalIds) {
        await api.deleteSoal(soalId);
      }

      // Simpan soal baru (yang belum punya id)
      const soalBaru = drafts.filter(d => !d.id && d.pertanyaan);
      for (const d of soalBaru) {
        await api.addSoal({ ...d, ujianId: savedUjian.id });
      }

      setDrafts([]);
      setDeletedSoalIds([]);
      setImportedInfo(null);
      setTab('jadwal');
      toast.success("Soal berhasil disimpan!");
    } catch (e) { toast.error("Gagal simpan soal: " + getErr(e)); }
  };

  // --- IMPORT EXCEL ---
  const handleImportExcel = async () => {
    if (!importFile) return toast.error("Pilih file Excel terlebih dahulu");
    setImporting(true);
    try {
      const buffer = await importFile.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const rows = XLSX.utils.sheet_to_json<Record<string, string>>(workbook.Sheets[sheetName]);

      if (rows.length === 0) {
        toast.error("File Excel kosong atau format tidak sesuai");
        return;
      }

      const newDrafts: SoalUjian[] = rows.map((row, index) => {
        const tipe = (row['tipe'] || 'PILIHAN_GANDA').toString().toUpperCase() === 'ESSAY'
          ? 'ESSAY' : 'PILIHAN_GANDA';
        return {
          _uid: Date.now() + index,
          pertanyaan: (row['pertanyaan'] || '').toString(),
          tipe: tipe as 'PILIHAN_GANDA' | 'ESSAY',
          opsiA: (row['opsiA'] || row['A'] || '').toString(),
          opsiB: (row['opsiB'] || row['B'] || '').toString(),
          opsiC: (row['opsiC'] || row['C'] || '').toString(),
          opsiD: (row['opsiD'] || row['D'] || '').toString(),
          opsiE: (row['opsiE'] || row['E'] || '').toString(),
          kunciJawaban: (row['kunciJawaban'] || 'A').toString(),
          bobot: parseFloat((row['bobot'] || 2).toString()) || 2,
        };
      });

      setImportedInfo({ fileName: importFile.name, jumlah: newDrafts.length });
      setDrafts(prev => [...prev, ...newDrafts]);
      setImportFile(null);
      setShowImportPanel(false);
      if (importFileRef.current) importFileRef.current.value = '';
      toast.success(`${newDrafts.length} soal berhasil diimport!`);
    } catch {
      toast.error("Gagal membaca file Excel.");
    } finally {
      setImporting(false);
    }
  };

  const handleDownloadTemplate = () => {
    const templateData = [
      { pertanyaan: 'Berapa hasil dari 2 + 2?', tipe: 'PILIHAN_GANDA', opsiA: '3', opsiB: '4', opsiC: '5', opsiD: '6', opsiE: '', kunciJawaban: 'B', bobot: 2 },
      { pertanyaan: 'Jelaskan pengertian fotosintesis!', tipe: 'ESSAY', opsiA: '', opsiB: '', opsiC: '', opsiD: '', opsiE: '', kunciJawaban: '', bobot: 10 },
    ];
    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Soal');
    XLSX.writeFile(wb, 'template_soal_ujian.xlsx');
    toast.success("Template berhasil diunduh!");
  };

  const handlePublishUjian = async () => {
    try {
      if (!savedUjian || !jForm.mapelId || !jForm.tanggal) {
        return toast.error("Lengkapi data jadwal (Mapel & Tanggal)");
      }
      await api.addJadwal({
        ujianId: savedUjian.id,
        mapelId: Number(jForm.mapelId),
        kelas: jForm.kelas,
        tanggal: new Date(jForm.tanggal).toISOString(),
        waktuMulai: jForm.waktuMulai || "07:30",
        waktuSelesai: jForm.waktuSelesai || "09:00"
      });
      toast.success("Ujian Berhasil Diterbitkan!");
      setOpen(false);
      onSaved();
    } catch (e) { toast.error(getErr(e)); }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (v) reset(); }}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[95vh] flex flex-col p-0 overflow-hidden">

        <DialogHeader className="p-6 pb-2">
          <DialogTitle className="text-2xl font-bold text-slate-800">
            {editData ? `Edit Ujian: ${judul}` : 'Buat Ujian Baru'}
          </DialogTitle>
          <p className="text-sm text-slate-500">Lengkapi data ujian secara bertahap</p>
        </DialogHeader>

        <div className="px-6 flex gap-2 border-b">
          <button type="button" onClick={() => setTab('info')} className={`pb-3 px-4 text-sm font-semibold border-b-2 transition-all ${tab === 'info' ? 'border-primary text-primary' : 'border-transparent text-slate-400'}`}>1. Info</button>
          <button type="button" disabled={!savedUjian} onClick={() => setTab('soal')} className={`pb-3 px-4 text-sm font-semibold border-b-2 transition-all ${!savedUjian ? 'opacity-30 cursor-not-allowed' : ''} ${tab === 'soal' ? 'border-primary text-primary' : 'border-transparent text-slate-400'}`}>2. Soal</button>
          <button type="button" disabled={!savedUjian} onClick={() => setTab('jadwal')} className={`pb-3 px-4 text-sm font-semibold border-b-2 transition-all ${!savedUjian ? 'opacity-30 cursor-not-allowed' : ''} ${tab === 'jadwal' ? 'border-primary text-primary' : 'border-transparent text-slate-400'}`}>3. Jadwal</button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">

          {/* ===== TAB INFO ===== */}
          {tab === 'info' && (
            <div className="space-y-6">
              <div className="space-y-2">
                <Label className="text-slate-700 font-bold">Judul Ujian</Label>
                <Input value={judul} onChange={e => setJudul(e.target.value)} placeholder="Contoh: Matematika Kelas X - STS Genap" className="h-11" />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-700 font-bold">Deskripsi / Petunjuk</Label>
                <Textarea value={deskripsi} onChange={e => setDeskripsi(e.target.value)} placeholder="Tulis instruksi pengerjaan..." />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label className="text-slate-700 font-bold">Jenis Ujian</Label>
                  <Select value={jenisUjian} onValueChange={(v: JenisUjian) => setJenisUjian(v)}>
                    <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="STS">STS (Tengah Semester)</SelectItem>
                      <SelectItem value="SAS">SAS (Akhir Semester)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-700 font-bold">Durasi (Menit)</Label>
                  <Input type="number" value={waktuPengerjaan} onChange={e => setWaktuPengerjaan(Number(e.target.value))} className="h-11" />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-700 font-bold">Min. Waktu (Menit)</Label>
                  <Input type="number" value={minimalWaktu} onChange={e => setMinimalWaktu(Number(e.target.value))} className="h-11" />
                </div>
              </div>
              <div className="pt-4 flex justify-end">
                <Button onClick={handleSaveInfo} className="px-8 h-11 gap-2">
                  {isEditMode ? 'Simpan Perubahan' : 'Simpan & Lanjut Ke Soal'} <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {/* ===== TAB SOAL ===== */}
          {tab === 'soal' && (
            <div className="space-y-4">

              {/* Toolbar */}
              <div className="flex flex-wrap gap-2 items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" className="bg-white border-amber-200 hover:bg-amber-50 text-amber-700"
                    onClick={() => setDrafts([...drafts, { _uid: Date.now(), pertanyaan: '', tipe: 'PILIHAN_GANDA', bobot: 2, opsiA: '', opsiB: '', opsiC: '', opsiD: '', opsiE: '', kunciJawaban: 'A' }])}>
                    + Pilihan Ganda
                  </Button>
                  <Button size="sm" variant="outline" className="bg-white border-blue-200 hover:bg-blue-50 text-blue-700"
                    onClick={() => setDrafts([...drafts, { _uid: Date.now(), pertanyaan: '', tipe: 'ESSAY', bobot: 10, opsiA: '', opsiB: '', opsiC: '', opsiD: '', opsiE: '', kunciJawaban: '' }])}>
                    + Essay
                  </Button>
                  <Button size="sm" variant="outline"
                    className="bg-white border-emerald-200 hover:bg-emerald-50 text-emerald-700 gap-1.5"
                    onClick={() => setShowImportPanel(!showImportPanel)}>
                    <FileSpreadsheet className="h-3.5 w-3.5" /> Import Excel
                  </Button>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Total Bobot</p>
                  <p className={`text-xl font-black ${totalBobot === 100 ? 'text-emerald-500' : 'text-amber-500'}`}>{totalBobot} / 100</p>
                </div>
              </div>

              {/* Panel Import Excel */}
              {showImportPanel && (
                <div className="border-2 border-emerald-200 bg-emerald-50/50 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileSpreadsheet className="h-5 w-5 text-emerald-600" />
                      <h4 className="font-bold text-emerald-800">Import Soal dari Excel</h4>
                    </div>
                    <button onClick={() => { setShowImportPanel(false); setImportFile(null); }}
                      className="h-7 w-7 rounded-lg flex items-center justify-center hover:bg-emerald-100 text-emerald-600">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="bg-white rounded-xl p-3 border border-emerald-100 text-xs text-slate-600 space-y-1">
                    <p className="font-semibold text-slate-700">Format kolom Excel yang diperlukan:</p>
                    <p>• <span className="font-mono bg-slate-100 px-1 rounded">pertanyaan</span> — teks soal</p>
                    <p>• <span className="font-mono bg-slate-100 px-1 rounded">tipe</span> — PILIHAN_GANDA atau ESSAY</p>
                    <p>• <span className="font-mono bg-slate-100 px-1 rounded">opsiA, opsiB, opsiC, opsiD, opsiE</span> — pilihan jawaban</p>
                    <p>• <span className="font-mono bg-slate-100 px-1 rounded">kunciJawaban</span> — A / B / C / D / E</p>
                    <p>• <span className="font-mono bg-slate-100 px-1 rounded">bobot</span> — nilai per soal (opsional, default: 2)</p>
                  </div>
                  <div onClick={() => importFileRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-colors ${
                      importFile ? 'border-emerald-400 bg-emerald-50' : 'border-slate-300 hover:border-emerald-400 hover:bg-emerald-50/50'
                    }`}>
                    {importFile ? (
                      <div className="flex items-center justify-center gap-2 text-emerald-700">
                        <FileSpreadsheet className="h-5 w-5" />
                        <span className="text-sm font-medium">{importFile.name}</span>
                        <button type="button" onClick={e => { e.stopPropagation(); setImportFile(null); if (importFileRef.current) importFileRef.current.value = ''; }}
                          className="ml-1 text-slate-400 hover:text-red-500"><X className="h-4 w-4" /></button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-1 text-slate-400">
                        <Upload className="h-7 w-7" />
                        <p className="text-sm font-medium">Klik untuk pilih file Excel</p>
                        <p className="text-xs">Format: .xlsx atau .xls</p>
                      </div>
                    )}
                  </div>
                  <input ref={importFileRef} type="file" accept=".xlsx,.xls" className="hidden"
                    onChange={e => setImportFile(e.target.files?.[0] || null)} />
                  <div className="flex items-center gap-3">
                    <Button size="sm" variant="outline" onClick={handleDownloadTemplate}
                      className="gap-1.5 border-slate-200 text-slate-600 hover:bg-slate-50">
                      <FileSpreadsheet className="h-3.5 w-3.5" /> Download Template
                    </Button>
                    <Button size="sm" onClick={handleImportExcel} disabled={!importFile || importing}
                      className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 ml-auto">
                      {importing
                        ? <><div className="h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Memproses...</>
                        : <><Upload className="h-3.5 w-3.5" /> Import Sekarang</>
                      }
                    </Button>
                  </div>
                </div>
              )}

              {/* Banner file yang diimport */}
              {importedInfo && (
                <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-lg bg-emerald-100 flex items-center justify-center">
                      <FileCheck2 className="h-5 w-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-emerald-800">{importedInfo.fileName}</p>
                      <p className="text-xs text-emerald-600">{importedInfo.jumlah} soal berhasil diimport — silakan cek dan atur bobot setiap soal</p>
                    </div>
                  </div>
                  <button onClick={() => setImportedInfo(null)}
                    className="h-7 w-7 rounded-lg flex items-center justify-center hover:bg-emerald-100 text-emerald-500">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              {/* Loading soal */}
              {loadingSoal ? (
                <div className="flex items-center justify-center py-12 gap-3 text-slate-400">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span className="text-sm">Memuat soal...</span>
                </div>
              ) : (
                <div className="space-y-4">
                  {drafts.length === 0 && (
                    <div className="text-center py-12 border-2 border-dashed rounded-2xl text-slate-400">
                      Klik tombol di atas untuk menambah soal atau import dari Excel.
                    </div>
                  )}
                  {drafts.map((d, i) => (
                    <SoalDraftCard key={d._uid} draft={d} nomor={i + 1}
                      onUpdate={(uid, p) => setDrafts(drafts.map(x => x._uid === uid ? { ...x, ...p } : x))}
                      onRemove={handleRemoveDraft}
                    />
                  ))}
                </div>
              )}

              <div className="flex justify-between items-center pt-6 border-t">
                <Button variant="ghost" onClick={() => setTab('info')} className="gap-2"><ChevronLeft className="h-4 w-4" /> Kembali</Button>
                <Button onClick={handleSaveSoal} disabled={drafts.length === 0} className="gap-2 bg-emerald-600 hover:bg-emerald-700">
                  <Save className="h-4 w-4" /> Simpan Soal & Lanjut
                </Button>
              </div>
            </div>
          )}

          {/* ===== TAB JADWAL ===== */}
          {tab === 'jadwal' && (
            <div className="space-y-6">
              <div className="bg-blue-50 border border-blue-100 p-6 rounded-2xl space-y-4">
                <h4 className="font-bold text-blue-800 flex items-center gap-2"><CheckCircle2 className="h-5 w-5" /> Jadwal Pelaksanaan</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Mata Pelajaran</Label>
                    <Select value={jForm.mapelId} onValueChange={v => setJForm({ ...jForm, mapelId: v })}>
                      <SelectTrigger className="bg-white"><SelectValue placeholder="Pilih Mapel" /></SelectTrigger>
                      <SelectContent>
                        {mapels.length > 0
                          ? mapels.map((m) => (
                              <SelectItem key={m.id} value={String(m.id)}>
                                {m.nama} {m.kode ? `(${m.kode})` : ''}
                              </SelectItem>
                            ))
                          : <SelectItem value="none" disabled>Memuat daftar mata pelajaran...</SelectItem>
                        }
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Tanggal</Label>
                    <Input type="date" className="bg-white" value={jForm.tanggal} onChange={e => setJForm({ ...jForm, tanggal: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Kelas</Label>
                    <Input placeholder="Contoh: X RPL 1" className="bg-white" value={jForm.kelas} onChange={e => setJForm({ ...jForm, kelas: e.target.value })} />
                  </div>
                </div>
                <Button className="w-full bg-blue-600 hover:bg-blue-700 h-11" onClick={handlePublishUjian}>
                  Terbitkan Ujian Sekarang
                </Button>
              </div>
              <div className="flex justify-start">
                <Button variant="ghost" onClick={() => setTab('soal')} className="gap-2 text-slate-400">
                  <ChevronLeft className="h-4 w-4" /> Kembali ke Soal
                </Button>
              </div>
            </div>
          )}

        </div>
      </DialogContent>
    </Dialog>
  );
}