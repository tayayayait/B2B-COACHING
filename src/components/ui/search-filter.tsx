import * as React from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";

interface FilterOption {
  key: string;
  label: string;
  component: React.ReactNode;
}

interface SearchFilterProps {
  searchPlaceholder?: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  filters?: FilterOption[];
  activeFilterCount?: number;
  onClearFilters?: () => void;
  className?: string;
}

export function SearchFilter({
  searchPlaceholder = "검색...",
  searchValue,
  onSearchChange,
  filters = [],
  activeFilterCount = 0,
  onClearFilters,
  className,
}: SearchFilterProps) {
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = React.useState(false);

  // 3개 이하는 인라인 표시 (PC 환경)
  const showInline = !isMobile && filters.length <= 3;

  return (
    <div
      className={`flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full ${className}`}
    >
      <div className="relative flex-1 min-w-[280px] w-full sm:w-auto">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder={searchPlaceholder}
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-9 w-full"
        />
        {searchValue && (
          <Button
            variant="ghost"
            size="icon_sm"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 h-6 w-6 text-muted-foreground hover:text-foreground"
            onClick={() => onSearchChange("")}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {filters.length > 0 && (
        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          {showInline ? (
            <>
              {filters.map((filter) => (
                <div key={filter.key} className="shrink-0 min-w-[120px]">
                  {filter.component}
                </div>
              ))}
              {activeFilterCount > 0 && onClearFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClearFilters}
                  className="shrink-0 text-muted-foreground h-11 px-3"
                >
                  초기화
                </Button>
              )}
            </>
          ) : (
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" className="shrink-0 h-11">
                  <SlidersHorizontal className="mr-2 h-4 w-4" />
                  필터
                  {activeFilterCount > 0 && (
                    <Badge
                      variant="secondary"
                      className="ml-2 px-1.5 h-5 min-w-5 rounded-full flex items-center justify-center text-[10px]"
                    >
                      {activeFilterCount}
                    </Badge>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent className="w-[320px] sm:w-[400px] overflow-y-auto">
                <SheetHeader className="mb-6">
                  <div className="flex items-center justify-between">
                    <SheetTitle>상세 필터</SheetTitle>
                    {activeFilterCount > 0 && onClearFilters && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={onClearFilters}
                        className="text-muted-foreground h-8 text-xs"
                      >
                        초기화
                      </Button>
                    )}
                  </div>
                </SheetHeader>
                <div className="space-y-6">
                  {filters.map((filter) => (
                    <div key={filter.key} className="space-y-2">
                      <h4 className="text-sm font-medium">{filter.label}</h4>
                      {filter.component}
                    </div>
                  ))}
                </div>
                <div className="mt-8 pt-4 border-t flex justify-end">
                  <Button onClick={() => setIsOpen(false)} className="w-full">
                    결과 보기
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          )}
        </div>
      )}
    </div>
  );
}
