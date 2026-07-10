import { createFileRoute, Link, useParams, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  User,
  Lock,
  Building2,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/invite/$token")({
  component: InviteAcceptPage,
});

function InviteAcceptPage() {
  const { token } = Route.useParams();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // 폼 상태
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [termsAgreed, setTermsAgreed] = useState(false);
  const [privacyAgreed, setPrivacyAgreed] = useState(false);

  // 임시 데이터 (실제로는 토큰 검증 API 응답 사용)
  const inviteInfo = {
    clientName: "Acme Corp",
    roleName: "코칭 대상자",
    inviterName: "김매니저",
  };

  useEffect(() => {
    // 1단계 진입 시 토큰 검증 API 호출 로직
    // supabase.rpc('validate_invite_token', { token }).then(...)
    setEmail("invited.user@example.com"); // 임시 세팅
  }, [token]);

  const handleNext = () => setStep((s) => s + 1);

  const handleComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // 1. Supabase Auth 가입 (또는 비밀번호 설정)
    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
      },
    });

    if (signUpError) {
      toast.error(signUpError.message);
      setLoading(false);
      return;
    }

    // 2. 초대 토큰 사용 완료 처리 및 권한 맵핑 (Edge Function 등)
    // await supabase.functions.invoke('accept-invite', { body: { token, userId: data.user.id } });

    setLoading(false);
    setStep(4); // 완료 화면
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center py-12 px-6 sm:px-12 relative overflow-hidden">
      {/* 배경 */}
      <div className="absolute top-0 right-0 w-[50%] h-[50%] rounded-full bg-primary-100/40 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[50%] h-[50%] rounded-full bg-accent-foreground/5 blur-[120px] pointer-events-none" />

      <div className="w-full max-w-lg mx-auto relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="flex items-center justify-center gap-2 font-display font-bold text-2xl text-primary mb-10">
          <Sparkles className="h-6 w-6" />
          Coach.OS
        </div>

        {/* 진행률 표시 */}
        <div className="flex items-center justify-between mb-8 relative">
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-border -z-10 -translate-y-1/2"></div>
          <div
            className="absolute top-1/2 left-0 h-0.5 bg-primary -z-10 -translate-y-1/2 transition-all duration-500"
            style={{ width: `${((step - 1) / 3) * 100}%` }}
          ></div>

          {[1, 2, 3, 4].map((s) => (
            <div
              key={s}
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors duration-300 ${
                s === step
                  ? "bg-primary text-primary-foreground shadow-md ring-4 ring-primary-100"
                  : s < step
                    ? "bg-primary text-primary-foreground"
                    : "bg-background border border-border text-muted-foreground"
              }`}
            >
              {s < step ? <CheckCircle2 className="h-5 w-5" /> : s}
            </div>
          ))}
        </div>

        <div className="glass-panel rounded-2xl p-8 shadow-sm border-border/50">
          {/* STEP 1: 초대 확인 */}
          {step === 1 && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
              <div className="text-center">
                <h2 className="text-2xl font-bold tracking-tight mb-2">초대를 수락하시겠습니까?</h2>
                <p className="text-muted-foreground text-sm">
                  <span className="font-semibold text-foreground">{inviteInfo.inviterName}</span>
                  님이 당신을 코칭 프로젝트에 초대했습니다.
                </p>
              </div>

              <div className="bg-secondary/50 rounded-xl p-5 border border-border/50 space-y-4">
                <div className="flex items-center gap-3">
                  <Building2 className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <div className="text-xs text-muted-foreground">고객사</div>
                    <div className="font-semibold">{inviteInfo.clientName}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <User className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <div className="text-xs text-muted-foreground">부여된 역할</div>
                    <div className="font-semibold">{inviteInfo.roleName}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <div className="text-xs text-muted-foreground">연결된 이메일</div>
                    <div className="font-semibold">{email}</div>
                  </div>
                </div>
              </div>

              <Button size="lg" className="w-full font-bold" onClick={handleNext}>
                초대 수락 및 시작하기 <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          )}

          {/* STEP 2: 계정 설정 */}
          {step === 2 && (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold tracking-tight mb-2">계정 설정</h2>
                <p className="text-muted-foreground text-sm">
                  서비스 이용을 위한 기본 정보를 입력해주세요.
                </p>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">이름 (실명)</Label>
                  <Input
                    id="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="홍길동"
                    autoFocus
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pwd">비밀번호 설정</Label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="pwd"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="8자 이상 입력"
                      className="pl-10"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    영문, 숫자, 특수문자를 포함하여 8자 이상으로 설정해주세요.
                  </p>
                </div>
              </div>

              <Button
                size="lg"
                className="w-full font-bold"
                onClick={handleNext}
                disabled={!fullName || password.length < 8}
              >
                다음 <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          )}

          {/* STEP 3: 약관 동의 */}
          {step === 3 && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold tracking-tight mb-2">약관 동의</h2>
                <p className="text-muted-foreground text-sm">
                  안전한 서비스 이용을 위해 약관에 동의해주세요.
                </p>
              </div>

              <div className="space-y-4 border border-border/60 rounded-xl p-5 bg-background">
                <div className="flex items-start gap-3">
                  <Checkbox
                    id="terms"
                    checked={termsAgreed}
                    onCheckedChange={(c) => setTermsAgreed(c as boolean)}
                  />
                  <div className="grid gap-1.5 leading-none">
                    <Label htmlFor="terms" className="font-semibold cursor-pointer">
                      (필수) 서비스 이용약관 동의
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      Coach.OS 플랫폼 이용을 위한 기본 약관입니다.
                    </p>
                  </div>
                </div>

                <div className="w-full h-px bg-border/50"></div>

                <div className="flex items-start gap-3">
                  <Checkbox
                    id="privacy"
                    checked={privacyAgreed}
                    onCheckedChange={(c) => setPrivacyAgreed(c as boolean)}
                  />
                  <div className="grid gap-1.5 leading-none">
                    <Label htmlFor="privacy" className="font-semibold cursor-pointer">
                      (필수) 개인정보 수집 및 이용 동의
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      코칭 진행을 위한 최소한의 개인정보를 수집합니다.
                    </p>
                  </div>
                </div>
              </div>

              <Button
                size="lg"
                className="w-full font-bold"
                onClick={handleComplete}
                disabled={!termsAgreed || !privacyAgreed || loading}
              >
                {loading ? "처리 중..." : "가입 완료하기"}
              </Button>
            </div>
          )}

          {/* STEP 4: 완료 */}
          {step === 4 && (
            <div className="text-center space-y-6 animate-in zoom-in-95 duration-500 py-6">
              <div className="mx-auto w-20 h-20 rounded-full bg-success/10 flex items-center justify-center">
                <CheckCircle2 className="h-10 w-10 text-success" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-bold tracking-tight">가입이 완료되었습니다!</h2>
                <p className="text-muted-foreground text-sm">
                  <span className="font-semibold text-foreground">{fullName}</span>님, 환영합니다.
                  <br />
                  이제 코칭 대시보드로 이동하여 시작해볼까요?
                </p>
              </div>
              <Button
                size="lg"
                className="w-full font-bold mt-4"
                onClick={() => navigate({ to: "/dashboard" })}
              >
                대시보드로 이동
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
