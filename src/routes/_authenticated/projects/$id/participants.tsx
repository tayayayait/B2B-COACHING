import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SearchFilter } from "@/components/ui/search-filter";
import { DataTable, SortableHeader } from "@/components/ui/data-table";
import {
  Plus,
  Mail,
  MoreHorizontal,
  UserCheck,
  Shield,
  Building,
  Calendar,
  CheckCircle2,
  XCircle,
  MoreVertical,
  Loader2,
} from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useParticipants } from "@/hooks/queries/useParticipants";

export const Route = createFileRoute("/_authenticated/projects/$id/participants")({
  component: ParticipantsPage,
});

interface Participant {
  id: string;
  userId: string;
  name: string;
  role: string;
  email: string;
  status: "ACTIVE" | "INVITED" | "INACTIVE";
  group: string;
  position: string;
  sessionsCompleted: number;
  totalSessions: number;
}

function ParticipantsPage() {
  const { id } = Route.useParams();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedParticipant, setSelectedParticipant] = useState<Participant | null>(null);

  const { data: participantsData, isLoading } = useParticipants(id);

  const mappedData = useMemo(() => {
    if (!participantsData) return [];
    return participantsData.map((p) => ({
      id: p.id,
      userId: p.user_id,
      name: p.profiles?.full_name || "알 수 없음",
      role: p.role,
      email: p.profiles?.email || "-",
      status: (p.profiles?.account_status as "ACTIVE" | "INVITED" | "INACTIVE") || "INACTIVE",
      group: "-", // TODO: Add group field to profiles if needed
      position: "-", // TODO: Add position field to profiles if needed
      sessionsCompleted: 0, // TODO: Fetch from sessions
      totalSessions: 6, // TODO: Fetch from project settings
    })) as Participant[];
  }, [participantsData]);

  const filteredData = useMemo(() => {
    return mappedData.filter(
      (p) =>
        p.name.includes(searchQuery) ||
        p.email.includes(searchQuery) ||
        p.group.includes(searchQuery),
    );
  }, [searchQuery, mappedData]);

  const columns: ColumnDef<Participant>[] = [
    {
      accessorKey: "name",
      header: ({ column }) => <SortableHeader column={column} title="이름" />,
      cell: ({ row }) => (
        <div
          className="font-medium text-foreground flex items-center gap-2 cursor-pointer hover:text-primary transition-colors"
          onClick={() => setSelectedParticipant(row.original)}
        >
          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">
            {row.getValue<string>("name").charAt(0)}
          </div>
          {row.getValue("name")}
        </div>
      ),
    },
    {
      accessorKey: "role",
      header: ({ column }) => <SortableHeader column={column} title="역할" />,
      cell: ({ row }) => {
        const isCoach = row.getValue("role") === "COACH";
        return isCoach ? (
          <Badge
            variant="outline"
            className="border-primary/30 text-primary bg-primary/5 font-medium"
          >
            <Shield className="mr-1 h-3 w-3" /> 코치
          </Badge>
        ) : (
          <Badge variant="outline" className="border-border/60 text-muted-foreground font-medium">
            <UserCheck className="mr-1 h-3 w-3" />{" "}
            {row.getValue("role") === "COACHEE" ? "대상자" : "운영자"}
          </Badge>
        );
      },
      filterFn: (row, id, value) => {
        return value.includes(row.getValue(id));
      },
    },
    {
      accessorKey: "email",
      header: "이메일",
      cell: ({ row }) => <span className="text-muted-foreground">{row.getValue("email")}</span>,
    },
    {
      accessorKey: "group",
      header: ({ column }) => <SortableHeader column={column} title="그룹/조직" />,
      cell: ({ row }) => (
        <div className="text-muted-foreground">
          {row.getValue("group") !== "-" ? (
            row.getValue("group")
          ) : (
            <span className="text-muted-foreground/50">-</span>
          )}
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: "상태",
      cell: ({ row }) => {
        const status = row.getValue("status") as string;
        if (status === "ACTIVE")
          return (
            <Badge variant="success" className="font-medium">
              활성
            </Badge>
          );
        if (status === "INVITED")
          return (
            <Badge variant="warning" className="font-medium">
              초대 대기
            </Badge>
          );
        return (
          <Badge variant="secondary" className="font-medium">
            비활성
          </Badge>
        );
      },
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon_sm" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[160px]">
            <DropdownMenuItem onClick={() => setSelectedParticipant(row.original)}>
              상세 프로필 보기
            </DropdownMenuItem>
            <DropdownMenuItem>역할/권한 변경</DropdownMenuItem>
            <DropdownMenuItem>초대 메일 재발송</DropdownMenuItem>
            <DropdownMenuItem className="text-destructive focus:bg-destructive/10">
              제외하기
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  if (isLoading) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 mt-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <SearchFilter
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="이름, 이메일 검색..."
          className="w-full sm:w-auto sm:min-w-[320px]"
        />
        <div className="flex gap-2 w-full sm:w-auto shrink-0">
          <Button variant="outline" className="w-full sm:w-auto shadow-sm">
            <Mail className="mr-2 h-4 w-4" /> 일괄 초대 발송
          </Button>
          <Button className="w-full sm:w-auto shadow-sm">
            <Plus className="mr-2 h-4 w-4" /> 참여자 추가
          </Button>
        </div>
      </div>

      <div className="border border-border/50 rounded-lg bg-card shadow-sm overflow-hidden">
        <DataTable
          columns={columns}
          data={filteredData}
          onRowClick={(row) => setSelectedParticipant(row)}
        />
      </div>

      <Sheet
        open={!!selectedParticipant}
        onOpenChange={(open) => !open && setSelectedParticipant(null)}
      >
        <SheetContent className="sm:max-w-md w-[90vw] overflow-y-auto">
          {selectedParticipant && (
            <>
              <SheetHeader className="text-left space-y-4 pb-6 border-b">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xl font-bold">
                      {selectedParticipant.name.charAt(0)}
                    </div>
                    <div>
                      <SheetTitle className="text-2xl flex items-center gap-2">
                        {selectedParticipant.name}
                        {selectedParticipant.status === "ACTIVE" && (
                          <CheckCircle2 className="h-5 w-5 text-success" />
                        )}
                      </SheetTitle>
                      <SheetDescription className="mt-1 flex items-center gap-2 text-base">
                        {selectedParticipant.role === "coach" ? "담당 코치" : "대상자"}
                        <span className="text-muted-foreground/30">|</span>
                        {selectedParticipant.position}
                      </SheetDescription>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button className="flex-1" variant="default">
                    <Mail className="mr-2 h-4 w-4" /> 메시지
                  </Button>
                  <Button className="flex-1" variant="outline">
                    설정 변경
                  </Button>
                </div>
              </SheetHeader>

              <div className="py-6 space-y-8">
                {/* Contact Info */}
                <div className="space-y-4">
                  <h3 className="font-semibold flex items-center gap-2 text-sm text-muted-foreground">
                    <UserCheck className="h-4 w-4" /> 기본 정보
                  </h3>
                  <div className="bg-secondary/30 rounded-lg p-4 space-y-4 text-sm">
                    <div className="flex justify-between items-center border-b border-border/50 pb-3">
                      <span className="text-muted-foreground">이메일</span>
                      <span className="font-medium">{selectedParticipant.email}</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-border/50 pb-3">
                      <span className="text-muted-foreground">소속 그룹</span>
                      <span className="font-medium flex items-center gap-1">
                        <Building className="h-3 w-3 text-muted-foreground" />{" "}
                        {selectedParticipant.group}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">상태</span>
                      <span className="font-medium">
                        {selectedParticipant.status === "ACTIVE"
                          ? "활성 (로그인 완료)"
                          : "초대 대기중"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Coaching Progress (for Coachee) */}
                {selectedParticipant.role === "coachee" && (
                  <div className="space-y-4">
                    <h3 className="font-semibold flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" /> 코칭 진행 현황
                    </h3>
                    <div className="bg-secondary/30 rounded-lg p-4 space-y-4">
                      <div className="flex items-center justify-between text-sm mb-2">
                        <span className="font-medium">진행 세션</span>
                        <span className="font-bold tabular-nums">
                          {selectedParticipant.sessionsCompleted}{" "}
                          <span className="text-muted-foreground font-normal">
                            / {selectedParticipant.totalSessions}
                          </span>
                        </span>
                      </div>
                      <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full"
                          style={{
                            width: `${(selectedParticipant.sessionsCompleted / selectedParticipant.totalSessions) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
