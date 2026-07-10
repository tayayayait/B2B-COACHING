import { createFileRoute } from "@tanstack/react-router";
import { useResultReview } from "@/hooks/queries/useResultReviews";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, Printer, User, Calendar, Tag } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";

export const Route = createFileRoute("/_authenticated/reviews/$id")({
  component: ReviewDetailComponent,
});

function ReviewDetailComponent() {
  const { id } = Route.useParams();
  const { data: review, isLoading, isError, error } = useResultReview(id);

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse max-w-4xl mx-auto">
        <Skeleton className="h-12 w-1/3" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>데이터를 불러올 수 없습니다</AlertTitle>
        <AlertDescription>
          리뷰 상세 정보를 가져오는 중 오류가 발생했습니다: {error?.message}
        </AlertDescription>
      </Alert>
    );
  }

  if (!review) return null;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const content = (review.content as Record<string, any>) || {};
  const isCoach = review.review_type === "COACH";

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 print:bg-white print:text-black">
      {/* Header Actions - hidden in print */}
      <div className="flex justify-end print:hidden mb-4">
        <Button variant="outline" onClick={handlePrint}>
          <Printer className="mr-2 h-4 w-4" />
          PDF로 저장 / 인쇄
        </Button>
      </div>

      {/* Review Cover */}
      <Card className="border-2 border-primary/20 print:border-none print:shadow-none rounded-xl overflow-hidden">
        <div className="bg-primary/5 p-8 border-b print:bg-white print:border-gray-200">
          <div className="flex flex-col items-center text-center space-y-4">
            <h1 className="text-3xl font-bold text-primary print:text-black">
              {isCoach ? "코치 결과 리뷰 보고서" : "코칭 결과 보고서 (대상자 작성)"}
            </h1>
            <p className="text-muted-foreground print:text-gray-600 max-w-lg">
              이 문서는 프로젝트 기간 동안 진행된 코칭의 주요 성과와 향후 계획을 요약한 공식 결과
              리뷰입니다.
            </p>
          </div>
        </div>

        <CardContent className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-muted/30 p-6 rounded-lg print:bg-gray-50">
            <div className="flex items-center gap-3">
              <div className="bg-background p-2 rounded-md shadow-sm print:shadow-none border">
                <User className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">작성자</p>
                <p className="font-semibold text-lg">
                  {review.profiles?.full_name || "알 수 없는 사용자"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-background p-2 rounded-md shadow-sm print:shadow-none border">
                <Tag className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">리뷰 구분</p>
                <p className="font-semibold text-lg">
                  {isCoach ? "코치 (Coach)" : "코치이 (Coachee)"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-background p-2 rounded-md shadow-sm print:shadow-none border">
                <Calendar className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">작성 일자</p>
                <p className="font-semibold text-lg">
                  {review.created_at
                    ? format(new Date(review.created_at), "yyyy년 MM월 dd일")
                    : "-"}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Review Content Sections */}
      <div className="space-y-8 mt-8 print:mt-12">
        {isCoach ? (
          <>
            <Section title="1. 코칭 목표 및 달성 수준" text={content.goal_achievement} />
            <Section title="2. 주요 코칭 이슈 및 접근 방식" text={content.key_issues} />
            <Section title="3. 코치이의 강점 및 긍정적 변화" text={content.strengths} />
            <Section title="4. 극복해야 할 과제 (개발 영역)" text={content.development_areas} />
            <Section title="5. 코치로서의 자기 성찰" text={content.self_reflection} />
            <Section title="6. 향후 지원 제언 (조직 관점)" text={content.hr_recommendations} />
            <Section title="7. 종합 의견" text={content.overall_comments} />
          </>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 print:break-inside-avoid">
              <ScoreSection
                title="목표 달성도 평가"
                score={content.goal_achievement_score}
                max={5}
              />
              <ScoreSection title="코치 만족도" score={content.coach_satisfaction_score} max={5} />
              <ScoreSection
                title="프로세스 만족도"
                score={content.process_satisfaction_score}
                max={5}
              />
            </div>

            <Section title="목표 달성 관련 상세 내용" text={content.goal_achievement_comment} />
            <Section title="종합 피드백" text={content.overall_feedback} />
            <Section title="향후 실행 계획" text={content.future_plan} />
          </>
        )}
      </div>

      <div className="mt-16 pt-8 border-t text-center text-sm text-muted-foreground print:block hidden">
        <p>본 보고서는 시스템에 의해 전자적으로 생성되었습니다.</p>
        <p>생성 일시: {format(new Date(), "yyyy-MM-dd HH:mm")}</p>
      </div>
    </div>
  );
}

// 텍스트 내용 렌더링용 서브 컴포넌트
function Section({ title, text }: { title: string; text?: string }) {
  if (!text) return null;
  return (
    <div className="print:break-inside-avoid">
      <h3 className="text-xl font-bold text-primary mb-4 border-b pb-2 print:text-black print:border-gray-300">
        {title}
      </h3>
      <div className="bg-card border rounded-lg p-6 whitespace-pre-wrap leading-relaxed text-foreground/90 print:border-none print:p-0 print:text-black print:leading-normal shadow-sm print:shadow-none">
        {text}
      </div>
    </div>
  );
}

// 점수형 내용 렌더링용 서브 컴포넌트
function ScoreSection({ title, score, max }: { title: string; score?: string; max: number }) {
  if (!score) return null;
  const numScore = parseInt(score, 10);

  return (
    <Card className="print:shadow-none print:border-gray-200">
      <CardHeader className="pb-2">
        <CardTitle className="text-base text-muted-foreground print:text-gray-600">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-end gap-2">
          <span className="text-3xl font-bold text-primary print:text-black">{numScore}</span>
          <span className="text-muted-foreground mb-1">/ {max}점</span>
        </div>
      </CardContent>
    </Card>
  );
}
