import { createFileRoute, Link, Outlet, useLocation } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusBadge } from "@/components/common/StatusBadge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  CheckCircle2,
  Circle,
  Settings,
  Users,
  BookOpen,
  CalendarDays,
  Target,
  ArrowRight,
  ChevronDown,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useProject, useUpdateProjectStatus, ProjectWithClient } from "@/hooks/queries/useProjects";
import { format } from "date-fns";

export const Route = createFileRoute("/_authenticated/projects/$id")({
  component: ProjectOverviewLayout,
});

function ProjectOverviewLayout() {
  const { id } = Route.useParams();
  const location = useLocation();

  const currentTab = location.pathname.split("/").pop() || "";
  const activeTab = ["participants", "matching", "materials", "schedule"].includes(currentTab)
    ? currentTab
    : "overview";

  const { data: project, isLoading } = useProject(id);
  const updateStatus = useUpdateProjectStatus();

  if (isLoading) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center flex-col gap-4">
        <div className="text-xl font-bold">프로젝트를 찾을 수 없습니다.</div>
        <Button asChild>
          <Link to="/projects">목록으로 돌아가기</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
        <PageHeader
          title={project.name}
          status={project.status || "SETUP"}
          breadcrumbs={
            <div className="flex items-center gap-1 text-xs sm:text-sm">
              <Link to="/projects" className="hover:text-foreground transition-colors">프로젝트</Link>
              <span className="opacity-50">&gt;</span>
              <span>{project.clients?.name || "고객사 미정"}</span>
              <span className="opacity-50">&gt;</span>
              <span className="text-foreground font-medium">{project.name}</span>
            </div>
          }
          className="mb-0"
        />
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" disabled={updateStatus.isPending}>
                상태 변경 <ChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => updateStatus.mutate({ id, status: "SETUP" })}>
                <StatusBadge status="SETUP" className="mr-2" /> 준비 중
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => updateStatus.mutate({ id, status: "READY" })}>
                <StatusBadge status="READY" className="mr-2" /> 시작 대기
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => updateStatus.mutate({ id, status: "IN_PROGRESS" })}>
                <StatusBadge status="IN_PROGRESS" className="mr-2" /> 진행 중
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => updateStatus.mutate({ id, status: "REVIEWING" })}>
                <StatusBadge status="REVIEWING" className="mr-2" /> 검토 중
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => updateStatus.mutate({ id, status: "COMPLETED" })}>
                <StatusBadge status="COMPLETED" className="mr-2" /> 완료
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" size="sm" asChild>
            <Link to={`/projects/${id}/settings`}>
              <Settings className="mr-2 h-4 w-4" /> 설정
            </Link>
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} className="w-full">
        <TabsList className="bg-secondary/50 p-1 w-full sm:w-auto overflow-x-auto flex whitespace-nowrap justify-start">
          <TabsTrigger value="overview" asChild>
            <Link to={`/projects/${id}`}>개요</Link>
          </TabsTrigger>
          <TabsTrigger value="participants" asChild>
            <Link to={`/projects/${id}/participants`}>참여자 관리</Link>
          </TabsTrigger>
          <TabsTrigger value="matching" asChild>
            <Link to={`/projects/${id}/matching`}>코치 매칭</Link>
          </TabsTrigger>
          <TabsTrigger value="materials" asChild>
            <Link to={`/projects/${id}/materials`}>자료함</Link>
          </TabsTrigger>
          <TabsTrigger value="schedule" asChild>
            <Link to={`/projects/${id}/schedule`}>일정 관리</Link>
          </TabsTrigger>
          <TabsTrigger value="execution" asChild>
            <Link to={`/projects/${id}/execution`}>실행 과제</Link>
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Outlet for sub-routes, or default overview if exactly at /projects/$id */}
      {activeTab === "overview" ? <ProjectOverviewContent project={project} /> : <Outlet />}
    </div>
  );
}

function ProjectOverviewContent({ project }: { project: ProjectWithClient }) {
  const checks = [
    { label: "계약서 업로드 및 서명", completed: true },
    { label: "참여자(코치/대상자) 초대", completed: true },
    { label: "코치-대상자 매칭 완료", completed: false },
    { label: "킥오프 미팅 일정 확정", completed: false },
  ];

  const startDateStr = project.start_date
    ? format(new Date(project.start_date), "yyyy.MM.dd")
    : "미정";
  const endDateStr = project.end_date ? format(new Date(project.end_date), "yyyy.MM.dd") : "미정";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
      {/* 왼쪽 메인 컬럼 */}
      <div className="lg:col-span-2 space-y-6">
        <Card className="shadow-sm border-border/50">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">프로젝트 요약 정보</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-sm">
              <div className="space-y-1">
                <div className="text-muted-foreground text-xs">고객사</div>
                <div className="font-semibold text-base">{project.clients?.name || "-"}</div>
              </div>
              <div className="space-y-1">
                <div className="text-muted-foreground text-xs">기간</div>
                <div className="font-semibold text-base">
                  {startDateStr} ~ {endDateStr}
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-muted-foreground text-xs">인원 (코치/대상자)</div>
                <div className="font-semibold text-base">
                  {project.coachCount || 0}명 / {project.coacheeCount || 0}명
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-muted-foreground text-xs">담당 PM</div>
                <div className="font-semibold flex items-center gap-2">
                  <div className="h-6 w-6 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
                    PM
                  </div>
                  미지정
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-border/50">
              <div className="flex justify-between items-end mb-2">
                <div className="text-sm font-medium">전체 진행률</div>
                <div className="text-right">
                  <span className="text-2xl font-bold tabular-nums text-primary">
                    {project.progress || 0}%
                  </span>
                  <span className="text-xs text-muted-foreground ml-2">계산 필요</span>
                </div>
              </div>
              <div className="h-3 w-full bg-secondary rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-1000"
                  style={{ width: `${project.progress || 0}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border/50">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-muted-foreground" /> 최근 타임라인
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
              <div className="text-center text-sm text-muted-foreground py-4">
                활동 기록이 없습니다.
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 오른쪽 사이드바 */}
      <div className="space-y-6">
        <Card className="shadow-sm border-primary/20 bg-primary/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2 text-primary">
              <CheckCircle2 className="h-5 w-5" />
              필수 체크리스트
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {checks.map((check, i) => (
                <div key={i} className="flex items-start gap-3 group cursor-pointer">
                  {check.completed ? (
                    <CheckCircle2 className="h-5 w-5 text-primary shrink-0 transition-colors" />
                  ) : (
                    <Circle className="h-5 w-5 text-muted-foreground shrink-0 group-hover:text-primary transition-colors" />
                  )}
                  <span
                    className={cn(
                      "text-sm transition-colors",
                      check.completed
                        ? "text-foreground line-through opacity-70"
                        : "text-foreground group-hover:text-primary",
                    )}
                  >
                    {check.label}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">빠른 실행</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button variant="outline" className="w-full justify-between" asChild>
              <Link to={`/projects/${project.id}/participants`}>
                참여자 일괄 초대 <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-between" asChild>
              <Link to={`/projects/${project.id}/schedule`}>
                세션 일정 일괄 등록 <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-between" asChild>
              <Link to={`/projects/${project.id}/materials`}>
                결과 보고서 다운로드 <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
