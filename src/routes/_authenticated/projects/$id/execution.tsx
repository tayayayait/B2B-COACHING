import { useParams, Link } from "@tanstack/react-router";
import { format } from "date-fns";
import { CheckCircle2, Circle, Clock, MoreHorizontal, Plus } from "lucide-react";

import { useActionItems } from "@/hooks/queries/useActionItems";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function ProjectExecutionRoute() {
  const { id: projectId } = useParams({ strict: false }) as { id: string };
  const { data: actionItems, isLoading, error } = useActionItems(projectId);

  if (isLoading) {
    return (
      <div className="space-y-4 mt-6">
        <div className="flex justify-between items-center mb-6">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="shadow-sm">
              <CardHeader className="pb-3">
                <Skeleton className="h-5 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="mt-6 border-destructive bg-destructive/5">
        <CardContent className="pt-6 text-destructive flex flex-col items-center justify-center py-12 text-center">
          <p className="mb-2 font-medium">실행 과제 데이터를 불러오는 중 오류가 발생했습니다.</p>
          <p className="text-sm opacity-80">{error.message}</p>
        </CardContent>
      </Card>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return (
          <Badge variant="default" className="bg-green-600 hover:bg-green-700">
            완료
          </Badge>
        );
      case "IN_PROGRESS":
        return (
          <Badge variant="default" className="bg-blue-600 hover:bg-blue-700">
            진행 중
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary" className="text-muted-foreground">
            대기 중
          </Badge>
        );
    }
  };

  return (
    <div className="space-y-6 mt-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">실행 과제 대시보드</h2>
          <p className="text-sm text-muted-foreground mt-1">
            프로젝트 내 대상자들의 실행 과제 현황을 한눈에 파악합니다.
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />새 실행 과제
        </Button>
      </div>

      {!actionItems || actionItems.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="rounded-full bg-primary/10 p-4 mb-4">
              <CheckCircle2 className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-lg font-medium mb-2">등록된 실행 과제가 없습니다</h3>
            <p className="text-sm text-muted-foreground max-w-sm mb-6">
              아직 이 프로젝트에 등록된 실행 과제가 없습니다. 새로운 과제를 추가하여 코칭 목표
              달성을 시작하세요.
            </p>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              실행 과제 추가하기
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {actionItems.map((item) => (
            <Card
              key={item.id}
              className="shadow-sm hover:shadow-md transition-shadow group flex flex-col"
            >
              <CardHeader className="pb-3 flex-row items-start justify-between space-y-0">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 mb-1">
                    {getStatusBadge(item.status)}
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {item.due_date ? format(new Date(item.due_date), "yy.MM.dd") : "기한 없음"}
                    </span>
                  </div>
                  <CardTitle className="text-base leading-tight group-hover:text-primary transition-colors">
                    <Link to={`/missions/${item.id}`}>{item.title}</Link>
                  </CardTitle>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2">
                      <MoreHorizontal className="h-4 w-4" />
                      <span className="sr-only">메뉴 열기</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem asChild>
                      <Link to={`/missions/${item.id}`}>상세 보기</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem>수정</DropdownMenuItem>
                    <DropdownMenuItem className="text-destructive">삭제</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col">
                <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">
                  {item.description || "설명 없음"}
                </p>
                <div className="pt-4 border-t text-sm flex items-center justify-between">
                  <div className="text-muted-foreground flex items-center gap-2">
                    <span className="font-medium text-foreground">
                      {/* @ts-ignore - Supabase join type issue */}
                      {item.coachee?.full_name || "대상자 미지정"}
                    </span>
                  </div>
                  {/* @ts-ignore */}
                  {item.goal?.title && (
                    <Badge
                      variant="outline"
                      className="max-w-[120px] truncate font-normal text-xs"
                      title={item.goal.title}
                    >
                      {/* @ts-ignore */}
                      {item.goal.title}
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
