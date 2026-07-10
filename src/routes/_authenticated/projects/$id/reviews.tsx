import { createFileRoute, Link } from "@tanstack/react-router";
import { useResultReviews } from "@/hooks/queries/useResultReviews";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, FileText, ChevronRight, User } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";

export const Route = createFileRoute("/_authenticated/projects/$id/reviews")({
  component: ProjectReviewsComponent,
});

function ProjectReviewsComponent() {
  const { id } = Route.useParams();
  const { data: reviews, isLoading, isError, error } = useResultReviews(id);

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>데이터를 불러올 수 없습니다</AlertTitle>
        <AlertDescription>
          리뷰 현황을 가져오는 중 오류가 발생했습니다: {error?.message}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">결과 리뷰 현황</h2>
          <p className="text-muted-foreground mt-1">
            프로젝트 내에서 작성된 코치 및 코치이의 결과 리뷰를 확인합니다.
          </p>
        </div>
      </div>

      {!reviews || reviews.length === 0 ? (
        <Card className="flex flex-col items-center justify-center p-12 text-center">
          <FileText className="h-12 w-12 text-muted-foreground mb-4 opacity-20" />
          <h3 className="text-lg font-semibold">아직 작성된 리뷰가 없습니다</h3>
          <p className="text-muted-foreground text-sm mt-2 max-w-sm">
            결과 리뷰는 프로젝트가 종료되거나 특정 세션 이후에 작성될 수 있습니다.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {reviews.map((review) => (
            <Card
              key={review.id}
              className="overflow-hidden hover:border-primary/50 transition-colors"
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center p-6 gap-4">
                <div className="bg-primary/10 p-3 rounded-full flex-shrink-0">
                  <User className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-lg">
                      {review.profiles?.full_name || "알 수 없는 사용자"}
                    </h4>
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">
                      {review.review_type === "COACH" ? "코치 리뷰" : "코치이 리뷰"}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      상태:{" "}
                      <span
                        className={
                          review.status === "COMPLETED"
                            ? "text-green-600 font-medium"
                            : "text-amber-600 font-medium"
                        }
                      >
                        {review.status === "COMPLETED" ? "작성 완료" : "작성 중"}
                      </span>
                    </span>
                    {review.created_at && (
                      <span>생성일: {format(new Date(review.created_at), "yyyy-MM-dd")}</span>
                    )}
                  </div>
                </div>
                <div className="flex-shrink-0 w-full sm:w-auto mt-4 sm:mt-0">
                  <Button asChild variant="outline" className="w-full sm:w-auto">
                    <Link to={`/_authenticated/reviews/${review.id}`}>
                      리뷰 상세 보기 <ChevronRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
