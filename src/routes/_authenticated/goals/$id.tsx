import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, MessageSquare, Target, Activity, Loader2 } from "lucide-react";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useGoal } from "@/hooks/queries/useGoals";

export const Route = createFileRoute("/_authenticated/goals/$id")({
  component: GoalDetailPage,
});

function GoalDetailPage() {
  const { id } = Route.useParams();
  const { data: user } = useCurrentUser();
  const { data: goal, isLoading } = useGoal(id);

  const isCoach = user?.primaryRole === "coach";

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!goal) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <div className="text-muted-foreground">목표를 찾을 수 없습니다.</div>
      </div>
    );
  }

  const projectData = goal.project as any;
  const coacheeData = goal.coachee as any;
  const indicators = (goal.behavior_indicators as any[]) || [];

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto space-y-6 animate-in fade-in duration-500">
      <PageHeader
        title={goal.title}
        status={goal.status}
        breadcrumbs={`코칭 목표 관리 > ${projectData?.name || ""} > ${coacheeData?.full_name || ""}`}
        actions={
          isCoach ? (
            <Button>
              <MessageSquare className="mr-2 h-4 w-4" /> 피드백 작성
            </Button>
          ) : (
            <Button>목표 수정 요청</Button>
          )
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-2 shadow-sm border-border/50">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" /> 목표 개요 및 현황
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-secondary/50 p-4 rounded-lg border border-border/50">
              <div className="text-sm font-semibold mb-1">선정 배경</div>
              <div className="text-sm text-muted-foreground">
                {goal.description || "배경 설명이 없습니다."}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">전체 진행률</span>
                <span className="text-lg font-bold tabular-nums text-primary">0%</span>
              </div>
              <Progress value={0} className="h-3" />
            </div>

            <div className="pt-4 border-t border-border/50">
              <h3 className="text-base font-bold mb-4 flex items-center gap-2">
                <Activity className="h-5 w-5 text-success" /> 행동 지표 (Key Results)
              </h3>

              <div className="space-y-4">
                {indicators.map((ind, idx) => {
                  const target = ind.target_count || 1;
                  const current = 0; // TODO: Fetch actual progress log
                  const percent = Math.round((current / target) * 100);

                  return (
                    <div
                      key={ind.id}
                      className="p-4 rounded-lg border border-border/50 bg-background hover:border-primary/30 transition-colors"
                    >
                      <div className="flex flex-col sm:flex-row gap-4 justify-between sm:items-start mb-3">
                        <div className="flex gap-3">
                          <div className="mt-0.5 text-sm font-bold text-muted-foreground">
                            {idx + 1}.
                          </div>
                          <div>
                            <div className="text-sm font-medium leading-relaxed">
                              {ind.behavior_text}
                            </div>
                            <div className="text-xs text-muted-foreground mt-1">
                              빈도:{" "}
                              {ind.frequency === "WEEKLY"
                                ? "매주"
                                : ind.frequency === "MONTHLY"
                                  ? "매월"
                                  : "수시"}
                            </div>
                          </div>
                        </div>
                        <div className="shrink-0 text-right">
                          <div className="text-xl font-bold tabular-nums">
                            {current} / {target}
                          </div>
                          <div className="text-xs text-muted-foreground">달성 건수</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <Progress value={percent} className="h-1.5 flex-1" />
                        <span className="text-xs font-semibold tabular-nums w-8 text-right">
                          {percent}%
                        </span>
                      </div>

                      {!isCoach && (
                        <div className="mt-4 flex justify-end">
                          <Button variant="outline" size="sm">
                            <CheckCircle2 className="mr-2 h-4 w-4" /> 실적 업데이트
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="shadow-sm border-border/50 bg-card">
            <CardHeader className="pb-3 border-b border-border/50 bg-secondary/30">
              <CardTitle className="text-base flex items-center gap-2">
                <MessageSquare className="h-4 w-4" /> 코치 피드백
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="space-y-4">
                <div className="text-sm bg-primary/5 border border-primary/20 p-4 rounded-lg">
                  <div className="font-semibold text-primary mb-1">코치</div>
                  <div className="text-muted-foreground leading-relaxed">
                    목표 수립을 환영합니다. 행동 지표 실적을 꾸준히 기록해주세요.
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
