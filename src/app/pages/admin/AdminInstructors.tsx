import { useState, useEffect, useCallback } from "react";
import { Plus, Pencil, Trash2, Upload, ChevronUp, ChevronDown, Save } from "lucide-react";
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
import type { Instructor } from "../../../types/database";
import {
  getAdminInstructors, createInstructor, updateInstructor, deleteInstructor, uploadImage,
} from "../../../lib/supabase/queries/admin";

const emptyForm = {
  name: "",
  role: "",
  bio: "",
  photo_url: "",
  is_active: true,
  display_order: 1,
};

type FormData = typeof emptyForm;

export default function AdminInstructors() {
  const [instructors, setInstructors] = useState<Instructor[]>([]);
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
      const data = await getAdminInstructors();
      setInstructors(data);
    } catch {
      setError('강사 데이터를 불러오지 못했습니다');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => {
    setEditingId(null);
    const maxOrder = instructors.reduce((max, i) => Math.max(max, i.display_order), 0);
    setForm({ ...emptyForm, display_order: maxOrder + 1 });
    setDialogOpen(true);
  };

  const openEdit = (inst: Instructor) => {
    setEditingId(inst.id);
    setForm({
      name: inst.name,
      role: inst.role,
      bio: inst.bio ?? "",
      photo_url: inst.photo_url ?? "",
      is_active: inst.is_active,
      display_order: inst.display_order,
    });
    setDialogOpen(true);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const result = await uploadImage("instructors", file);
    if (result.url) {
      setForm((prev) => ({ ...prev, photo_url: result.url! }));
    } else {
      alert(result.error);
    }
    setUploading(false);
  };

  const handleSave = async () => {
    setSaving(true);
    const payload = {
      ...form,
      bio: form.bio || null,
      photo_url: form.photo_url || null,
    };

    const result = editingId
      ? await updateInstructor(editingId, payload)
      : await createInstructor(payload);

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
    if (swapIndex < 0 || swapIndex >= instructors.length) return;
    const updated = [...instructors];
    [updated[index], updated[swapIndex]] = [updated[swapIndex], updated[index]];
    // Reassign display_order based on new position
    updated.forEach((inst, i) => { inst.display_order = i + 1; });
    setInstructors(updated);
    setOrderChanged(true);
  };

  const handleSaveOrder = async () => {
    setSavingOrder(true);
    try {
      await Promise.all(
        instructors.map((inst) =>
          updateInstructor(inst.id, { display_order: inst.display_order })
        )
      );
      setOrderChanged(false);
      await load();
    } catch {
      alert('순서 저장에 실패했습니다');
    }
    setSavingOrder(false);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const result = await deleteInstructor(deleteId);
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
          <h1 className="text-2xl font-bold">강사진 관리</h1>
          <p className="text-sm text-gray-500 mt-1">강사 정보를 추가, 수정, 삭제할 수 있습니다.</p>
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
        <LoadingState message="강사 정보를 불러오는 중..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : instructors.length === 0 ? (
        <EmptyState message="등록된 강사가 없습니다" />
      ) : (
        <div data-testid="admin-instructors-table" className="bg-white rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-20">순서</TableHead>
                <TableHead className="w-16">사진</TableHead>
                <TableHead>이름</TableHead>
                <TableHead>역할</TableHead>
                <TableHead className="w-20">상태</TableHead>
                <TableHead className="w-24 text-right">작업</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {instructors.map((inst, idx) => (
                <TableRow key={inst.id}>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <span className="text-gray-500 w-5 text-center">{inst.display_order}</span>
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
                          disabled={idx === instructors.length - 1}
                          onClick={() => handleMove(idx, 'down')}
                        >
                          <ChevronDown size={12} />
                        </Button>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {inst.photo_url ? (
                      <img src={inst.photo_url} alt={inst.name} className="w-10 h-10 rounded-full object-cover" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 text-xs">N/A</div>
                    )}
                  </TableCell>
                  <TableCell className="font-medium">{inst.name}</TableCell>
                  <TableCell className="text-gray-600">{inst.role}</TableCell>
                  <TableCell>
                    <Badge variant={inst.is_active ? "default" : "secondary"}>
                      {inst.is_active ? "활성" : "비활성"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(inst)}>
                        <Pencil size={14} />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleteId(inst.id)}>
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
            <DialogTitle>{editingId ? "강사 수정" : "강사 추가"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>이름 *</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>역할 *</Label>
              <Input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="Runway Coach" />
            </div>
            <div className="space-y-2">
              <Label>소개</Label>
              <Textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} rows={3} />
            </div>
            <div className="space-y-2">
              <Label>사진</Label>
              {form.photo_url && (
                <img src={form.photo_url} alt="preview" className="w-20 h-20 rounded-lg object-cover" />
              )}
              <div className="flex gap-2">
                <Input
                  value={form.photo_url}
                  onChange={(e) => setForm({ ...form, photo_url: e.target.value })}
                  placeholder="사진 URL 또는 업로드"
                  className="flex-1"
                />
                <Button variant="outline" size="default" className="relative" disabled={uploading}>
                  <Upload size={14} />
                  {uploading ? "..." : "업로드"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </Button>
              </div>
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
            <Button onClick={handleSave} disabled={saving || !form.name.trim() || !form.role.trim()}>
              {saving ? "저장 중..." : "저장"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>강사 삭제</AlertDialogTitle>
            <AlertDialogDescription>
              이 강사를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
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
