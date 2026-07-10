import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Sparkles, ArrowLeft, Mail, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/password")({
  component: PasswordResetPage,
});

function PasswordResetPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Supabase 비밀번호 재설정 이메일 발송
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/update-password`,
    });

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    setIsSent(true);
    toast.success("비밀번호 재설정 메일이 발송되었습니다.");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center py-12 px-6 sm:px-12 relative overflow-hidden">
      {/* 장식용 배경 */}
      <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-primary-100/50 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-accent-foreground/5 blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md mx-auto relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="flex items-center justify-center gap-2 font-display font-bold text-2xl text-primary mb-12">
          <Sparkles className="h-6 w-6" />
          Coach.OS
        </div>

        <div className="glass-panel rounded-2xl p-8 sm:p-10 shadow-sm border-border/50">
          {!isSent ? (
            <>
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold tracking-tight mb-2">비밀번호 찾기</h2>
                <p className="text-muted-foreground text-sm">
                  가입하신 이메일 주소를 입력하시면
                  <br />
                  비밀번호 재설정 링크를 보내드립니다.
                </p>
              </div>

              <form onSubmit={handleReset} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-foreground/80">
                    이메일 주소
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
                      disabled={loading}
                    />
                  </div>
                </div>

                <Button type="submit" size="lg" className="w-full font-bold" disabled={loading}>
                  {loading ? "발송 중..." : "비밀번호 재설정 메일 받기"}
                </Button>
              </form>
            </>
          ) : (
            <div className="text-center space-y-6 animate-in zoom-in-95 duration-500">
              <div className="mx-auto w-16 h-16 rounded-full bg-success/10 flex items-center justify-center">
                <CheckCircle2 className="h-8 w-8 text-success" />
              </div>
              <div>
                <h2 className="text-2xl font-bold tracking-tight mb-2">메일 발송 완료</h2>
                <p className="text-muted-foreground text-sm mb-4">
                  <span className="font-semibold text-foreground">{email}</span> 주소로
                  <br />
                  재설정 링크를 발송했습니다.
                  <br />
                  메일함을 확인해주세요. (30분간 유효)
                </p>
              </div>
              <Button variant="outline" size="lg" className="w-full" asChild>
                <Link to="/auth">로그인 화면으로 돌아가기</Link>
              </Button>
            </div>
          )}
        </div>

        {!isSent && (
          <div className="mt-8 text-center">
            <Link
              to="/auth"
              className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              <ArrowLeft className="h-4 w-4 mr-2" /> 로그인으로 돌아가기
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
