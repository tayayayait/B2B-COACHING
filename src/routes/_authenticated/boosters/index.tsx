import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { format } from "date-fns";
import { Plus, Search, Filter, Rocket, MessageCircle } from "lucide-react";

import { useProjects } from "@/hooks/queries/useProjects";
import { useBoosters } from "@/hooks/queries/useBoosters";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";

export default function BoostersIndexRoute() {
  const { data: projects, isLoading: isLoadingProjects } = useProjects();
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");

  // Default to first project if none selected and projects exist
  const activeProjectId = selectedProjectId || (projects?.[0]?.id ?? "");

  const { data: boosters, isLoading: isLoadingBoosters, error } = useBoosters(activeProjectId);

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

  return (
    <div className="space-y-6 mt-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">부스터 보관함</h2>
          <p className="text-sm text-muted-foreground mt-1">
            진행 중인 프로젝트의 코칭 부스터(마이크로 러닝/넛지)를 관리합니다.
          </p>
        </div>
        <Button asChild>
          <Link to="/boosters/new">
            <Plus className="mr-2 h-4 w-4" />새 부스터 생성
          </Link>
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-muted/30 p-4 rounded-lg">
        <div className="w-full sm:w-[280px]">
          {isLoadingProjects ? (
            <Skeleton className="h-10 w-full" />
          ) : (
            <Select
              value={activeProjectId}
              onValueChange={setSelectedProjectId}
              disabled={!projects || projects.length === 0}
            >
              <SelectTrigger>
                <SelectValue placeholder="프로젝트 선택" />
              </SelectTrigger>
              <SelectContent>
                {projects?.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
        <div className="flex w-full sm:w-auto gap-2">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input type="search" placeholder="부스터 검색..." className="pl-8 bg-background" />
          </div>
          <Button variant="outline" size="icon">
            <Filter className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {!activeProjectId ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Rocket className="h-10 w-10 text-muted-foreground mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">프로젝트를 선택해주세요</h3>
            <p className="text-sm text-muted-foreground">
              부스터를 조회할 프로젝트를 상단에서 선택해주세요.
            </p>
          </CardContent>
        </Card>
      ) : isLoadingBoosters ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="shadow-sm">
              <CardHeader className="pb-3">
                <Skeleton className="h-5 w-1/3 mb-2" />
                <Skeleton className="h-6 w-3/4" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : error ? (
        <Card className="border-destructive bg-destructive/5">
          <CardContent className="pt-6 text-destructive flex flex-col items-center justify-center py-12 text-center">
            <p className="mb-2 font-medium">데이터를 불러오는 중 오류가 발생했습니다.</p>
          </CardContent>
        </Card>
      ) : !boosters || boosters.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="rounded-full bg-primary/10 p-4 mb-4">
              <Rocket className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-lg font-medium mb-2">등록된 부스터가 없습니다</h3>
            <p className="text-sm text-muted-foreground max-w-sm mb-6">
              선택한 프로젝트에 등록된 부스터가 없습니다. 대상자들의 동기를 부여할 새 부스터를
              생성해보세요.
            </p>
            <Button asChild>
              <Link to="/boosters/new">
                <Plus className="mr-2 h-4 w-4" />첫 부스터 만들기
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {boosters.map((booster) => (
            <Card
              key={booster.id}
              className="shadow-sm hover:shadow-md transition-shadow flex flex-col"
            >
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start mb-2">
                  {getStatusBadge(booster.status)}
                  <div className="flex items-center text-xs text-muted-foreground">
                    <MessageCircle className="h-3 w-3 mr-1" />
                    <span>응답 0</span>
                  </div>
                </div>
                <CardTitle className="text-lg leading-tight line-clamp-1">
                  <Link
                    to={`/boosters/${booster.id}`}
                    className="hover:text-primary transition-colors"
                  >
                    {booster.title}
                  </Link>
                </CardTitle>
                <CardDescription className="text-xs">
                  {booster.send_at
                    ? format(new Date(booster.send_at), "yyyy.MM.dd HH:mm 발송 예정")
                    : "발송일 미정"}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {booster.content || "내용 없음"}
                </p>
              </CardContent>
              <CardFooter className="pt-0 border-t mt-4 flex justify-between items-center bg-muted/10">
                <div className="text-xs text-muted-foreground mt-4">
                  {/* @ts-ignore */}
                  {booster.goal?.title && (
                    <span className="flex items-center gap-1" title={booster.goal.title}>
                      목표 연계됨
                    </span>
                  )}
                </div>
                <Button variant="ghost" size="sm" asChild className="mt-4">
                  <Link to={`/boosters/${booster.id}`}>상세 보기</Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
