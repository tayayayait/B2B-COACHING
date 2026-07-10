import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Sparkles, ArrowRight, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/verify-email")({
  component: VerifyEmailPage,
});

function VerifyEmailPage() {
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    // 쿼리나 스토어에서 넘어온 이메일 설정
    const queryEmail = new URLSearchParams(window.location.search).get("email");
    if (queryEmail) setEmail(queryEmail);
  }, []);

  const handleChange = (index: number, value: string) => {
    if (!/^[0-9]*$/.test(value)) return;

    const newCode = [...code];
    // 붙여넣기 처리
    if (value.length > 1) {
      const pastedData = value.slice(0, 6).split("");
      for (let i = 0; i < pastedData.length; i++) {
        if (index + i < 6) newCode[index + i] = pastedData[i];
      }
      setCode(newCode);
      const nextIndex = Math.min(index + pastedData.length, 5);
      inputRefs.current[nextIndex]?.focus();
      return;
    }

    newCode[index] = value;
    setCode(newCode);

    // 다음 칸으로 이동
    if (value !== "" && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && code[index] === "" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const verifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    const fullCode = code.join("");
    if (fullCode.length !== 6) return;

    setLoading(true);
    const { error } = await supabase.auth.verifyOtp({
      email,
      token: fullCode,
      type: "signup",
    });
    setLoading(false);

    if (error) {
      toast.error("인증 코드가 올바르지 않거나 만료되었습니다.");
      return;
    }

    toast.success("이메일 인증이 완료되었습니다.");
    window.location.href = "/dashboard";
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center py-12 px-6 sm:px-12 relative overflow-hidden">
      <div className="absolute top-[10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary-100/30 blur-[120px] pointer-events-none" />

      <div className="w-full max-w-[440px] mx-auto relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="flex items-center justify-center gap-2 font-display font-bold text-2xl text-primary mb-12">
          <Sparkles className="h-6 w-6" />
          Coach.OS
        </div>

        <div className="glass-panel rounded-2xl p-8 sm:p-10 shadow-sm border-border/50">
          <div className="text-center mb-8">
            <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <ShieldCheck className="h-6 w-6 text-primary" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight mb-2">이메일 인증</h2>
            <p className="text-muted-foreground text-sm">
              <span className="font-semibold text-foreground">{email || "입력하신 이메일"}</span>로
              발송된
              <br />
              6자리 인증 코드를 입력해주세요.
            </p>
          </div>

          <form onSubmit={verifyOTP} className="space-y-8">
            <div className="flex justify-between gap-2">
              {code.map((digit, index) => (
                <Input
                  key={index}
                  ref={(el) => (inputRefs.current[index] = el)}
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={digit}
                  onChange={(e) => handleChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  className="w-12 h-14 text-center text-xl font-bold tabular-nums"
                  disabled={loading}
                />
              ))}
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full font-bold group"
              disabled={loading || code.join("").length !== 6}
            >
              {loading ? "인증 중..." : "인증 완료하기"}
              {!loading && (
                <ArrowRight className="ml-2 h-4 w-4 opacity-70 group-hover:translate-x-1 transition-transform" />
              )}
            </Button>
          </form>

          <div className="mt-8 text-center text-sm">
            <p className="text-muted-foreground mb-2">이메일을 받지 못하셨나요?</p>
            <Button variant="outline" size="sm" className="font-semibold">
              인증 코드 재발송
            </Button>
            <p className="text-xs text-muted-foreground mt-3">
              재발송까지 <span className="font-medium text-foreground">60초</span> 남았습니다.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
