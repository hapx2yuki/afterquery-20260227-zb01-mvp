"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Progress } from "@/components/ui/progress";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator, BreadcrumbPage } from "@/components/ui/breadcrumb";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, Download, CheckCircle, AlertCircle, Clock } from "lucide-react";
import type { DatasetProject, Expert } from "@/lib/data/types";

const statusLabels: Record<string, string> = {
  scoping: "スコーピング", matching: "マッチング中", "in-progress": "作成中",
  review: "レビュー中", completed: "完了", delivered: "納品済み",
};
const statusColors: Record<string, string> = {
  scoping: "bg-gray-100 text-gray-700", matching: "bg-yellow-100 text-yellow-700",
  "in-progress": "bg-blue-100 text-blue-700", review: "bg-purple-100 text-purple-700",
  completed: "bg-green-100 text-green-700", delivered: "bg-emerald-100 text-emerald-700",
};
const domainLabels: Record<string, string> = {
  finance: "金融", cybersecurity: "サイバーセキュリティ",
  "software-engineering": "ソフトウェアエンジニアリング", manufacturing: "製造",
};
const formatLabels: Record<string, string> = {
  "sft-pairs": "SFTペア", "rl-rubric": "RL環境", "benchmark-set": "ベンチマーク問題セット", "computer-use": "コンピュータユース軌跡",
};
const tierLabels: Record<string, string> = {
  standard: "スタンダード", premium: "プレミアム", "research-grade": "リサーチグレード",
};

const milestones = [
  { status: "scoping", label: "スコーピング", icon: Clock },
  { status: "matching", label: "マッチング", icon: Clock },
  { status: "in-progress", label: "作成中", icon: Clock },
  { status: "review", label: "レビュー", icon: Clock },
  { status: "completed", label: "完了", icon: CheckCircle },
  { status: "delivered", label: "納品", icon: CheckCircle },
];

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [project, setProject] = useState<DatasetProject | null>(null);
  const [experts, setExperts] = useState<Expert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch(`/api/projects/${id}`).then((r) => r.json()),
      fetch("/api/experts?per_page=20").then((r) => r.json()),
    ])
      .then(([projRes, expRes]) => {
        if (projRes.error) throw new Error("プロジェクトが見つかりません");
        setProject(projRes.data);
        setExperts(expRes.data || []);
        setLoading(false);
      })
      .catch((err) => { setError(err.message); setLoading(false); });
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-6 w-64" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{error || "プロジェクトが見つかりません"}</AlertDescription>
      </Alert>
    );
  }

  const assignedExperts = experts.filter((e) => project.assignedExpertIds.includes(e.id));
  const statusIdx = milestones.findIndex((m) => m.status === project.status);

  return (
    <div className="space-y-6">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem><BreadcrumbLink href="/projects">プロジェクト一覧</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbPage>{project.title}</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" asChild>
            <Link href="/projects"><ArrowLeft className="h-4 w-4" /></Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{project.title}</h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="secondary" className={statusColors[project.status]}>{statusLabels[project.status]}</Badge>
              <Badge variant="outline">{domainLabels[project.domainId]}</Badge>
              <Badge variant="outline">{formatLabels[project.dataFormat]}</Badge>
              <Badge variant="outline">{tierLabels[project.qualityTierId]}</Badge>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          {(project.status === "completed" || project.status === "delivered") && (
            <Button><Download className="mr-2 h-4 w-4" />データセットをダウンロード</Button>
          )}
        </div>
      </div>

      {/* Timeline */}
      <Card>
        <CardHeader><CardTitle>プロジェクトタイムライン</CardTitle></CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            {milestones.map((ms, i) => {
              const isCompleted = i <= statusIdx;
              const isCurrent = i === statusIdx;
              return (
                <div key={ms.status} className="flex flex-col items-center gap-1 flex-1">
                  <div className={`flex h-8 w-8 items-center justify-center rounded-full ${isCurrent ? "bg-primary text-primary-foreground" : isCompleted ? "bg-green-500 text-white" : "bg-muted text-muted-foreground"}`}>
                    <ms.icon className="h-4 w-4" />
                  </div>
                  <span className={`text-xs ${isCurrent ? "font-bold" : ""}`}>{ms.label}</span>
                  {i < milestones.length - 1 && <Separator className="hidden" />}
                </div>
              );
            })}
          </div>
          <Progress value={project.progress} className="mt-4 h-2" />
          <p className="text-sm text-muted-foreground mt-2 text-center">{project.progress}% 完了</p>
        </CardContent>
      </Card>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">概要</TabsTrigger>
          <TabsTrigger value="experts">エキスパート</TabsTrigger>
          <TabsTrigger value="quality">品質</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader><CardTitle>プロジェクト情報</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">説明</p>
                  <p className="text-sm mt-1">{project.description}</p>
                </div>
                <Separator />
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">予算</p>
                    <p className="text-sm font-medium">{project.budgetJpy.toLocaleString("ja-JP")}円</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">納品期限</p>
                    <p className="text-sm font-medium">{new Date(project.targetDeadline).toLocaleDateString("ja-JP")}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">作成日</p>
                    <p className="text-sm font-medium">{new Date(project.createdAt).toLocaleDateString("ja-JP")}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">プロジェクトID</p>
                    <p className="text-sm font-mono">{project.id}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>品質メトリクス</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                {project.qualityScore ? (
                  <>
                    <div className="text-center">
                      <Tooltip>
                        <TooltipTrigger>
                          <div className="text-4xl font-bold">{project.qualityScore}</div>
                        </TooltipTrigger>
                        <TooltipContent>100点満点の総合品質スコア</TooltipContent>
                      </Tooltip>
                      <p className="text-sm text-muted-foreground">品質スコア</p>
                    </div>
                    <Separator />
                    <div>
                      <p className="text-sm text-muted-foreground">品質ティア</p>
                      <Badge variant="outline" className="mt-1">{tierLabels[project.qualityTierId]}</Badge>
                    </div>
                  </>
                ) : (
                  <div className="py-8 text-center text-muted-foreground">
                    <p>品質スコアはプロジェクト完了後に計算されます</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="experts">
          <Card>
            <CardHeader>
              <CardTitle>担当エキスパート</CardTitle>
              <CardDescription>このプロジェクトに割り当てられたドメイン専門家</CardDescription>
            </CardHeader>
            <CardContent>
              {assignedExperts.length === 0 ? (
                <div className="py-8 text-center text-muted-foreground">
                  <p>エキスパートはまだ割り当てられていません</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>エキスパート</TableHead>
                      <TableHead>所属</TableHead>
                      <TableHead>資格</TableHead>
                      <TableHead className="text-right">評価</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {assignedExperts.map((expert) => (
                      <TableRow key={expert.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8">
                              <AvatarFallback className="text-[10px]">{expert.avatarInitials}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium text-sm">{expert.displayName}</p>
                              <p className="text-xs text-muted-foreground">経験{expert.yearsExperience}年</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">{expert.institution}</TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {expert.qualifications.slice(0, 2).map((q) => (
                              <Badge key={q} variant="outline" className="text-xs">{q}</Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-medium">{expert.ratingScore.toFixed(1)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="quality">
          <Card>
            <CardHeader>
              <CardTitle>品質レポート</CardTitle>
              <CardDescription>データセットの品質評価結果</CardDescription>
            </CardHeader>
            <CardContent>
              {project.qualityScore ? (
                <div className="space-y-4">
                  <Alert>
                    <CheckCircle className="h-4 w-4" />
                    <AlertDescription>
                      品質スコア {project.qualityScore} で品質基準をクリアしています。詳細は品質レポートページをご確認ください。
                    </AlertDescription>
                  </Alert>
                  <Button variant="outline" asChild>
                    <Link href="/quality-reports">品質レポート詳細を表示</Link>
                  </Button>
                </div>
              ) : (
                <div className="py-8 text-center text-muted-foreground">
                  <p>品質レポートはプロジェクト完了後に生成されます</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
