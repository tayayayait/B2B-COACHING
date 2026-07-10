import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Target, CheckCircle2, AlertCircle, ChevronRight, Loader2 } from "lucide-react";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useAllGoals } from "@/hooks/queries/useGoals";

export const Route = createFileRoute("/_authenticated/goals/")({
  component: GoalsListPage,
});

function GoalsListPage() {
  const { data: user } = useCurrentUser();
  const isCoachee = user?.primaryRole === "coachee";

  const { data: goals = [], isLoading } = useAllGoals(user?.id, user?.primaryRole);

  const approvedCount = goals.filter(
    (g) => g.status === "APPROVED" || g.status === "COACH_APPROVED",
  ).length;
  const revisionCount = goals.filter((g) => g.status === "REVISION_REQUESTED").length;
  // TODO: Implement actual completion logic based on progress/indicators
  const completedCount = 0;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <PageHeader
        title="코칭 목표 관리"
        description="코칭 대상자들의 핵심 목표와 행동 지표 현황을 확인합니다."
        actions={
          isCoachee ? (
            <Button asChild>
              <Link to="/goals/new">
                <Plus className="mr-2 h-4 w-4" /> 내 목표 수립하기
              </Link>
            </Button>
          ) : undefined
        }
      />

      <div className="grid gap-4 md:grid-cols-3 mb-8">
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-full text-primary">
                <Target className="h-6 w-6" />
              </div>
              <div>
                <div className="text-sm font-medium text-muted-foreground">승인된 목표</div>
                <div className="text-2xl font-bold">{approvedCount}건</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-warning/5 border-warning/20">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-warning/10 rounded-full text-warning">
                <AlertCircle className="h-6 w-6" />
              </div>
              <div>
                <div className="text-sm font-medium text-muted-foreground">수정/검토 필요</div>
                <div className="text-2xl font-bold">{revisionCount}건</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-success/5 border-success/20">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-success/10 rounded-full text-success">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <div className="text-sm font-medium text-muted-foreground">목표 달성 완료</div>
                <div className="text-2xl font-bold">{completedCount}건</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        {goals.map((goal) => {
          const projectData = goal.project as any;
          const coacheeData = goal.coachee as any;
          const indicatorData = goal.behavior_indicators as any;

          const projectName = projectData?.name || "프로젝트 미지정";
          const coacheeName = coacheeData?.full_name || "이름 없음";
          const indicatorCount = Array.isArray(indicatorData)
            ? indicatorData[0]?.count
            : indicatorData?.count || 0;

          return (
            <Link key={goal.id} to={`/goals/${goal.id}`} className="block group">
              <Card className="border-border/50 shadow-sm transition-all duration-300 hover:shadow-md hover:border-primary/30 hover:-translate-y-0.5">
                <CardContent className="p-6 flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between">
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline" className="bg-secondary">
                        {projectName}
                      </Badge>
                      {!isCoachee && (
                        <span className="text-sm font-medium text-muted-foreground ml-2">
                          대상자: <span className="text-foreground">{coacheeName}</span>
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-bold truncate group-hover:text-primary transition-colors">
                      {goal.title}
                    </h3>
                    <div className="text-sm text-muted-foreground flex items-center gap-4">
                      <span>행동 지표: {indicatorCount}개</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 w-full sm:w-auto">
                    <div className="hidden md:block w-32 space-y-1">
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>진행률</span>
                        <span>0%</span>
                      </div>
                      <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
                        <div className="h-full bg-primary" style={{ width: `0%` }} />
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4">
                      <StatusBadge status={goal.status} />
                      <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
        {goals.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">등록된 목표가 없습니다.</div>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === "COACH_APPROVED") return <Badge variant="success">코치 승인</Badge>;
  if (status === "PM_APPROVED") return <Badge variant="success">최종 승인</Badge>;
  if (status === "APPROVED") return <Badge variant="success">승인 완료</Badge>;
  if (status === "REVISION_REQUESTED") return <Badge variant="warning">수정 요청됨</Badge>;
  if (status === "SUBMITTED") return <Badge variant="info">제출 완료</Badge>;
  if (status === "DRAFT") return <Badge variant="secondary">작성 중</Badge>;
  return <Badge>{status}</Badge>;
}
