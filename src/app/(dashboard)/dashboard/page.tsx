"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";
import { FolderKanban, TrendingUp, HardDrive, CheckCircle, Plus, AlertCircle } from "lucide-react";
import Link from "next/link";
import type { DashboardStats, DatasetProject } from "@/lib/data/types";

const statusLabels: Record<string, string> = {
  scoping: "スコーピング",
  matching: "マッチング中",
  "in-progress": "作成中",
  review: "レビュー中",
  completed: "完了",
  delivered: "納品済み",
};

const statusColors: Record<string, string> = {
  scoping: "bg-gray-100 text-gray-700",
  matching: "bg-yellow-100 text-yellow-700",
  "in-progress": "bg-blue-100 text-blue-700",
  review: "bg-purple-100 text-purple-700",
  completed: "bg-green-100 text-green-700",
  delivered: "bg-emerald-100 text-emerald-700",
};

const CHART_COLORS = ["#2563eb", "#16a34a", "#ea580c", "#8b5cf6"];

export default function DashboardPage() {
  const [data, setData] = useState<(DashboardStats & { qualityReports: unknown[] }) | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((res) => {
        if (!res.ok) throw new Error("データの取得に失敗しました");
        return res.json();
      })
      .then((json) => {
        setData(json.data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-40" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardHeader className="pb-2"><Skeleton className="h-4 w-24" /></CardHeader>
              <CardContent><Skeleton className="h-8 w-16" /></CardContent>
            </Card>
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Card><CardContent className="pt-6"><Skeleton className="h-64 w-full" /></CardContent></Card>
          <Card><CardContent className="pt-6"><Skeleton className="h-64 w-full" /></CardContent></Card>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">ダッシュボード</h1>
          <p className="text-muted-foreground">プロジェクト全体の状況を確認できます</p>
        </div>
        <Button asChild>
          <Link href="/projects/new">
            <Plus className="mr-2 h-4 w-4" />
            新規プロジェクト作成
          </Link>
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">進行中プロジェクト</CardTitle>
            <Tooltip>
              <TooltipTrigger>
                <FolderKanban className="h-4 w-4 text-muted-foreground" />
              </TooltipTrigger>
              <TooltipContent>完了・納品済み以外のプロジェクト数</TooltipContent>
            </Tooltip>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.activeProjects}</div>
            <p className="text-xs text-muted-foreground">件のアクティブプロジェクト</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">平均品質スコア</CardTitle>
            <Tooltip>
              <TooltipTrigger>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </TooltipTrigger>
              <TooltipContent>完了済みプロジェクトの品質スコア平均</TooltipContent>
            </Tooltip>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.averageQualityScore}</div>
            <p className="text-xs text-muted-foreground">ポイント（100点満点）</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">月間データ量</CardTitle>
            <Tooltip>
              <TooltipTrigger>
                <HardDrive className="h-4 w-4 text-muted-foreground" />
              </TooltipTrigger>
              <TooltipContent>今月生成・納品されたデータの合計容量</TooltipContent>
            </Tooltip>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.monthlyDataVolumeMB}</div>
            <p className="text-xs text-muted-foreground">MB（今月の累計）</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">納品完了率</CardTitle>
            <Tooltip>
              <TooltipTrigger>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </TooltipTrigger>
              <TooltipContent>全プロジェクトに対する完了・納品済みの割合</TooltipContent>
            </Tooltip>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.deliveryRate}%</div>
            <p className="text-xs text-muted-foreground">全プロジェクト対比</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <Tabs defaultValue="trend" className="space-y-4">
        <TabsList>
          <TabsTrigger value="trend">品質スコア推移</TabsTrigger>
          <TabsTrigger value="domain">ドメイン分布</TabsTrigger>
        </TabsList>
        <TabsContent value="trend">
          <Card>
            <CardHeader>
              <CardTitle>品質スコア推移</CardTitle>
              <CardDescription>過去6ヶ月間の平均品質スコアの推移</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.qualityTrend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis domain={[75, 100]} tick={{ fontSize: 12 }} />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke="#2563eb"
                      strokeWidth={2}
                      dot={{ fill: "#2563eb", r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="domain">
          <Card>
            <CardHeader>
              <CardTitle>ドメイン別プロジェクト分布</CardTitle>
              <CardDescription>ドメインカテゴリごとのプロジェクト数</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] flex items-center gap-8">
                <ResponsiveContainer width="50%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.domainDistribution}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="count"
                      nameKey="domain"
                      label={({ name }) => name as string}
                    >
                      {data.domainDistribution.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <ResponsiveContainer width="50%" height="100%">
                  <BarChart data={data.domainDistribution}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="domain" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]}>
                      {data.domainDistribution.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Recent Projects + Activity Feed */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>直近のプロジェクト</CardTitle>
            <CardDescription>最新5件のプロジェクト状況</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>プロジェクト名</TableHead>
                  <TableHead>ステータス</TableHead>
                  <TableHead className="text-right">品質</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.recentProjects.map((project: DatasetProject) => (
                  <TableRow key={project.id}>
                    <TableCell>
                      <Link href={`/projects/${project.id}`} className="hover:underline font-medium text-sm">
                        {project.title}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={statusColors[project.status]}>
                        {statusLabels[project.status]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {project.qualityScore ? `${project.qualityScore}` : "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <Button variant="outline" className="mt-4 w-full" asChild>
              <Link href="/projects">全てのプロジェクトを表示</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>アクティビティフィード</CardTitle>
            <CardDescription>最近の活動履歴</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[340px]">
              <div className="space-y-4">
                {data.activityFeed.map((activity) => (
                  <div key={activity.id} className="flex gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="text-[10px]">{activity.actorInitials}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm">{activity.message}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(activity.timestamp).toLocaleDateString("ja-JP", {
                          month: "long",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
