import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Save,
  Sparkles,
  Building2,
  UploadCloud,
  Users,
  Settings2,
  Plus,
} from "lucide-react";
import { toast } from "sonner";
import { StepIndicator } from "@/components/ui/step-indicator";
import { DocumentSettingsDialog } from "@/components/project/DocumentSettingsDialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { DatePickerWithRange } from "@/components/ui/date-picker";
import { useCreateProject } from "@/hooks/queries/useProjects";

export const Route = createFileRoute("/_authenticated/projects/new")({
  component: NewProjectWizard,
});

const STEPS = ["기본 정보", "운영 구조", "참여자·코치", "자료·양식", "공개·알림 정책", "최종 검토"];

// Zod Schema for validation
const projectSchema = z.object({
  clientName: z.string().min(2, "고객사를 입력해주세요."),
  name: z.string().min(2, "프로젝트명을 입력해주세요.").max(80, "80자 이내로 입력해주세요."),
  type: z.string().min(1, "프로젝트 유형을 선택해주세요."),
  description: z.string().max(1000).optional(),
  dateRange: z.any().optional(), // DateRange from react-day-picker
  pm: z.string().optional(),

  // Step 2
  targetCount: z.number().min(1).max(10000).optional(),
  sessionCount: z.number().min(1).max(100).optional(),
  sessionDuration: z.string().optional(),
  checkInCycle: z.string().optional(),

  // Step 5
  allowHrVisibility: z.boolean().default(false),
  sendInviteImmediately: z.boolean().default(true),
  remindCheckIn: z.boolean().default(true),
});

type ProjectFormValues = z.infer<typeof projectSchema>;

function NewProjectWizard() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      clientName: "",
      name: "",
      type: "1:1 코칭",
      description: "",
      targetCount: 1,
      sessionCount: 6,
      sessionDuration: "60분",
      checkInCycle: "매주",
      allowHrVisibility: false,
      sendInviteImmediately: true,
      remindCheckIn: true,
    },
    mode: "onChange",
  });

  const createProject = useCreateProject();

  const handleNext = async () => {
    let isValid = true;
    if (currentStep === 1) {
      isValid = await form.trigger(["clientName", "name", "type"]);
    }

    if (isValid && currentStep < STEPS.length) {
      setCurrentStep((s) => s + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep((s) => s - 1);
    } else {
      navigate({ to: "/projects" });
    }
  };

  const mapTypeToEnum = (typeStr: string) => {
    switch (typeStr) {
      case "1:1 코칭":
        return "ONE_TO_ONE_COACHING";
      case "그룹 코칭":
        return "GROUP_COACHING";
      case "워크숍":
        return "WORKSHOP";
      case "하이브리드":
        return "HYBRID";
      default:
        return "ONE_TO_ONE_COACHING";
    }
  };

  const onSubmit = async (data: ProjectFormValues) => {
    if (currentStep !== STEPS.length) return;

    setIsSubmitting(true);
    try {
      const newProject = await createProject.mutateAsync({
        clientName: data.clientName,
        name: data.name,
        type: mapTypeToEnum(data.type) as any,
        description: data.description,
        targetCount: data.targetCount,
        sessionCount: data.sessionCount,
      });

      toast.success("프로젝트가 성공적으로 생성되었습니다.");
      navigate({ to: `/projects/${newProject.id}` });
    } catch (error: any) {
      toast.error(`프로젝트 생성 실패: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col bg-muted/20 relative">
      <div className="flex-none px-6 py-4 border-b bg-background shadow-sm z-10">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon_sm" onClick={handlePrev} className="-ml-2">
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-xl font-bold tracking-tight">새 프로젝트 생성</h1>
              <p className="text-sm text-muted-foreground hidden sm:block">
                신규 코칭 프로젝트의 운영 정책과 대상자를 설정합니다.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="hidden sm:flex">
              <Save className="mr-2 h-4 w-4" /> 임시 저장
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Stepper UI */}
          <StepIndicator steps={STEPS} currentStep={currentStep} className="mb-10 px-4" />

          <Card className="shadow-sm border-border/50">
            <CardContent className="p-0">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-0">
                  {/* Step 1: 기본 정보 */}
                  {currentStep === 1 && (
                    <div className="p-6 sm:p-8 space-y-8 animate-in slide-in-from-right-4 duration-300">
                      <div>
                        <h2 className="text-xl font-bold mb-1">기본 정보 입력</h2>
                        <p className="text-sm text-muted-foreground">
                          프로젝트 식별과 권한 관리를 위한 핵심 정보입니다.
                        </p>
                      </div>

                      <div className="grid gap-6 sm:grid-cols-2">
                        <FormField
                          control={form.control}
                          name="clientName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                고객사 명 <span className="text-destructive">*</span>
                              </FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                  <Input placeholder="예: 삼성전자" className="pl-9" {...field} />
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                프로젝트 명 <span className="text-destructive">*</span>
                              </FormLabel>
                              <FormControl>
                                <Input placeholder="예: 2026 차세대 리더십 코칭" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={form.control}
                        name="type"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              유형 <span className="text-destructive">*</span>
                            </FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="유형 선택" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="1:1 코칭">1:1 코칭</SelectItem>
                                <SelectItem value="그룹 코칭">그룹 코칭</SelectItem>
                                <SelectItem value="워크숍">워크숍</SelectItem>
                                <SelectItem value="하이브리드">하이브리드</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="grid gap-6 sm:grid-cols-2">
                        <FormField
                          control={form.control}
                          name="dateRange"
                          render={({ field }) => (
                            <FormItem className="flex flex-col">
                              <FormLabel>운영 기간</FormLabel>
                              <DatePickerWithRange
                                date={field.value}
                                onSelect={field.onChange}
                              />
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="pm"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>담당 PM</FormLabel>
                              <FormControl>
                                <Input placeholder="이름 검색..." {...field} />
                              </FormControl>
                              <FormDescription>
                                이 프로젝트를 관리할 운영자를 지정합니다.
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>프로젝트 설명</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="프로젝트의 목적과 주요 내용을 1,000자 이내로 입력하세요."
                                className="resize-none min-h-[120px]"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  )}

                  {/* Step 2: 운영 구조 */}
                  {currentStep === 2 && (
                    <div className="p-6 sm:p-8 space-y-8 animate-in slide-in-from-right-4 duration-300">
                      <div>
                        <h2 className="text-xl font-bold mb-1">운영 구조 설정</h2>
                        <p className="text-sm text-muted-foreground">
                          코칭 세션 및 체크인 주기를 설정합니다.
                        </p>
                      </div>

                      <div className="grid gap-6 sm:grid-cols-2">
                        <FormField
                          control={form.control}
                          name="targetCount"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>예정 대상자 수</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  min={1}
                                  {...field}
                                  onChange={(e) => field.onChange(parseInt(e.target.value))}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="sessionCount"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>기본 코칭 회차</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  min={1}
                                  {...field}
                                  onChange={(e) => field.onChange(parseInt(e.target.value))}
                                />
                              </FormControl>
                              <FormDescription>
                                대상자별로 추후 개별 변경 가능합니다.
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="grid gap-6 sm:grid-cols-2">
                        <FormField
                          control={form.control}
                          name="sessionDuration"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>세션 기본 시간</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="시간 선택" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="30분">30분</SelectItem>
                                  <SelectItem value="60분">60분</SelectItem>
                                  <SelectItem value="90분">90분</SelectItem>
                                  <SelectItem value="120분">120분</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="checkInCycle"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>실행과제 체크인 주기</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="주기 선택" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="매주">매주</SelectItem>
                                  <SelectItem value="격주">격주</SelectItem>
                                  <SelectItem value="매월">매월</SelectItem>
                                  <SelectItem value="사용자 지정">사용자 지정</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  )}

                  {/* Step 3: 참여자·코치 (Stub) */}
                  {currentStep === 3 && (
                    <div className="p-6 sm:p-8 space-y-8 animate-in slide-in-from-right-4 duration-300">
                      <div>
                        <h2 className="text-xl font-bold mb-1">참여자 및 코치 등록</h2>
                        <p className="text-sm text-muted-foreground">
                          코치와 대상자를 등록하거나 기존 사용자를 불러옵니다.
                        </p>
                      </div>

                      <div className="h-48 border-2 border-dashed border-border rounded-lg flex flex-col items-center justify-center text-center bg-muted/10 hover:bg-muted/30 transition-colors cursor-pointer">
                        <UploadCloud className="h-10 w-10 text-muted-foreground mb-4" />
                        <h3 className="font-semibold mb-1">CSV로 대량 업로드</h3>
                        <p className="text-sm text-muted-foreground">
                          또는 클릭하여 파일을 선택하세요 (최대 10MB)
                        </p>
                      </div>

                      <div className="flex items-center justify-center gap-4">
                        <Button type="button" variant="outline" className="w-full">
                          <Users className="mr-2 h-4 w-4" /> 기존 사용자 불러오기
                        </Button>
                        <Button type="button" variant="outline" className="w-full">
                          <Plus className="mr-2 h-4 w-4" /> 한 명씩 직접 추가
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Step 4: 자료·양식 (Stub) */}
                  {currentStep === 4 && (
                    <div className="p-6 sm:p-8 space-y-8 animate-in slide-in-from-right-4 duration-300">
                      <div>
                        <h2 className="text-xl font-bold mb-1">자료 및 양식 설정</h2>
                        <p className="text-sm text-muted-foreground">
                          진단 결과, 사전 워크시트 등의 자료를 설정합니다.
                        </p>
                      </div>

                      <div className="space-y-4">
                        {[
                          "진단결과 보고서",
                          "사전 워크시트",
                          "코칭 목표 양식",
                          "결과 리뷰 양식",
                        ].map((doc) => (
                          <div
                            key={doc}
                            className="flex items-center justify-between p-4 border rounded-lg bg-card hover:border-primary/50 transition-colors"
                          >
                            <div className="font-medium">{doc}</div>
                            <DocumentSettingsDialog documentName={doc} />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Step 5: 공개·알림 정책 */}
                  {currentStep === 5 && (
                    <div className="p-6 sm:p-8 space-y-8 animate-in slide-in-from-right-4 duration-300">
                      <div>
                        <h2 className="text-xl font-bold mb-1">공개 및 알림 정책</h2>
                        <p className="text-sm text-muted-foreground">
                          HR 공개 범위와 자동 알림 발송 규칙을 설정합니다.
                        </p>
                      </div>

                      <div className="space-y-6">
                        <FormField
                          control={form.control}
                          name="allowHrVisibility"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-sm">
                              <div className="space-y-0.5">
                                <FormLabel className="text-base">HR 개인 결과 공개 허용</FormLabel>
                                <FormDescription>
                                  대상자의 사전 동의 하에 HR 담당자가 개인 성과를 열람할 수
                                  있습니다.
                                </FormDescription>
                              </div>
                              <FormControl>
                                <Switch checked={field.value} onCheckedChange={field.onChange} />
                              </FormControl>
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="sendInviteImmediately"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-sm">
                              <div className="space-y-0.5">
                                <FormLabel className="text-base">초대 메일 즉시 발송</FormLabel>
                                <FormDescription>
                                  프로젝트 생성 완료 즉시 참여자들에게 초대 메일을 발송합니다.
                                </FormDescription>
                              </div>
                              <FormControl>
                                <Switch checked={field.value} onCheckedChange={field.onChange} />
                              </FormControl>
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="remindCheckIn"
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-sm">
                              <div className="space-y-0.5">
                                <FormLabel className="text-base">
                                  체크인 리마인드 자동 발송
                                </FormLabel>
                                <FormDescription>
                                  실행과제 체크인 마감 24시간 전에 대상자에게 알림을 발송합니다.
                                </FormDescription>
                              </div>
                              <FormControl>
                                <Switch checked={field.value} onCheckedChange={field.onChange} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  )}

                  {/* Step 6: 최종 검토 */}
                  {currentStep === 6 && (
                    <div className="p-6 sm:p-8 space-y-8 animate-in slide-in-from-right-4 duration-300">
                      <div>
                        <h2 className="text-xl font-bold mb-1">최종 검토</h2>
                        <p className="text-sm text-muted-foreground">
                          입력한 정보를 확인하고 프로젝트를 생성합니다.
                        </p>
                      </div>

                      <div className="bg-muted/30 rounded-lg p-6 space-y-6 border border-border/50">
                        <div className="flex items-center gap-2 pb-2 border-b">
                          <Settings2 className="h-5 w-5 text-primary" />
                          <h3 className="font-semibold text-lg">요약 정보</h3>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-y-6 gap-x-8">
                          <div>
                            <div className="text-sm text-muted-foreground mb-1">고객사</div>
                            <div className="font-semibold">
                              {form.getValues().clientName || "미입력"}
                            </div>
                          </div>
                          <div>
                            <div className="text-sm text-muted-foreground mb-1">프로젝트 명</div>
                            <div className="font-semibold">{form.getValues().name || "미입력"}</div>
                          </div>
                          <div>
                            <div className="text-sm text-muted-foreground mb-1">프로젝트 유형</div>
                            <div className="font-medium">{form.getValues().type}</div>
                          </div>
                          <div>
                            <div className="text-sm text-muted-foreground mb-1">운영 기간</div>
                            <div className="font-medium">2026.08.01 ~ 2026.12.31</div>
                          </div>
                          <div>
                            <div className="text-sm text-muted-foreground mb-1">
                              예정 인원 / 회차
                            </div>
                            <div className="font-medium">
                              {form.getValues().targetCount}명 / {form.getValues().sessionCount}회
                              (세션 {form.getValues().sessionDuration})
                            </div>
                          </div>
                          <div>
                            <div className="text-sm text-muted-foreground mb-1">주요 정책</div>
                            <div className="font-medium text-sm space-y-1">
                              <div>
                                HR 공개 허용:{" "}
                                {form.getValues().allowHrVisibility ? "사용" : "사용 안함"}
                              </div>
                              <div>
                                체크인 리마인드:{" "}
                                {form.getValues().remindCheckIn ? "사용" : "사용 안함"}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Navigation Footer */}
                  <div className="px-6 py-4 border-t bg-card/50 flex items-center justify-between">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handlePrev}
                      disabled={isSubmitting}
                    >
                      이전
                    </Button>

                    {currentStep < STEPS.length ? (
                      <Button type="button" onClick={handleNext}>
                        다음 단계 <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    ) : (
                      <Button type="submit" disabled={isSubmitting} className="font-bold">
                        {isSubmitting ? "생성 중..." : "프로젝트 생성하기"}{" "}
                        <Check className="ml-2 h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
