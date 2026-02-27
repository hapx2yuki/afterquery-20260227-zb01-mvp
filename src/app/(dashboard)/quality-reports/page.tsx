"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer,
  LineChart, Line, Legend, Cell, Tooltip as RechartsTooltip,
} from "recharts";
import { Download, AlertCircle, Info } from "lucide-react";
import type { QualityReport, PaginatedResponse } from "@/lib/data/types";

const gradeColors: Record<string, string> = {
  "A+": "bg-green-100 text-green-700",
  A: "bg-blue-100 text-blue-700",
  B: "bg-yellow-100 text-yellow-700",
  C: "bg-orange-100 text-orange-700",
  D: "bg-red-100 text-red-700",
};

const COLORS = ["#2563eb", "#16a34a", "#ea580c", "#8b5cf6"];

export default function QualityReportsPage() {
  const [data, setData] = useState<PaginatedResponse<QualityReport> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedReport, setSelectedReport] = useState<QualityReport | null>(null);

  useEffect(() => {
    fetch("/api/quality-reports?per_page=10")
      .then((res) => { if (!res.ok) throw new Error("品質レポートの取得に失敗しました"); return res.json(); })
      .then((json) => {
        setData(json);
        if (json.data?.length > 0) setSelectedReport(json.data[0]);
        setLoading(false);
      })
      .catch((err) => { setError(err.message); setLoading(false); });
  }, []);

  if (error) return <Alert variant="destructive"><AlertCircle className="h-4 w-4" /><AlertDescription>{error}</AlertDescription></Alert>;
  if (loading) return <div className="space-y-6"><Skeleton className="h-8 w-48" /><Skeleton className="h-64 w-full" /><Skeleton className="h-96 w-full" /></div>;
  if (!data || !selectedReport) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">品質レポート詳細</h1>
          <p className="text-muted-foreground">データセットの品質メトリクスの詳細分析</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline"><Download className="mr-2 h-4 w-4" />PDFダウンロード</Button>
          <Button variant="outline"><Download className="mr-2 h-4 w-4" />CSVダウンロード</Button>
        </div>
      </div>

      <div className="flex gap-4 items-center">
        <Select value={selectedReport.id} onValueChange={(v) => { const r = data.data.find((q) => q.id === v); if (r) setSelectedReport(r); }}>
          <SelectTrigger className="w-[400px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            {data.data.map((r) => (
              <SelectItem key={r.id} value={r.id}>{r.datasetName}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Badge variant="secondary" className={gradeColors[selectedReport.overallGrade]}>{selectedReport.overallGrade}</Badge>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              Model Delta
              <HoverCard>
                <HoverCardTrigger><Info className="h-3.5 w-3.5 text-muted-foreground" /></HoverCardTrigger>
                <HoverCardContent className="w-64">
                  <p className="text-sm">ファインチューニング前後のモデル精度向上率。匠データのエキスパートキュレーションデータによるAIモデル性能改善を定量化。</p>
                </HoverCardContent>
              </HoverCard>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">+{selectedReport.modelDelta}%</div>
            <p className="text-xs text-muted-foreground">精度向上率</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              Expert Consensus Score
              <HoverCard>
                <HoverCardTrigger><Info className="h-3.5 w-3.5 text-muted-foreground" /></HoverCardTrigger>
                <HoverCardContent className="w-64">
                  <p className="text-sm">複数のドメインエキスパートによるデータ品質評価の一致度。高いほどエキスパート間の品質判断が一致していることを示す。</p>
                </HoverCardContent>
              </HoverCard>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{selectedReport.expertConsensusScore}</div>
            <p className="text-xs text-muted-foreground">100点満点</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              Domain Coverage Index
              <HoverCard>
                <HoverCardTrigger><Info className="h-3.5 w-3.5 text-muted-foreground" /></HoverCardTrigger>
                <HoverCardContent className="w-64">
                  <p className="text-sm">対象ドメインの知識領域をどの程度カバーしているかの指標。高いほどドメイン全体を網羅的にカバーしていることを示す。</p>
                </HoverCardContent>
              </HoverCard>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{selectedReport.domainCoverageIndex}</div>
            <p className="text-xs text-muted-foreground">100点満点</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="detail" className="space-y-4">
        <TabsList>
          <TabsTrigger value="detail">カテゴリ別スコア</TabsTrigger>
          <TabsTrigger value="trend">経時変化</TabsTrigger>
        </TabsList>

        <TabsContent value="detail">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader><CardTitle>カテゴリ別詳細スコア</CardTitle></CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>カテゴリ</TableHead>
                      <TableHead className="text-right">スコア</TableHead>
                      <TableHead className="text-center">判定</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedReport.categoryScores.map((cs) => (
                      <TableRow key={cs.category}>
                        <TableCell className="font-medium">{cs.category}</TableCell>
                        <TableCell className="text-right">{cs.score.toFixed(1)}</TableCell>
                        <TableCell className="text-center">
                          <Badge variant="secondary" className={cs.score >= 90 ? "bg-green-100 text-green-700" : cs.score >= 80 ? "bg-blue-100 text-blue-700" : "bg-yellow-100 text-yellow-700"}>
                            {cs.score >= 90 ? "PASS" : cs.score >= 80 ? "PASS" : "WARNING"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>カテゴリ別スコア分布</CardTitle>
                <CardDescription>棒グラフによる視覚化</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={selectedReport.categoryScores}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                      <RechartsTooltip />
                      <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                        {selectedReport.categoryScores.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="trend">
          <Card>
            <CardHeader>
              <CardTitle>品質メトリクス経時変化</CardTitle>
              <CardDescription>Model Delta、Consensus Score、Coverage Indexの月次推移</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={selectedReport.trend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <RechartsTooltip />
                    <Legend />
                    <Line type="monotone" dataKey="modelDelta" name="Model Delta (%)" stroke="#2563eb" strokeWidth={2} dot={{ r: 4 }} />
                    <Line type="monotone" dataKey="consensus" name="Consensus Score" stroke="#16a34a" strokeWidth={2} dot={{ r: 4 }} />
                    <Line type="monotone" dataKey="coverage" name="Coverage Index" stroke="#ea580c" strokeWidth={2} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
