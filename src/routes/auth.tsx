import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Sparkles, ArrowRight, Mail, Lock } from "lucide-react";

export const Route = createFileRoute("/auth")({
  component: AuthPage,
  ssr: false,
});

function AuthPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState<number | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/dashboard", replace: true });
    });

    // 로컬 스토리지에서 잠금 상태 확인
    const lockTime = localStorage.getItem("coach_os_lockout");
    if (lockTime && parseInt(lockTime) > Date.now()) {
      setLockoutUntil(parseInt(lockTime));
    }
  }, [navigate]);

  const signIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockoutUntil && lockoutUntil > Date.now()) {
      toast.error(
        `계정이 잠겼습니다. ${Math.ceil((lockoutUntil - Date.now()) / 60000)}분 후 다시 시도해주세요.`,
      );
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);

    if (error) {
      const newAttempts = failedAttempts + 1;
      setFailedAttempts(newAttempts);
      if (newAttempts >= 5) {
        const lockTime = Date.now() + 10 * 60 * 1000; // 10분 잠금
        localStorage.setItem("coach_os_lockout", lockTime.toString());
        setLockoutUntil(lockTime);
        toast.error("5회 연속 로그인 실패로 계정이 10분간 잠겼습니다.");
      } else {
        toast.error(`로그인 실패 (${newAttempts}/5): 이메일이나 비밀번호를 확인해주세요.`);
      }
      return;
    }

    // 성공 시 초기화
    setFailedAttempts(0);
    localStorage.removeItem("coach_os_lockout");
    toast.success("로그인되었습니다");
    navigate({ to: "/dashboard", replace: true });
  };

  const isLocked = lockoutUntil !== null && lockoutUntil > Date.now();

  return (
    <div className="min-h-screen bg-background grid lg:grid-cols-5 overflow-hidden">
      {/* 좌측 브랜드 영역 (PC 40%) */}
      <div className="hidden lg:flex lg:col-span-2 flex-col justify-between relative bg-primary-900 text-white p-12 overflow-hidden">
        {/* 장식용 배경 효과 */}
        <div className="absolute inset-0 z-0 opacity-20">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary-500 blur-[100px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-accent-foreground blur-[120px]" />
        </div>

        <div className="relative z-10 flex flex-col h-full">
          <div className="flex items-center gap-2 font-display font-bold text-xl tracking-tight">
            <div className="h-8 w-8 rounded-lg bg-white/10 flex items-center justify-center backdrop-blur-md border border-white/20">
              <Sparkles className="h-4 w-4 text-primary-200" />
            </div>
            Coach.OS
          </div>

          <div className="mt-auto mb-20 space-y-6">
            <h1 className="text-4xl lg:text-5xl font-display font-bold leading-[1.1] tracking-tight">
              코칭 프로젝트를
              <br />
              <span className="text-primary-200">단 하나의 플랫폼</span>에서
              <br />
              완벽하게.
            </h1>
            <p className="text-primary-100/80 text-lg max-w-md font-medium leading-relaxed">
              고객사, 코치, 대상자를 매끄럽게 연결하고 목표 설정부터 결과 리뷰까지 전체 여정을 권한
              기반으로 안전하게 관리하세요.
            </p>
          </div>

          <div className="text-sm font-medium text-white/50 flex items-center justify-between">
            <span>© 2026 Coach.OS</span>
            <div className="flex gap-4">
              <a href="#" className="hover:text-white transition-colors">
                이용약관
              </a>
              <a href="#" className="hover:text-white transition-colors">
                개인정보처리방침
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* 우측 로그인 영역 (PC 60%) */}
      <div className="lg:col-span-3 flex items-center justify-center p-6 sm:p-12 relative">
        {/* 모바일 로고 (PC 숨김) */}
        <div className="lg:hidden absolute top-6 left-6 flex items-center gap-2 font-display font-bold text-lg text-primary">
          <Sparkles className="h-5 w-5" />
          Coach.OS
        </div>

        <div className="w-full max-w-[440px] space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
          <div className="space-y-2 text-center lg:text-left">
            <h2 className="text-3xl font-bold tracking-tight">환영합니다</h2>
            <p className="text-muted-foreground text-sm font-medium">
              이메일과 비밀번호를 입력하여 서비스에 로그인하세요.
            </p>
          </div>

          <div className="glass-panel rounded-2xl p-6 sm:p-8 shadow-sm">
            <form onSubmit={signIn} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-foreground/80">
                  이메일
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="pl-10"
                    disabled={isLocked || loading}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-foreground/80">
                    비밀번호
                  </Label>
                  <Link
                    to="/password"
                    className="text-xs font-semibold text-primary hover:text-primary-800 transition-colors"
                  >
                    비밀번호를 잊으셨나요?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="pl-10"
                    disabled={isLocked || loading}
                  />
                </div>
              </div>

              {isLocked && (
                <div className="p-3 rounded-md bg-destructive/10 border border-destructive/20 text-destructive text-sm font-medium">
                  5회 연속 실패로 계정이 잠겼습니다. 나중에 다시 시도해주세요.
                </div>
              )}

              <Button
                type="submit"
                size="lg"
                className="w-full font-bold text-base group"
                disabled={isLocked || loading}
              >
                {loading ? "확인 중..." : "로그인"}
                {!loading && (
                  <ArrowRight className="ml-2 h-4 w-4 opacity-70 group-hover:translate-x-1 transition-transform" />
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="w-full font-bold text-base mt-3"
                onClick={() => {
                  localStorage.setItem("coach_os_bypass_auth", "true");
                  navigate({ to: "/dashboard", replace: true });
                }}
              >
                도안 확인용 바로 입장
              </Button>
            </form>
          </div>

          <div className="text-center text-sm text-muted-foreground font-medium">
            초대를 받으셨나요?{" "}
            <Link to="/" className="text-primary hover:underline font-semibold">
              이메일 확인하기
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
