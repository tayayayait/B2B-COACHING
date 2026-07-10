import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Save, Send, ArrowLeft } from "lucide-react";
import {
  useCoachingLog,
  useUpdateCoachingLog,
  useCreateCoachingLog,
} from "@/hooks/queries/useCoachingLogs";

export const Route = createFileRoute("/_authenticated/sessions/$id/log")({
  component: SessionLogPage,
});

function SessionLogPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();

  const { data: log, isLoading } = useCoachingLog(id);
  const updateLog = useUpdateCoachingLog();
  const createLog = useCreateCoachingLog();

  const [insights, setInsights] = useState("");
  const [privateNotes, setPrivateNotes] = useState("");
  const [summary, setSummary] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (log) {
      setInsights(log.insights || "");
      setPrivateNotes(log.coach_private_notes || "");
      // Parse summary if it's JSON
      if (log.summary) {
        try {
          const parsed = typeof log.summary === "string" ? JSON.parse(log.summary) : log.summary;
          setSummary(parsed.text || "");
        } catch (e) {
          setSummary(String(log.summary));
        }
      }
    }
  }, [log]);

  const handleSave = async (status: "DRAFT" | "SUBMITTED") => {
    setIsSubmitting(true);
    try {
      const payload = {
        session_id: id,
        insights,
        coach_private_notes: privateNotes,
        summary: { text: summary },
        status,
      };

      if (log?.id) {
        await updateLog.mutateAsync({ id: log.id, ...payload });
      } else {
        await createLog.mutateAsync(payload);
      }

      alert(status === "SUBMITTED" ? "코칭 로그가 제출되었습니다." : "임시 저장되었습니다.");
      if (status === "SUBMITTED") {
        navigate({ to: ".." });
      }
    } catch (error) {
      console.error(error);
      alert("오류가 발생했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center gap-4 mb-2">
        <Button
          variant="ghost"
          size="icon_sm"
          onClick={() => navigate({ to: ".." })}
          className="-ml-2"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <PageHeader
          title="코칭 로그 작성"
          description="세션 진행 내용을 기록하고 대상자와 공유할 수 있습니다."
          className="mb-0"
        />
      </div>

      <Card className="shadow-sm border-border/50">
        <CardContent className="p-8 space-y-8">
          <div className="space-y-3">
            <Label htmlFor="summary" className="text-base font-semibold">
              세션 요약 (공유됨)
            </Label>
            <p className="text-sm text-muted-foreground">
              코치이와 공유할 세션의 전반적인 요약입니다.
            </p>
            <Textarea
              id="summary"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="이번 세션에서 논의한 주요 내용과 결과를 요약해주세요."
              className="min-h-[150px]"
            />
          </div>

          <div className="space-y-3">
            <Label htmlFor="insights" className="text-base font-semibold">
              주요 인사이트 (공유됨)
            </Label>
            <p className="text-sm text-muted-foreground">
              세션을 통해 얻은 깨달음이나 중요한 인사이트를 기록합니다.
            </p>
            <Textarea
              id="insights"
              value={insights}
              onChange={(e) => setInsights(e.target.value)}
              placeholder="코치이가 발견한 통찰이나 핵심 깨달음을 작성해주세요."
              className="min-h-[100px]"
            />
          </div>

          <div className="space-y-3 bg-secondary/20 p-6 rounded-lg border border-border/50">
            <Label htmlFor="privateNotes" className="text-base font-semibold text-primary">
              코치 개인 노트 (비공개)
            </Label>
            <p className="text-sm text-muted-foreground">
              이 내용은 코치 본인만 볼 수 있습니다. 다음 세션을 위한 준비나 관찰 내용을 자유롭게
              적어주세요.
            </p>
            <Textarea
              id="privateNotes"
              value={privateNotes}
              onChange={(e) => setPrivateNotes(e.target.value)}
              placeholder="코치이의 감정 변화, 비언어적 표현, 다음 세션에서 다룰 포인트 등..."
              className="min-h-[100px] bg-background"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border/50">
            <Button variant="outline" onClick={() => handleSave("DRAFT")} disabled={isSubmitting}>
              <Save className="mr-2 h-4 w-4" /> 임시 저장
            </Button>
            <Button onClick={() => handleSave("SUBMITTED")} disabled={isSubmitting}>
              {isSubmitting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Send className="mr-2 h-4 w-4" />
              )}
              제출하기
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
