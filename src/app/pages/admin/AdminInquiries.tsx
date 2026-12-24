import { useState, useEffect, useCallback } from "react";
import { format } from "date-fns";
import { Trash2 } from "lucide-react";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { LoadingState } from "../../components/ui/LoadingState";
import { ErrorState } from "../../components/ui/ErrorState";
import { EmptyState } from "../../components/ui/EmptyState";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "../../components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "../../components/ui/select";
import type { InquiryRow, InquiryStatus } from "../../../types/database";
import { deleteInquiry, getAdminInquiries, updateInquiryStatus } from "../../../lib/supabase/queries/admin";

const statusOptions: { value: InquiryStatus; label: string; variant: "default" | "secondary" | "outline" | "destructive" }[] = [
  { value: "new", label: "신규", variant: "secondary" },
  { value: "in_progress", label: "진행중", variant: "default" },
  { value: "completed", label: "완료", variant: "outline" },
  { value: "cancelled", label: "취소", variant: "destructive" },
];

function getStatusInfo(status: string) {
  return statusOptions.find((s) => s.value === status) ?? statusOptions[0];
}

export default function AdminInquiries() {
  const [inquiries, setInquiries] = useState<(InquiryRow & { program_title?: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAdminInquiries();
      setInquiries(data);
    } catch {
      setError('문의 데이터를 불러오지 못했습니다');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleStatusChange = async (id: string, status: string) => {
    const result = await updateInquiryStatus(id, status);
    if (result.ok) {
      setInquiries((prev) =>
        prev.map((inq) => (inq.id === id ? { ...inq, status: status as InquiryStatus } : inq)),
      );
    } else {
      alert(result.error);
    }
  };

  const handleDelete = async (inquiry: InquiryRow) => {
    const confirmed = window.confirm(`${inquiry.name}님의 문의를 삭제할까요? 삭제하면 데이터베이스에서도 완전히 삭제됩니다.`);
    if (!confirmed) return;

    setDeletingId(inquiry.id);
    const result = await deleteInquiry(inquiry.id);
    setDeletingId(null);

    if (result.ok) {
      setInquiries((prev) => prev.filter((inq) => inq.id !== inquiry.id));
    } else {
      alert(result.error);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">문의 관리</h1>
        <p className="text-sm text-gray-500 mt-1">
          접수된 문의를 확인하고 상태를 관리할 수 있습니다.
          {!loading && ` (총 ${inquiries.length}건)`}
        </p>
      </div>

      {loading ? (
        <LoadingState message="문의를 불러오는 중..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : inquiries.length === 0 ? (
        <EmptyState message="접수된 문의가 없습니다" />
      ) : (
        <div data-testid="admin-inquiries-table" className="bg-white rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>이름</TableHead>
                <TableHead>연락처</TableHead>
                <TableHead>프로그램</TableHead>
                <TableHead className="min-w-[200px]">내용</TableHead>
                <TableHead>접수일</TableHead>
                <TableHead className="w-32">상태</TableHead>
                <TableHead className="w-20 text-right">삭제</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {inquiries.map((inq) => {
                const statusInfo = getStatusInfo(inq.status);
                return (
                  <TableRow key={inq.id}>
                    <TableCell className="font-medium">{inq.name}</TableCell>
                    <TableCell className="text-gray-600">{inq.phone}</TableCell>
                    <TableCell className="text-gray-600">
                      {inq.program_title ?? "-"}
                    </TableCell>
                    <TableCell className="text-gray-600 max-w-[300px]">
                      <p className="truncate">{inq.message ?? "-"}</p>
                    </TableCell>
                    <TableCell className="text-gray-500 text-xs">
                      {format(new Date(inq.created_at), "yyyy.MM.dd HH:mm")}
                    </TableCell>
                    <TableCell>
                      <Select
                        value={inq.status}
                        onValueChange={(value) => handleStatusChange(inq.id, value)}
                      >
                        <SelectTrigger className="h-8 text-xs w-28">
                          <SelectValue>
                            <Badge variant={statusInfo.variant} className="text-xs">
                              {statusInfo.label}
                            </Badge>
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          {statusOptions.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`${inq.name} 문의 삭제`}
                        title="문의 삭제"
                        disabled={deletingId === inq.id}
                        onClick={() => void handleDelete(inq)}
                        className="h-8 w-8 text-red-600 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 size={16} />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
