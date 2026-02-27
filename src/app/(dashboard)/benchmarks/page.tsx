"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend,
  Tooltip as RechartsTooltip,
} from "recharts";
import { Download, AlertCircle } from "lucide-react";
import type { Benchmark, PaginatedResponse } from "@/lib/data/types";

const COLORS = ["#2563eb", "#16a34a", "#ea580c", "#8b5cf6", "#ec4899"];

function getGrade(score: number): { grade: string; color: string } {
  if (score >= 90) return { grade: "A+", color: "bg-green-100 text-green-700" };
  if (score >= 80) return { grade: "A", color: "bg-blue-100 text-blue-700" };
  if (score >= 70) return { grade: "B", color: "bg-yellow-100 text-yellow-700" };
  if (score >= 60) return { grade: "C", color: "bg-orange-100 text-orange-700" };
  return { grade: "D", color: "bg-red-100 text-red-700" };
}

export default function BenchmarksPage() {
  const [data, setData] = useState<PaginatedResponse<Benchmark> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedBM, setSelectedBM] = useState<Benchmark | null>(null);

  useEffect(() => {
    fetch("/api/benchmarks?per_page=10")
      .then((res) => { if (!res.ok) throw new Error("ベンチマークの取得に失敗しました"); return res.json(); })
      .then((json) => {
        setData(json);
        if (json.data?.length > 0) setSelectedBM(json.data[0]);
        setLoading(false);
      })
      .catch((err) => { setError(err.message); setLoading(false); });
  }, []);

  if (error) return <Alert variant="destructive"><AlertCircle className="h-4 w-4" /><AlertDescription>{error}</AlertDescription></Alert>;

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!data || !selectedBM) return null;

  const radarData = selectedBM.categories.map((cat) => {
    const entry: Record<string, string | number> = { category: cat };
    selectedBM.scores.forEach((s) => {
      entry[s.modelName] = s.categoryScores[cat] || 0;
    });
    return entry;
  });

  const barData = selectedBM.scores.map((s) => ({
    model: s.modelName,
    score: s.totalScore,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">ベンチマーク結果</h1>
          <p className="text-muted-foreground">AIモデル評価の実行結果を閲覧</p>
        </div>
        <Button variant="outline"><Download className="mr-2 h-4 w-4" />レポートダウンロード</Button>
      </div>

      <Tabs value={selectedBM.id} onValueChange={(v) => { const bm = data.data.find((b) => b.id === v); if (bm) setSelectedBM(bm); }}>
        <TabsList className="flex-wrap">
          {data.data.map((bm) => (
            <TabsTrigger key={bm.id} value={bm.id}>{bm.name}</TabsTrigger>
          ))}
        </TabsList>

        {data.data.map((bm) => (
          <TabsContent key={bm.id} value={bm.id} className="space-y-6">
            {/* Benchmark Info */}
            <div className="grid gap-4 md:grid-cols-3">
              <Card>
                <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">問題数</CardTitle></CardHeader>
                <CardContent><div className="text-2xl font-bold">{bm.questionCount}</div></CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">カテゴリ数</CardTitle></CardHeader>
                <CardContent><div className="text-2xl font-bold">{bm.categories.length}</div></CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">バージョン / 公開</CardTitle></CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold">{bm.version}</span>
                    <Badge variant={bm.isPublic ? "default" : "secondary"}>{bm.isPublic ? "公開" : "非公開"}</Badge>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Score Table */}
            <Card>
              <CardHeader>
                <CardTitle>モデル別スコア比較</CardTitle>
                <CardDescription>{bm.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>モデル名</TableHead>
                      <TableHead className="text-center">総合スコア</TableHead>
                      {bm.categories.map((cat) => <TableHead key={cat} className="text-center">{cat}</TableHead>)}
                      <TableHead className="text-center">グレード</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bm.scores.map((score) => {
                      const { grade, color } = getGrade(score.totalScore);
                      return (
                        <TableRow key={score.modelName}>
                          <TableCell className="font-medium">{score.modelName}</TableCell>
                          <TableCell className="text-center font-bold">{score.totalScore}</TableCell>
                          {bm.categories.map((cat) => (
                            <TableCell key={cat} className="text-center">{score.categoryScores[cat]?.toFixed(1) || "—"}</TableCell>
                          ))}
                          <TableCell className="text-center">
                            <Badge variant="secondary" className={color}>{grade}</Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Charts */}
            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>総合スコア比較</CardTitle>
                  <CardDescription>モデル別の総合スコア</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={barData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="model" tick={{ fontSize: 10 }} angle={-20} textAnchor="end" height={60} />
                        <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                        <RechartsTooltip />
                        <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                          {barData.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>カテゴリ別パフォーマンス</CardTitle>
                  <CardDescription>レーダーチャートによる比較</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={radarData}>
                        <PolarGrid />
                        <PolarAngleAxis dataKey="category" tick={{ fontSize: 10 }} />
                        <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                        {bm.scores.slice(0, 3).map((s, i) => (
                          <Radar key={s.modelName} name={s.modelName} dataKey={s.modelName} stroke={COLORS[i]} fill={COLORS[i]} fillOpacity={0.1} />
                        ))}
                        <Legend />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

// Need Cell import for BarChart
import { Cell } from "recharts";
