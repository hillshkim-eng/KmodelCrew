import { useState, useEffect, useCallback } from "react";
import { Plus, Pencil, Trash2, ChevronUp, ChevronDown, Save, Upload, X } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Textarea } from "../../components/ui/textarea";
import { LoadingState } from "../../components/ui/LoadingState";
import { ErrorState } from "../../components/ui/ErrorState";
import { EmptyState } from "../../components/ui/EmptyState";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "../../components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "../../components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "../../components/ui/alert-dialog";
import { Badge } from "../../components/ui/badge";
import type { LegacyProgramRow } from "../../../types/database";
type ProgramRow = LegacyProgramRow;
import {
  getAdminPrograms, createProgram, updateProgram, deleteProgram, uploadImage,
} from "../../../lib/supabase/queries/admin";

const emptyForm = {
  title: "",
  subtitle: "",
  target_audience: "",
  duration_weeks: 12,
  capacity: 15,
  price_krw: null as number | null,
  tuition_label: "상담 후 안내",
  thumbnail_url: "",
  description: "",
  instructor_id: null as string | null,
  is_active: true,
  display_order: 1,
  starts_at: null as string | null,
};

type FormData = typeof emptyForm;

export default function AdminPrograms() {
  const [programs, setPrograms] = useState<ProgramRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormData>({ ...emptyForm });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [orderChanged, setOrderChanged] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAdminPrograms();
      setPrograms(data);
    } catch {
      setError('프로그램 데이터를 불러오지 못했습니다');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => {
    setEditingId(null);
    const maxOrder = programs.reduce((max, p) => Math.max(max, p.display_order), 0);
    setForm({ ...emptyForm, display_order: maxOrder + 1 });
    setDialogOpen(true);
  };

  const openEdit = (p: ProgramRow) => {
    setEditingId(p.id);
    setForm({
      title: p.title,
      subtitle: p.subtitle ?? "",
      target_audience: p.target_audience,
      duration_weeks: p.duration_weeks,
      capacity: p.capacity,
      price_krw: p.price_krw,
      tuition_label: p.tuition_label ?? "",
      thumbnail_url: p.thumbnail_url ?? "",
      description: p.description,
      instructor_id: p.instructor_id,
      is_active: p.is_active,
      display_order: p.display_order,
      starts_at: p.starts_at,
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    const payload = {
      ...form,
      subtitle: form.subtitle || null,
      tuition_label: form.tuition_label || null,
      thumbnail_url: form.thumbnail_url || null,
    };

    const result = editingId
      ? await updateProgram(editingId, payload)
      : await createProgram(payload);

    if (result.ok) {
      setDialogOpen(false);
      await load();
    } else {
      alert(result.error);
    }
    setSaving(false);
  };

  const handleMove = (index: number, direction: 'up' | 'down') => {
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    if (swapIndex < 0 || swapIndex >= programs.length) return;
    const updated = [...programs];
    [updated[index], updated[swapIndex]] = [updated[swapIndex], updated[index]];
    updated.forEach((p, i) => { p.display_order = i + 1; });
    setPrograms(updated);
    setOrderChanged(true);
  };

  const handleSaveOrder = async () => {
    setSavingOrder(true);
    try {
      await Promise.all(
        programs.map((p) => updateProgram(p.id, { display_order: p.display_order }))
      );
      setOrderChanged(false);
      await load();
    } catch {
      alert('순서 저장에 실패했습니다');
    }
    setSavingOrder(false);
  };

  const handleThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const result = await uploadImage("site", file);
    if (result.url) {
      setForm((prev) => ({ ...prev, thumbnail_url: result.url! }));
    } else {
      alert(result.error);
    }
    setUploading(false);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const result = await deleteProgram(deleteId);
    if (result.ok) {
      setDeleteId(null);
      await load();
    } else {
      alert(result.error);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">프로그램 관리</h1>
          <p className="text-sm text-gray-500 mt-1">프로그램을 추가, 수정, 삭제할 수 있습니다.</p>
        </div>
        <div className="flex gap-2">
          {orderChanged && (
            <Button onClick={handleSaveOrder} disabled={savingOrder} variant="default" className="bg-blue-600 hover:bg-blue-700">
              <Save size={16} />
              {savingOrder ? "저장 중..." : "순서 저장"}
            </Button>
          )}
          <Button onClick={openCreate}>
            <Plus size={16} />
            추가
          </Button>
        </div>
      </div>

      {loading ? (
        <LoadingState message="프로그램을 불러오는 중..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : programs.length === 0 ? (
        <EmptyState message="등록된 프로그램이 없습니다" />
      ) : (
        <div data-testid="admin-programs-table" className="bg-white rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-20">순서</TableHead>
                <TableHead>제목</TableHead>
                <TableHead>대상</TableHead>
                <TableHead className="w-20">기간</TableHead>
                <TableHead className="w-20">상태</TableHead>
                <TableHead className="w-24 text-right">작업</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {programs.map((p, idx) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <span className="text-gray-500 w-5 text-center">{p.display_order}</span>
                      <div className="flex flex-col">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-5 w-5"
                          disabled={idx === 0}
                          onClick={() => handleMove(idx, 'up')}
                        >
                          <ChevronUp size={12} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-5 w-5"
                          disabled={idx === programs.length - 1}
                          onClick={() => handleMove(idx, 'down')}
                        >
                          <ChevronDown size={12} />
                        </Button>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {p.thumbnail_url ? (
                        <img src={p.thumbnail_url} alt="" className="w-10 h-10 rounded object-cover shrink-0" />
                      ) : (
                        <div className="w-10 h-10 rounded bg-gray-100 shrink-0" />
                      )}
                      <span className="font-medium">{p.title}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-gray-600">{p.target_audience}</TableCell>
                  <TableCell>{p.duration_weeks}주</TableCell>
                  <TableCell>
                    <Badge variant={p.is_active ? "default" : "secondary"}>
                      {p.is_active ? "활성" : "비활성"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(p)}>
                        <Pencil size={14} />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleteId(p.id)}>
                        <Trash2 size={14} className="text-red-500" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? "프로그램 수정" : "프로그램 추가"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>제목 *</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>부제목</Label>
              <Input value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>대상</Label>
              <Input value={form.target_audience} onChange={(e) => setForm({ ...form, target_audience: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>기간 (주)</Label>
                <Input type="number" value={form.duration_weeks} onChange={(e) => setForm({ ...form, duration_weeks: Number(e.target.value) })} />
              </div>
              <div className="space-y-2">
                <Label>정원</Label>
                <Input type="number" value={form.capacity ?? ""} onChange={(e) => setForm({ ...form, capacity: e.target.value ? Number(e.target.value) : null })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>수업료 안내</Label>
              <Input value={form.tuition_label ?? ""} onChange={(e) => setForm({ ...form, tuition_label: e.target.value })} placeholder="상담 후 안내" />
            </div>
            <div className="space-y-2">
              <Label>설명</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
            </div>
            <div className="space-y-2">
              <Label>썸네일 이미지</Label>
              {form.thumbnail_url ? (
                <div className="relative inline-block">
                  <img
                    src={form.thumbnail_url}
                    alt="썸네일 미리보기"
                    className="w-full max-h-48 object-cover rounded-md border"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute top-1 right-1 h-6 w-6"
                    onClick={() => setForm({ ...form, thumbnail_url: "" })}
                  >
                    <X size={12} />
                  </Button>
                </div>
              ) : (
                <div className="border-2 border-dashed rounded-md p-6 text-center">
                  <Button variant="outline" className="relative" disabled={uploading}>
                    <Upload size={14} />
                    {uploading ? "업로드 중..." : "이미지 업로드"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleThumbnailUpload}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                  </Button>
                  <p className="text-xs text-gray-400 mt-2">JPG, PNG 파일</p>
                </div>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>표시 순서</Label>
                <Input type="number" value={form.display_order} onChange={(e) => setForm({ ...form, display_order: Number(e.target.value) })} />
              </div>
              <div className="flex items-end gap-2 pb-0.5">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                    className="rounded"
                  />
                  활성화
                </label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>취소</Button>
            <Button onClick={handleSave} disabled={saving || !form.title.trim()}>
              {saving ? "저장 중..." : "저장"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>프로그램 삭제</AlertDialogTitle>
            <AlertDialogDescription>
              이 프로그램을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>취소</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              삭제
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
