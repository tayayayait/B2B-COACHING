import { createFileRoute } from "@tanstack/react-router";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useUpdateProfile } from "@/hooks/queries/useProfiles";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Save, User, Shield } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export const Route = createFileRoute("/_authenticated/settings/account")({
  component: AccountSettingsPage,
});

function AccountSettingsPage() {
  const { data: user, isLoading } = useCurrentUser();
  const updateProfile = useUpdateProfile();

  const [formData, setFormData] = useState({
    full_name: "",
    phone: "",
    bio: "",
  });

  useEffect(() => {
    if (user?.profile) {
      setFormData({
        full_name: user.profile.full_name || "",
        phone: user.profile.phone || "",
        bio: user.profile.bio || "",
      });
    }
  }, [user]);

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-2xl">
        <h1 className="text-2xl font-bold tracking-tight">계정 설정</h1>
        <Card>
          <CardContent className="p-6 space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!user) {
    return <div>사용자 정보를 불러올 수 없습니다.</div>;
  }

  const handleSave = () => {
    if (!user.id) return;
    updateProfile.mutate({
      id: user.id,
      updates: {
        full_name: formData.full_name,
        phone: formData.phone,
        bio: formData.bio,
      },
    });
  };

  const roleLabels: Record<string, string> = {
    admin: "관리자",
    pm: "PM",
    coach: "코치",
    client_hr: "고객사 HR",
    coachee: "대상자",
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-bold tracking-tight">계정 설정</h1>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            권한 및 역할
          </CardTitle>
          <CardDescription>
            현재 계정에 부여된 역할 정보입니다.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-muted-foreground mb-2 block">부여된 역할</Label>
            <div className="flex flex-wrap gap-2">
              {user.roles.map((role) => (
                <Badge key={role} variant={role === user.primaryRole ? "default" : "secondary"}>
                  {roleLabels[role] || role}
                  {role === user.primaryRole && " (주 역할)"}
                </Badge>
              ))}
            </div>
          </div>
          <Separator />
          <div>
            <Label className="text-muted-foreground">이메일 주소</Label>
            <div className="mt-1 font-medium">{user.email || "이메일 없음"}</div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            내 프로필 정보
          </CardTitle>
          <CardDescription>
            시스템에 표시될 기본 프로필을 수정합니다.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="full_name">이름</Label>
            <Input
              id="full_name"
              value={formData.full_name}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, full_name: e.target.value }))
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">연락처</Label>
            <Input
              id="phone"
              value={formData.phone}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, phone: e.target.value }))
              }
              placeholder="010-0000-0000"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="bio">자기소개</Label>
            <Textarea
              id="bio"
              value={formData.bio}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, bio: e.target.value }))
              }
              rows={4}
              placeholder="간단한 자기소개를 입력하세요."
            />
          </div>

          <div className="pt-4 flex justify-end">
            <Button
              onClick={handleSave}
              disabled={updateProfile.isPending}
              className="gap-2"
            >
              <Save className="h-4 w-4" />
              {updateProfile.isPending ? "저장 중..." : "변경사항 저장"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
