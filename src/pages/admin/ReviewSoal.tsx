import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/UI/card';
import { Button } from '@/components/UI/button';
import { useAuth } from '@/Contexts/authcontexts';
import { toast } from "sonner";
import axios from 'axios';
import { Eye, CheckCircle, XCircle, Loader2, X, Clock, ChevronDown, ChevronUp } from 'lucide-react';

interface SoalUjian {
  id: number;
  pertanyaan: string;
  tipe: 'PILIHAN_GANDA' | 'ESSAY';
  opsiA?: string;
  opsiB?: string;
  opsiC?: string;
  opsiD?: string;
  opsiE?: string;
  kunciJawaban?: string;
  bobot: number;
}

interface Ujian {
  id: number;
  judul: string;
  deskripsi?: string;
  waktuPengerjaan: number;
  status: 'MENUNGGU_REVIEW' | 'DISETUJUI' | 'DITOLAK';
  createdAt: string;
  author: {
    id: number;
    nama: string;
    email: string;
    kategoriGuru?: string;
  };
  soalUjians: SoalUjian[];
  _count: { soalUjians: number };
}

const StatusBadge = ({ status }: { status: Ujian['status'] }) => {
  if (status === 'MENUNGGU_REVIEW') return (
    <span className="px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-700 border border-orange-200">
      Menunggu Review
    </span>
  );
  if (status === 'DISETUJUI') return (
    <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 border border-green-200">
      Disetujui
    </span>
  );
  return (
    <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700 border border-red-200">
      Ditolak
    </span>
  );
};

export default function ReviewSoal() {
  const { token } = useAuth();
  const [ujians, setUjians] = useState<Ujian[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUjian, setSelectedUjian] = useState<Ujian | null>(null);
  const [expandedSoal, setExpandedSoal] = useState<number | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('SEMUA');

  const fetchUjians = async () => {
    try {
      const res = await axios.get('http://localhost:3000/api/admin/review-ujian', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUjians(res.data);
    } catch {
      toast.error("Gagal mengambil data ujian");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchUjians();
  }, [token]);

  const handleReview = async (id: number, status: 'DISETUJUI' | 'DITOLAK') => {
    const konfirmasi = window.confirm(
      status === 'DISETUJUI'
        ? 'Setujui ujian ini? Soal akan langsung tersedia untuk siswa.'
        : 'Tolak ujian ini? Guru perlu memperbaiki soal.'
    );
    if (!konfirmasi) return;

    try {
      await axios.put(`http://localhost:3000/api/admin/review-ujian/${id}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(status === 'DISETUJUI' ? 'Ujian berhasil disetujui!' : 'Ujian ditolak.');
      setSelectedUjian(null);
      fetchUjians();
    } catch {
      toast.error("Gagal memperbarui status ujian");
    }
  };

  const filtered = filterStatus === 'SEMUA'
    ? ujians
    : ujians.filter(u => u.status === filterStatus);

  const stats = {
    menunggu: ujians.filter(u => u.status === 'MENUNGGU_REVIEW').length,
    disetujui: ujians.filter(u => u.status === 'DISETUJUI').length,
    ditolak: ujians.filter(u => u.status === 'DITOLAK').length,
  };

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <Loader2 className="animate-spin h-8 w-8 text-blue-600" />
    </div>
  );

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div>
        <h1 className="text-2xl font-bold">Review Soal Semesteran</h1>
        <p className="text-sm text-muted-foreground">Periksa dan setujui soal ujian dari guru</p>
      </div>

      {/* STATISTIK */}
      <div className="grid grid-cols-3 gap-4">
        <Card
          className={`cursor-pointer transition-all ${filterStatus === 'MENUNGGU_REVIEW' ? 'ring-2 ring-orange-400' : ''}`}
          onClick={() => setFilterStatus(filterStatus === 'MENUNGGU_REVIEW' ? 'SEMUA' : 'MENUNGGU_REVIEW')}
        >
          <CardContent className="flex items-center gap-4 p-4">
            <div className="p-2 rounded-full bg-orange-100">
              <Clock className="h-5 w-5 text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.menunggu}</p>
              <p className="text-xs text-muted-foreground">Menunggu Review</p>
            </div>
          </CardContent>
        </Card>

        <Card
          className={`cursor-pointer transition-all ${filterStatus === 'DISETUJUI' ? 'ring-2 ring-green-400' : ''}`}
          onClick={() => setFilterStatus(filterStatus === 'DISETUJUI' ? 'SEMUA' : 'DISETUJUI')}
        >
          <CardContent className="flex items-center gap-4 p-4">
            <div className="p-2 rounded-full bg-green-100">
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.disetujui}</p>
              <p className="text-xs text-muted-foreground">Disetujui</p>
            </div>
          </CardContent>
        </Card>

        <Card
          className={`cursor-pointer transition-all ${filterStatus === 'DITOLAK' ? 'ring-2 ring-red-400' : ''}`}
          onClick={() => setFilterStatus(filterStatus === 'DITOLAK' ? 'SEMUA' : 'DITOLAK')}
        >
          <CardContent className="flex items-center gap-4 p-4">
            <div className="p-2 rounded-full bg-red-100">
              <XCircle className="h-5 w-5 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.ditolak}</p>
              <p className="text-xs text-muted-foreground">Ditolak</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* TABEL UJIAN */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/50 text-muted-foreground font-medium border-b">
                <tr>
                  <th className="p-4">Judul Ujian</th>
                  <th className="p-4">Guru</th>
                  <th className="p-4">Jumlah Soal</th>
                  <th className="p-4">Waktu</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-muted-foreground">
                      Tidak ada data ujian
                    </td>
                  </tr>
                ) : (
                  filtered.map((u) => (
                    <tr key={u.id} className="hover:bg-muted/20 transition-colors">
                      <td className="p-4 font-medium">{u.judul}</td>
                      <td className="p-4 text-muted-foreground">{u.author.nama}</td>
                      <td className="p-4">{u._count.soalUjians} soal</td>
                      <td className="p-4">{u.waktuPengerjaan} menit</td>
                      <td className="p-4"><StatusBadge status={u.status} /></td>
                      <td className="p-4">
                        <div className="flex justify-center gap-2">
                          {/* Tombol Lihat Detail */}
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 px-3 border-blue-200 hover:bg-blue-50 text-blue-600"
                            onClick={() => setSelectedUjian(u)}
                          >
                            <Eye className="h-3.5 w-3.5 mr-1" /> Detail
                          </Button>

                          {/* Tombol Setujui & Tolak hanya untuk MENUNGGU_REVIEW */}
                          {u.status === 'MENUNGGU_REVIEW' && (
                            <>
                              <Button
                                size="sm"
                                className="h-8 px-3 bg-green-600 hover:bg-green-700 text-white"
                                onClick={() => handleReview(u.id, 'DISETUJUI')}
                              >
                                <CheckCircle className="h-3.5 w-3.5 mr-1" /> Setujui
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 px-3 border-red-200 hover:bg-red-50 text-red-600"
                                onClick={() => handleReview(u.id, 'DITOLAK')}
                              >
                                <XCircle className="h-3.5 w-3.5 mr-1" /> Tolak
                              </Button>
                            </>
                          )}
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

      {/* MODAL DETAIL SOAL */}
      {selectedUjian && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
          <Card className="w-full max-w-3xl max-h-[90vh] flex flex-col animate-in zoom-in-95 shadow-2xl">

            {/* Header Modal */}
            <CardHeader className="flex flex-row items-start justify-between border-b sticky top-0 bg-white z-10">
              <div>
                <CardTitle className="text-lg">{selectedUjian.judul}</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  Guru: <span className="font-medium text-foreground">{selectedUjian.author.nama}</span>
                  {selectedUjian.author.kategoriGuru && (
                    <span className="ml-2 px-2 py-0.5 rounded-full text-xs bg-blue-100 text-blue-700">
                      {selectedUjian.author.kategoriGuru === 'GURU_BIDANG' ? 'Guru Bidang' : 'Guru Kejuruan'}
                    </span>
                  )}
                </p>
                <div className="flex items-center gap-3 mt-2">
                  <StatusBadge status={selectedUjian.status} />
                  <span className="text-xs text-muted-foreground">
                    {selectedUjian._count.soalUjians} soal • {selectedUjian.waktuPengerjaan} menit
                  </span>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setSelectedUjian(null)}>
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>

            {/* Isi Soal */}
            <CardContent className="overflow-y-auto flex-1 py-4 space-y-3">
              {selectedUjian.deskripsi && (
                <div className="p-3 rounded-md bg-blue-50 text-sm text-blue-800">
                  <span className="font-medium">Deskripsi: </span>{selectedUjian.deskripsi}
                </div>
              )}

              {selectedUjian.soalUjians.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">Belum ada soal ditambahkan</p>
              ) : (
                selectedUjian.soalUjians.map((soal, index) => (
                  <div key={soal.id} className="border rounded-lg overflow-hidden">

                    {/* Header Soal - bisa di-expand */}
                    <div
                      className="flex items-center justify-between p-3 bg-muted/30 cursor-pointer hover:bg-muted/50"
                      onClick={() => setExpandedSoal(expandedSoal === soal.id ? null : soal.id)}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center">
                          {index + 1}
                        </span>
                        <span className="text-sm font-medium line-clamp-1">{soal.pertanyaan}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${soal.tipe === 'PILIHAN_GANDA' ? 'bg-purple-100 text-purple-700' : 'bg-yellow-100 text-yellow-700'}`}>
                          {soal.tipe === 'PILIHAN_GANDA' ? 'PG' : 'Essay'}
                        </span>
                        <span className="text-xs text-muted-foreground">{soal.bobot} poin</span>
                        {expandedSoal === soal.id
                          ? <ChevronUp className="h-4 w-4 text-muted-foreground" />
                          : <ChevronDown className="h-4 w-4 text-muted-foreground" />
                        }
                      </div>
                    </div>

                    {/* Detail Soal (expand) */}
                    {expandedSoal === soal.id && (
                      <div className="p-4 space-y-3 bg-white">
                        <p className="text-sm font-medium">{soal.pertanyaan}</p>

                        {soal.tipe === 'PILIHAN_GANDA' && (
                          <div className="space-y-1.5">
                            {[
                              { label: 'A', value: soal.opsiA },
                              { label: 'B', value: soal.opsiB },
                              { label: 'C', value: soal.opsiC },
                              { label: 'D', value: soal.opsiD },
                              { label: 'E', value: soal.opsiE },
                            ].filter(o => o.value).map(opsi => (
                              <div
                                key={opsi.label}
                                className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm ${soal.kunciJawaban === opsi.label
                                  ? 'bg-green-100 text-green-800 font-medium border border-green-300'
                                  : 'bg-gray-50 text-gray-700'
                                  }`}
                              >
                                <span className="font-bold w-5">{opsi.label}.</span>
                                <span>{opsi.value}</span>
                                {soal.kunciJawaban === opsi.label && (
                                  <CheckCircle className="h-4 w-4 text-green-600 ml-auto" />
                                )}
                              </div>
                            ))}
                          </div>
                        )}

                        {soal.tipe === 'ESSAY' && (
                          <div className="p-3 rounded-md bg-yellow-50 text-sm text-yellow-800 border border-yellow-200">
                            Soal Essay — jawaban dinilai manual oleh guru
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}
            </CardContent>

            {/* Footer Modal - Tombol Aksi */}
            {selectedUjian.status === 'MENUNGGU_REVIEW' && (
              <div className="border-t p-4 flex justify-end gap-3 bg-white sticky bottom-0">
                <Button
                  variant="outline"
                  className="border-red-200 hover:bg-red-50 text-red-600"
                  onClick={() => handleReview(selectedUjian.id, 'DITOLAK')}
                >
                  <XCircle className="h-4 w-4 mr-2" /> Tolak Ujian
                </Button>
                <Button
                  className="bg-green-600 hover:bg-green-700 text-white"
                  onClick={() => handleReview(selectedUjian.id, 'DISETUJUI')}
                >
                  <CheckCircle className="h-4 w-4 mr-2" /> Setujui Ujian
                </Button>
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}