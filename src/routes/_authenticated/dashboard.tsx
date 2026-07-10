import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FolderKanban, Target, Calendar, CheckSquare, ArrowRight, Activity, Users } from "lucide-react";
import { useCurrentUser } from "@/hooks/use-current-user";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: Dashboard,
});

const STATUS_LABEL: Record<string, string> = {
  DRAFT: "준비",
  ACTIVE: "진행 중",
  COMPLETED: "완료",
  ARCHIVED: "보관",
};

function Dashboard() {
  const { authUser } = Route.useRouteContext();
  const { data: user, isLoading: isUserLoading } = useCurrentUser();

  const stats = useQuery({
    queryKey: ["dashboard", authUser.id],
    queryFn: async () => {
      const [projects, goals, sessions, actions] = await Promise.all([
        supabase
          .from("projects")
          .select("id,name,status,type,updated_at")
          .order("updated_at", { ascending: false })
          .limit(5),
        supabase.from("goals").select("id", { count: "exact", head: true }),
        supabase
          .from("sessions")
          .select("id,scheduled_at,agenda,status,project_id")
          .gte("scheduled_at", new Date().toISOString())
          .order("scheduled_at")
          .limit(5),
        supabase
          .from("action_items")
          .select("id,title,due_date,status,progress")
          .in("status", ["PENDING", "IN_PROGRESS"])
          .order("due_date", { ascending: true })
          .limit(5),
      ]);
      return {
        projects: projects.data ?? [],
        goalCount: goals.count ?? 0,
        upcomingSessions: sessions.data ?? [],
        openActions: actions.data ?? [],
      };
    },
  });

  if (isUserLoading || stats.isLoading) {
    return (
      <div className="p-6 md:p-10 space-y-8 max-w-6xl">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  const s = stats.data;
  const role = user?.primaryRole || "coachee";

  return (
    <div className="p-6 md:p-10 space-y-8 max-w-6xl">
      <header>
        <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">대시보드</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {role === "admin" || role === "pm"
            ? "전체 시스템 현황을 한눈에 확인하세요."
            : role === "coach"
            ? "진행 중인 코칭 현황과 일정을 확인하세요."
            : "나의 목표 달성과 학습 현황을 확인하세요."}
        </p>
      </header>

      {/* Role-specific Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {(role === "admin" || role === "pm") && (
          <>
            <StatCard icon={FolderKanban} label="전체 프로젝트" value={s?.projects.length ?? 0} />
            <StatCard icon={Users} label="활성 코치/대상자" value={12} /> {/* Placeholder data */}
            <StatCard icon={Activity} label="진행률 평균" value={78} suffix="%" />
            <StatCard icon={Calendar} label="이번 달 세션" value={s?.upcomingSessions.length ?? 0} />
          </>
        )}
        
        {role === "coach" && (
          <>
            <StatCard icon={Users} label="내 코칭 대상자" value={5} /> {/* Placeholder data */}
            <StatCard icon={Calendar} label="예정 세션" value={s?.upcomingSessions.length ?? 0} />
            <StatCard icon={FolderKanban} label="진행 프로젝트" value={s?.projects.length ?? 0} />
            <StatCard icon={CheckSquare} label="피드백 대기" value={2} /> {/* Placeholder data */}
          </>
        )}

        {(role === "coachee" || role === "client_hr") && (
          <>
            <StatCard icon={Target} label="목표" value={s?.goalCount ?? 0} />
            <StatCard icon={Calendar} label="다음 세션" value={s?.upcomingSessions.length ?? 0} />
            <StatCard icon={CheckSquare} label="실행과제" value={s?.openActions.length ?? 0} />
            <StatCard icon={Activity} label="목표 달성률" value={45} suffix="%" /> {/* Placeholder data */}
          </>
        )}
      </div>

      <section className="grid md:grid-cols-2 gap-6">
        {/* Role-specific widgets */}
        {(role === "admin" || role === "pm" || role === "coach") && (
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="text-base">최근 프로젝트</CardTitle>
              <Button asChild variant="ghost" size="sm">
                <Link to="/projects">
                  전체 <ArrowRight className="h-3.5 w-3.5 ml-1" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-2">
              {s?.projects.length === 0 && <EmptyLine text="아직 프로젝트가 없습니다." />}
              {s?.projects.map((p) => (
                <Link
                  key={p.id}
                  to="/projects/$id"
                  params={{ id: p.id }}
                  className="flex items-center justify-between rounded-lg border p-3 hover:bg-accent/50 transition"
                >
                  <div className="min-w-0">
                    <div className="font-medium truncate">{p.name}</div>
                    <div className="text-xs text-muted-foreground">{p.type}</div>
                  </div>
                  <Badge variant="secondary">{STATUS_LABEL[p.status] ?? p.status}</Badge>
                </Link>
              ))}
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-base">다가오는 세션</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {s?.upcomingSessions.length === 0 && <EmptyLine text="예정된 세션이 없습니다." />}
            {s?.upcomingSessions.map((sess) => (
              <div key={sess.id} className="rounded-lg border p-3">
                <div className="text-sm font-medium truncate">{sess.agenda || "세션"}</div>
                <div className="text-xs text-muted-foreground">
                  {sess.scheduled_at
                    ? new Date(sess.scheduled_at).toLocaleString("ko-KR")
                    : "일시 미정"}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className={(role === "coachee" || role === "client_hr") ? "md:col-span-1" : "md:col-span-2"}>
          <CardHeader>
            <CardTitle className="text-base">진행 중 실행과제</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {s?.openActions.length === 0 && <EmptyLine text="진행 중 실행과제가 없습니다." />}
            {s?.openActions.map((a) => (
              <div key={a.id} className="flex items-center justify-between rounded-lg border p-3">
                <div className="min-w-0">
                  <div className="font-medium truncate">{a.title}</div>
                  <div className="text-xs text-muted-foreground">
                    마감 {a.due_date ?? "미정"} · 진행률 {a.progress}%
                  </div>
                </div>
                <Badge variant="outline">{a.status}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  suffix = "",
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number | string;
  suffix?: string;
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-2 text-muted-foreground text-xs">
          <Icon className="h-4 w-4" />
          {label}
        </div>
        <div className="text-2xl font-semibold mt-2">
          {value}{suffix}
        </div>
      </CardContent>
    </Card>
  );
}
function EmptyLine({ text }: { text: string }) {
  return <div className="text-sm text-muted-foreground py-6 text-center">{text}</div>;
}
