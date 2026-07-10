import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { KPICard, KPICardGroup } from "@/components/common/KPICardGroup";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SearchFilter } from "@/components/ui/search-filter";
import { DataTable, SortableHeader } from "@/components/ui/data-table";
import { ProgressBar } from "@/components/ui/progress-bar";
import { EmptyState } from "@/components/ui/empty-state";
import { Checkbox } from "@/components/ui/checkbox";
import {
  FolderKanban,
  Plus,
  LayoutList,
  LayoutGrid,
  TrendingUp,
  AlertCircle,
  Clock,
  MoreVertical,
  CheckCircle2,
  Calendar as CalendarIcon,
  Loader2,
} from "lucide-react";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useIsMobile } from "@/hooks/use-mobile";
import { ColumnDef } from "@tanstack/react-table";
import { DatePickerWithRange } from "@/components/ui/date-picker";
import { useProjects } from "@/hooks/queries/useProjects";
import { format } from "date-fns";

export const Route = createFileRoute("/_authenticated/projects/")({
  component: ProjectsListPage,
});

// UI View Type
interface ProjectData {
  id: string;
  name: string;
  client: string;
  type: string;
  status: string;
  coacheeCount: number;
  coachCount: number;
  progress: number;
  checkInRate: number;
  startDate: string;
  endDate: string;
  pm: string;
}

function ProjectsListPage() {
  const { data: user } = useCurrentUser();
  const isMobile = useIsMobile();
  const navigate = useNavigate();

  const [viewMode, setViewMode] = useState<"grid" | "list">(isMobile ? "grid" : "list");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string[]>([]);

  const canCreate = user?.isAdmin || user?.isPm;

  const { data: projects, isLoading } = useProjects();

  const mappedProjects: ProjectData[] = useMemo(() => {
    if (!projects) return [];
    return projects.map((p) => ({
      id: p.id,
      name: p.name,
      client: p.clients?.name || "알 수 없음",
      type: p.type || "미지정",
      status: p.status || "SETUP",
      coacheeCount: p.coacheeCount || 0,
      coachCount: p.coachCount || 0,
      progress: p.progress || 0,
      checkInRate: 0,
      startDate: p.start_date ? format(new Date(p.start_date), "yyyy-MM-dd") : "-",
      endDate: p.end_date ? format(new Date(p.end_date), "yyyy-MM-dd") : "-",
      pm: "미지정", // TODO: fetch PM details
    }));
  }, [projects]);

  // 필터링 적용된 목록
  const filteredProjects = useMemo(() => {
    return mappedProjects.filter((p) => {
      const matchSearch = p.name.includes(searchQuery) || p.client.includes(searchQuery);
      const matchStatus = statusFilter.length === 0 || statusFilter.includes(p.status);
      return matchSearch && matchStatus;
    });
  }, [mappedProjects, searchQuery, statusFilter]);

  // 테이블 컬럼 정의
  const columns: ColumnDef<ProjectData>[] = [
    {
      accessorKey: "name",
      header: ({ column }) => <SortableHeader column={column} title="프로젝트명" />,
      cell: ({ row }) => (
        <div
          className="font-medium truncate max-w-[200px] hover:text-primary transition-colors cursor-pointer"
          onClick={() => navigate({ to: `/projects/${row.original.id}` })}
        >
          {row.getValue("name")}
        </div>
      ),
    },
    {
      accessorKey: "client",
      header: ({ column }) => <SortableHeader column={column} title="고객사" />,
      cell: ({ row }) => (
        <span className="px-2 py-1 bg-secondary rounded-full text-xs text-muted-foreground">
          {row.getValue("client")}
        </span>
      ),
    },
    {
      accessorKey: "type",
      header: "유형",
    },
    {
      id: "period",
      header: "기간",
      cell: ({ row }) => (
        <div className="text-muted-foreground tabular-nums text-xs">
          {row.original.startDate} ~ <br /> {row.original.endDate}
        </div>
      ),
    },
    {
      id: "participants",
      header: "대상자",
      cell: ({ row }) => `${row.original.coacheeCount}명`,
    },
    {
      accessorKey: "progress",
      header: ({ column }) => <SortableHeader column={column} title="진행률" />,
      cell: ({ row }) => (
        <div className="w-[100px]">
          <ProgressBar value={row.getValue("progress")} thickness="sm" showValue />
        </div>
      ),
    },
    {
      accessorKey: "checkInRate",
      header: ({ column }) => <SortableHeader column={column} title="체크인" />,
      cell: ({ row }) => `${row.getValue("checkInRate")}%`,
    },
    {
      accessorKey: "status",
      header: "상태",
      cell: ({ row }) => <StatusBadge status={row.getValue("status")} />,
    },
    {
      accessorKey: "pm",
      header: "담당PM",
    },
    {
      id: "actions",
      cell: () => (
        <Button variant="ghost" size="icon_sm">
          <MoreVertical className="h-4 w-4" />
        </Button>
      ),
    },
  ];

  if (isLoading) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-[1440px] mx-auto space-y-6 md:space-y-8 animate-in fade-in duration-500">
      <PageHeader
        title="프로젝트 현황"
        description="전체 코칭 프로젝트를 조회하고 관리합니다."
        actions={
          canCreate ? (
            <Button asChild>
              <Link to="/projects/new">
                <Plus className="mr-2 h-4 w-4" /> 새 프로젝트
              </Link>
            </Button>
          ) : undefined
        }
      />

      <KPICardGroup>
        <KPICard label="전체 프로젝트" value="24" icon={<FolderKanban className="h-6 w-6" />} />
        <KPICard
          label="진행 중"
          value="12"
          icon={<TrendingUp className="h-6 w-6" />}
          trend={{ value: 15, label: "전월 대비", isPositive: true }}
        />
        <KPICard
          label="이번 주 종료 예정"
          value="3"
          icon={<Clock className="h-6 w-6" />}
          className="border-warning/50 bg-warning/5"
        />
        <KPICard label="완료" value="9" icon={<CheckCircle2 className="h-6 w-6" />} />
      </KPICardGroup>

      {/* 필터 및 검색 바 */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between bg-card p-3 rounded-lg border shadow-sm">
        <SearchFilter
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="프로젝트명, 고객사 검색"
          className="flex-1"
          activeFilterCount={statusFilter.length}
          onClearFilters={() => setStatusFilter([])}
          filters={[
            {
              key: "status",
              label: "상태",
              component: (
                <div className="flex flex-wrap gap-2">
                  {["SETUP", "READY", "IN_PROGRESS", "REVIEWING", "COMPLETED"].map((status) => (
                    <div key={status} className="flex items-center space-x-2">
                      <Checkbox
                        id={`status-${status}`}
                        checked={statusFilter.includes(status)}
                        onCheckedChange={(checked) => {
                          if (checked) setStatusFilter([...statusFilter, status]);
                          else setStatusFilter(statusFilter.filter((s) => s !== status));
                        }}
                      />
                      <label htmlFor={`status-${status}`} className="text-sm cursor-pointer">
                        <StatusBadge status={status} />
                      </label>
                    </div>
                  ))}
                </div>
              ),
            },
            {
              key: "date",
              label: "기간",
              component: <DatePickerWithRange />,
            },
          ]}
        />

        {!isMobile && (
          <div className="flex items-center p-1 bg-muted rounded-md shrink-0">
            <Button
              variant="ghost"
              size="icon_sm"
              className={`rounded-sm ${viewMode === "list" ? "bg-background shadow-sm" : ""}`}
              onClick={() => setViewMode("list")}
            >
              <LayoutList className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon_sm"
              className={`rounded-sm ${viewMode === "grid" ? "bg-background shadow-sm" : ""}`}
              onClick={() => setViewMode("grid")}
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      {/* 프로젝트 목록 */}
      {filteredProjects.length === 0 ? (
        <EmptyState
          type={searchQuery || statusFilter.length ? "filter" : "initial"}
          title={
            searchQuery || statusFilter.length ? "검색 결과가 없습니다" : "프로젝트가 없습니다"
          }
          description={
            searchQuery || statusFilter.length
              ? "필터 조건을 변경하여 다시 검색해보세요."
              : "첫 프로젝트를 생성하여 코칭을 시작해보세요."
          }
          actionLabel={
            searchQuery || statusFilter.length
              ? "필터 초기화"
              : canCreate
                ? "새 프로젝트 만들기"
                : undefined
          }
          onAction={() => {
            if (searchQuery || statusFilter.length) {
              setSearchQuery("");
              setStatusFilter([]);
            } else if (canCreate) {
              navigate({ to: "/projects/new" });
            }
          }}
        />
      ) : viewMode === "list" && !isMobile ? (
        <DataTable
          columns={columns}
          data={filteredProjects}
          onRowClick={(row) => navigate({ to: `/projects/${row.id}` })}
        />
      ) : (
        <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <Link key={project.id} to={`/projects/${project.id}`} className="block group">
              <Card className="h-full transition-all duration-300 hover:shadow-md hover:-translate-y-1 border-border/50 group-hover:border-primary/30">
                <CardContent className="p-5 sm:p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-muted-foreground px-2 py-0.5 rounded-full bg-secondary">
                          {project.client}
                        </span>
                        <StatusBadge status={project.status} />
                      </div>
                      <h3 className="text-base sm:text-lg font-bold tracking-tight group-hover:text-primary transition-colors line-clamp-2">
                        {project.name}
                      </h3>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon_sm"
                      className="text-muted-foreground shrink-0 -mr-2 -mt-2"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="space-y-4 mt-6">
                    <ProgressBar value={project.progress} showValue />

                    <div className="grid grid-cols-2 gap-3 sm:gap-4 pt-4 border-t border-border/50 text-xs sm:text-sm">
                      <div>
                        <div className="text-muted-foreground text-[11px] sm:text-xs mb-1">
                          기간
                        </div>
                        <div className="font-medium tabular-nums text-foreground/80">
                          {project.startDate} ~
                        </div>
                      </div>
                      <div>
                        <div className="text-muted-foreground text-[11px] sm:text-xs mb-1">
                          대상자 / 코치
                        </div>
                        <div className="font-medium text-foreground/80">
                          {project.coacheeCount}명 / {project.coachCount}명
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
