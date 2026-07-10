import { createFileRoute } from "@tanstack/react-router";
import { useDashboardStats } from "@/hooks/queries/useDashboardStats";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, Users, Target, CalendarDays } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
} from "recharts";

export const Route = createFileRoute("/_authenticated/projects/$id/dashboard")({
  component: ProjectDashboardComponent,
});

// 차트 색상 팔레트
const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

// 더미 데이터 생성 함수들
const generateMonthlyTrend = () => [
  { name: "1월", sessions: 4, goals: 2 },
  { name: "2월", sessions: 6, goals: 3 },
  { name: "3월", sessions: 8, goals: 5 },
  { name: "4월", sessions: 12, goals: 8 },
  { name: "5월", sessions: 10, goals: 6 },
  { name: "6월", sessions: 15, goals: 10 },
];

const generateCoachPerformance = () => [
  { name: "김코치", 완료: 12, 예정: 2 },
  { name: "이코치", 완료: 8, 예정: 4 },
  { name: "박코치", 완료: 15, 예정: 1 },
  { name: "최코치", 완료: 5, 예정: 6 },
];

const generateSatisfactionRadar = () => [
  { subject: "커뮤니케이션", A: 120, fullMark: 150 },
  { subject: "목표달성", A: 98, fullMark: 150 },
  { subject: "전문성", A: 86, fullMark: 150 },
  { subject: "공감능력", A: 99, fullMark: 150 },
  { subject: "문제해결", A: 85, fullMark: 150 },
  { subject: "시간준수", A: 65, fullMark: 150 },
];

const generateTopicDistribution = () => [
  { name: "리더십", value: 35 },
  { name: "커리어", value: 25 },
  { name: "갈등관리", value: 20 },
  { name: "성과향상", value: 20 },
];

function ProjectDashboardComponent() {
  const { id } = Route.useParams();
  const { data: stats, isLoading, isError, error } = useDashboardStats(id);

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-80 w-full rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>데이터를 불러올 수 없습니다</AlertTitle>
        <AlertDescription>
          대시보드 통계를 가져오는 중 오류가 발생했습니다: {error?.message}
        </AlertDescription>
      </Alert>
    );
  }

  if (!stats) return null;

  const roleData = [
    { name: "코치", value: stats.coachCount },
    { name: "코치이", value: stats.participantCount },
  ];

  const sessionData = [
    { name: "완료", value: stats.completedSessions },
    { name: "예정", value: stats.totalSessions - stats.completedSessions },
  ];

  // 더미 데이터 세팅
  const monthlyData = generateMonthlyTrend();
  const coachData = generateCoachPerformance();
  const radarData = generateSatisfactionRadar();
  const topicData = generateTopicDistribution();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">프로젝트 성과 대시보드</h2>
          <p className="text-muted-foreground mt-1">
            프로젝트의 전반적인 진행 현황과 통계를 확인합니다.
          </p>
        </div>
      </div>

      {/* 핵심 지표 요약 (KPI Cards) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">총 참여 인원</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.coachCount + stats.participantCount}명</div>
            <p className="text-xs text-muted-foreground mt-1">
              코치 {stats.coachCount}명 / 코치이 {stats.participantCount}명
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">세션 진행률</CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.sessionCompletionRate}%</div>
            <p className="text-xs text-muted-foreground mt-1">
              총 {stats.totalSessions}회 중 {stats.completedSessions}회 완료
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">목표 달성률</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.goalCompletionRate}%</div>
            <p className="text-xs text-muted-foreground mt-1">
              총 {stats.totalGoals}개 중 {stats.completedGoals}개 달성
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">평균 만족도</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4.8 / 5.0</div>
            <p className="text-xs text-muted-foreground mt-1">이전 달 대비 +0.2 상승</p>
          </CardContent>
        </Card>
      </div>

      {/* 6종 차트 영역 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* 1. 참여자 비율 (Pie Chart) */}
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>참여자 구성 비율</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={roleData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                  label
                >
                  {roleData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* 2. 세션 진행 현황 (Donut Chart) */}
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>세션 진행 상태</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sessionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={0}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label
                >
                  {sessionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* 3. 코칭 주제 분포 (Pie Chart) */}
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>주요 코칭 주제</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={topicData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {topicData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* 4. 월별 추이 (Line & Bar Combo Chart) */}
        <Card className="col-span-1 md:col-span-2">
          <CardHeader>
            <CardTitle>월별 세션 및 목표 달성 추이</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis yAxisId="left" orientation="left" stroke="#3b82f6" />
                <YAxis yAxisId="right" orientation="right" stroke="#10b981" />
                <Tooltip />
                <Legend />
                <Bar
                  yAxisId="left"
                  dataKey="sessions"
                  name="진행된 세션 수"
                  fill="#3b82f6"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  yAxisId="right"
                  dataKey="goals"
                  name="달성한 목표 수"
                  fill="#10b981"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* 5. 영역별 만족도 (Radar Chart) */}
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>코칭 영역별 만족도</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="subject" textAnchor="middle" />
                <PolarRadiusAxis angle={30} domain={[0, 150]} />
                <Radar
                  name="만족도 점수"
                  dataKey="A"
                  stroke="#8b5cf6"
                  fill="#8b5cf6"
                  fillOpacity={0.5}
                />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* 6. 코치별 세션 현황 (Stacked Bar Chart) */}
        <Card className="col-span-1 md:col-span-3 lg:col-span-3">
          <CardHeader>
            <CardTitle>코치별 세션 진행 현황</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={coachData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" />
                <Tooltip />
                <Legend />
                <Bar dataKey="완료" stackId="a" fill="#10b981" radius={[0, 4, 4, 0]} />
                <Bar dataKey="예정" stackId="a" fill="#e2e8f0" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
