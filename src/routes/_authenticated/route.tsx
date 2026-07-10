import { createFileRoute, Outlet, redirect, Link, useRouterState } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import {
  LayoutDashboard,
  FolderKanban,
  Building2,
  User,
  LogOut,
  Sparkles,
  Users,
  Target,
  Settings,
  Bell,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { useCurrentUser, AppRole } from "@/hooks/use-current-user";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const isBypass = localStorage.getItem("coach_os_bypass_auth") === "true";
    if (isBypass) {
      return { authUser: { id: "mock-id" } as any };
    }

    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/auth" });
    return { authUser: data.user };
  },
  component: AuthenticatedLayout,
});

// 역할별 메뉴 정의
const getNavItems = (role: AppRole) => {
  const baseNav = [
    { to: "/dashboard", label: "대시보드", icon: LayoutDashboard },
    { to: "/projects", label: "프로젝트", icon: FolderKanban },
  ];

  switch (role) {
    case "admin":
    case "pm":
      return [
        ...baseNav,
        { to: "/clients", label: "고객사", icon: Building2 },
        { to: "/people", label: "사용자 관리", icon: Users },
        { to: "/library", label: "자료실", icon: FolderKanban },
        { to: "/settings", label: "설정", icon: Settings },
      ];
    case "coach":
      return [
        ...baseNav,
        { to: "/sessions", label: "내 세션", icon: Target },
        { to: "/library", label: "코칭 자료", icon: FolderKanban },
      ];
    case "coachee":
      return [
        ...baseNav,
        { to: "/goals", label: "내 목표", icon: Target },
        { to: "/library", label: "학습 자료", icon: FolderKanban },
      ];
    case "client_hr":
      return [...baseNav, { to: "/reports", label: "리포트", icon: Target }];
    default:
      return baseNav;
  }
};

const ROLE_LABEL: Record<AppRole, string> = {
  admin: "시스템 관리자",
  pm: "프로젝트 매니저",
  coach: "전문 코치",
  client_hr: "고객사 HR",
  coachee: "코칭 대상자",
};

function AuthenticatedLayout() {
  const queryClient = useQueryClient();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const { data: user, isLoading } = useCurrentUser();
  const navItems = user ? getNavItems(user.primaryRole) : [];

  const handleSignOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    localStorage.removeItem("coach_os_bypass_auth");
    await supabase.auth.signOut();
    window.location.href = "/auth";
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <Sparkles className="h-8 w-8 text-primary animate-spin" />
          <p className="text-muted-foreground">로딩 중...</p>
        </div>
      </div>
    );
  }

  const profileName = user?.profile?.full_name || user?.email || "사용자";
  const roleName = user ? ROLE_LABEL[user.primaryRole] : "";

  return (
    <div className="min-h-screen flex bg-background">
      {/* PC 사이드바 */}
      <aside className="hidden md:flex w-64 flex-col border-r bg-sidebar text-sidebar-foreground transition-all duration-300">
        <div className="h-16 flex items-center px-6 border-b">
          <Link to="/dashboard" className="flex items-center gap-2 font-bold text-primary text-lg">
            <Sparkles className="h-5 w-5" />
            Coach.OS
          </Link>
        </div>

        <div className="p-4">
          <div className="flex items-center gap-3 px-2 py-3 rounded-lg bg-accent/50 border border-border/50">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
              {profileName.charAt(0)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold truncate text-foreground">{profileName}</div>
              <div className="text-xs font-medium text-primary truncate">{roleName}</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 py-2 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const active = pathname === item.to || pathname.startsWith(item.to + "/");
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
                  active
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t space-y-1">
          <Link
            to="/profile"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-all"
          >
            <User className="h-4 w-4" /> 내 프로필
          </Link>
          <Button
            variant="ghost"
            className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10"
            onClick={handleSignOut}
          >
            <LogOut className="h-4 w-4 mr-3" /> 로그아웃
          </Button>
        </div>
      </aside>

      {/* 모바일 하단 탭 */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-50 border-t bg-background/80 backdrop-blur-md pb-safe">
        <div className="flex justify-around p-2">
          {navItems.slice(0, 5).map((item) => {
            const active = pathname === item.to || pathname.startsWith(item.to + "/");
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex flex-col items-center gap-1 text-[10px] font-medium px-3 py-2 rounded-xl transition-all",
                  active ? "text-primary" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <div className={cn("p-1 rounded-full mb-0.5", active && "bg-primary/10")}>
                  <Icon className="h-5 w-5" />
                </div>
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-0 relative">
        {/* 모바일 상단 헤더 */}
        <header className="md:hidden h-14 flex items-center justify-between px-4 border-b bg-background sticky top-0 z-40">
          <div className="flex items-center gap-2 font-bold text-primary">
            <Sparkles className="h-4 w-4" />
            Coach.OS
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon_sm" className="rounded-full relative">
              <Bell className="h-4 w-4" />
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-destructive border border-background"></span>
            </Button>
            <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">
              {profileName.charAt(0)}
            </div>
          </div>
        </header>

        {/* PC 상단 헤더 (알림 등) */}
        <header className="hidden md:flex h-16 items-center justify-end px-8 border-b bg-background sticky top-0 z-40">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full relative text-muted-foreground hover:text-foreground"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-destructive border border-background"></span>
          </Button>
        </header>

        <main className="flex-1 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
