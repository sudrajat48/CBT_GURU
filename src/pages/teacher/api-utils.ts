interface ApiErrorStructure {
  response?: { data?: { message?: string } };
}

export const getErr = (err: unknown): string => {
  if (err && typeof err === 'object') {
    const e = err as ApiErrorStructure;
    if (e.response?.data?.message) return e.response.data.message;
  }
  if (err instanceof Error) return err.message;
  return String(err);
};

export const BASE_URL = 'http://localhost:5000/api';

export type JenisUjian = 'STS' | 'SAS';
export type StatusUjian = 'MENUNGGU_REVIEW' | 'DISETUJUI' | 'DITOLAK';

export interface MataPelajaran {
  id: number;
  nama: string;
  kode: string;
}

export interface SoalUjian {
  id?: number;
  _uid?: number;
  pertanyaan: string;
  tipe: 'PILIHAN_GANDA' | 'ESSAY';
  bobot: number;
  opsiA?: string;
  opsiB?: string;
  opsiC?: string;
  opsiD?: string;
  opsiE?: string;
  kunciJawaban?: string;
  ujianId?: number;
  [key: string]: string | number | undefined;
}

export interface JadwalUjian {
  id?: number;
  ujianId: number;
  mapelId: number;
  kelas: string;
  tanggal: string;
  waktuMulai: string;
  waktuSelesai: string;
}

export interface Ujian {
  id: number;
  judul: string;
  deskripsi: string | null;
  waktuPengerjaan: number;
  minimalWaktu: number;
  jenisUjian: JenisUjian;
  status: StatusUjian;
  createdAt: string;
  jadwalUjians?: JadwalUjian[];
  _count?: { soalUjians: number };
}

export interface UjianInput {
  judul: string;
  deskripsi: string;
  waktuPengerjaan: number;
  minimalWaktu: number;
  jenisUjian: JenisUjian;
}

async function apiFetch<T>(endpoint: string, opts?: RequestInit): Promise<T> {
  const token = localStorage.getItem('token');
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...opts?.headers,
  };
  const res = await fetch(`${BASE_URL}${cleanEndpoint}`, { ...opts, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || data.message || `Error ${res.status}`);
  return data;
}

export const api = {
  getAll: () => apiFetch<Ujian[]>('/ujian'),

  create: (data: UjianInput) =>
    apiFetch<{ message: string; ujian: Ujian }>('/ujian', {
      method: 'POST', body: JSON.stringify(data),
    }),

  update: (id: number, data: UjianInput) =>
    apiFetch<{ message: string; ujian: Ujian }>(`/ujian/${id}`, {
      method: 'PUT', body: JSON.stringify(data),
    }),

  deleteUjian: (id: number) =>
    apiFetch(`/ujian/${id}`, { method: 'DELETE' }),

  addSoal: (data: SoalUjian) =>
    apiFetch<{ message: string; soal: SoalUjian }>('/ujian/soal', {
      method: 'POST', body: JSON.stringify(data),
    }),

  // ✅ BARU: Ambil soal ujian untuk ditampilkan saat edit
  getSoalByUjian: (ujianId: number) =>
    apiFetch<SoalUjian[]>(`/ujian/${ujianId}/soal`),

  // ✅ BARU: Hapus soal individual
  deleteSoal: (soalId: number) =>
    apiFetch(`/ujian/soal/${soalId}`, { method: 'DELETE' }),

  exportNilai: (id: number) => {
    const token = localStorage.getItem('token');
    window.open(`${BASE_URL}/ujian/${id}/export-nilai?token=${token}`, '_blank');
  },

  getMapels: () => apiFetch<MataPelajaran[]>('/mapel'),

  addJadwal: (data: JadwalUjian) =>
    apiFetch<{ message: string; jadwal: JadwalUjian }>('/jadwal', {
      method: 'POST', body: JSON.stringify(data),
    }),
};