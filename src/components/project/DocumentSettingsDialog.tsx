import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { UploadCloud, Link as LinkIcon, FileText, Settings, Clock, CheckCircle2 } from "lucide-react";

interface DocumentSettingsDialogProps {
  documentName: string;
  trigger?: React.ReactNode;
}

export function DocumentSettingsDialog({ documentName, trigger }: DocumentSettingsDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isEnabled, setIsEnabled] = useState(true);
  const [isRequired, setIsRequired] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="ghost" size="sm" className="hover:bg-primary/5 hover:text-primary transition-colors">
            <Settings className="w-4 h-4 mr-2" />
            설정하기
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden border-0 shadow-2xl">
        <div className="bg-gradient-to-r from-primary/10 to-primary/5 p-6 border-b">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-primary/10 rounded-lg text-primary">
                <FileText className="w-5 h-5" />
              </div>
              <DialogTitle className="text-2xl font-bold">{documentName} 설정</DialogTitle>
            </div>
            <DialogDescription className="text-base">
              이 양식의 제출 방식과 세부 규칙을 구성합니다.
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="p-6 space-y-8 max-h-[60vh] overflow-y-auto">
          {/* 활성화 및 필수 여부 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
            <div className="flex flex-row items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base font-semibold">양식 사용</Label>
                <p className="text-sm text-muted-foreground">프로젝트에 포함할지 여부</p>
              </div>
              <Switch checked={isEnabled} onCheckedChange={setIsEnabled} />
            </div>
            <div className="flex flex-row items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base font-semibold">필수 제출</Label>
                <p className="text-sm text-muted-foreground">반드시 제출해야 하는지 여부</p>
              </div>
              <Switch checked={isRequired} onCheckedChange={setIsRequired} disabled={!isEnabled} />
            </div>
          </div>

          <div className={`space-y-8 transition-opacity duration-300 ${!isEnabled ? "opacity-50 pointer-events-none" : ""}`}>
            {/* 양식 제공 방식 */}
            <div className="space-y-4">
              <Label className="text-lg font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                양식 제공 방식
              </Label>
              <Tabs defaultValue="upload" className="w-full">
                <TabsList className="grid w-full grid-cols-2 h-12 mb-6">
                  <TabsTrigger value="upload" className="text-base data-[state=active]:bg-white data-[state=active]:shadow-sm">
                    <UploadCloud className="w-4 h-4 mr-2" /> 파일 업로드
                  </TabsTrigger>
                  <TabsTrigger value="link" className="text-base data-[state=active]:bg-white data-[state=active]:shadow-sm">
                    <LinkIcon className="w-4 h-4 mr-2" /> 외부 링크 (URL)
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="upload" className="mt-0 outline-none">
                  <div className="border-2 border-dashed border-slate-200 rounded-xl p-10 flex flex-col items-center justify-center text-center hover:bg-slate-50/50 hover:border-primary/50 transition-all cursor-pointer group">
                    <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <UploadCloud className="w-8 h-8" />
                    </div>
                    <p className="text-base font-medium mb-1">클릭하거나 파일을 이곳으로 드래그하세요</p>
                    <p className="text-sm text-muted-foreground">PDF, DOCX, XLSX (최대 10MB)</p>
                  </div>
                </TabsContent>
                
                <TabsContent value="link" className="mt-0 outline-none space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="url">설문지 또는 문서 URL</Label>
                    <div className="relative">
                      <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input id="url" placeholder="https://forms.gle/..." className="pl-10 h-12 text-base" />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">구글 폼, 타입폼 등의 링크를 입력해주세요.</p>
                  </div>
                </TabsContent>
              </Tabs>
            </div>

            {/* 마감 기한 & 가이드라인 */}
            <div className="space-y-6">
              <div className="space-y-3">
                <Label className="text-lg font-semibold flex items-center gap-2">
                  <Clock className="w-4 h-4 text-primary" />
                  제출 기한 및 안내
                </Label>
                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="deadline" className="text-sm text-muted-foreground">권장 제출 기한</Label>
                    <Input id="deadline" placeholder="예: 프로젝트 시작 후 7일 이내" className="h-11" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="guideline" className="text-sm text-muted-foreground">작성 가이드라인</Label>
                    <Textarea 
                      id="guideline" 
                      placeholder="참여자에게 안내할 작성 방법이나 주의사항을 적어주세요." 
                      className="min-h-[100px] resize-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 bg-slate-50 border-t flex justify-end gap-3">
          <Button variant="outline" onClick={() => setIsOpen(false)} className="px-6">취소</Button>
          <Button onClick={() => setIsOpen(false)} className="px-8 font-medium">저장하기</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
