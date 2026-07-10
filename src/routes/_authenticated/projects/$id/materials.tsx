import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SearchFilter } from "@/components/ui/search-filter";
import { DataTable, SortableHeader } from "@/components/ui/data-table";
import {
  FileText,
  Upload,
  Folder,
  MoreHorizontal,
  Download,
  Lock,
  Globe,
  FileBox,
  Trash2,
  FileArchive,
  RefreshCw,
  Loader2,
} from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useMaterials } from "@/hooks/queries/useMaterials";
import { format } from "date-fns";

export const Route = createFileRoute("/_authenticated/projects/$id/materials")({
  component: MaterialsPage,
});

interface MaterialFile {
  id: string;
  name: string;
  size: string;
  date: string;
  type: string;
  uploader: string;
  permission: string;
  version: string;
}

function MaterialsPage() {
  const { id: projectId } = Route.useParams();
  const [searchQuery, setSearchQuery] = useState("");
  const { data: materialsData, isLoading } = useMaterials(projectId);

  const mappedData = useMemo(() => {
    if (!materialsData) return [];
    return materialsData.map((f) => {
      const ext = f.file_name.split(".").pop()?.toLowerCase() || "unknown";
      let sizeStr = "0 KB";
      if (f.size_bytes) {
        if (f.size_bytes > 1024 * 1024) sizeStr = (f.size_bytes / (1024 * 1024)).toFixed(1) + " MB";
        else sizeStr = Math.round(f.size_bytes / 1024) + " KB";
      }

      return {
        id: f.id,
        name: f.file_name,
        size: sizeStr,
        date: f.created_at ? format(new Date(f.created_at), "yyyy.MM.dd") : "-",
        type: ext,
        uploader: "시스템", // DB에 업로더 필드가 없음
        permission: f.visibility_scope || "PUBLIC",
        version: `v${f.version || 1}.0`,
      };
    });
  }, [materialsData]);

  const filteredData = useMemo(() => {
    return mappedData.filter(
      (f) =>
        f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        f.uploader.includes(searchQuery),
    );
  }, [searchQuery, mappedData]);

  const columns: ColumnDef<MaterialFile>[] = [
    {
      accessorKey: "name",
      header: ({ column }) => <SortableHeader column={column} title="파일명" />,
      cell: ({ row }) => {
        const type = row.original.type;
        return (
          <div className="font-medium text-foreground flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
              {type === "zip" ? (
                <FileArchive className="h-4 w-4" />
              ) : (
                <FileText className="h-4 w-4" />
              )}
            </div>
            <div className="min-w-0">
              <div className="truncate">{row.getValue("name")}</div>
              <div className="text-xs text-muted-foreground flex items-center gap-2 mt-0.5">
                <Badge variant="outline" className="text-[10px] h-4 px-1 py-0">
                  {row.original.version}
                </Badge>
                {row.original.size}
              </div>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "permission",
      header: "권한",
      cell: ({ row }) => {
        const p = row.getValue("permission") as string;
        if (p === "PUBLIC")
          return (
            <Badge variant="outline" className="bg-background text-muted-foreground">
              <Globe className="h-3 w-3 mr-1" /> 전체 공개
            </Badge>
          );
        if (p === "COACH_ONLY")
          return (
            <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">
              <Lock className="h-3 w-3 mr-1" /> 코치 전용
            </Badge>
          );
        return (
          <Badge variant="secondary">
            <Lock className="h-3 w-3 mr-1 text-muted-foreground" /> 관리자 전용
          </Badge>
        );
      },
    },
    {
      accessorKey: "uploader",
      header: "업로더",
      cell: ({ row }) => <span className="text-muted-foreground">{row.getValue("uploader")}</span>,
    },
    {
      accessorKey: "date",
      header: ({ column }) => <SortableHeader column={column} title="등록일" />,
      cell: ({ row }) => <span className="text-muted-foreground">{row.getValue("date")}</span>,
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <div className="flex justify-end gap-1">
          <Button variant="ghost" size="icon_sm" title="다운로드">
            <Download className="h-4 w-4" />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon_sm" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[160px]">
              <DropdownMenuItem>
                <RefreshCw className="mr-2 h-4 w-4" /> 새 버전 업로드
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Lock className="mr-2 h-4 w-4" /> 권한 설정
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive focus:bg-destructive/10">
                <Trash2 className="mr-2 h-4 w-4" /> 삭제
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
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
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="p-4 rounded-xl border border-border/50 bg-card shadow-sm flex items-center gap-4">
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            <FileBox className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-medium text-muted-foreground">전체 파일</div>
            <div className="text-2xl font-bold">
              24<span className="text-sm font-normal text-muted-foreground ml-1">개</span>
            </div>
          </div>
        </div>
        <div className="p-4 rounded-xl border border-border/50 bg-card shadow-sm flex items-center gap-4">
          <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center text-foreground">
            <Globe className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-medium text-muted-foreground">전체 공개</div>
            <div className="text-2xl font-bold">
              12<span className="text-sm font-normal text-muted-foreground ml-1">개</span>
            </div>
          </div>
        </div>
        <div className="p-4 rounded-xl border border-border/50 bg-card shadow-sm flex items-center gap-4">
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-medium text-muted-foreground">코치/관리자 전용</div>
            <div className="text-2xl font-bold">
              12<span className="text-sm font-normal text-muted-foreground ml-1">개</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <SearchFilter
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="파일명, 업로더 검색..."
          className="w-full sm:w-auto sm:min-w-[320px]"
        />
        <div className="flex gap-2 w-full sm:w-auto shrink-0">
          <Button variant="outline" className="w-full sm:w-auto shadow-sm">
            <Folder className="mr-2 h-4 w-4" /> 새 폴더
          </Button>
          <Button className="w-full sm:w-auto shadow-sm">
            <Upload className="mr-2 h-4 w-4" /> 파일 업로드
          </Button>
        </div>
      </div>

      <div className="border border-border/50 rounded-lg bg-card shadow-sm overflow-hidden">
        <DataTable columns={columns} data={filteredData} />
      </div>
    </div>
  );
}
