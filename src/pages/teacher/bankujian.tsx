import { useState } from "react";
import { Plus, Search, Filter, FileText, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/UI/button";
import { Input } from "@/components/UI/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/UI/card";
import { Badge } from "@/components/UI/badge";
import { AppLayout } from "@/components/applayout";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/UI/dialog";
import { Label } from "@/components/UI/label";
import { Textarea } from "@/components/UI/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/UI/select";

interface Soal {
  id: number;
  pertanyaan: string;
  tipe: "Pilihan Ganda" | "Essay";
  mapel: string;
  kelas: string;
}

const mockSoal: Soal[] = [
  { id: 1, pertanyaan: "Berapakah hasil dari 2 + 2?", tipe: "Pilihan Ganda", mapel: "Matematika", kelas: "10" },
  { id: 2, pertanyaan: "Jelaskan hukum Newton pertama!", tipe: "Essay", mapel: "Fisika", kelas: "11" },
  { id: 3, pertanyaan: "Siapakah presiden pertama Indonesia?", tipe: "Pilihan Ganda", mapel: "Sejarah", kelas: "10" },
  { id: 4, pertanyaan: "Tuliskan rumus kimia air!", tipe: "Pilihan Ganda", mapel: "Kimia", kelas: "12" },
  { id: 5, pertanyaan: "Jelaskan proses fotosintesis secara detail!", tipe: "Essay", mapel: "Biologi", kelas: "11" },
];

export default function BankSoal() {
  const [search, setSearch] = useState("");
  const [soalList] = useState<Soal[]>(mockSoal);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [tipeSoal, setTipeSoal] = useState<string>("pg");

  const filtered = soalList.filter(
    (s) =>
      s.pertanyaan.toLowerCase().includes(search.toLowerCase()) ||
      s.mapel.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Bank Soal</h2>
            <p className="text-muted-foreground">Kelola semua soal ujian Anda</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Tambah Soal
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Tambah Soal Baru</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Mata Pelajaran</Label>
                    <Select>
                      <SelectTrigger><SelectValue placeholder="Pilih mapel" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="matematika">Matematika</SelectItem>
                        <SelectItem value="fisika">Fisika</SelectItem>
                        <SelectItem value="kimia">Kimia</SelectItem>
                        <SelectItem value="biologi">Biologi</SelectItem>
                        <SelectItem value="sejarah">Sejarah</SelectItem>
                        <SelectItem value="bindo">B. Indonesia</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Kelas</Label>
                    <Select>
                      <SelectTrigger><SelectValue placeholder="Pilih kelas" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="10">Kelas 10</SelectItem>
                        <SelectItem value="11">Kelas 11</SelectItem>
                        <SelectItem value="12">Kelas 12</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Tipe Soal</Label>
                  <Select value={tipeSoal} onValueChange={setTipeSoal}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pg">Pilihan Ganda</SelectItem>
                      <SelectItem value="essay">Essay</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Pertanyaan</Label>
                  <Textarea placeholder="Tulis pertanyaan di sini..." rows={3} />
                </div>

                {tipeSoal === "pg" && (
                  <div className="space-y-3">
                    <Label>Opsi Jawaban</Label>
                    {["A", "B", "C", "D", "E"].map((opt) => (
                      <div key={opt} className="flex items-center gap-2">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground">
                          {opt}
                        </span>
                        <Input placeholder={`Jawaban ${opt}`} />
                      </div>
                    ))}
                    <div className="space-y-2">
                      <Label>Kunci Jawaban</Label>
                      <Select>
                        <SelectTrigger><SelectValue placeholder="Pilih jawaban benar" /></SelectTrigger>
                        <SelectContent>
                          {["A", "B", "C", "D", "E"].map((opt) => (
                            <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}

                {tipeSoal === "essay" && (
                  <div className="space-y-2">
                    <Label>Panduan Jawaban</Label>
                    <Textarea placeholder="Tulis panduan jawaban..." rows={3} />
                  </div>
                )}

                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button>
                  <Button onClick={() => setDialogOpen(false)}>Simpan Soal</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Search & Filter */}
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Cari soal..."
              className="pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button variant="outline" className="gap-2">
            <Filter className="h-4 w-4" />
            Filter
          </Button>
        </div>

        {/* Soal List */}
        <div className="space-y-3">
          {filtered.map((soal) => (
            <Card key={soal.id} className="border-0 shadow-sm transition-shadow hover:shadow-md">
              <CardContent className="flex items-start justify-between p-5">
                <div className="flex gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{soal.pertanyaan}</p>
                    <div className="mt-2 flex gap-2">
                      <Badge variant="secondary">{soal.mapel}</Badge>
                      <Badge variant="outline">Kelas {soal.kelas}</Badge>
                      <Badge className={soal.tipe === "Pilihan Ganda" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}>
                        {soal.tipe}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}