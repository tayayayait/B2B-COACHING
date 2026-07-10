import { Link } from "@tanstack/react-router";
import { format } from "date-fns";
import { Bell, Check, CheckCircle2, Trash2, Clock, Info, AlertCircle } from "lucide-react";

import {
  useNotifications,
  useMarkAsRead,
  useDeleteNotification,
} from "@/hooks/queries/useNotifications";
import { useCurrentUser } from "@/hooks/use-current-user";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default function NotificationsRoute() {
  const { data: currentUser } = useCurrentUser();
  const { data: notifications, isLoading, error } = useNotifications(currentUser?.id || "");
  const markAsRead = useMarkAsRead();
  const deleteNotification = useDeleteNotification();

  const handleMarkAsRead = (id: string) => {
    markAsRead.mutate({ id });
  };

  const handleMarkAllAsRead = () => {
    if (!notifications) return;
    const unreadNotifications = notifications.filter((n) => !n.is_read);
    unreadNotifications.forEach((n) => {
      markAsRead.mutate({ id: n.id });
    });
  };

  const handleDelete = (id: string) => {
    deleteNotification.mutate({ id });
  };

  if (error) {
    return (
      <div className="space-y-6 mt-6 max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold tracking-tight">알림 센터</h2>
        <Card className="border-destructive bg-destructive/5">
          <CardContent className="pt-6 text-destructive flex flex-col items-center justify-center py-12 text-center">
            <p className="mb-2 font-medium">알림 데이터를 불러오는 중 오류가 발생했습니다.</p>
            <p className="text-sm opacity-80">{error.message}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const unreadCount = notifications?.filter((n) => !n.is_read).length || 0;

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "INFO":
        return <Info className="h-5 w-5 text-blue-500" />;
      case "SUCCESS":
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case "WARNING":
        return <AlertCircle className="h-5 w-5 text-amber-500" />;
      case "ERROR":
        return <AlertCircle className="h-5 w-5 text-destructive" />;
      default:
        return <Bell className="h-5 w-5 text-primary" />;
    }
  };

  return (
    <div className="space-y-6 mt-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">알림 센터</h2>
          <p className="text-sm text-muted-foreground mt-1">
            프로젝트 및 과제 진행 상황에 대한 새로운 소식을 확인하세요.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {unreadCount > 0 && (
            <Badge variant="secondary" className="px-2 py-1">
              새로운 알림 <span className="ml-1 font-bold text-primary">{unreadCount}</span>건
            </Badge>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={handleMarkAllAsRead}
            disabled={unreadCount === 0 || markAsRead.isPending}
          >
            <Check className="mr-2 h-4 w-4" />
            모두 읽음 처리
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3 border-b bg-muted/10">
          <CardTitle className="text-lg">전체 알림</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="divide-y">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="p-4 flex gap-4">
                  <Skeleton className="h-10 w-10 rounded-full flex-shrink-0" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : !notifications || notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="rounded-full bg-muted/50 p-4 mb-4">
                <Bell className="h-8 w-8 text-muted-foreground opacity-50" />
              </div>
              <h3 className="text-lg font-medium mb-1">새로운 알림이 없습니다</h3>
              <p className="text-sm text-muted-foreground">
                모든 소식을 확인하셨습니다. 새로운 알림이 도착하면 이곳에 표시됩니다.
              </p>
            </div>
          ) : (
            <div className="divide-y">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={cn(
                    "p-4 sm:p-6 transition-colors hover:bg-muted/30 group flex gap-4",
                    !notification.is_read ? "bg-primary/5" : "",
                  )}
                >
                  <div className="mt-1 flex-shrink-0">
                    <div
                      className={cn(
                        "h-10 w-10 rounded-full flex items-center justify-center",
                        !notification.is_read ? "bg-background shadow-sm" : "bg-muted",
                      )}
                    >
                      {getNotificationIcon(notification.type)}
                    </div>
                  </div>

                  <div className="flex-1 space-y-1">
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-1">
                      <h4
                        className={cn(
                          "text-sm font-medium",
                          !notification.is_read ? "text-foreground" : "text-muted-foreground",
                        )}
                      >
                        {notification.title}
                      </h4>
                      <span className="text-xs text-muted-foreground flex items-center gap-1 flex-shrink-0">
                        <Clock className="h-3 w-3" />
                        {format(new Date(notification.created_at), "yyyy.MM.dd HH:mm")}
                      </span>
                    </div>

                    <p
                      className={cn(
                        "text-sm",
                        !notification.is_read ? "text-foreground/90" : "text-muted-foreground",
                      )}
                    >
                      {notification.content}
                    </p>

                    {notification.link_url && (
                      <div className="pt-2">
                        <Button variant="link" className="h-auto p-0 text-sm" asChild>
                          <Link to={notification.link_url}>관련 페이지로 이동</Link>
                        </Button>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {!notification.is_read && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        title="읽음 처리"
                        onClick={() => handleMarkAsRead(notification.id)}
                      >
                        <Check className="h-4 w-4" />
                        <span className="sr-only">읽음 처리</span>
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      title="삭제"
                      onClick={() => handleDelete(notification.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                      <span className="sr-only">삭제</span>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
