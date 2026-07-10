import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useResultReview, useUpdateResultReview } from "@/hooks/queries/useResultReviews";
import { toast } from "sonner";
import { Loader2, Save } from "lucide-react";

export const Route = createFileRoute("/_authenticated/reviews/$id/coach")({
  component: CoachReviewFormComponent,
});

const formSchema = z.object({
  goal_achievement: z.string().min(10, "10자 이상 입력해주세요"),
  key_issues: z.string().min(10, "10자 이상 입력해주세요"),
  strengths: z.string().min(10, "10자 이상 입력해주세요"),
  development_areas: z.string().min(10, "10자 이상 입력해주세요"),
  self_reflection: z.string().min(10, "10자 이상 입력해주세요"),
  hr_recommendations: z.string().min(10, "10자 이상 입력해주세요"),
  overall_comments: z.string().min(10, "10자 이상 입력해주세요"),
});

type FormValues = z.infer<typeof formSchema>;

function CoachReviewFormComponent() {
  const { id } = Route.useParams();
  const navigate = useNavigate();

  const { data: review, isLoading } = useResultReview(id);
  const updateMutation = useUpdateResultReview();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      goal_achievement: "",
      key_issues: "",
      strengths: "",
      development_areas: "",
      self_reflection: "",
      hr_recommendations: "",
      overall_comments: "",
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!review) {
    return <div className="p-4 text-center">리뷰 정보를 찾을 수 없습니다.</div>;
  }

  const onSubmit = async (data: FormValues) => {
    try {
      const payload = {
        id,
        status: "COMPLETED",
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        content: data as any,
      };

      await updateMutation.mutateAsync(payload);
      toast.success("코치 결과 리뷰가 성공적으로 제출되었습니다.");
      navigate({ to: `/_authenticated/reviews/${id}` });
    } catch (error) {
      toast.error("제출 중 오류가 발생했습니다.");
    }
  };

  const sections = [
    {
      id: "goal_achievement",
      title: "1. 코칭 목표 및 달성 수준",
      desc: "초기 설정했던 코칭 목표와 최종적인 달성 수준에 대해 구체적으로 기술해주세요.",
    },
    {
      id: "key_issues",
      title: "2. 주요 코칭 이슈 및 접근 방식",
      desc: "코칭 과정에서 다루었던 주요 이슈들과 이를 해결하기 위해 어떤 코칭 기법/접근을 사용했는지 작성해주세요.",
    },
    {
      id: "strengths",
      title: "3. 코치이의 강점 및 긍정적 변화",
      desc: "발견된 코치이의 핵심 강점과 코칭을 통해 나타난 행동적/인지적 긍정적 변화를 적어주세요.",
    },
    {
      id: "development_areas",
      title: "4. 극복해야 할 과제 (개발 영역)",
      desc: "아직 보완이 필요하거나 지속적으로 개발해 나가야 할 영역에 대해 기술해주세요.",
    },
    {
      id: "self_reflection",
      title: "5. 코치로서의 자기 성찰",
      desc: "이번 코칭 프로젝트를 진행하며 코치 스스로 배운 점이나 아쉬웠던 점을 성찰해봅니다.",
    },
    {
      id: "hr_recommendations",
      title: "6. 향후 지원 제언 (조직 관점)",
      desc: "조직이나 HR 부서에서 코치이의 성장을 위해 어떤 추가적인 지원이 필요한지 제언해주세요.",
    },
    {
      id: "overall_comments",
      title: "7. 종합 의견",
      desc: "코칭에 대한 최종적인 종합 의견을 작성해주세요.",
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      <div className="space-y-2 sticky top-0 bg-background/95 backdrop-blur z-10 py-4 border-b">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">코치 결과 리뷰 작성</h2>
            <p className="text-muted-foreground mt-1">
              대상자:{" "}
              <span className="font-semibold text-foreground">
                {review.profiles?.full_name || "알 수 없는 사용자"}
              </span>
            </p>
          </div>
          <Button
            onClick={form.handleSubmit(onSubmit)}
            disabled={updateMutation.isPending}
            size="lg"
          >
            {updateMutation.isPending ? (
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            ) : (
              <Save className="mr-2 h-5 w-5" />
            )}
            최종 제출
          </Button>
        </div>
      </div>

      <form className="space-y-8 mt-6">
        {sections.map((section) => (
          <Card key={section.id} className="scroll-mt-24" id={section.id}>
            <CardHeader className="bg-muted/30 pb-4 border-b">
              <CardTitle className="text-lg text-primary">{section.title}</CardTitle>
              <CardDescription>{section.desc}</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-2">
                <Label htmlFor={section.id} className="sr-only">
                  {section.title}
                </Label>
                <Textarea
                  id={section.id}
                  placeholder="내용을 상세히 입력해주세요..."
                  className="min-h-[150px] resize-y text-base"
                  {...form.register(section.id as keyof FormValues)}
                />
                {form.formState.errors[section.id as keyof FormValues] && (
                  <p className="text-sm text-destructive font-medium mt-2">
                    {form.formState.errors[section.id as keyof FormValues]?.message}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </form>
    </div>
  );
}
