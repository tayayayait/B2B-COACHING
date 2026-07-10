import { useParams, Link } from "@tanstack/react-router";
import { format } from "date-fns";
import { ArrowLeft, Clock, MessageCircle, Rocket, User } from "lucide-react";

import { useBooster } from "@/hooks/queries/useBoosters";
import { useBoosterResponses } from "@/hooks/queries/useBoosterResponses";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";

export default function BoosterDetailRoute() {
  const { id } = useParams({ strict: false }) as { id: string };
  const { data: booster, isLoading: isLoadingBooster, error: boosterError } = useBooster(id);
  const { data: responses, isLoading: isLoadingResponses } = useBoosterResponses(id);

  if (isLoadingBooster) {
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

  if (boosterError || !booster) {
    return (
      <Card className="mt-6 border-destructive bg-destructive/5 max-w-4xl mx-auto">
        <CardContent className="pt-6 text-destructive flex flex-col items-center justify-center py-12 text-center">
          <p className="mb-2 font-medium">부스터 정보를 불러올 수 없습니다.</p>
        </CardContent>
      </Card>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PUBLISHED":
        return <Badge className="bg-green-600">발송됨</Badge>;
      case "SCHEDULED":
        return <Badge className="bg-blue-600">예약됨</Badge>;
      default:
        return <Badge variant="secondary">임시저장</Badge>;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "QUESTION":
        return "질문/회고";
      case "RESOURCE":
        return "자료 제공";
      case "NUDGE":
        return "리마인드/넛지";
      default:
        return type;
    }
  };

  return (
    <div className="space-y-6 mt-6 max-w-4xl mx-auto">
      <div>
        <Button variant="ghost" size="sm" asChild className="mb-4 -ml-2 text-muted-foreground">
          <Link to="/boosters">
            <ArrowLeft className="mr-2 h-4 w-4" />
            목록으로 돌아가기
          </Link>
        </Button>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 mb-2">
              {getStatusBadge(booster.status)}
              <Badge variant="outline">{getTypeLabel(booster.type)}</Badge>
              {booster.send_at && (
                <span className="text-sm text-muted-foreground flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {format(new Date(booster.send_at), "yyyy년 MM월 dd일 HH:mm")}
                </span>
              )}
            </div>
            <h2 className="text-2xl font-bold tracking-tight">{booster.title}</h2>
          </div>
          <div className="flex gap-2">
            <Button variant="outline">수정</Button>
            {booster.status === "DRAFT" && <Button>발송 예약</Button>}
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader className="pb-3 bg-muted/10">
              <CardTitle className="text-lg flex items-center gap-2">
                <Rocket className="h-5 w-5 text-primary" />
                부스터 내용
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <p className="text-sm leading-relaxed whitespace-pre-wrap">
                {booster.content || "등록된 내용이 없습니다."}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3 border-b">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <MessageCircle className="h-5 w-5 text-primary" />
                    응답 현황
                  </CardTitle>
                  <CardDescription>대상자들의 부스터 응답 및 피드백입니다.</CardDescription>
                </div>
                <div className="text-sm font-medium">총 {responses?.length || 0}건</div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {isLoadingResponses ? (
                <div className="p-6 space-y-4">
                  {[1, 2].map((i) => (
                    <Skeleton key={i} className="h-20 w-full" />
                  ))}
                </div>
              ) : !responses || responses.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
                  <MessageCircle className="h-10 w-10 mb-4 opacity-20" />
                  <p>아직 등록된 응답이 없습니다.</p>
                </div>
              ) : (
                <div className="divide-y">
                  {responses.map((response) => (
                    <div key={response.id} className="p-6 transition-colors hover:bg-muted/10">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center text-xs font-medium">
                            {/* @ts-ignore */}
                            {response.respondent?.full_name?.charAt(0) || "U"}
                          </div>
                          <div>
                            <div className="text-sm font-medium">
                              {/* @ts-ignore */}
                              {response.respondent?.full_name || "알 수 없는 사용자"}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {format(new Date(response.created_at), "yyyy.MM.dd HH:mm")}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="bg-muted/30 p-4 rounded-md text-sm whitespace-pre-wrap">
                        {response.content}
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
              <CardTitle className="text-base">부스터 정보</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="text-xs font-medium text-muted-foreground mb-1">작성자</h4>
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  {/* @ts-ignore */}
                  <span className="text-sm">{booster.creator?.full_name || "시스템"}</span>
                </div>
              </div>
              <Separator />
              <div>
                <h4 className="text-xs font-medium text-muted-foreground mb-1">연계된 코칭 목표</h4>
                {/* @ts-ignore */}
                {booster.goal?.title ? (
                  <p className="text-sm">
                    {/* @ts-ignore */}
                    {booster.goal.title}
                  </p>
                ) : (
                  <p className="text-sm text-muted-foreground">연계된 목표 없음</p>
                )}
              </div>
              <Separator />
              <div>
                <h4 className="text-xs font-medium text-muted-foreground mb-1">생성 일시</h4>
                <p className="text-sm">
                  {format(new Date(booster.created_at), "yyyy.MM.dd HH:mm")}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
