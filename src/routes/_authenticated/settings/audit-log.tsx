import { createFileRoute } from "@tanstack/react-router";
import { useAuditLogs } from "@/hooks/queries/useAuditLogs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, History } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_authenticated/settings/audit-log")({
  component: AuditLogPage,
});

function AuditLogPage() {
  // 전체 감사 로그 조회를 위해 tenantId 파라미터 없이 호출
  const { data: logs, isLoading, error } = useAuditLogs();

  if (isLoading) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold tracking-tight">감사 로그</h1>
        <div className="space-y-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold tracking-tight">감사 로그</h1>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>오류</AlertTitle>
          <AlertDescription>
            감사 로그를 불러오는 중 오류가 발생했습니다.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold tracking-tight">감사 로그</h1>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[180px]">발생 일시</TableHead>
              <TableHead>행위자 ID</TableHead>
              <TableHead>액션</TableHead>
              <TableHead>대상 리소스</TableHead>
              <TableHead>세부 정보</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs && logs.length > 0 ? (
              logs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="whitespace-nowrap">
                    {new Date(log.created_at).toLocaleString()}
                  </TableCell>
                  <TableCell className="font-medium">
                    {log.user_id ? (
                      <span className="text-xs">{log.user_id}</span>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="uppercase text-xs font-mono">
                      {log.action}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {log.resource_type}{" "}
                    {log.resource_id && (
                      <span className="text-xs text-muted-foreground ml-1 block">
                        ({log.resource_id})
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    {log.details ? (
                      <pre className="text-xs bg-muted p-2 rounded-md overflow-x-auto max-w-xs">
                        {JSON.stringify(log.details, null, 2)}
                      </pre>
                    ) : (
                      "-"
                    )}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  감사 로그가 없습니다.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
