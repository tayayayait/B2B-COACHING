import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  UserPlus,
  ArrowRightLeft,
  Shield,
  Search,
  UserCheck,
  GripVertical,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useParticipants } from "@/hooks/queries/useParticipants";
import {
  useAssignments,
  useCreateAssignment,
  useDeleteAssignment,
} from "@/hooks/queries/useMatching";

export const Route = createFileRoute("/_authenticated/projects/$id/matching")({
  component: MatchingPage,
});

interface Coachee {
  id: string; // auth.user_id
  name: string;
  position: string;
  matchedCoachId: string | null;
  assignmentId: string | null;
}

interface Coach {
  id: string; // auth.user_id
  name: string;
  expertise: string[];
  capacity: number;
}

function MatchingPage() {
  const { id: projectId } = Route.useParams();

  const { data: participants, isLoading: participantsLoading } = useParticipants(projectId);
  const { data: assignments, isLoading: assignmentsLoading } = useAssignments(projectId);
  const createAssignment = useCreateAssignment();
  const deleteAssignment = useDeleteAssignment();

  const [coachees, setCoachees] = useState<Coachee[]>([]);
  const [coaches, setCoaches] = useState<Coach[]>([]);

  const [draggedCoacheeId, setDraggedCoacheeId] = useState<string | null>(null);
  const [dragOverCoachId, setDragOverCoachId] = useState<string | null>(null);
  const [selectedCoach, setSelectedCoach] = useState<Coach | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (participants) {
      const pCoaches = participants
        .filter((p) => p.role === "COACH")
        .map((p) => ({
          id: p.user_id,
          name: p.profiles?.full_name || "알 수 없음",
          expertise: ["리더십", "소통"], // TODO: fetch from profile
          capacity: 3, // TODO: fetch from project settings or profile
        }));
      setCoaches(pCoaches);

      const pCoachees = participants
        .filter((p) => p.role === "COACHEE")
        .map((p) => {
          const assignment = assignments?.find((a) => a.coachee_member_id === p.user_id);
          return {
            id: p.user_id,
            name: p.profiles?.full_name || "알 수 없음",
            position: "-", // TODO: profile
            matchedCoachId: assignment ? assignment.coach_member_id : null,
            assignmentId: assignment ? assignment.id : null,
          };
        });
      setCoachees(pCoachees);
    }
  }, [participants, assignments]);

  const unassignedCoachees = useMemo(() => {
    return coachees.filter((c) => !c.matchedCoachId && c.name.includes(searchQuery));
  }, [coachees, searchQuery]);

  const handleDragStart = (e: React.DragEvent, coacheeId: string) => {
    setDraggedCoacheeId(coacheeId);
    e.dataTransfer.setData("coacheeId", coacheeId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent, coachId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverCoachId !== coachId) {
      setDragOverCoachId(coachId);
    }
  };

  const handleDragLeave = () => {
    setDragOverCoachId(null);
  };

  const handleDrop = async (e: React.DragEvent, coachId: string) => {
    e.preventDefault();
    setDragOverCoachId(null);

    const coacheeId = e.dataTransfer.getData("coacheeId");
    if (!coacheeId) return;

    const currentMatches = coachees.filter((c) => c.matchedCoachId === coachId).length;
    const coach = coaches.find((c) => c.id === coachId);

    if (coach && currentMatches >= coach.capacity) {
      toast.error(`${coach.name}님의 매칭 가능 인원(${coach.capacity}명)을 초과했습니다.`);
      return;
    }

    try {
      const newAssignment = await createAssignment.mutateAsync({
        projectId,
        coacheeId,
        coachId,
      });
      toast.success("성공적으로 매칭되었습니다.");
    } catch (error: any) {
      toast.error("매칭 저장에 실패했습니다.");
    }

    setDraggedCoacheeId(null);
  };

  const handleRemoveMatch = async (coachee: Coachee) => {
    if (coachee.assignmentId) {
      try {
        await deleteAssignment.mutateAsync({ id: coachee.assignmentId, projectId });
        toast.success("매칭이 취소되었습니다.");
      } catch (error) {
        toast.error("매칭 취소에 실패했습니다.");
      }
    }
  };

  if (participantsLoading || assignmentsLoading) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 mt-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center bg-card p-4 rounded-lg border border-border/50 shadow-sm">
        <div className="space-y-1">
          <h3 className="font-semibold text-foreground flex items-center gap-2">
            코치-대상자 매칭{" "}
            <Badge variant="secondary">
              {coachees.filter((c) => c.matchedCoachId).length} / {coachees.length} 완료
            </Badge>
          </h3>
          <p className="text-sm text-muted-foreground">
            대상자를 선택하여 우측의 코치 카드에 드래그 앤 드롭으로 매칭하세요.
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 h-[600px]">
        {/* Left Pane: Unassigned Coachees */}
        <Card className="lg:col-span-4 flex flex-col h-full border-border/50 shadow-sm">
          <CardHeader className="pb-3 border-b">
            <CardTitle className="text-base flex items-center justify-between">
              미배정 대상자
              <Badge variant="secondary">{unassignedCoachees.length}명</Badge>
            </CardTitle>
            <div className="relative mt-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="대상자 검색..."
                className="pl-9 h-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </CardHeader>
          <CardContent className="p-2 flex-1 overflow-y-auto bg-muted/20">
            <div className="space-y-2 p-2">
              {unassignedCoachees.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground text-sm flex flex-col items-center gap-2">
                  <CheckCircle2 className="h-8 w-8 text-muted-foreground/30" />
                  모든 대상자가 매칭되었습니다
                </div>
              ) : (
                unassignedCoachees.map((coachee) => (
                  <div
                    key={coachee.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, coachee.id)}
                    onDragEnd={() => setDraggedCoacheeId(null)}
                    className={cn(
                      "flex items-center gap-3 p-3 rounded-md bg-card border border-border shadow-sm cursor-grab active:cursor-grabbing transition-all hover:border-primary/50",
                      draggedCoacheeId === coachee.id ? "opacity-50 scale-95 border-primary" : "",
                    )}
                  >
                    <GripVertical className="h-4 w-4 text-muted-foreground shrink-0" />
                    <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center text-xs font-bold shrink-0">
                      {coachee.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm truncate">{coachee.name}</div>
                      <div className="text-xs text-muted-foreground truncate">
                        {coachee.position}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Right Pane: Coaches */}
        <div className="lg:col-span-8 flex flex-col h-full overflow-y-auto pr-2 space-y-4">
          {coaches.map((coach) => {
            const matchedCoachees = coachees.filter((c) => c.matchedCoachId === coach.id);
            const isFull = matchedCoachees.length >= coach.capacity;
            const isDragOver = dragOverCoachId === coach.id;

            return (
              <Card
                key={coach.id}
                className={cn(
                  "border-2 transition-all duration-200 overflow-hidden",
                  isDragOver
                    ? "border-primary bg-primary/5 ring-4 ring-primary/10"
                    : "border-border/50 bg-card",
                  isFull && !isDragOver ? "border-border/50 opacity-80" : "",
                )}
                onDragOver={(e) => handleDragOver(e, coach.id)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, coach.id)}
              >
                <div className="flex flex-col sm:flex-row h-full">
                  {/* Coach Info Sidebar */}
                  <div className="sm:w-1/3 bg-muted/30 p-4 border-b sm:border-b-0 sm:border-r border-border/50 flex flex-col">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                          <Shield className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="font-bold">{coach.name}</div>
                          <div className="text-xs text-muted-foreground">담당 코치</div>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs"
                        onClick={() => setSelectedCoach(coach)}
                      >
                        프로필
                      </Button>
                    </div>

                    <div className="mt-auto space-y-3">
                      <div>
                        <div className="text-xs text-muted-foreground mb-1">전문 분야</div>
                        <div className="flex flex-wrap gap-1">
                          {coach.expertise.map((exp) => (
                            <Badge
                              key={exp}
                              variant="outline"
                              className="text-[10px] h-5 bg-background"
                            >
                              {exp}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-muted-foreground mb-1 flex justify-between">
                          <span>매칭 인원</span>
                          <span className={cn(isFull ? "text-destructive font-bold" : "")}>
                            {matchedCoachees.length} / {coach.capacity}명
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
                          <div
                            className={cn(
                              "h-full rounded-full transition-all duration-500",
                              isFull ? "bg-destructive" : "bg-primary",
                            )}
                            style={{ width: `${(matchedCoachees.length / coach.capacity) * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Dropzone Area */}
                  <div className="sm:w-2/3 p-4 flex flex-col min-h-[160px]">
                    <div className="text-xs font-medium text-muted-foreground mb-3 flex items-center gap-2">
                      <UserCheck className="h-4 w-4" /> 매칭된 대상자
                    </div>

                    <div className="flex-1 relative">
                      {matchedCoachees.length === 0 ? (
                        <div
                          className={cn(
                            "absolute inset-0 border-2 border-dashed rounded-lg flex flex-col items-center justify-center text-sm transition-colors",
                            isDragOver
                              ? "border-primary text-primary bg-primary/5"
                              : "border-border text-muted-foreground",
                          )}
                        >
                          {isDragOver
                            ? "여기에 드롭하여 매칭"
                            : "대상자를 이 영역으로 드래그하세요"}
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {matchedCoachees.map((coachee) => (
                            <div
                              key={coachee.id}
                              className="flex items-center justify-between p-2 rounded border bg-background shadow-sm animate-in zoom-in-95 duration-200"
                            >
                              <div className="flex items-center gap-2 overflow-hidden">
                                <div className="h-6 w-6 rounded-full bg-secondary flex items-center justify-center text-[10px] font-bold shrink-0">
                                  {coachee.name.charAt(0)}
                                </div>
                                <div className="truncate">
                                  <div className="text-sm font-medium">{coachee.name}</div>
                                  <div className="text-[10px] text-muted-foreground">
                                    {coachee.position}
                                  </div>
                                </div>
                              </div>
                              <Button
                                variant="ghost"
                                size="icon_sm"
                                className="h-6 w-6 text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0"
                                onClick={() => handleRemoveMatch(coachee)}
                              >
                                &times;
                              </Button>
                            </div>
                          ))}
                          {isDragOver && !isFull && (
                            <div className="border-2 border-dashed border-primary rounded bg-primary/5 flex items-center justify-center text-xs text-primary p-2 h-full min-h-[46px] animate-in fade-in">
                              매칭 추가
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Coach Profile Sheet */}
      <Sheet open={!!selectedCoach} onOpenChange={(open) => !open && setSelectedCoach(null)}>
        <SheetContent className="sm:max-w-md">
          {selectedCoach && (
            <>
              <SheetHeader className="text-left space-y-4 pb-6 border-b">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xl font-bold">
                    <Shield className="h-8 w-8" />
                  </div>
                  <div>
                    <SheetTitle className="text-2xl">{selectedCoach.name} 코치</SheetTitle>
                    <SheetDescription className="mt-1">(ICF) PCC · KAC</SheetDescription>
                  </div>
                </div>
              </SheetHeader>
              <div className="py-6 space-y-6">
                <div className="space-y-3">
                  <h4 className="font-semibold text-sm text-muted-foreground">전문 분야</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedCoach.expertise.map((exp) => (
                      <Badge key={exp} variant="secondary">
                        {exp}
                      </Badge>
                    ))}
                    <Badge variant="secondary">리더십 진단</Badge>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-semibold text-sm text-muted-foreground">코칭 이력 요약</h4>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-start gap-2">
                      <div className="mt-1 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                      <span>대기업 임원 대상 1:1 코칭 500시간 이상</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="mt-1 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                      <span>A사 차세대 리더 양성 과정 전담 코치 (2024-2025)</span>
                    </li>
                  </ul>
                </div>

                <div className="space-y-3">
                  <h4 className="font-semibold text-sm text-muted-foreground">
                    현재 프로젝트 매칭 상태
                  </h4>
                  <div className="p-4 bg-secondary/30 rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">진행률</span>
                      <span className="text-sm font-bold">
                        {coachees.filter((c) => c.matchedCoachId === selectedCoach.id).length} /{" "}
                        {selectedCoach.capacity}명
                      </span>
                    </div>
                    <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all duration-500"
                        style={{
                          width: `${(coachees.filter((c) => c.matchedCoachId === selectedCoach.id).length / selectedCoach.capacity) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
