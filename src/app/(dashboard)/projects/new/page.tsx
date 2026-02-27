"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator, BreadcrumbPage } from "@/components/ui/breadcrumb";
import { ArrowLeft, ArrowRight, Check, AlertCircle } from "lucide-react";
import { toast } from "sonner";

const steps = [
  { id: 1, title: "ドメイン選択", desc: "対象ドメインの選択" },
  { id: 2, title: "データ形式・要件", desc: "データの形式と要件の定義" },
  { id: 3, title: "品質基準", desc: "品質ティアと基準の設定" },
  { id: 4, title: "スケジュール・予算", desc: "納品期限と予算の設定" },
  { id: 5, title: "確認・提出", desc: "入力内容の最終確認" },
];

export default function NewProjectPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    domainId: "",
    dataFormat: "",
    description: "",
    qualityTierId: "standard",
    budgetJpy: "",
    targetDeadline: "",
    expertReview: false,
    benchmarkValidation: false,
  });

  const updateField = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formData.title,
          domainId: formData.domainId,
          dataFormat: formData.dataFormat,
          description: formData.description,
          qualityTierId: formData.qualityTierId,
          budgetJpy: parseInt(formData.budgetJpy) || 0,
          targetDeadline: formData.targetDeadline,
        }),
      });
      if (!res.ok) throw new Error("作成に失敗しました");
      toast.success("プロジェクトが作成されました");
      router.push("/projects");
    } catch {
      toast.error("プロジェクトの作成に失敗しました");
    } finally {
      setSubmitting(false);
    }
  };

  const domainLabels: Record<string, string> = { finance: "金融", cybersecurity: "サイバーセキュリティ", "software-engineering": "ソフトウェアエンジニアリング", manufacturing: "製造" };
  const formatLabels: Record<string, string> = { "sft-pairs": "SFTペア", "rl-rubric": "RL環境", "benchmark-set": "ベンチマーク問題セット", "computer-use": "コンピュータユース軌跡" };
  const tierLabels: Record<string, string> = { standard: "スタンダード", premium: "プレミアム", "research-grade": "リサーチグレード" };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem><BreadcrumbLink href="/projects">プロジェクト一覧</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbPage>新規プロジェクト作成</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div>
        <h1 className="text-2xl font-bold">新規プロジェクト作成</h1>
        <p className="text-muted-foreground">データセットの新規依頼をウィザード形式で作成します</p>
      </div>

      {/* Stepper */}
      <div className="flex items-center justify-between">
        {steps.map((s, i) => (
          <div key={s.id} className="flex items-center">
            <div className="flex flex-col items-center">
              <div className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium ${step > s.id ? "bg-green-500 text-white" : step === s.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                {step > s.id ? <Check className="h-4 w-4" /> : s.id}
              </div>
              <span className="text-[10px] mt-1 text-center max-w-[80px]">{s.title}</span>
            </div>
            {i < steps.length - 1 && <Separator className="w-8 mx-2" />}
          </div>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{steps[step - 1].title}</CardTitle>
          <CardDescription>{steps[step - 1].desc}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {step === 1 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">プロジェクトタイトル <span className="text-destructive">*</span></Label>
                <Input id="title" placeholder="例: J-GAAP財務分析SFTデータセット" value={formData.title} onChange={(e) => updateField("title", e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>ドメイン <span className="text-destructive">*</span></Label>
                <Select value={formData.domainId} onValueChange={(v) => updateField("domainId", v)}>
                  <SelectTrigger><SelectValue placeholder="ドメインを選択" /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(domainLabels).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>データ形式 <span className="text-destructive">*</span></Label>
                <RadioGroup value={formData.dataFormat} onValueChange={(v) => updateField("dataFormat", v)}>
                  {Object.entries(formatLabels).map(([k, v]) => (
                    <div key={k} className="flex items-center space-x-2">
                      <RadioGroupItem value={k} id={k} />
                      <Label htmlFor={k}>{v}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">プロジェクト説明</Label>
                <Textarea id="description" placeholder="データセットの要件や期待する成果を記述してください" rows={4} value={formData.description} onChange={(e) => updateField("description", e.target.value)} />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>品質ティア <span className="text-destructive">*</span></Label>
                <RadioGroup value={formData.qualityTierId} onValueChange={(v) => updateField("qualityTierId", v)}>
                  <div className="grid gap-3">
                    {[
                      { id: "standard", label: "スタンダード", desc: "基本品質。自動生成＋基本チェック", price: "1倍" },
                      { id: "premium", label: "プレミアム", desc: "エキスパートレビュー済み。手動検証あり", price: "2.5倍" },
                      { id: "research-grade", label: "リサーチグレード", desc: "論文掲載水準。複数エキスパートによる多重検証", price: "5倍" },
                    ].map((tier) => (
                      <div key={tier.id} className="flex items-start space-x-3 rounded-lg border p-4">
                        <RadioGroupItem value={tier.id} id={`tier-${tier.id}`} className="mt-1" />
                        <div className="flex-1">
                          <Label htmlFor={`tier-${tier.id}`} className="font-medium">{tier.label}</Label>
                          <p className="text-sm text-muted-foreground">{tier.desc}</p>
                        </div>
                        <Badge variant="outline">{tier.price}</Badge>
                      </div>
                    ))}
                  </div>
                </RadioGroup>
              </div>
              <Separator />
              <div className="space-y-3">
                <Label>追加オプション</Label>
                <div className="flex items-center space-x-2">
                  <Checkbox id="expertReview" checked={formData.expertReview} onCheckedChange={(v) => updateField("expertReview", !!v)} />
                  <Label htmlFor="expertReview" className="font-normal">エキスパートレビュー追加</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="benchmarkValidation" checked={formData.benchmarkValidation} onCheckedChange={(v) => updateField("benchmarkValidation", !!v)} />
                  <Label htmlFor="benchmarkValidation" className="font-normal">ベンチマーク検証追加</Label>
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="deadline">納品希望日 <span className="text-destructive">*</span></Label>
                <Input id="deadline" type="date" value={formData.targetDeadline} onChange={(e) => updateField("targetDeadline", e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="budget">予算（円） <span className="text-destructive">*</span></Label>
                <Input id="budget" type="number" placeholder="例: 30000000" value={formData.budgetJpy} onChange={(e) => updateField("budgetJpy", e.target.value)} />
                {formData.budgetJpy && (
                  <p className="text-sm text-muted-foreground">{parseInt(formData.budgetJpy).toLocaleString("ja-JP")}円</p>
                )}
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>入力内容をご確認ください。提出後の変更はプロジェクト詳細画面から行えます。</AlertDescription>
              </Alert>
              <div className="rounded-lg border p-4 space-y-3">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div><span className="text-muted-foreground">タイトル: </span><span className="font-medium">{formData.title || "未入力"}</span></div>
                  <div><span className="text-muted-foreground">ドメイン: </span><span className="font-medium">{domainLabels[formData.domainId] || "未選択"}</span></div>
                  <div><span className="text-muted-foreground">データ形式: </span><span className="font-medium">{formatLabels[formData.dataFormat] || "未選択"}</span></div>
                  <div><span className="text-muted-foreground">品質ティア: </span><span className="font-medium">{tierLabels[formData.qualityTierId]}</span></div>
                  <div><span className="text-muted-foreground">納品希望日: </span><span className="font-medium">{formData.targetDeadline || "未設定"}</span></div>
                  <div><span className="text-muted-foreground">予算: </span><span className="font-medium">{formData.budgetJpy ? `${parseInt(formData.budgetJpy).toLocaleString("ja-JP")}円` : "未設定"}</span></div>
                </div>
                {formData.description && (
                  <div className="text-sm"><span className="text-muted-foreground">説明: </span>{formData.description}</div>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button variant="outline" onClick={() => step > 1 ? setStep(step - 1) : router.push("/projects")} disabled={submitting}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          {step === 1 ? "キャンセル" : "戻る"}
        </Button>
        {step < 5 ? (
          <Button onClick={() => setStep(step + 1)}>
            次へ
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        ) : (
          <Button onClick={handleSubmit} disabled={submitting}>
            {submitting ? "送信中..." : "プロジェクトを作成"}
          </Button>
        )}
      </div>
    </div>
  );
}
