import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Plus, Building2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/clients")({
  component: ClientsPage,
});

function ClientsPage() {
  const qc = useQueryClient();
  const { authUser } = Route.useRouteContext();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", industry: "", contact_email: "" });

  const q = useQuery({
    queryKey: ["clients"],
    queryFn: async () => {
      if (authUser.id && authUser.id.startsWith("mock")) {
        const local = localStorage.getItem("mock_clients");
        return local ? JSON.parse(local) : [];
      }
      return (await supabase.from("clients").select("*").order("name")).data ?? [];
    },
  });

  const create = useMutation({
    mutationFn: async () => {
      if (authUser.id && authUser.id.startsWith("mock")) {
        // 도안(UI) 모드: DB에 접근하지 않고 가짜 성공 반환
        return {
          id: `mock-client-${Date.now()}`,
          ...form,
          created_at: new Date().toISOString(),
        };
      }

      const payload = { ...form, created_by: authUser.id };
      const { data, error } = await supabase.from("clients").insert(payload).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: (newClient) => {
      if (authUser.id && authUser.id.startsWith("mock") && newClient) {
        // 도안 모드에서는 로컬 캐시에 직접 추가하고 localStorage에 저장하여 유지
        qc.setQueryData(["clients"], (old: any) => {
          const current = Array.isArray(old) ? old : [];
          const updated = [newClient, ...current];
          localStorage.setItem("mock_clients", JSON.stringify(updated));
          return updated;
        });
      } else {
        qc.invalidateQueries({ queryKey: ["clients"] });
      }
      
      setOpen(false);
      setForm({ name: "", industry: "", contact_email: "" });
      toast.success("고객사가 추가되었습니다");
    },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <div className="p-6 md:p-10 max-w-4xl space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">고객사</h1>
          <p className="text-muted-foreground text-sm mt-1">
            코칭 프로젝트의 발주 고객사 목록입니다.
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-1" /> 고객사 추가
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>고객사 추가</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div className="space-y-2">
                <Label>이름 *</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>산업</Label>
                <Input
                  value={form.industry}
                  onChange={(e) => setForm({ ...form, industry: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>담당 이메일</Label>
                <Input
                  type="email"
                  value={form.contact_email}
                  onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={() => create.mutate()} disabled={!form.name}>
                저장
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </header>

      {q.data?.length === 0 && (
        <Card>
          <CardContent className="py-16 text-center">
            <Building2 className="h-10 w-10 mx-auto text-muted-foreground" />
            <div className="mt-3 font-medium">아직 고객사가 없습니다</div>
          </CardContent>
        </Card>
      )}

      <div className="grid md:grid-cols-2 gap-3">
        {q.data?.map((c) => (
          <Card key={c.id}>
            <CardContent className="p-4">
              <div className="font-semibold">{c.name}</div>
              <div className="text-xs text-muted-foreground mt-1">
                {c.industry || "산업 미지정"}
              </div>
              {c.contact_email && (
                <div className="text-xs text-muted-foreground">{c.contact_email}</div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
