import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Calendar as CalendarIcon,
  Plus,
  Video,
  MapPin,
  Clock,
  List,
  MoreHorizontal,
  FileText,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useSessions } from "@/hooks/queries/useSessions";
import { format } from "date-fns";

export const Route = createFileRoute("/_authenticated/projects/$id/schedule")({
  component: SchedulePage,
});

interface Session {
  id: string;
  round: number;
  title: string;
  date: string;
  time: string;
  coach: string;
  coachee: string;
  type: "ONLINE" | "OFFLINE";
  location?: string;
  status: string;
}

function SchedulePage() {
  const { id: projectId } = Route.useParams();
  const [view, setView] = useState<"list" | "calendar">("list");
  const { data: sessionsData, isLoading } = useSessions(projectId);

  const mappedSessions = useMemo(() => {
    if (!sessionsData) return [];
    return sessionsData.map((s) => {
      let date = "-";
      let time = "-";
      if (s.scheduled_at) {
        const d = new Date(s.scheduled_at);
        date = format(d, "yyyy-MM-dd");
        time = format(d, "HH:mm");
        if (s.duration_minutes) {
          const end = new Date(d.getTime() + s.duration_minutes * 60000);
          time += ` - ${format(end, "HH:mm")}`;
        }
      }

      return {
        id: s.id,
        round: s.session_number,
        title: s.agenda || `${s.session_number}회차 코칭 세션`,
        date,
        time,
        coach: s.coach?.full_name || "미지정",
        coachee: s.coachee?.full_name || "알 수 없음",
        type: "ONLINE", // TODO: DB에 반영
        location: "화상 미팅 (Zoom)", // TODO: DB에 반영
        status: s.status === "CANCELLED" ? "CANCELED" : s.status,
      } as Session;
    });
  }, [sessionsData]);

  if (isLoading) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 mt-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-card p-4 rounded-lg border border-border/50 shadow-sm">
        <div className="space-y-1">
          <h3 className="font-semibold text-foreground flex items-center gap-2">일정 관리</h3>
          <p className="text-sm text-muted-foreground">코칭 세션 일정을 등록하고 관리합니다.</p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Tabs value={view} onValueChange={(v) => setView(v as any)} className="w-full sm:w-auto">
            <TabsList className="grid w-full sm:w-[200px] grid-cols-2">
              <TabsTrigger value="list">
                <List className="h-4 w-4 mr-2" /> 목록
              </TabsTrigger>
              <TabsTrigger value="calendar">
                <CalendarIcon className="h-4 w-4 mr-2" /> 캘린더
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <Button className="shrink-0">
            <Plus className="mr-2 h-4 w-4" /> 새 일정
          </Button>
        </div>
      </div>

      {view === "list" ? (
        <div className="space-y-4">
          <div className="flex justify-between items-end mb-2">
            <h3 className="font-semibold text-lg flex items-center gap-2">
              전체 세션 일정{" "}
              <Badge variant="secondary" className="rounded-full">
                {mappedSessions.length}
              </Badge>
            </h3>
            <div className="flex gap-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-info" /> 예정
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-success" /> 완료
              </span>
            </div>
          </div>

          <div className="grid gap-4">
            {mappedSessions.map((session) => (
              <Card
                key={session.id}
                className="border-border/50 shadow-sm hover:border-primary/30 transition-all group overflow-hidden"
              >
                <div className="flex flex-col md:flex-row md:items-stretch h-full">
                  {/* Left Color Bar */}
                  <div
                    className={cn(
                      "h-1.5 md:h-auto md:w-1.5 shrink-0",
                      session.status === "SCHEDULED"
                        ? "bg-info"
                        : session.status === "COMPLETED"
                          ? "bg-success"
                          : session.status === "PENDING"
                            ? "bg-warning"
                            : "bg-destructive",
                    )}
                  />

                  <CardContent className="p-4 sm:p-6 flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    <div className="space-y-3 flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <StatusBadge status={session.status} />
                        <Badge
                          variant="outline"
                          className="border-primary/20 text-primary bg-primary/5"
                        >
                          {session.round}회차
                        </Badge>
                        <span className="text-sm font-medium text-muted-foreground ml-1">
                          {session.coach} ↔ {session.coachee}
                        </span>
                      </div>

                      <h4 className="text-lg font-bold text-foreground truncate">
                        {session.title}
                      </h4>

                      <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1.5 font-medium text-foreground">
                          <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                          {session.date} <span className="text-muted-foreground mx-1">|</span>{" "}
                          {session.time}
                        </div>
                        <div className="flex items-center gap-1.5">
                          {session.type === "ONLINE" ? (
                            <>
                              <Video className="h-4 w-4" /> 화상 미팅 (Zoom)
                            </>
                          ) : (
                            <>
                              <MapPin className="h-4 w-4" />{" "}
                              <span className="truncate max-w-[200px]">{session.location}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-row sm:flex-col gap-2 shrink-0 sm:min-w-[140px]">
                      {session.status === "SCHEDULED" && session.type === "ONLINE" && (
                        <Button className="w-full sm:flex-1" variant="default">
                          미팅 참여
                        </Button>
                      )}
                      {session.status === "COMPLETED" && (
                        <Button className="w-full sm:flex-1" variant="outline">
                          <FileText className="mr-2 h-4 w-4" />
                          결과 보고서
                        </Button>
                      )}
                      <div className="flex gap-2">
                        <Button variant="outline" className="flex-1">
                          상세
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="shrink-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>일정 변경</DropdownMenuItem>
                            <DropdownMenuItem>알림 재발송</DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive focus:bg-destructive/10">
                              일정 취소
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </CardContent>
                </div>
              </Card>
            ))}
          </div>
        </div>
      ) : (
        <Card className="border-border/50 shadow-sm min-h-[600px] flex items-center justify-center bg-muted/10">
          <div className="text-center space-y-4 max-w-sm mx-auto p-6">
            <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto text-primary">
              <CalendarIcon className="h-8 w-8" />
            </div>
            <h4 className="text-lg font-bold">캘린더 뷰 준비 중</h4>
            <p className="text-sm text-muted-foreground">
              FullCalendar 연동을 통한 월간/주간 캘린더 뷰가 곧 제공될 예정입니다. 현재는 '목록'
              뷰를 이용해 주세요.
            </p>
            <Button variant="outline" onClick={() => setView("list")}>
              목록 뷰로 돌아가기
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === "SCHEDULED") return <Badge variant="info">진행 예정</Badge>;
  if (status === "COMPLETED") return <Badge variant="success">완료</Badge>;
  if (status === "PENDING") return <Badge variant="warning">일정 미정</Badge>;
  if (status === "CANCELED") return <Badge variant="secondary">취소됨</Badge>;
  return <Badge>{status}</Badge>;
}
