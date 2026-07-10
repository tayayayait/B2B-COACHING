import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { useResultReview, useUpdateResultReview } from "@/hooks/queries/useResultReviews";
import { toast } from "sonner";
import { Loader2, ArrowRight, ArrowLeft, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/reviews/$id/coachee")({
  component: CoacheeReviewFormComponent,
});

const formSchema = z.object({
  goal_achievement_score: z.string().min(1, "목표 달성도를 평가해주세요"),
  goal_achievement_comment: z.string().min(10, "상세 내용을 10자 이상 입력해주세요"),
  coach_satisfaction_score: z.string().min(1, "코치 만족도를 평가해주세요"),
  process_satisfaction_score: z.string().min(1, "프로세스 만족도를 평가해주세요"),
  overall_feedback: z.string().min(10, "종합 의견을 10자 이상 입력해주세요"),
  future_plan: z.string().min(10, "향후 계획을 10자 이상 입력해주세요"),
});

type FormValues = z.infer<typeof formSchema>;

function CoacheeReviewFormComponent() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);

  const { data: review, isLoading } = useResultReview(id);
  const updateMutation = useUpdateResultReview();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      goal_achievement_score: "",
      goal_achievement_comment: "",
      coach_satisfaction_score: "",
      process_satisfaction_score: "",
      overall_feedback: "",
      future_plan: "",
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

  const nextStep = async () => {
    let fieldsToValidate: (keyof FormValues)[] = [];
    if (step === 1) {
      fieldsToValidate = ["goal_achievement_score", "goal_achievement_comment"];
    } else if (step === 2) {
      fieldsToValidate = ["coach_satisfaction_score", "process_satisfaction_score"];
    }

    const isValid = await form.trigger(fieldsToValidate);
    if (isValid) {
      setStep((prev) => prev + 1);
      window.scrollTo(0, 0);
    }
  };

  const prevStep = () => {
    setStep((prev) => prev - 1);
    window.scrollTo(0, 0);
  };

  const onSubmit = async (data: FormValues) => {
    try {
      const payload = {
        id,
        status: "COMPLETED",
        // 데이터 구조에 맞게 매핑 (여기서는 content jsonb 필드를 가정하거나 실제 스키마에 맞춤)
        // 만약 실제 스키마에 컬럼이 있다면 해당 컬럼 사용, 없으면 JSON으로 묶기
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        content: data as any,
      };

      await updateMutation.mutateAsync(payload);
      toast.success("결과 리뷰가 성공적으로 제출되었습니다.");
      navigate({ to: `/_authenticated/reviews/${id}` });
    } catch (error) {
      toast.error("제출 중 오류가 발생했습니다.");
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">코치이 결과 리뷰 작성</h2>
        <p className="text-muted-foreground">
          코칭 여정을 되돌아보고 성과와 피드백을 기록해주세요.
        </p>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center justify-between mb-8 relative">
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-muted -z-10 rounded-full" />
        <div
          className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-primary -z-10 rounded-full transition-all duration-300"
          style={{ width: `${((step - 1) / 2) * 100}%` }}
        />
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm border-2 transition-colors bg-background
              ${step === i ? "border-primary text-primary" : step > i ? "border-primary bg-primary text-primary-foreground" : "border-muted text-muted-foreground"}
            `}
          >
            {step > i ? <CheckCircle2 className="w-5 h-5" /> : i}
          </div>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            {step === 1 && "1단계: 목표 달성도 평가"}
            {step === 2 && "2단계: 코칭 프로세스 평가"}
            {step === 3 && "3단계: 종합 의견 및 향후 계획"}
          </CardTitle>
          <CardDescription>
            {step === 1 && "설정했던 목표를 얼마나 달성했는지 평가해주세요."}
            {step === 2 && "코치와 진행한 세션 및 전체 프로세스에 대해 평가해주세요."}
            {step === 3 && "코칭을 통해 느낀 점과 앞으로의 실행 계획을 작성해주세요."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-6">
            {step === 1 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                <div className="space-y-4">
                  <Label className="text-base">1. 코칭 목표 달성도</Label>
                  <RadioGroup
                    onValueChange={(val) => form.setValue("goal_achievement_score", val)}
                    defaultValue={form.getValues("goal_achievement_score")}
                    className="flex flex-col space-y-2"
                  >
                    {[
                      { value: "5", label: "매우 우수 (목표 초과 달성)" },
                      { value: "4", label: "우수 (목표 달성)" },
                      { value: "3", label: "보통 (부분 달성)" },
                      { value: "2", label: "미흡 (진척도 낮음)" },
                      { value: "1", label: "매우 미흡 (변화 없음)" },
                    ].map((opt) => (
                      <div
                        key={opt.value}
                        className="flex items-center space-x-2 border p-3 rounded-md hover:bg-accent cursor-pointer"
                      >
                        <RadioGroupItem value={opt.value} id={`goal-${opt.value}`} />
                        <Label htmlFor={`goal-${opt.value}`} className="cursor-pointer flex-1">
                          {opt.label}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                  {form.formState.errors.goal_achievement_score && (
                    <p className="text-sm text-destructive">
                      {form.formState.errors.goal_achievement_score.message}
                    </p>
                  )}
                </div>
                <div className="space-y-4">
                  <Label className="text-base">2. 목표 달성 관련 상세 내용</Label>
                  <Textarea
                    placeholder="목표를 달성하기 위해 어떤 노력을 했는지, 혹은 달성하지 못한 원인이 무엇인지 구체적으로 적어주세요."
                    className="h-32"
                    {...form.register("goal_achievement_comment")}
                  />
                  {form.formState.errors.goal_achievement_comment && (
                    <p className="text-sm text-destructive">
                      {form.formState.errors.goal_achievement_comment.message}
                    </p>
                  )}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
                <div className="space-y-4">
                  <Label className="text-base">1. 코치 만족도</Label>
                  <RadioGroup
                    onValueChange={(val) => form.setValue("coach_satisfaction_score", val)}
                    defaultValue={form.getValues("coach_satisfaction_score")}
                    className="flex flex-row justify-between w-full max-w-md gap-4"
                  >
                    {[1, 2, 3, 4, 5].map((val) => (
                      <div key={val} className="flex flex-col items-center space-y-2">
                        <RadioGroupItem value={val.toString()} id={`coach-${val}`} />
                        <Label htmlFor={`coach-${val}`} className="cursor-pointer">
                          {val}점
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                  <p className="text-xs text-muted-foreground">
                    (1점: 매우 불만족 ~ 5점: 매우 만족)
                  </p>
                  {form.formState.errors.coach_satisfaction_score && (
                    <p className="text-sm text-destructive">
                      {form.formState.errors.coach_satisfaction_score.message}
                    </p>
                  )}
                </div>

                <div className="space-y-4">
                  <Label className="text-base">2. 전체 프로세스 만족도</Label>
                  <RadioGroup
                    onValueChange={(val) => form.setValue("process_satisfaction_score", val)}
                    defaultValue={form.getValues("process_satisfaction_score")}
                    className="flex flex-row justify-between w-full max-w-md gap-4"
                  >
                    {[1, 2, 3, 4, 5].map((val) => (
                      <div key={val} className="flex flex-col items-center space-y-2">
                        <RadioGroupItem value={val.toString()} id={`process-${val}`} />
                        <Label htmlFor={`process-${val}`} className="cursor-pointer">
                          {val}점
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                  <p className="text-xs text-muted-foreground">
                    (1점: 매우 불만족 ~ 5점: 매우 만족)
                  </p>
                  {form.formState.errors.process_satisfaction_score && (
                    <p className="text-sm text-destructive">
                      {form.formState.errors.process_satisfaction_score.message}
                    </p>
                  )}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                <div className="space-y-4">
                  <Label className="text-base">1. 종합 피드백</Label>
                  <Textarea
                    placeholder="코칭을 통해 새롭게 깨달은 점, 변화된 행동, 혹은 아쉬웠던 점을 자유롭게 작성해주세요."
                    className="h-32"
                    {...form.register("overall_feedback")}
                  />
                  {form.formState.errors.overall_feedback && (
                    <p className="text-sm text-destructive">
                      {form.formState.errors.overall_feedback.message}
                    </p>
                  )}
                </div>
                <div className="space-y-4">
                  <Label className="text-base">2. 향후 실행 계획</Label>
                  <Textarea
                    placeholder="코칭 종료 이후에도 지속적으로 발전시키고자 하는 계획이나 다짐을 적어주세요."
                    className="h-32"
                    {...form.register("future_plan")}
                  />
                  {form.formState.errors.future_plan && (
                    <p className="text-sm text-destructive">
                      {form.formState.errors.future_plan.message}
                    </p>
                  )}
                </div>
              </div>
            )}
          </form>
        </CardContent>
        <CardFooter className="flex justify-between border-t p-6">
          <Button
            variant="outline"
            onClick={prevStep}
            disabled={step === 1 || updateMutation.isPending}
          >
            <ArrowLeft className="mr-2 h-4 w-4" /> 이전
          </Button>

          {step < 3 ? (
            <Button onClick={nextStep}>
              다음 <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <Button onClick={form.handleSubmit(onSubmit)} disabled={updateMutation.isPending}>
              {updateMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> 제출 중...
                </>
              ) : (
                "최종 제출"
              )}
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
