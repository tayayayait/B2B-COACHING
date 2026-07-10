import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Calendar, Clock, Video, FileText } from "lucide-react";
import { useSessions } from "@/hooks/queries/useSessions";
import { useProject } from "@/hooks/queries/useProjects";
import { format } from "date-fns";
import { ko } from "date-fns/locale";

export const Route = createFileRoute("/_authenticated/projects/$id/sessions")({
  component: ProjectSessionsPage,
});

function ProjectSessionsPage() {
  const { id } = Route.useParams();

  const { data: project, isLoading: isProjectLoading } = useProject(id);
  const { data: sessions, isLoading: isSessionsLoading } = useSessions(id);

  if (isProjectLoading || isSessionsLoading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="p-6 md:p-8 max-w-7xl mx-auto">
        <div className="text-muted-foreground text-center py-12">프로젝트를 찾을 수 없습니다.</div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <PageHeader
        title={`${project.name} - 코칭 세션 목록`}
        description="이 프로젝트에 속한 모든 코칭 세션을 관리합니다."
        breadcrumbs={`프로젝트 관리 > ${project.name} > 세션`}
        actions={
          <Button>
            <Calendar className="mr-2 h-4 w-4" /> 세션 일괄 생성
          </Button>
        }
      />

      <div className="space-y-4">
        {sessions?.map((session) => (
          <Card
            key={session.id}
            className="border-border/50 shadow-sm transition-all duration-300 hover:shadow-md hover:border-primary/30"
          >
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row gap-6 justify-between md:items-center">
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className="bg-secondary font-semibold text-sm">
                      {session.session_number}회차 세션
                    </Badge>
                    <StatusBadge status={session.status} />
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-4 w-4" />
                      {session.scheduled_at
                        ? format(new Date(session.scheduled_at), "yyyy년 MM월 dd일", { locale: ko })
                        : "일정 미정"}
                    </div>
                    {session.duration_minutes && (
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-4 w-4" />
                        {session.duration_minutes}분
                      </div>
                    )}
                    <div className="flex items-center gap-1.5 font-medium text-foreground">
                      대상자: {session.coachee?.full_name || "미정"}
                    </div>
                    <div className="flex items-center gap-1.5 font-medium text-foreground">
                      코치: {session.coach?.full_name || "미정"}
                    </div>
                  </div>

                  {session.agenda && (
                    <p className="text-sm text-foreground mt-2">{session.agenda}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                  <Button variant="outline" size="sm" asChild>
                    <Link to={`/sessions/${session.id}`}>
                      <Video className="mr-2 h-4 w-4" /> 세션 상세
                    </Link>
                  </Button>
                  <Button size="sm" asChild>
                    <Link to={`/sessions/${session.id}/log`}>
                      <FileText className="mr-2 h-4 w-4" /> 코칭 로그
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {(!sessions || sessions.length === 0) && (
          <div className="text-center py-12 bg-secondary/20 rounded-lg border border-border/50">
            <Calendar className="mx-auto h-12 w-12 text-muted-foreground mb-3 opacity-50" />
            <h3 className="text-lg font-medium text-foreground">등록된 세션이 없습니다</h3>
            <p className="text-sm text-muted-foreground mt-1">
              이 프로젝트의 코칭 세션을 등록해주세요.
            </p>
            <Button className="mt-4" variant="outline">
              <Calendar className="mr-2 h-4 w-4" /> 첫 세션 만들기
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === "COMPLETED") return <Badge variant="success">완료됨</Badge>;
  if (status === "SCHEDULED") return <Badge variant="info">예정됨</Badge>;
  if (status === "CANCELLED") return <Badge variant="destructive">취소됨</Badge>;
  if (status === "DRAFT") return <Badge variant="secondary">임시저장</Badge>;
  return <Badge>{status}</Badge>;
}
