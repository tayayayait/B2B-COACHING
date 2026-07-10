import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Check, Rocket, Calendar as CalendarIcon, Clock } from "lucide-react";
import { format } from "date-fns";
import { ko } from "date-fns/locale";

import { useProjects } from "@/hooks/queries/useProjects";
import { useCreateBooster } from "@/hooks/queries/useBoosters";
import { useCurrentUser } from "@/hooks/use-current-user";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export default function BoosterNewRoute() {
  const navigate = useNavigate();
  const { data: projects, isLoading: isLoadingProjects } = useProjects();
  const createBooster = useCreateBooster();
  const { data: currentUser } = useCurrentUser();

  const [projectId, setProjectId] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [type, setType] = useState<"QUESTION" | "RESOURCE" | "NUDGE">("NUDGE");
  const [date, setDate] = useState<Date>();
  const [time, setTime] = useState("09:00");

  const isSubmitting = createBooster.isPending;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectId || !title || !content || !currentUser) return;

    let sendAt = null;
    if (date) {
      const [hours, minutes] = time.split(":").map(Number);
      const sendDate = new Date(date);
      sendDate.setHours(hours, minutes, 0, 0);
      sendAt = sendDate.toISOString();
    }

    createBooster.mutate(
      {
        project_id: projectId,
        title,
        content,
        type,
        status: sendAt ? "SCHEDULED" : "DRAFT",
        send_at: sendAt,
        created_by: currentUser.id,
      },
      {
        onSuccess: () => {
          navigate({ to: "/boosters" });
        },
      },
    );
  };

  return (
    <div className="space-y-6 mt-6 max-w-3xl mx-auto">
      <div>
        <Button variant="ghost" size="sm" asChild className="mb-4 -ml-2 text-muted-foreground">
          <Link to="/boosters">
            <ArrowLeft className="mr-2 h-4 w-4" />
            목록으로 돌아가기
          </Link>
        </Button>
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 p-2 rounded-lg text-primary">
            <Rocket className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-2xl font-bold tracking-tight">새 부스터 생성</h2>
            <p className="text-sm text-muted-foreground">
              대상자들에게 보낼 코칭 부스터를 작성하고 발송 일정을 설정합니다.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardContent className="space-y-6 pt-6">
            <div className="space-y-2">
              <Label htmlFor="project">
                대상 프로젝트 <span className="text-destructive">*</span>
              </Label>
              <Select
                value={projectId}
                onValueChange={setProjectId}
                disabled={isLoadingProjects}
                required
              >
                <SelectTrigger id="project">
                  <SelectValue
                    placeholder={isLoadingProjects ? "프로젝트 불러오는 중..." : "프로젝트 선택"}
                  />
                </SelectTrigger>
                <SelectContent>
                  {projects?.map((project) => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">
                부스터 유형 <span className="text-destructive">*</span>
              </Label>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { value: "NUDGE", label: "리마인드/넛지" },
                  { value: "QUESTION", label: "질문/회고" },
                  { value: "RESOURCE", label: "자료 제공" },
                ].map((t) => (
                  <div
                    key={t.value}
                    className={cn(
                      "border rounded-lg p-4 cursor-pointer text-center transition-all",
                      type === t.value
                        ? "border-primary bg-primary/5 shadow-sm"
                        : "hover:bg-muted/50",
                    )}
                    onClick={() => setType(t.value as any)}
                  >
                    <div className="font-medium text-sm">{t.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="title">
                제목 <span className="text-destructive">*</span>
              </Label>
              <Input
                id="title"
                placeholder="부스터 제목을 입력하세요"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">
                내용 <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="content"
                placeholder="대상자에게 전달될 메시지 내용을 작성해주세요."
                className="min-h-[150px] resize-none"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
              />
            </div>

            <div className="space-y-4 pt-4 border-t">
              <h3 className="font-medium">발송 설정</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>발송일</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !date && "text-muted-foreground",
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {date ? (
                          format(date, "PPP", { locale: ko })
                        ) : (
                          <span>날짜 선택 (선택 안함 시 임시저장)</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar mode="single" selected={date} onSelect={setDate} initialFocus />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="time">발송 시간</Label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="time"
                      type="time"
                      className="pl-9"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      disabled={!date}
                    />
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between border-t p-6 bg-muted/10">
            <Button variant="outline" type="button" asChild>
              <Link to="/boosters">취소</Link>
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || !projectId || !title || !content}
              className="min-w-[120px]"
            >
              {isSubmitting ? (
                "저장 중..."
              ) : date ? (
                <>
                  예약하기 <Check className="ml-2 h-4 w-4" />
                </>
              ) : (
                "임시저장"
              )}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
