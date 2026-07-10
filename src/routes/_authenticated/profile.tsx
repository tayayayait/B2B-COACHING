import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/profile")({
  component: ProfilePage,
});

const ROLE_LABEL: Record<string, string> = {
  admin: "시스템 관리자",
  pm: "PM",
  coach: "코치",
  client_hr: "고객사 HR",
  coachee: "코칭 대상자",
};

function ProfilePage() {
  const { authUser } = Route.useRouteContext();
  const [form, setForm] = useState({ full_name: "", phone: "", bio: "" });
  const [roles, setRoles] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (authUser.id && authUser.id.startsWith("mock")) return;
    
    supabase
      .from("profiles")
      .select("full_name,phone,bio")
      .eq("id", authUser.id)
      .maybeSingle()
      .then(
        ({ data }) =>
          data &&
          setForm({
            full_name: data.full_name ?? "",
            phone: data.phone ?? "",
            bio: data.bio ?? "",
          }),
      );
    supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", authUser.id)
      .then(({ data }) => setRoles((data ?? []).map((r) => r.role)));
  }, [authUser.id]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (authUser.id && authUser.id.startsWith("mock")) {
      return toast.error("도안 확인 버전에서는 저장할 수 없습니다.");
    }
    
    setLoading(true);
    const { error } = await supabase.from("profiles").update(form).eq("id", authUser.id);
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("저장되었습니다");
  };

  return (
    <div className="p-6 md:p-10 max-w-2xl space-y-6">
      <header>
        <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">내 정보</h1>
        <p className="text-muted-foreground text-sm mt-1">프로필과 역할을 확인·수정하세요.</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">역할</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {roles.length === 0 && (
            <span className="text-sm text-muted-foreground">할당된 역할이 없습니다.</span>
          )}
          {roles.map((r) => (
            <Badge key={r} variant="secondary">
              {ROLE_LABEL[r] ?? r}
            </Badge>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">프로필</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={save} className="space-y-4">
            <div className="space-y-2">
              <Label>이메일</Label>
              <Input value={authUser.email ?? ""} disabled />
            </div>
            <div className="space-y-2">
              <Label>이름</Label>
              <Input
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>연락처</Label>
              <Input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>소개</Label>
              <Textarea
                rows={4}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
              />
            </div>
            <Button type="submit" disabled={loading}>
              {loading ? "저장 중..." : "저장"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
