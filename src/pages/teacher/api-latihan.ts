// ══════════════════════════════════════════════════════════════════
// FILE: latihanSoal.types.ts
// Berisi: Types, API helpers, Utils
// ══════════════════════════════════════════════════════════════════
import * as XLSX from 'xlsx';

export type TipeSoal = 'PILIHAN_GANDA' | 'ESSAY';

export interface Soal {
  id: number;
  latihanId: number;
  pertanyaan: string;
  tipe: TipeSoal;
  opsiA: string | null;
  opsiB: string | null;
  opsiC: string | null;
  opsiD: string | null;
  opsiE: string | null;
  kunciJawaban: string | null;
  bobot: number;
}

export interface Latihan {
  id: number;
  judul: string;
  deskripsi: string | null;
  waktuPengerjaan: number;
  minimalWaktu: number;
  createdAt: string;
  soals: Soal[];
  _count?: { hasilLatihans: number };
}

export interface MonitoringResponse {
  latihanId: number;
  statistik: {
    totalSiswa: number;
    sudahMengerjakan: number;
    belumMengerjakan: number;
  };
  daftarSudah: {
    id: number;
    userId: number;
    nilai: number;
    status: string;
    waktuSelesai: string | null;
    user: {
      id: number;
      nama: string;
      email: string;
      nim: string | null;
      jurusan: string | null;
    };
  }[];
  daftarBelum: {
    id: number;
    nama: string;
    email: string;
    nim: string | null;
    jurusan: string | null;
  }[];
}

export interface SoalDraft {
  _uid: number;
  pertanyaan: string;
  tipe: TipeSoal;
  opsiA: string;
  opsiB: string;
  opsiC: string;
  opsiD: string;
  opsiE: string;
  kunciJawaban: string;
  bobot: number;
  savedId?: number;
}

export type LatihanWithStats = Latihan & { _sudah: number; _total: number };

// ══════════════════════════════════════════════════════════════════
// API HELPERS
// ══════════════════════════════════════════════════════════════════
export const BASE = 'http://localhost:5000/api';

export async function apiFetch<T>(url: string, opts?: RequestInit): Promise<T> {
  const token = localStorage.getItem('token');
  const res = await fetch(`${BASE}${url}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    },
    ...opts,
  });
  if (!res.ok) {
    const e = await res.json().catch(() => ({})) as { error?: string; message?: string };
    throw new Error(e.error ?? e.message ?? `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getLatihans: () =>
    apiFetch<Latihan[]>('/latihan'),

  createLatihan: (body: { judul: string; deskripsi: string; waktuPengerjaan: number; minimalWaktu: number }) =>
    apiFetch<{ message: string; latihan: Latihan }>('/latihan', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  deleteLatihan: (id: number) =>
    apiFetch<{ message: string }>(`/latihan/${id}`, { method: 'DELETE' }),

  addSoal: (body: {
    latihanId: number; pertanyaan: string; tipe: TipeSoal;
    opsiA: string; opsiB: string; opsiC: string; opsiD: string; opsiE: string;
    kunciJawaban: string; bobot: number;
  }) =>
    apiFetch<{ message: string; soal: Soal }>('/soal', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  deleteSoal: (id: number) =>
    apiFetch<{ message: string }>(`/soal/${id}`, { method: 'DELETE' }),

  // ✅ FIX: Token dikirim + error handling
  importSoalExcel: (latihanId: number, file: File) => {
    const token = localStorage.getItem('token');
    const fd = new FormData();
    fd.append('file', file);
    fd.append('latihanId', String(latihanId));
    return fetch(`${BASE}/soal/import-excel`, {
      method: 'POST',
      headers: {
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      },
      body: fd,
    }).then(async r => {
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || data.message || `HTTP ${r.status}`);
      return data as { message: string };
    });
  },

  getMonitoring: (latihanId: number) =>
    apiFetch<MonitoringResponse>(`/latihan/${latihanId}/monitoring`),

  exportNilai: (latihanId: number, judulLatihan: string) => {
    const token = localStorage.getItem('token');
    const link = document.createElement('a');
    link.href = `${BASE}/latihan/${latihanId}/export-nilai?token=${token}`;
    link.download = `Nilai_${judulLatihan}.xlsx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },
};

// ══════════════════════════════════════════════════════════════════
// UTILS
// ══════════════════════════════════════════════════════════════════
export function pctColor(pct: number) {
  return pct >= 80 ? 'bg-emerald-500' : pct >= 50 ? 'bg-blue-500' : 'bg-rose-500';
}
export function pctTextColor(pct: number) {
  return pct >= 80 ? 'text-emerald-600' : pct >= 50 ? 'text-blue-600' : 'text-rose-600';
}
export function formatMenit(m: number) {
  if (!m) return '0 menit';
  if (m < 60) return `${m} menit`;
  const h = Math.floor(m / 60); const s = m % 60;
  return s ? `${h}j ${s}m` : `${h} jam`;
}

let _uidCounter = -1;
export function genUid() { return _uidCounter--; }

export function emptyDraft(tipe: TipeSoal): SoalDraft {
  return {
    _uid: genUid(), pertanyaan: '', tipe,
    opsiA: '', opsiB: '', opsiC: '', opsiD: '', opsiE: '',
    kunciJawaban: tipe === 'PILIHAN_GANDA' ? 'A' : '',
    bobot: tipe === 'PILIHAN_GANDA' ? 10 : 20,
  };
}

export function emitDashboardRefresh() {
  window.dispatchEvent(new CustomEvent('latihan:changed'));
}

// ✅ Download template Excel untuk import soal latihan
export function downloadTemplateSoal() {
  const templateData = [
    {
      pertanyaan: 'Berapa hasil dari 2 + 2?',
      tipe: 'PILIHAN_GANDA',
      opsiA: '3', opsiB: '4', opsiC: '5', opsiD: '6', opsiE: '',
      kunciJawaban: 'B',
      bobot: 10,
    },
    {
      pertanyaan: 'Sebutkan 3 jenis jaringan komputer!',
      tipe: 'ESSAY',
      opsiA: '', opsiB: '', opsiC: '', opsiD: '', opsiE: '',
      kunciJawaban: 'LAN, MAN, WAN',
      bobot: 20,
    },
  ];
  const ws = XLSX.utils.json_to_sheet(templateData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Soal');
  XLSX.writeFile(wb, 'template_soal_latihan.xlsx');
}

export const OPSI_KEYS = ['opsiA', 'opsiB', 'opsiC', 'opsiD', 'opsiE'] as const;
export const OPSI_LABEL = ['A', 'B', 'C', 'D', 'E'];