import { useParams, Link } from "@tanstack/react-router";
import { format } from "date-fns";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  MessageSquare,
  Plus,
  Target,
} from "lucide-react";

import { useActionItem } from "@/hooks/queries/useActionItems";
import { useCheckins, useCreateCheckin } from "@/hooks/queries/useCheckins";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { useState } from "react";
import { useCurrentUser } from "@/hooks/use-current-user";

export default function MissionDetailRoute() {
  const { id } = useParams({ strict: false }) as { id: string };
  const { data: mission, isLoading: isLoadingMission, error: missionError } = useActionItem(id);
  const { data: checkins, isLoading: isLoadingCheckins } = useCheckins(id);
  const createCheckin = useCreateCheckin();
  const { data: currentUser } = useCurrentUser();

  const [newCheckinContent, setNewCheckinContent] = useState("");

  if (isLoadingMission) {
    return (
      <div className="space-y-6 mt-6 max-w-4xl mx-auto">
        <Skeleton className="h-8 w-32 mb-8" />
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-3/4 mb-2" />
            <Skeleton className="h-4 w-1/4" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-32 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (missionError || !mission) {
    return (
      <Card className="mt-6 border-destructive bg-destructive/5 max-w-4xl mx-auto">
        <CardContent className="pt-6 text-destructive flex flex-col items-center justify-center py-12 text-center">
          <p className="mb-2 font-medium">실행 과제 정보를 불러올 수 없습니다.</p>
        </CardContent>
      </Card>
    );
  }

  const handleCreateCheckin = () => {
    if (!newCheckinContent.trim() || !currentUser) return;

    createCheckin.mutate(
      {
        action_item_id: id,
        content: newCheckinContent,
        user_id: currentUser.id,
      },
      {
        onSuccess: () => {
          setNewCheckinContent("");
        },
      },
    );
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return <Badge className="bg-green-600">완료</Badge>;
      case "IN_PROGRESS":
        return <Badge className="bg-blue-600">진행 중</Badge>;
      default:
        return <Badge variant="secondary">대기 중</Badge>;
    }
  };

  return (
    <div className="space-y-6 mt-6 max-w-4xl mx-auto">
      <div>
        <Button variant="ghost" size="sm" asChild className="mb-4 -ml-2 text-muted-foreground">
          <Link to={`/projects/${mission.project_id}/execution`}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            목록으로 돌아가기
          </Link>
        </Button>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              {getStatusBadge(mission.status)}
              {mission.due_date && (
                <span className="text-sm text-muted-foreground flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  기한: {format(new Date(mission.due_date), "yyyy년 MM월 dd일")}
                </span>
              )}
            </div>
            <h2 className="text-2xl font-bold tracking-tight">{mission.title}</h2>
          </div>
          <div className="flex gap-2">
            <Button variant="outline">수정</Button>
            {mission.status !== "COMPLETED" && <Button>완료 처리</Button>}
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                상세 내용
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">
                {mission.description || "등록된 설명이 없습니다."}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-primary" />
                체크인 이력
              </CardTitle>
              <CardDescription>진행 상황을 기록하고 코치와 피드백을 주고받으세요.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-4">
                <div className="flex-1">
                  <Textarea
                    placeholder="오늘의 진행 상황이나 어려운 점을 남겨주세요..."
                    className="min-h-[100px] resize-none"
                    value={newCheckinContent}
                    onChange={(e) => setNewCheckinContent(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <Button
                  onClick={handleCreateCheckin}
                  disabled={!newCheckinContent.trim() || createCheckin.isPending}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  기록 추가
                </Button>
              </div>

              <Separator className="my-6" />

              {isLoadingCheckins ? (
                <div className="space-y-4">
                  {[1, 2].map((i) => (
                    <Skeleton key={i} className="h-24 w-full" />
                  ))}
                </div>
              ) : !checkins || checkins.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-20" />
                  <p>아직 등록된 체크인이 없습니다.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {checkins.map((checkin) => (
                    <div key={checkin.id} className="flex gap-4">
                      <div className="mt-1 flex flex-col items-center">
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium text-xs">
                          {/* @ts-ignore */}
                          {checkin.coachee?.full_name?.charAt(0) || "U"}
                        </div>
                        <div className="w-px h-full bg-border my-2"></div>
                      </div>
                      <div className="flex-1 bg-muted/50 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-sm">
                            {/* @ts-ignore */}
                            {checkin.coachee?.full_name || "사용자"}
                          </span>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {format(new Date(checkin.created_at), "yyyy.MM.dd HH:mm")}
                          </span>
                        </div>
                        <p className="text-sm whitespace-pre-wrap">{checkin.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">관련 정보</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-1">담당 대상자</h4>
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 rounded-full bg-secondary flex items-center justify-center text-xs">
                    {/* @ts-ignore */}
                    {mission.coachee?.full_name?.charAt(0) || "?"}
                  </div>
                  {/* @ts-ignore */}
                  <span className="text-sm">{mission.coachee?.full_name || "미지정"}</span>
                </div>
              </div>
              <Separator />
              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-1">연결된 코칭 목표</h4>
                {/* @ts-ignore */}
                {mission.goal?.title ? (
                  <p className="text-sm">
                    {/* @ts-ignore */}
                    {mission.goal.title}
                  </p>
                ) : (
                  <p className="text-sm text-muted-foreground">연결된 목표 없음</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
