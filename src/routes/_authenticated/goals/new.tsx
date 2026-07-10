import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Plus, Trash2, Send, Loader2 } from "lucide-react";
import { useCreateGoal, useCreateBehaviorIndicator } from "@/hooks/queries/useGoals";
import { useProjects } from "@/hooks/queries/useProjects";
import { useCurrentUser } from "@/hooks/use-current-user";

export const Route = createFileRoute("/_authenticated/goals/new")({
  component: NewGoalPage,
});

function NewGoalPage() {
  const navigate = useNavigate();
  const { data: user } = useCurrentUser();
  const { data: projects = [], isLoading: isLoadingProjects } = useProjects();

  const createGoal = useCreateGoal();
  const createBehaviorIndicator = useCreateBehaviorIndicator();

  const [projectId, setProjectId] = useState<string>("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [indicators, setIndicators] = useState([
    { id: 1, text: "", frequency: "WEEKLY", count: 1 },
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const addIndicator = () => {
    setIndicators([...indicators, { id: Date.now(), text: "", frequency: "WEEKLY", count: 1 }]);
  };

  const removeIndicator = (id: number) => {
    if (indicators.length > 1) {
      setIndicators(indicators.filter((i) => i.id !== id));
    }
  };

  const updateIndicator = (id: number, field: string, value: any) => {
    setIndicators(indicators.map((ind) => (ind.id === id ? { ...ind, [field]: value } : ind)));
  };

  const handleSubmit = async (status: "DRAFT" | "SUBMITTED") => {
    if (!user?.id) return;
    if (!projectId) {
      alert("프로젝트를 선택해주세요.");
      return;
    }
    if (!title.trim()) {
      alert("목표를 입력해주세요.");
      return;
    }

    setIsSubmitting(true);
    try {
      const newGoal = await createGoal.mutateAsync({
        project_id: projectId,
        coachee_id: user.id,
        title,
        description,
        status,
      });

      // Create indicators
      for (const ind of indicators) {
        if (ind.text.trim()) {
          await createBehaviorIndicator.mutateAsync({
            goal_id: newGoal.id,
            behavior_text: ind.text,
            frequency: ind.frequency,
            target_count: ind.count,
          });
        }
      }

      navigate({ to: "/goals" });
    } catch (error) {
      console.error(error);
      alert("목표 저장 중 오류가 발생했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col bg-background relative">
      <div className="flex-none px-6 py-4 border-b bg-card">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon_sm"
              onClick={() => navigate({ to: "/goals" })}
              className="-ml-2"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-xl font-bold tracking-tight">새 목표 수립</h1>
              <p className="text-sm text-muted-foreground">
                구체적이고 측정 가능한 목표를 작성해주세요.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 md:p-8">
        <div className="max-w-3xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500">
          <Card className="shadow-sm border-border/50">
            <CardContent className="p-8 space-y-6">
              <div className="space-y-2">
                <Label htmlFor="project" className="text-base font-semibold">
                  프로젝트 선택
                </Label>
                <select
                  id="project"
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="w-full h-12 px-3 rounded-md border border-input bg-background text-sm"
                  disabled={isLoadingProjects}
                >
                  <option value="">프로젝트를 선택하세요</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="title" className="text-base font-semibold">
                  핵심 목표 (Objective)
                </Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="예: 팀원들의 주도적 업무 참여를 이끌어내는 리더십 확보"
                  className="text-lg h-12"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="background" className="font-semibold">
                  선정 배경 및 현황
                </Label>
                <Textarea
                  id="background"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="현재 겪고 있는 어려움이나 이 목표를 선정한 이유를 적어주세요."
                  className="min-h-[100px]"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm border-border/50">
            <CardContent className="p-8 space-y-6">
              <div className="flex items-center justify-between mb-2">
                <div className="space-y-1">
                  <Label className="text-base font-semibold">행동 지표 (Key Results)</Label>
                  <p className="text-sm text-muted-foreground">
                    목표 달성을 확인하기 위한 구체적인 행동과 빈도를 설정합니다.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {indicators.map((ind, idx) => (
                  <div
                    key={ind.id}
                    className="flex items-start gap-3 bg-secondary/30 p-4 rounded-lg border border-border/50"
                  >
                    <div className="mt-2 text-sm font-bold text-muted-foreground">{idx + 1}.</div>
                    <div className="flex-1 space-y-3">
                      <Input
                        value={ind.text}
                        onChange={(e) => updateIndicator(ind.id, "text", e.target.value)}
                        placeholder="어떤 구체적인 행동을 하실 건가요?"
                      />
                      <div className="flex gap-2">
                        <select
                          value={ind.frequency}
                          onChange={(e) => updateIndicator(ind.id, "frequency", e.target.value)}
                          className="h-9 px-3 rounded-md border border-input bg-background text-sm"
                        >
                          <option value="DAILY">매일</option>
                          <option value="WEEKLY">매주</option>
                          <option value="MONTHLY">매월</option>
                          <option value="ONCE">일회성</option>
                        </select>
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            value={ind.count}
                            onChange={(e) =>
                              updateIndicator(ind.id, "count", Number(e.target.value))
                            }
                            placeholder="목표 횟수"
                            className="w-24 h-9"
                          />
                          <span className="text-sm text-muted-foreground">회</span>
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeIndicator(ind.id)}
                      disabled={indicators.length === 1}
                      className="text-muted-foreground hover:text-destructive shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>

              <Button variant="outline" className="w-full border-dashed" onClick={addIndicator}>
                <Plus className="mr-2 h-4 w-4" /> 행동 지표 추가
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex-none px-6 py-4 border-t bg-card">
        <div className="max-w-3xl mx-auto flex justify-end gap-3">
          <Button variant="outline" onClick={() => handleSubmit("DRAFT")} disabled={isSubmitting}>
            임시 저장
          </Button>
          <Button onClick={() => handleSubmit("SUBMITTED")} disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Send className="mr-2 h-4 w-4" />
            )}
            코치에게 제출하기
          </Button>
        </div>
      </div>
    </div>
  );
}
